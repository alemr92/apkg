# 🔧 APKG Troubleshooting Guide

## Common Issues and Solutions

### 1. Dashboard Shows CORS Errors (file:// blocked)

**Symptoms:**
```
Access to script at 'file:///C:/assets/index-xxx.js' from origin 'null' 
has been blocked by CORS policy: Cross origin requests are only supported 
for protocol schemes: chrome, chrome-extension, chrome-untrusted, data, 
http, https, isolated-app.
```

**Cause:**
Modern browsers block JavaScript file loading and AJAX requests from `file://` URLs for security reasons. The dashboard needs HTTP protocol to function.

**Solution: Serve via HTTP**

**Option A: Python HTTP Server (Quickest)**
```bash
cd path/to/analysis/documentation/dashboard
python -m http.server 8080
# Then open http://localhost:8080
```

**Option B: Use Helper Scripts**
```bash
# PowerShell
.\serve_dashboard.ps1 path/to/analysis

# Python
python serve_dashboard.py path/to/analysis
```

**Option C: Use APKG Studio (Recommended)**
```bash
apkg open
# Dashboard automatically served on http://localhost:4200
```

**Option D: npx serve (if Node.js installed)**
```bash
cd path/to/analysis/documentation/dashboard
npx serve -p 8080
```

---

### 2. `apkg` Command Not Found

**Symptoms:**
```bash
apkg: command not found
```

**Cause:**
APKG not installed or not in PATH.

**Solution:**
```bash
# Install globally
pip install apkg

# Or install from source
pip install -e .

# Verify installation
apkg --version

# Alternative: Use python -m
python -m apkg --version
```

---

### 3. ModuleNotFoundError: No module named 'apkg'

**Cause:**
APKG package not installed in current Python environment.

**Solution:**
```bash
# Check if in virtual environment
which python  # Unix/Mac
where python  # Windows

# Install in current environment
pip install apkg

# Or for development
pip install -e ".[dev]"
```

---

### 4. Server Port Already in Use

**Symptoms:**
```
OSError: [Errno 48] Address already in use
```

**Cause:**
Another process is using port 4200 or 8080.

**Solution:**
```bash
# Option 1: Kill the process
# Find process using port
lsof -i :4200  # Unix/Mac
netstat -ano | findstr :4200  # Windows

# Kill it
kill -9 <PID>  # Unix/Mac
taskkill /PID <PID> /F  # Windows

# Option 2: Use different port
apkg open --port 4201
python -m http.server 8081
```

---

### 5. GitPython Import Error

**Symptoms:**
```
ImportError: cannot import name 'GitDetector' from 'apkg.git'
```

**Cause:**
GitPython dependency not installed.

**Solution:**
```bash
pip install GitPython
# Or reinstall apkg with all dependencies
pip install --upgrade --force-reinstall apkg
```

---

### 6. Analysis Fails with "No Java files found"

**Symptoms:**
```
ERROR: No source files found
```

**Cause:**
- Project path incorrect
- No .java or .py files in the directory
- Files are in subdirectories not being scanned

**Solution:**
```bash
# Verify path
ls path/to/project  # Should show .java or .py files

# Check if files are in subdirectories
find path/to/project -name "*.java"  # Unix/Mac
Get-ChildItem -Recurse -Filter "*.java"  # PowerShell

# Ensure you're pointing to the root directory
apkg analyze path/to/project/src  # ❌ Wrong
apkg analyze path/to/project      # ✅ Correct
```

---

### 7. Dashboard Shows "Loading..." Forever

**Cause:**
- `model.json` not found
- CORS errors (see issue #1)
- JavaScript errors

**Solution:**
```bash
# 1. Verify model.json exists
ls path/to/analysis/analysis/model.json

# 2. Check browser console (F12)
# Look for errors like:
#   - 404 on model.json → File path wrong
#   - CORS errors → Need HTTP server (see issue #1)
#   - JavaScript errors → Report as bug

# 3. Serve via HTTP (see issue #1)
python -m http.server 8080
```

---

### 8. Electron App Won't Start

**Symptoms:**
```
Error: Electron failed to install correctly
```

**Cause:**
Electron not installed or corrupted installation.

**Solution:**
```bash
cd dashboard-ui
npm install electron --save-dev
npm run electron:dev
```

---

### 9. Build Fails with "Out of Memory"

**Symptoms:**
```
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**Cause:**
Node.js heap size too small for large builds.

**Solution:**
```bash
# Increase heap size
export NODE_OPTIONS="--max-old-space-size=4096"  # Unix/Mac
$env:NODE_OPTIONS="--max-old-space-size=4096"    # PowerShell

# Then rebuild
npm run build
```

---

### 10. Tests Failing

**Symptoms:**
```
414 passed, 1 failed (99.8%)
```

**Cause:**
Known flaky test in legacy code.

**Solution:**
```bash
# Re-run tests
pytest tests/

# Skip flaky test
pytest tests/ -k "not test_legacy"

# Run specific test
pytest tests/unit/test_analyzer.py
```

---

### 11. PDF Generation Fails

**Symptoms:**
```
Error generating PDF: weasyprint not found
```

**Cause:**
WeasyPrint requires system dependencies.

**Solution:**
```bash
# Ubuntu/Debian
sudo apt-get install python3-cffi python3-brotli libpango-1.0-0 libharfbuzz0b libpangoft2-1.0-0

# macOS
brew install pango

# Then reinstall
pip install weasyprint
```

---

### 12. Database Locked Error

**Symptoms:**
```
sqlite3.OperationalError: database is locked
```

**Cause:**
Multiple processes accessing SQLite database simultaneously.

**Solution:**
```bash
# Close all APKG instances
# Then delete lock file if exists
rm ~/.apkg/projects.db-shm
rm ~/.apkg/projects.db-wal

# Restart
apkg open
```

---

### 13. React Flow Graphs Not Showing

**Cause:**
- ReactFlow bundle not loaded
- JavaScript error
- Dark mode conflict

**Solution:**
```bash
# 1. Check browser console (F12) for errors

# 2. Clear browser cache and reload
Ctrl + Shift + R  # Hard reload

# 3. Verify build includes ReactFlow
ls dashboard-ui/dist/assets/ReactFlowGraph-*.js

# 4. Rebuild if necessary
cd dashboard-ui
npm run build
```

---

### 14. Search Modal (Ctrl+K) Not Working

**Cause:**
- Fuse.js not loaded
- Keyboard event listener not attached

**Solution:**
```bash
# 1. Verify Fuse.js in bundle
ls dashboard-ui/node_modules/fuse.js

# 2. Check browser console for errors

# 3. Try clicking search button instead
# (Should work even if Ctrl+K doesn't)

# 4. Reinstall dependencies
cd dashboard-ui
npm install
npm run build
```

---

### 15. Git Info Badge Not Showing

**Cause:**
- Project is not a Git repository
- GitPython not installed
- Git info failed to load

**Solution:**
```bash
# 1. Verify it's a Git repo
git status  # Should show branch and status

# 2. Install GitPython
pip install GitPython

# 3. Re-analyze
apkg analyze path/to/repo --out output

# 4. Check model.json for "git" field
cat output/analysis/model.json | grep "git"
```

---

## 🆘 Getting Help

If none of these solutions work:

1. **Check GitHub Issues:** https://github.com/yourname/apkg/issues
2. **Open a new issue** with:
   - Error message (full stack trace)
   - Command used
   - Python version: `python --version`
   - APKG version: `apkg --version`
   - OS: `uname -a` (Unix) or `systeminfo` (Windows)
3. **Enable debug mode:**
   ```bash
   export APKG_DEBUG=1  # Unix/Mac
   $env:APKG_DEBUG=1    # PowerShell
   apkg analyze ...
   ```

---

## 📚 Related Documentation

- [README.md](README.md) - Main documentation
- [ESTADO_PROYECTO.md](ESTADO_PROYECTO.md) - Project status
- [TESTING_REPORT.md](TESTING_REPORT.md) - Test coverage
- [developer_guide.md](docs/developer_guide.md) - Development guide

---

**Last Updated:** 28 de Mayo de 2026  
**APKG Version:** v2.1.0-wip
