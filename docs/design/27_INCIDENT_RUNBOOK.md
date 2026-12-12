# 27 · Runbook de incidentes (operación local)

Guía operativa para los fallos reales de una instalación APKG local-first.
Cada escenario indica síntoma, causa probable, comando de recuperación y
cómo verificar que volvió a la normalidad. Todos los comandos son locales;
ninguno publica ni envía datos fuera de la máquina.

---

## 1. «Workspace database is locked» (WS-11)

**Síntoma:** la API responde 500 con
`Workspace database is locked by another APKG process (...)`.

**Causa:** otro proceso APKG (API/CLI) tiene un escritor activo sobre
`projects.db` durante más de 30 s (el `busy_timeout` configurado).

**Recuperación:**

```powershell
# 1) Cierra la otra instancia de APKG (API en :4200 o CLI en curso)
# 2) Verifica el estado del workspace
apkg recover
# 3) Si la otra instancia murió a mitad de una escritura:
apkg compact
```

**Verificación:** `GET /api/health` → `ok`, `GET /api/ready` →
`status: ready`, y `apkg recover` reporta `integrity_check=ok`.

---

## 2. Crash / corte de energía a mitad de escritura (WS-12)

**Síntoma:** quedan ficheros `.*.tmp` en el home o en `workspaces/<id>/`;
la integridad puede reportarse en duda.

**Causa:** las escrituras son atómicas (temp + `os.replace` + fsync), así
que un corte deja como mucho el temporal huérfano, nunca un JSON parcial
sustituyendo al bueno.

**Recuperación:**

```powershell
apkg recover          # borra huérfanos .tmp y sidecars WAL vacíos; PRAGMA integrity_check
apkg compact          # checkpoint WAL + VACUUM si el .db quedó abultado
```

**Verificación:** salida `integrity_check=ok` y `healthy`; la API vuelve a
responder 200 en `/api/projects`.

---

## 3. Migración de esquema interrumpida (WS-03)

**Síntoma:** tras actualizar APKG, la BD queda en una versión intermedia o
la API falla al arrancar.

**Causa:** el proceso murió durante `_run_migrations`. Antes de migrar,
APKG deja una copia `projects.db.bak-v<N>-<timestamp>` junto a la BD.

**Recuperación:**

```powershell
apkg recover                      # integridad primero
# Si la BD no abre, restaura la copia pre-migración:
Copy-Item projects.db.bak-v<N>-<ts> projects.db
apkg recover
```

**Verificación:** `apkg recover` → `ok`; arrancar la API reintenta la
migración desde la copia restaurada y crea una nueva `.bak` si aplica.
(Omitir la copia con `APKG_NO_MIGRATION_BACKUP=1` solo si aceptas el riesgo.)

---

## 4. Backup y restore verificados (WS-07)

```powershell
# Backup con SHA256SUMS (BD + clave de cifrado)
apkg backup --out .\apkg-backup.zip

# Restore a un home NUEVO (nunca sobre el activo sin cerrar APKG)
apkg restore .\apkg-backup.zip --home C:\ruta\nueva
$env:APKG_HOME = "C:\ruta\nueva"
apkg recover
```

Por API: `GET /api/workspace/backup` (ZIP + `X-Checksum-Sha256`) y
`POST /api/workspace/restore` (rechaza el home activo con 409, verifica
SHA-256 del contenido antes de escribir).

**Verificación:** el restore falla con 422 si algún checksum no coincide;
nunca escribe parcialmente en ese caso.

---

## 5. Clave de cifrado comprometida o envejecida (SEC-02)

```powershell
apkg rotate-key          # re-cifra credenciales con clave nueva (transaccional)
apkg rotate-key --yes    # sin prompt (scripts)
```

Si la rotación se interrumpe, la clave anterior queda en `.apkg.key.prev`
y se restaura automáticamente; las credenciales siguen descifrando.

**Verificación:** `GET /api/settings/integrations` sigue listando las
integraciones conectadas tras rotar.

---

## 6. Disco lleno / BD abultada (WS-05/WS-14)

```powershell
apkg compact             # VACUUM: recupera páginas libres tras borrados
# Reducir retención por proyecto (API):
#   PUT /api/projects/{id}/retention  { "keep_snapshots": 10, "max_snapshot_mb": 250 }
```

`GET /api/ready` expone `disk_free_mb` y `schema_version` para diagnóstico.

---

## 7. Diagnóstico para soporte (sin secretos)

```powershell
apkg diagnostics --out .\apkg-diagnostics.zip
```

El bundle redacta secretos (tokens/PII) antes de incluir logs. Es el
artefacto seguro para adjuntar a un issue.

---

## 8. Limpieza total (destructivo, con confirmación)

```powershell
apkg cleanup             # borra cachés/workspaces/BD (pide confirmación)
apkg cleanup --keep-db   # conserva projects.db y la clave
apkg cleanup --yes       # sin prompt (scripts)
```

Haz un backup (§4) antes: `cleanup` sin `--keep-db` elimina también la clave.

---

## Matriz de verificación rápida

| Síntoma | Comando | Salud = |
| --- | --- | --- |
| Locked | cerrar otro proceso → `apkg recover` | 200 en `/api/projects` |
| Crash | `apkg recover` | `integrity_check=ok` |
| Migración rota | restaurar `.bak-v<N>-*` → `apkg recover` | versión = actual |
| Restore | `POST /api/workspace/restore` (home nuevo) | credenciales listan |
| Clave vieja | `apkg rotate-key` | integraciones conectadas |
| Disco | `apkg compact` + retención | `disk_free_mb` sube |
