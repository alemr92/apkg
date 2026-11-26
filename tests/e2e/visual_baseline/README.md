# Visual baselines

These PNGs are the reference captures for `tests/e2e/test_visual_regression.py`.

- The gallery is served only in development at `/visual-gallery.html`; it is
  not part of the production build.
- Baselines are grouped by platform (`windows`, `macos`, `linux`) because font
  rasterization differs between operating systems.
- Regenerate the baselines for the current platform:

  ```powershell
  $env:APKG_VISUAL_URL="http://127.0.0.1:5174"
  $env:APKG_VISUAL_UPDATE="1"
  python -m pytest tests/e2e/test_visual_regression.py -q
  ```

- Compare without updating:

  ```powershell
  $env:APKG_VISUAL_URL="http://127.0.0.1:5174"
  python -m pytest tests/e2e/test_visual_regression.py -q
  ```

- `APKG_VISUAL_THRESHOLD` sets the tolerated fraction of changed pixels
  (default `0.012`, 1.2 %). Failures write the actual capture and a diff image
  to pytest's temporary directory.
- If a platform has no baselines yet, the test skips with the exact command to
  generate them. This keeps cross-platform CI honest instead of failing on
  font rendering.
