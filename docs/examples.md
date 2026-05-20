# Examples

Practical APKG usage examples. For a runnable sample project, see [`examples/spring-basic/`](../examples/spring-basic/).

## Table of contents

1. [Example 1: Analyze Spring Boot app](#example-1-analyze-spring-boot-app)
2. [Example 2: Multiple repositories](#example-2-multiple-repositories)
3. [Example 3: Integration with CI/CD](#example-3-integration-with-cicd)

---

## Example 1: Analyze Spring Boot app

### Repository structure

```
my-app/
├── pom.xml
├── src/main/java/com/example/
│   ├── UserController.java
│   ├── UserService.java
│   └── UserRepository.java
└── src/main/resources/
    └── application.properties
```

Equivalent built-in example in this repository:

```
examples/spring-basic/
├── pom.xml
├── src/main/java/com/example/
│   ├── UserController.java      (@RestController, @GetMapping)
│   ├── UserService.java         (@Service)
│   └── UserRepository.java      (@Repository interface)
└── src/main/resources/
    └── application.properties
```

### Command

```bash
apkg analyze ./my-app --out ./analysis
```

Using the included example:

```bash
apkg analyze ./examples/spring-basic --out ./analysis
```

Or via Python module:

```bash
python -m apkg analyze ./examples/spring-basic --out ./analysis
```

### Console output

```
Scanning project...
Detecting stack...
Parsing Java files...
Analyzing entities...
Building knowledge model...
Exporting artifacts...
Done.
```

### Output — `README.md` excerpt

APKG generates `# APKG Knowledge Model` with entity tables:

```markdown
# APKG Knowledge Model

## Summary

- schema_version: `1.0`
- generated_at: `2026-05-20T12:00:00+00:00`
- apkg_version: `1.0.0`

## Entities

### Controllers

| Name | File | Line |
| --- | --- | --- |
| UserController | src/main/java/com/example/UserController.java | 1 |

### Services

| Name | File | Line |
| --- | --- | --- |
| UserService | src/main/java/com/example/UserService.java | 1 |

### Repositories

| Name | File | Line |
| --- | --- | --- |
| UserRepository | src/main/java/com/example/UserRepository.java | 1 |

## Relations

- UserController -> UserService
- UserService -> UserRepository

## Endpoints

| Method | Route | Controller |
| --- | --- | --- |
| GET | /api/users | UserController |
| GET | /api/users/{id} | UserController |
| POST | /api/users | UserController |
| PUT | /api/users/{id} | UserController |
| DELETE | /api/users/{id} | UserController |
```

### Output — `model.json` excerpt

```json
{
  "schema_version": "1.0",
  "metadata": {
    "generated_at": "2026-05-20T12:00:00+00:00",
    "apkg_version": "1.0.0",
    "project_path": "./examples/spring-basic",
    "detection": {
      "language": { "name": "Java", "confidence": 0.95 },
      "build_tool": { "name": "Maven", "confidence": 0.95 },
      "frameworks": [{ "name": "Spring Boot", "confidence": 0.95 }]
    }
  },
  "entities": {
    "controllers": [
      {
        "name": "UserController",
        "type": "controller",
        "file": "src/main/java/com/example/UserController.java",
        "line": 1,
        "methods": ["listUsers", "getUser", "createUser", "updateUser", "deleteUser"],
        "annotations": ["RestController", "RequestMapping"]
      }
    ],
    "services": [
      {
        "name": "UserService",
        "type": "service",
        "file": "src/main/java/com/example/UserService.java",
        "line": 1,
        "methods": ["findAll", "findById", "create", "update", "delete"],
        "annotations": ["Service"]
      }
    ],
    "repositories": [
      {
        "name": "UserRepository",
        "type": "repository",
        "file": "src/main/java/com/example/UserRepository.java",
        "line": 1,
        "methods": [],
        "annotations": ["Repository"]
      }
    ],
    "dtos": []
  },
  "relations": {
    "calls": [
      { "from": "UserController", "to": "UserService" },
      { "from": "UserService", "to": "UserRepository" }
    ],
    "dependencies": []
  },
  "endpoints": [
    { "method": "GET", "route": "/api/users", "controller": "UserController" },
    { "method": "POST", "route": "/api/users", "controller": "UserController" }
  ]
}
```

> **Note:** Per-entity `confidence` scores are produced by `ConfidenceScorer` (optional module), not embedded in `model.json` by default.

### Output — `architecture.mmd`

Mermaid diagram with boxes and arrows:

```mermaid
graph LR

  UserController["UserController"] --> UserService["UserService"]
  UserService["UserService"] --> UserRepository["UserRepository"]
```

Rendered file on disk:

```
analysis/
├── README.md
├── model.json
├── architecture.mmd
└── analysis_report.json
```

### Golden baseline comparison

Store expected output for regression tests:

```bash
apkg analyze ./examples/spring-basic --out ./examples/spring-basic/.golden
pytest tests/golden/test_spring_basic.py -v
```

---

## Example 2: Multiple repositories

Analyze backend and frontend (or multiple microservices) into separate output folders:

```bash
apkg analyze ./backend --out ./analysis/backend
apkg analyze ./frontend --out ./analysis/frontend
```

Result layout:

```
analysis/
├── backend/
│   ├── README.md
│   ├── model.json
│   ├── architecture.mmd
│   └── analysis_report.json
└── frontend/
    ├── README.md
    ├── model.json
    ├── architecture.mmd
    └── analysis_report.json
```

Compare fingerprints across services (programmatic):

```python
from apkg.fingerprint import FingerprintCalculator
import json

def fingerprint_model(path: str) -> dict:
    model = json.loads(open(path, encoding="utf-8").read())
    repo_files = []  # populate from scanner if needed
    routes = [f"{e['method']} {e['route']}" for e in model.get("endpoints", [])]
    return FingerprintCalculator().calculate(
        repo_files=repo_files,
        entities=[model["entities"]],
        endpoints=routes,
    )

print(fingerprint_model("./analysis/backend/model.json"))
print(fingerprint_model("./analysis/frontend/model.json"))
```

---

## Example 3: Integration with CI/CD

### GitHub Actions

Generate architecture docs on every push:

```yaml
name: APKG Analysis

on:
  push:
    branches: [main]
  pull_request:

jobs:
  architecture:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: Install APKG
        run: |
          pip install -e .
          pip install jsonschema tree_sitter tree_sitter_java

      - name: Generate architecture docs
        run: apkg analyze . --out ./docs/architecture

      - name: Run golden tests
        run: pytest tests/golden/test_spring_basic.py -v

      - name: Upload artifacts
        uses: actions/upload-artifact@v4
        with:
          name: apkg-output
          path: docs/architecture/
```

### Fail CI on analysis errors

```yaml
      - name: Generate architecture docs
        run: |
          apkg analyze . --out ./docs/architecture
          test ! -f ./docs/architecture/error_report.json
```

If `error_report.json` exists, the step fails.

### Pull request comment (optional pattern)

Upload `README.md` and `architecture.mmd` as build artifacts; reviewers open them from the Actions tab or attach to the PR description.

---

## Quick reference

| Goal | Command |
|------|---------|
| Analyze current repo | `apkg analyze .` |
| Custom output dir | `apkg analyze . --out ./docs/apkg` |
| Example project | `apkg analyze examples/spring-basic --out ./analysis` |
| Regenerate golden | `apkg analyze examples/spring-basic --out examples/spring-basic/.golden` |

See also:

- [CLI Reference](./cli_reference.md)
- [Architecture](./architecture.md)
- [Specification v1.0](./specification.md)
