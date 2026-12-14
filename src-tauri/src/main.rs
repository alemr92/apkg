#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! APKG desktop shell (APP-01): Tauri window + Python sidecar.
//!
//! The Rust shell owns exactly one job: launch the local APKG API as a
//! sidecar on a loopback port, wait until `/api/v1/health` answers,
//! inject `{ apiBaseUrl, token }` into the webview as
//! `window.__APKG_CONFIG__`, and stop the child when the window closes.
//! All analysis/PDF/integration logic stays in the Python engine — this
//! binary never reimplements it (doc 25/30 decision).
//!
//! Dev fallback: when the bundled sidecar binary is absent (plain
//! `cargo run` in a source checkout), the shell spawns
//! `python -m uvicorn apkg.server.app:create_app --factory` instead and
//! shares the same health/injection contract. If neither is reachable
//! the window still opens and the UI shows its honest offline state.

use std::sync::Mutex;
use std::time::Duration;

use tauri::Manager;
use tauri_plugin_shell::process::CommandChild;
use tauri_plugin_shell::ShellExt;

const SIDECAR_NAME: &str = "apkg-sidecar";
const HEALTH_PATH: &str = "/api/v1/health";
const HEALTH_TIMEOUT_SECS: u64 = 30;

struct SidecarState {
    child: Mutex<Option<CommandChild>>,
}

fn free_loopback_port() -> u16 {
    std::net::TcpListener::bind("127.0.0.1:0")
        .ok()
        .and_then(|listener| listener.local_addr().ok())
        .map(|addr| addr.port())
        .unwrap_or(4200)
}

fn ephemeral_token() -> String {
    // 128-bit-ish token from the system clock + pid; the sidecar treats
    // it as a bearer secret for this session only (API-05 scopes).
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    format!("apkg-desktop-{:x}-{:x}", std::process::id(), nanos)
}

fn wait_for_health(base_url: &str) -> bool {
    let deadline = std::time::Instant::now() + Duration::from_secs(HEALTH_TIMEOUT_SECS);
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(2))
        .build();
    let client = match client {
        Ok(c) => c,
        Err(_) => return false,
    };
    while std::time::Instant::now() < deadline {
        if client.get(format!("{base_url}{HEALTH_PATH}")).send().is_ok() {
            // Any HTTP response (even an auth challenge) proves the
            // sidecar is up; the payload check happens in the UI.
            return true;
        }
        std::thread::sleep(Duration::from_millis(400));
    }
    false
}

fn spawn_sidecar(app: &tauri::AppHandle, port: u16, token: &str) -> Option<CommandChild> {
    let shell = app.shell();
    let args = [
        "--host".to_string(),
        "127.0.0.1".to_string(),
        "--port".to_string(),
        port.to_string(),
        "--factory".to_string(),
        "apkg.server.app:create_app".to_string(),
    ];
    // Preferred: bundled sidecar binary (PyInstaller-frozen APKG).
    // Fallback: the dev interpreter running the same uvicorn target.
    // `spawn()` yields (event receiver, child); we keep only the child
    // handle for kill-on-close (stdout events are not surfaced).
    let attempt = shell
        .sidecar(SIDECAR_NAME)
        .ok()
        .and_then(|cmd| cmd.env("APKG_DESKTOP_TOKEN", token).args(args.clone()).spawn().ok())
        .map(|(_rx, child)| child)
        .or_else(|| {
            shell
                .command("python")
                .args(["-m", "uvicorn"])
                .args(args)
                .env("APKG_DESKTOP_TOKEN", token)
                .spawn()
                .ok()
                .map(|(_rx, child)| child)
        });
    attempt
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(SidecarState {
            child: Mutex::new(None),
        })
        .setup(|app| {
            let handle = app.handle().clone();
            let port = free_loopback_port();
            let token = ephemeral_token();
            let base_url = format!("http://127.0.0.1:{port}/api/v1");
            match spawn_sidecar(&handle, port, &token) {
                Some(child) => {
                    let state = handle.state::<SidecarState>();
                    if let Ok(mut guard) = state.child.lock() {
                        *guard = Some(child);
                    }
                    if wait_for_health(&format!("http://127.0.0.1:{port}")) {
                        let init_script = format!(
                            "window.__APKG_CONFIG__ = {{ apiBaseUrl: {base_url:?}, token: {token:?} }};"
                        );
                        if let Some(window) = handle.get_webview_window("main") {
                            let _ = window.eval(init_script);
                        }
                    }
                }
                None => {
                    eprintln!(
                        "APKG desktop: sidecar could not be spawned; UI will show offline state."
                    );
                }
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            if matches!(event, tauri::WindowEvent::Destroyed) {
                let state = window.state::<SidecarState>();
                if let Ok(mut guard) = state.child.lock() {
                    if let Some(child) = guard.take() {
                        let _ = child.kill();
                    }
                };
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running APKG desktop shell");
}
