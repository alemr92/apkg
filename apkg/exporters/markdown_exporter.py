from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any

from apkg import __version__ as APKG_VERSION

from .mermaid_exporter import MermaidExporter


MERMAID_FENCE = "```mermaid"
BASH_FENCE = "```bash"
SETUP_LABEL = "Setup:"


def _md_table(headers: list[str], rows: list[list[str]]) -> str:
    head = "| " + " | ".join(headers) + " |"
    sep = "| " + " | ".join(["---"] * len(headers)) + " |"
    body = "\n".join("| " + " | ".join(r) + " |" for r in rows)
    return "\n".join([head, sep, body]).rstrip() + "\n"


def _as_list(value: Any) -> list[Any]:
    if value is None:
        return []
    return list(value)


def _text(value: Any, default: str = "") -> str:
    if value is None:
        return default
    return str(value)


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    from .summary_json_exporter import SummaryJSONExporter

    return json.loads(SummaryJSONExporter().export(model))


def _percent(value: Any) -> str:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return "N/A"
    if number <= 1:
        number *= 100
    return f"{number:.0f}%"


def _project_name(model: dict[str, Any]) -> str:
    metadata = model.get("metadata", {}) or {}
    explicit = _text(metadata.get("project_name"), "").strip()
    if explicit:
        return explicit
    project_path = _text(metadata.get("project_path"), "").strip()
    if project_path:
        try:
            name = Path(project_path).name
            if name:
                return name
        except Exception:
            pass
    return "APKG Knowledge Model"


def _detection_metadata(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    detection = metadata.get("detection", {}) or {}
    if not isinstance(detection, dict):
        return {}
    return detection


def _join_detected_names(items: Any, fallback: str = "Unknown") -> str:
    names: list[str] = []
    for item in _as_list(items):
        if isinstance(item, dict):
            name = _text(item.get("name"), "").strip()
            if name:
                names.append(name)
        else:
            name = _text(item, "").strip()
            if name:
                names.append(name)
    return ", ".join(names) if names else fallback


def _confidence_for_kind(kind: str, entity: dict[str, Any]) -> float:
    raw = entity.get("confidence")
    if isinstance(raw, (int, float)):
        return float(raw)
    if kind in {"controller", "service", "repository"}:
        return 0.95
    if kind == "endpoint":
        return 0.90
    if kind == "dto":
        return 0.80
    if kind == "event":
        return 0.75
    return 0.50


def _entity_count(entities: dict[str, Any], kind: str) -> int:
    return len(_as_list(entities.get(kind, [])))


def _unique_java_files(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if project_path:
        root = Path(project_path)
        if root.is_dir():
            try:
                return sum(1 for _ in root.rglob("*.java"))
            except OSError:
                pass

    files: set[str] = set()
    entities = model.get("entities", {}) or {}
    for kind in ("controllers", "services", "repositories", "dtos"):
        for item in _as_list(entities.get(kind, [])):
            file_name = _text(item.get("file"), "").strip()
            if file_name:
                files.add(file_name)
    return len(files)


def _code_line_count(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if project_path:
        root = Path(project_path)
        if root.is_dir():
            total = 0
            try:
                for java_file in root.rglob("*.java"):
                    try:
                        total += len(java_file.read_text(encoding="utf-8", errors="ignore").splitlines())
                    except OSError:
                        continue
                return total
            except OSError:
                pass
    return 0


def _controller_endpoints(model: dict[str, Any], controller: dict[str, Any]) -> list[dict[str, Any]]:
    endpoints = _as_list(model.get("endpoints", []))
    name = _text(controller.get("name"), "")
    file_name = _text(controller.get("file"), "")
    stem = Path(file_name).stem if file_name else ""
    matches: list[dict[str, Any]] = []
    for endpoint in endpoints:
        if not isinstance(endpoint, dict):
            continue
        controller_name = _text(endpoint.get("controller"), "")
        if controller_name and controller_name in {name, stem}:
            matches.append(endpoint)
    return matches


def _controller_methods(controller: dict[str, Any]) -> list[str]:
    methods = []
    for method in _as_list(controller.get("methods", [])):
        methods.append(_text(method, "").strip())
    return [method for method in methods if method]


def _relationship_targets(model: dict[str, Any], source: str) -> list[str]:
    relations = model.get("relations", {}) or {}
    calls = _as_list(relations.get("calls", []))
    targets: list[str] = []
    for rel in calls:
        if not isinstance(rel, dict):
            continue
        if _text(rel.get("from"), "") == source:
            to = _text(rel.get("to"), "").strip()
            if to and to not in targets:
                targets.append(to)
    return targets


def _repository_entity_name(name: str) -> str:
    if name.endswith("Repository"):
        return name[: -len("Repository")] or name
    return name


def _project_summary(model: dict[str, Any]) -> list[str]:
    metadata = model.get("metadata", {}) or {}
    detection = _detection_metadata(model)
    language = detection.get("language", {}) or {}
    build_tool = detection.get("build_tool") or {}
    frameworks = detection.get("frameworks", []) or []

    lines = ["## 📋 Project Summary", ""]
    lines.append(f"- Language: {_text(language.get('name'), 'Unknown')}")
    lines.append(f"- Framework: {_join_detected_names(frameworks)}")
    lines.append(f"- Build Tool: {_text(build_tool.get('name'), 'Unknown') if isinstance(build_tool, dict) else 'Unknown'}")
    lines.append(f"- Total Files: {_unique_java_files(model)}")
    lines.append(f"- Analysis Date: {_text(metadata.get('generated_at'), 'Unknown')}")
    lines.append("")
    return lines


def _architecture_overview() -> list[str]:
    lines = ["## 🏗️ Architecture Overview", "", MERMAID_FENCE]
    lines.extend(
        [
            "graph LR",
            "    Repo[\"Repository\"] --> Scanner[\"Scanner\"]",
            "    Scanner --> Detector[\"Detector\"]",
            "    Detector --> Parser[\"Parser\"]",
            "    Parser --> Analyzer[\"Analyzer\"]",
            "    Analyzer --> ModelBuilder[\"ModelBuilder\"]",
            "    ModelBuilder --> ConfidenceScorer[\"ConfidenceScorer\"]",
            "    ConfidenceScorer --> FingerprintCalculator[\"FingerprintCalculator\"]",
            "    FingerprintCalculator --> Exporters[\"Exporters\"]",
        ]
    )
    lines.extend(["```", ""])
    return lines


def _render_details_block(title: str, items: list[str]) -> list[str]:
    lines = [title, ""]
    if not items:
        lines.extend(["_None_", ""])
        return lines
    for item in items:
        lines.append(f"- {item}")
    lines.append("")
    return lines


def _render_controller_details(model: dict[str, Any], controller: dict[str, Any]) -> list[str]:
    name = _text(controller.get("name"), "")
    annotations = [f"@{a}" for a in _as_list(controller.get("annotations", []))]
    methods = _controller_methods(controller)
    endpoints = _controller_endpoints(model, controller)

    lines = [f"#### {name}", ""]
    if annotations:
        lines.append("- Annotations: " + ", ".join(annotations))
    else:
        lines.append("- Annotations: _Not captured_")

    if endpoints:
        endpoint_text = ", ".join(
            f"{_text(ep.get('method'), '').strip()} {_text(ep.get('route'), '').strip()}".strip()
            for ep in endpoints
        )
        lines.append(f"- Endpoints: {endpoint_text}")
    else:
        lines.append("- Endpoints: _None_")

    if methods:
        lines.append("- Methods:")
        for method in methods:
            lines.append(f"  - {method}")
    else:
        lines.append("- Methods: _None_")
    lines.append("")
    return lines


def _render_controller_section(model: dict[str, Any], controllers: list[dict[str, Any]]) -> list[str]:
    lines = [f"### Controllers ({len(controllers)} found)", ""]
    if not controllers:
        lines.extend(["_None_", ""])
        return lines

    rows: list[list[str]] = []
    for controller in controllers:
        endpoints = _controller_endpoints(model, controller)
        endpoint_text = ", ".join(
            f"{_text(ep.get('method'), '').strip()} {_text(ep.get('route'), '').strip()}".strip()
            for ep in endpoints
        ) or "-"
        methods = ", ".join(_controller_methods(controller)) or "-"
        rows.append(
            [
                _text(controller.get("name"), ""),
                _text(controller.get("file"), ""),
                endpoint_text,
                methods,
                _percent(_confidence_for_kind("controller", controller)),
            ]
        )

    lines.append(_md_table(["Name", "File", "Endpoints", "Methods", "Confidence"], rows).rstrip())
    lines.append("")
    lines.append("Details:")
    lines.append("")
    for controller in controllers:
        lines.extend(_render_controller_details(model, controller))
    return lines


def _render_service_section(model: dict[str, Any], services: list[dict[str, Any]]) -> list[str]:
    lines = [f"### Services ({len(services)} found)", ""]
    if not services:
        lines.extend(["_None_", ""])
        return lines

    rows: list[list[str]] = []
    for service in services:
        name = _text(service.get("name"), "")
        relations = _relationship_targets(model, name)
        rows.append(
            [
                name,
                _text(service.get("file"), ""),
                ", ".join(_controller_methods(service)) or "-",
                f"Calls: {', '.join(relations)}" if relations else "-",
            ]
        )
    lines.append(_md_table(["Name", "File", "Methods", "Relationships"], rows).rstrip())
    lines.append("")
    return lines


def _render_repository_section(repositories: list[dict[str, Any]]) -> list[str]:
    lines = [f"### Repositories ({len(repositories)} found)", ""]
    if not repositories:
        lines.extend(["_None_", ""])
        return lines

    rows: list[list[str]] = []
    for repository in repositories:
        name = _text(repository.get("name"), "")
        rows.append([name, _text(repository.get("file"), ""), _repository_entity_name(name)])
    lines.append(_md_table(["Name", "File", "Entity"], rows).rstrip())
    lines.append("")
    return lines


def _render_dto_section(dtos: list[dict[str, Any]]) -> list[str]:
    lines = [f"### DTOs ({len(dtos)} found)", ""]
    if not dtos:
        lines.extend(["_None_", ""])
        return lines

    rows: list[list[str]] = []
    for dto in dtos:
        fields = dto.get("fields") or dto.get("members") or dto.get("attributes")
        if isinstance(fields, list):
            field_text = ", ".join(_text(field, "").strip() for field in fields if _text(field, "").strip())
        else:
            field_text = "Not captured in current model"
        rows.append([_text(dto.get("name"), ""), _text(dto.get("file"), ""), field_text or "-"])
    lines.append(_md_table(["Name", "File", "Fields"], rows).rstrip())
    lines.append("")
    return lines


def _render_event_section(events: list[dict[str, Any]]) -> list[str]:
    lines = [f"### Events ({len(events)} found)", ""]
    if not events:
        lines.extend(["_None_", ""])
        return lines

    rows: list[list[str]] = []
    for event in events:
        rows.append([
            _text(event.get("name"), ""),
            _text(event.get("file"), ""),
            ", ".join(_controller_methods(event)) or "-",
            _percent(_confidence_for_kind("event", event)),
        ])
    lines.append(_md_table(["Name", "File", "Methods", "Confidence"], rows).rstrip())
    lines.append("")
    return lines


def _render_components(model: dict[str, Any]) -> list[str]:
    entities = model.get("entities", {}) or {}
    controllers = list(entities.get("controllers", []) or [])
    services = list(entities.get("services", []) or [])
    repositories = list(entities.get("repositories", []) or [])
    dtos = list(entities.get("dtos", []) or [])
    events = list(entities.get("events", []) or [])

    lines = ["## 📊 Components", ""]
    lines.extend(_render_controller_section(model, controllers))
    lines.extend(_render_service_section(model, services))
    lines.extend(_render_repository_section(repositories))
    lines.extend(_render_dto_section(dtos))
    lines.extend(_render_event_section(events))
    return lines


def _render_relationships(model: dict[str, Any]) -> list[str]:
    lines = ["## 🔗 Relationships & Dependencies", "", "```mermaid"]
    lines.append(MermaidExporter().export(model).rstrip())
    lines.extend(["```", ""])

    relations = model.get("relations", {}) or {}
    calls = _as_list(relations.get("calls", []))
    dependencies = _as_list(relations.get("dependencies", []))

    if calls:
        for rel in calls:
            if not isinstance(rel, dict):
                continue
            src = _text(rel.get("from"), "")
            dst = _text(rel.get("to"), "")
            if src and dst:
                lines.append(f"- {src} → {dst}")
    else:
        lines.append("_No direct call relationships detected._")

    if dependencies:
        lines.append("")
        lines.append("Dependencies:")
        for dep in dependencies:
            lines.append(f"- {dep}")

    lines.append("")
    return lines


def _render_endpoints(model: dict[str, Any]) -> list[str]:
    endpoints = list(model.get("endpoints", []) or [])
    lines = ["## 📡 Endpoints", ""]
    if not endpoints:
        lines.extend(["_None_", ""])
        return lines

    for endpoint in endpoints:
        if not isinstance(endpoint, dict):
            continue
        method = _text(endpoint.get("method"), "").strip() or "UNKNOWN"
        route = _text(endpoint.get("route"), "").strip() or "/"
        controller = _text(endpoint.get("controller"), "") or "Unknown"
        returns = _text(endpoint.get("returns"), "Not captured")
        security = _text(endpoint.get("security"), "Not captured")

        lines.append(f"### {method} {route}")
        lines.append(f"- Controller: {controller}")
        lines.append(f"- Method: {_text(endpoint.get('method_name'), 'Not captured')}")
        lines.append(f"- Returns: {returns}")
        lines.append(f"- Security: {security}")
        lines.append("")

    return lines


def _render_data_flow() -> list[str]:
    lines = ["## 🔄 Data Flow", "", MERMAID_FENCE]
    lines.extend(
        [
            "graph LR",
            '    Request["Request"] --> Controller["Controller"]',
            '    Controller --> Service["Service"]',
            '    Service --> Repository["Repository"]',
            '    Repository --> Database["Database"]',
            '    Database --> Response["Response / DTOs"]',
            '    Response --> Client["Client"]',
        ]
    )
    lines.extend(["```", ""])

    lines.extend(
        [
            "1. Request arrives at the controller.",
            "2. Controller delegates to the service layer.",
            "3. Service calls the repository for persistence access.",
            "4. Repository reads or writes data in the database.",
            "5. Response is converted into DTOs and sent back to the client.",
            "",
        ]
    )
    return lines


def _render_configuration(model: dict[str, Any]) -> list[str]:
    metadata = model.get("metadata", {}) or {}
    detection = _detection_metadata(model)
    language = detection.get("language", {}) or {}
    build_tool = detection.get("build_tool") or {}
    frameworks = detection.get("frameworks", []) or []

    lines = ["## ⚙️ Configuration", ""]
    lines.append(f"- Build Tool: {_text(build_tool.get('name'), 'Unknown') if isinstance(build_tool, dict) else 'Unknown'}")
    lines.append(f"- Framework: {_join_detected_names(frameworks)}")
    lines.append(f"- Java Version: {_text(metadata.get('java_version'), 'Not detected')}")
    lines.append(f"- Language: {_text(language.get('name'), 'Unknown')}")
    dependencies = metadata.get("dependencies")
    if dependencies:
        lines.append(f"- Dependencies: {_join_detected_names(dependencies)}")
    else:
        lines.append("- Dependencies: Not captured in current model")
    lines.append("")
    return lines


def _render_getting_started(model: dict[str, Any]) -> list[str]:
    detection = _detection_metadata(model)
    build_tool = detection.get("build_tool") or {}
    build_tool_name = _text(build_tool.get("name"), "Unknown") if isinstance(build_tool, dict) else "Unknown"

    lines = ["## 🚀 Getting Started", "", "Prerequisites:"]
    lines.append("- Java 11+")
    if build_tool_name == "Maven":
        lines.append("- Maven 3.6+")
        lines.append("")
        lines.append(SETUP_LABEL)
        lines.append(BASH_FENCE)
        lines.append("mvn clean install")
        lines.append("mvn spring-boot:run")
        lines.append("```")
    elif build_tool_name == "Gradle":
        lines.append("- Gradle 7+")
        lines.append("")
        lines.append(SETUP_LABEL)
        lines.append(BASH_FENCE)
        lines.append("./gradlew build")
        lines.append("./gradlew bootRun")
        lines.append("```")
    else:
        lines.append("- Build tool detected by APKG")
        lines.append("")
        lines.append(SETUP_LABEL)
        lines.append(BASH_FENCE)
        lines.append("# Build with your project build tool")
        lines.append("```")
    lines.append("")
    return lines


def _render_statistics(model: dict[str, Any]) -> list[str]:
    entities = model.get("entities", {}) or {}
    controllers = _entity_count(entities, "controllers")
    services = _entity_count(entities, "services")
    repositories = _entity_count(entities, "repositories")
    dtos = _entity_count(entities, "dtos")
    events = _entity_count(entities, "events")
    endpoints = len(_as_list(model.get("endpoints", [])))
    code_lines = _code_line_count(model)

    lines = ["## 📈 Statistics", ""]
    lines.append(f"- Controllers: {controllers}")
    lines.append(f"- Services: {services}")
    lines.append(f"- Repositories: {repositories}")
    lines.append(f"- DTOs: {dtos}")
    lines.append(f"- Events: {events}")
    lines.append(f"- Endpoints: {endpoints}")
    lines.append(f"- Code Lines: {code_lines if code_lines else 'Not detected'}")
    lines.append("")
    return lines


def _render_confidence_scores(model: dict[str, Any]) -> list[str]:
    entities = model.get("entities", {}) or {}
    lines = ["## 🔐 Confidence Scores", ""]
    rows: list[list[str]] = []

    for kind, label in (
        ("controllers", "Controllers"),
        ("services", "Services"),
        ("repositories", "Repositories"),
        ("dtos", "DTOs"),
        ("events", "Events"),
    ):
        items = list(entities.get(kind, []) or [])
        if items:
            average = sum(_confidence_for_kind(kind[:-1] if kind.endswith("s") else kind, item) for item in items) / len(items)
            detail = {
                "controllers": "explicit @RestController",
                "services": "explicit @Service",
                "repositories": "explicit @Repository",
                "dtos": "naming conventions",
            }[kind]
            rows.append([label, _percent(average), detail])

    if rows:
        lines.append(_md_table(["Component", "Confidence", "Basis"], rows).rstrip())
    else:
        lines.append("_No confidence data available._")
    lines.append("")
    return lines


def _render_summary_header(model: dict[str, Any]) -> list[str]:
    lines = [f"# {_project_name(model)}", ""]
    lines.extend(_project_summary(model))
    return lines


def _project_display_name(model: dict[str, Any]) -> str:
    metadata = model.get("metadata", {}) or {}
    project_name = _text(metadata.get("project_name"), "").strip()
    if project_name:
        return project_name
    project_path = _text(metadata.get("project_path"), "").strip()
    if project_path:
        try:
            candidate = Path(project_path).name or Path(project_path).stem
            if candidate:
                return candidate
        except Exception:
            pass
    return _project_name(model)


def _generated_at_label(model: dict[str, Any]) -> str:
    metadata = model.get("metadata", {}) or {}
    generated_at = _text(metadata.get("generated_at"), "").strip()
    if generated_at:
        return generated_at
    return datetime.now(timezone.utc).isoformat()


def _analysis_duration_seconds(model: dict[str, Any]) -> float | None:
    metadata = model.get("metadata", {}) or {}
    candidates = [
        metadata.get("analysis_duration_seconds"),
        metadata.get("generation_time_seconds"),
    ]
    for candidate in candidates:
        if isinstance(candidate, (int, float)):
            return float(candidate)
    text_candidates = [metadata.get("analysis_duration"), metadata.get("generation_time")]
    for candidate in text_candidates:
        if candidate is None:
            continue
        try:
            text = str(candidate).strip().rstrip("s")
            return float(text)
        except ValueError:
            continue
    return None


def _format_duration(seconds: float | None) -> str:
    if seconds is None:
        return "Not captured"
    return f"{seconds:.2f}s"


def _sequence_section_lines() -> list[str]:
    return ["```mermaid", "sequenceDiagram", "    actor Client", "    participant Controller", "    participant Service", "    participant Repository", "    participant Database", "", "    Client->>Controller: request", "    Controller->>Service: delegate()", "    Service->>Repository: query/persist", "    Repository->>Database: CRUD", "    Database-->>Repository: rows", "    Repository-->>Service: result", "    Service-->>Controller: DTOs", "    Controller-->>Client: response", "```"]


def _analysis_confidence(model: dict[str, Any]) -> int:
    entities = model.get("entities", {}) or {}
    scores: list[float] = []

    def add_scores(kind: str, base: float, fallback: float) -> None:
        for item in _as_list(entities.get(kind, [])):
            annotations = _as_list(item.get("annotations", []))
            score = base if annotations else fallback
            scores.append(score)

    add_scores("controllers", 0.95, 0.80)
    add_scores("services", 0.95, 0.80)
    add_scores("repositories", 0.95, 0.80)

    for item in _as_list(entities.get("dtos", [])):
        name = _text(item.get("name"), "")
        scores.append(0.90 if name.endswith(("DTO", "Dto")) else 0.80)

    for endpoint in _as_list(model.get("endpoints", [])):
        route = _text(endpoint.get("route"), "")
        scores.append(0.95 if route else 0.50)

    if not scores:
        return 0
    return round(sum(scores) / len(scores) * 100)


def _common_route_prefix(routes: list[str]) -> str:
    cleaned = [r.strip() for r in routes if r and r.strip()]
    if not cleaned:
        return ""
    segments = [route.strip("/").split("/") for route in cleaned]
    prefix = segments[0]
    for candidate in segments[1:]:
        limit = min(len(prefix), len(candidate))
        index = 0
        while index < limit and prefix[index] == candidate[index]:
            index += 1
        prefix = prefix[:index]
        if not prefix:
            break
    return "/" + "/".join(prefix) if prefix else ""


def _controller_endpoint_rows(controller: dict[str, Any], endpoints: list[dict[str, Any]]) -> list[dict[str, str]]:
    method_names = _controller_methods(controller)
    rows: list[dict[str, str]] = []
    for index, endpoint in enumerate(endpoints):
        rows.append(
            {
                "method_name": method_names[index] if index < len(method_names) else "Not captured",
                "http": _text(endpoint.get("method"), "UNKNOWN").strip() or "UNKNOWN",
                "path": _text(endpoint.get("route"), "").strip() or "/",
                "returns": _text(endpoint.get("returns"), "Not captured"),
                "auth": _text(endpoint.get("auth"), _text(endpoint.get("security"), "Not captured")),
            }
        )
    return rows


def _relationship_sources(model: dict[str, Any], target: str) -> list[str]:
    relations = model.get("relations", {}) or {}
    calls = _as_list(relations.get("calls", []))
    sources: list[str] = []
    for rel in calls:
        if not isinstance(rel, dict):
            continue
        if _text(rel.get("to"), "") == target:
            source = _text(rel.get("from"), "").strip()
            if source and source not in sources:
                sources.append(source)
    return sources


def _endpoint_method_label(controller: dict[str, Any], endpoint: dict[str, Any], index: int) -> str:
    method_names = _controller_methods(controller)
    method_name = method_names[index] if index < len(method_names) else "Not captured"
    http = _text(endpoint.get("method"), "UNKNOWN").strip() or "UNKNOWN"
    path = _text(endpoint.get("route"), "").strip() or "/"
    return f"{method_name}() → {http} {path}" if method_name != "Not captured" else f"{http} {path}"


def _advanced_metrics_section(model: dict[str, Any]) -> list[str]:
    """Genera sección de métricas avanzadas (cohesión y acoplamiento)."""
    lines = ["## 📐 Advanced Quality Metrics", ""]
    lines.append("This section presents advanced code quality metrics measuring internal cohesion and coupling.")
    lines.append("")
    
    # Get classes with metrics
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    
    classes_with_metrics = []
    for cls in classes:
        if not isinstance(cls, dict):
            continue
        
        cohesion = cls.get("cohesion_metrics", {})
        coupling = cls.get("coupling_metrics", {})
        
        if cohesion or coupling:
            classes_with_metrics.append({
                "name": cls.get("name", "Unknown"),
                "kind": cls.get("kind", "component"),
                "cohesion": cohesion,
                "coupling": coupling
            })
    
    if not classes_with_metrics:
        lines.append("*No advanced metrics available. Run analysis with metrics enabled.*")
        lines.append("")
        return lines
    
    # Metrics explanation
    lines.append("### Metrics Glossary")
    lines.append("")
    lines.append("- **LCOM4**: Lack of Cohesion in Methods 4. Number of disconnected method groups. Ideal: 1")
    lines.append("- **TCC**: Tight Class Cohesion. Percentage of method pairs sharing field access. Ideal: > 0.5")
    lines.append("- **Fan-in**: Number of classes depending on this class (stability)")
    lines.append("- **Fan-out**: Number of classes this class depends on (instability)")
    lines.append("- **Instability**: I = Fan-out / (Fan-in + Fan-out). Range: 0-1 (0=stable, 1=unstable)")
    lines.append("")
    
    # Cohesion metrics table
    lines.append("### Cohesion Metrics")
    lines.append("")
    
    cohesion_rows = []
    for cls_data in classes_with_metrics[:20]:  # Top 20
        cohesion = cls_data.get("cohesion", {})
        if cohesion:
            cohesion_rows.append([
                cls_data["name"],
                cls_data["kind"],
                str(cohesion.get("lcom4", "N/A")),
                f"{cohesion.get('tcc', 0):.3f}",
                cohesion.get("cohesion_level", "unknown")
            ])
    
    if cohesion_rows:
        lines.append(_md_table(
            ["Component", "Type", "LCOM4", "TCC", "Level"],
            cohesion_rows
        ).rstrip())
        lines.append("")
    
    # Coupling metrics table
    lines.append("### Coupling Metrics")
    lines.append("")
    
    coupling_rows = []
    for cls_data in classes_with_metrics[:20]:
        coupling = cls_data.get("coupling", {})
        if coupling:
            coupling_rows.append([
                cls_data["name"],
                str(coupling.get("fan_in", "N/A")),
                str(coupling.get("fan_out", "N/A")),
                f"{coupling.get('instability', 0):.3f}",
                coupling.get("stability_level", "unknown")
            ])
    
    if coupling_rows:
        lines.append(_md_table(
            ["Component", "Fan-in", "Fan-out", "Instability", "Stability"],
            coupling_rows
        ).rstrip())
        lines.append("")
    
    # Main Sequence analysis
    lines.append("### Main Sequence Analysis")
    lines.append("")
    lines.append("The Main Sequence is the ideal line where Abstractness + Instability = 1. Components close to this line are well-balanced.")
    lines.append("")
    
    distance_rows = []
    for cls_data in classes_with_metrics[:15]:
        coupling = cls_data.get("coupling", {})
        if coupling and "abstractness" in coupling:
            distance = coupling.get("distance_from_main", 0)
            status = "✓ Well balanced" if distance < 0.3 else "⚠ Review" if distance < 0.6 else "❌ Critical"
            
            distance_rows.append([
                cls_data["name"],
                f"{coupling.get('abstractness', 0):.3f}",
                f"{coupling.get('instability', 0):.3f}",
                f"{distance:.3f}",
                status
            ])
    
    if distance_rows:
        lines.append(_md_table(
            ["Component", "Abstractness", "Instability", "Distance", "Status"],
            distance_rows
        ).rstrip())
        lines.append("")
    
    return lines


def _readme_sections(model: dict[str, Any]) -> list[list[str]]:
    summary = _summary(model)
    entities = model.get("entities", {}) or {}
    controllers = list(entities.get("controllers", []) or [])
    services = list(entities.get("services", []) or [])
    repositories = list(entities.get("repositories", []) or [])
    dtos = list(entities.get("dtos", []) or [])
    endpoints = list(model.get("endpoints", []) or [])
    events = list(entities.get("events", []) or [])

    sections: list[list[str]] = []

    sections.append([f"# {_project_display_name(model)} - Architecture Analysis", "", f"**Generated by APKG v{APKG_VERSION} on {_generated_at_label(model)}**"])

    executive_rows = [
        ["**Language**", _text((_detection_metadata(model).get("language") or {}).get("name"), "Unknown")],
        ["**Framework**", _join_detected_names((_detection_metadata(model).get("frameworks") or []), "Unknown")],
        ["**Build Tool**", _text(((_detection_metadata(model).get("build_tool") or {}) if isinstance((_detection_metadata(model).get("build_tool") or {}), dict) else {}).get("name"), "Unknown")],
        ["**Total Files Analyzed**", str(_unique_java_files(model))],
        ["**Controllers Found**", str(len(controllers))],
        ["**Services Found**", str(len(services))],
        ["**Repositories Found**", str(len(repositories))],
        ["**Events Found**", str(len(events))],
        ["**Total Endpoints**", str(len(endpoints))],
        ["**Analysis Confidence**", f"{_analysis_confidence(model)}%"],
        ["**Generation Time**", _format_duration(_analysis_duration_seconds(model))],
    ]
    sections.append(["## 📋 Executive Summary", "", _md_table(["Attribute", "Value"], executive_rows).rstrip()])

    diagram_lines = ["## 🏗️ Architecture Overview", "", "### System Diagram", "", MERMAID_FENCE]
    diagram_lines.extend(
        [
            "graph LR",
            '    Client["👤 Client"]',
            '    LB["⚖️ Load Balancer"]',
            '',
            '    subgraph Controllers["Controllers Layer"]',
        ]
    )
    for controller in controllers or [{"name": "Controller"}]:
        diagram_lines.append(f'        {"".join(ch if ch.isalnum() else "_" for ch in _text(controller.get("name"), "Controller"))}["{_text(controller.get("name"), "Controller")}"]')
    diagram_lines.extend(['    end', '', '    subgraph Services["Services Layer"]'])
    for service in services or [{"name": "Service"}]:
        diagram_lines.append(f'        {"".join(ch if ch.isalnum() else "_" for ch in _text(service.get("name"), "Service"))}["{_text(service.get("name"), "Service")}"]')
    diagram_lines.extend(['    end', '', '    subgraph Repositories["Data Layer"]'])
    for repository in repositories or [{"name": "Repository"}]:
        diagram_lines.append(f'        {"".join(ch if ch.isalnum() else "_" for ch in _text(repository.get("name"), "Repository"))}["{_text(repository.get("name"), "Repository")}"]')
    diagram_lines.extend(['    end', '', '    DB[("🗄️ Database")]', '    Cache[("⚡ Cache")]', '', '    Client --> LB'])
    for controller in controllers or [{"name": "Controller"}]:
        diagram_lines.append(f'    LB --> {"".join(ch if ch.isalnum() else "_" for ch in _text(controller.get("name"), "Controller"))}')
    relationships = model.get("relations", {}) or {}
    call_map: dict[str, list[str]] = {}
    for rel in _as_list(relationships.get("calls", [])):
        if not isinstance(rel, dict):
            continue
        call_map.setdefault(_text(rel.get("from"), ""), []).append(_text(rel.get("to"), ""))
    for controller in controllers:
        controller_name = _text(controller.get("name"), "")
        controller_node = "".join(ch if ch.isalnum() else "_" for ch in controller_name)
        for target in call_map.get(controller_name, []):
            diagram_lines.append(f'    {controller_node} --> {"".join(ch if ch.isalnum() else "_" for ch in target)}')
    for service in services:
        service_name = _text(service.get("name"), "")
        service_node = "".join(ch if ch.isalnum() else "_" for ch in service_name)
        targets = call_map.get(service_name, [])
        if not targets and repositories:
            repo_name = _text(repositories[0].get("name"), "")
            targets = [repo_name]
        for target in targets:
            diagram_lines.append(f'    {service_node} --> {"".join(ch if ch.isalnum() else "_" for ch in target)}')
        diagram_lines.append(f'    {service_node} -.-> Cache')
    for repository in repositories:
        repository_node = "".join(ch if ch.isalnum() else "_" for ch in _text(repository.get("name"), "Repository"))
        diagram_lines.append(f'    {repository_node} --> DB')
    diagram_lines.extend(['    style Client fill:#e3f2fd', '    style LB fill:#fff3e0'])
    diagram_lines.extend([f'    style {"".join(ch if ch.isalnum() else "_" for ch in _text(controller.get("name"), "Controller"))} fill:#f3e5f5' for controller in controllers])
    diagram_lines.extend([f'    style {"".join(ch if ch.isalnum() else "_" for ch in _text(service.get("name"), "Service"))} fill:#e8f5e9' for service in services])
    diagram_lines.extend([f'    style {"".join(ch if ch.isalnum() else "_" for ch in _text(repository.get("name"), "Repository"))} fill:#fce4ec' for repository in repositories])
    diagram_lines.extend(['    style DB fill:#fff9c4', '    style Cache fill:#ffccbc', '```'])
    sections.append(diagram_lines)

    architecture_summary = summary.get("architecture", {}) or {}
    score = architecture_summary.get("score", {}) or {}
    insights = architecture_summary.get("insights", []) or []
    score_rows = [
        ["Overall", str(score.get("overall", "—"))],
        ["Severity", _text(score.get("severity"), "—")],
        ["Coupling", str((score.get("subscores", {}) or {}).get("coupling", "—"))],
        ["Modularity", str((score.get("subscores", {}) or {}).get("modularity", "—"))],
        ["Complexity", str((score.get("subscores", {}) or {}).get("complexity", "—"))],
        ["Layering", str((score.get("subscores", {}) or {}).get("layering", "—"))],
    ]
    insight_rows = [
        [
            _text(item.get("kind"), "hallazgo"),
            _text(item.get("subject"), "Desconocido"),
            _text(item.get("message"), ""),
        ]
        for item in insights
        if isinstance(item, dict)
    ]
    if not insight_rows:
        insight_rows = [["información", "sin insights", "No se generaron hallazgos adicionales."]]
    sections.append([
        "## 🧭 Architectural Score",
        "",
        _md_table(["Signal", "Value"], score_rows).rstrip(),
        "",
        "## 💡 Insights",
        "",
        _md_table(["Type", "Subject", "Message"], insight_rows).rstrip(),
    ])

    sections.append(["## 🎯 Components Overview", "", f"**{len(controllers)} Controllers | {len(services)} Services | {len(repositories)} Repositories | {len(dtos)} DTOs | {len(events)} Events**"])

    controller_rows = []
    for controller in controllers:
        ctrl_endpoints = _controller_endpoint_rows(controller, [ep for ep in endpoints if _text(ep.get("controller"), "") in {_text(controller.get("name"), ""), Path(_text(controller.get("file"), "")).stem}])
        endpoint_text = ", ".join(f"{row['http']} {row['path']}" for row in ctrl_endpoints) or "-"
        methods_text = ", ".join(_controller_methods(controller)) or "-"
        controller_rows.append([
            _text(controller.get("name"), ""),
            _text(controller.get("file"), ""),
            endpoint_text,
            methods_text,
            _percent(0.95 if _as_list(controller.get("annotations", [])) else 0.80),
        ])
    controller_section = [f"## 🔴 Controllers ({len(controllers)} Total)", ""]
    if controller_rows:
        controller_section.append(_md_table(["Name", "File", "Endpoints", "Methods", "Confidence"], controller_rows).rstrip())
        controller_section.append("")
    for controller in controllers:
        controller_name = _text(controller.get("name"), "Unknown")
        controller_endpoints = [ep for ep in endpoints if _text(ep.get("controller"), "") in {controller_name, Path(_text(controller.get("file"), "")).stem}]
        controller_section.extend([f"### {controller_name}", "", f"**File**: {_text(controller.get('file'), 'Unknown')} (Line: {_text(controller.get('line'), 'N/A')})", f"**Annotation**: {', '.join('@' + a for a in _as_list(controller.get('annotations', []))) or 'Not captured'}", f"**Base Path**: {_common_route_prefix([_text(ep.get('route'), '') for ep in controller_endpoints]) or 'Not captured'}", f"**Confidence**: {_percent(0.95 if _as_list(controller.get('annotations', [])) else 0.80)}", "", "**Endpoints**:"])
        if controller_endpoints:
            endpoint_rows = []
            mapped_rows = _controller_endpoint_rows(controller, controller_endpoints)
            for row in mapped_rows:
                endpoint_rows.append([row["method_name"], row["path"], row["http"], row["returns"], row["auth"]])
            controller_section.append(_md_table(["Method", "Path", "HTTP", "Returns", "Auth"], endpoint_rows).rstrip())
        else:
            controller_section.append("_Not captured_")
        controller_section.extend(["", "**Methods**:"])
        method_lines = []
        mapped_rows = _controller_endpoint_rows(controller, controller_endpoints)
        for idx, method_name in enumerate(_controller_methods(controller)):
            if idx < len(mapped_rows):
                row = mapped_rows[idx]
                method_lines.append(f"- {method_name}() → {row['http']} {row['path']}")
            else:
                method_lines.append(f"- {method_name}()")
        controller_section.extend(method_lines or ["- _None_"])
        controller_section.extend(["", "**Relationships**:"])
        targets = _relationship_targets(model, controller_name)
        if targets:
            controller_section.extend([f"- Calls → {target}" for target in targets])
        else:
            controller_section.append("- _Not captured_")
        controller_section.extend(["", "---", ""])
    sections.append(controller_section)

    service_rows = []
    service_section = [f"## 🟢 Services ({len(services)} Total)", ""]
    for service in services:
        name = _text(service.get("name"), "")
        service_rows.append([
            name,
            _text(service.get("file"), ""),
            str(len(_controller_methods(service))) if _controller_methods(service) else "0",
            ", ".join(_relationship_targets(model, name)) or "-",
        ])
    if service_rows:
        service_section.append(_md_table(["Name", "File", "Methods", "Relationships"], service_rows).rstrip())
        service_section.append("")
    for service in services:
        name = _text(service.get("name"), "Unknown")
        methods = _controller_methods(service)
        service_section.extend([f"### {name}", "", f"**File**: {_text(service.get('file'), 'Unknown')} (Line: {_text(service.get('line'), 'N/A')})", f"**Annotation**: {', '.join('@' + a for a in _as_list(service.get('annotations', []))) or 'Not captured'}", f"**Confidence**: {_percent(0.95 if _as_list(service.get('annotations', [])) else 0.80)}", "", "**Public Methods**:"])
        if methods:
            service_section.extend([f"- {method}()" for method in methods])
        else:
            service_section.append("- _None_")
        service_section.extend(["", "**Dependencies**:"])
        dependencies = _relationship_targets(model, name)
        if dependencies:
            service_section.extend([f"- Calls: {', '.join(dependencies)}"])
        else:
            service_section.append("- _Not captured_")
        service_section.extend(["", "**Used By**:"])
        used_by = _relationship_sources(model, name)
        if used_by:
            service_section.extend([f"- {item}" for item in used_by])
        else:
            service_section.append("- _Not captured_")
        service_section.extend(["", "---", ""])
    sections.append(service_section)

    repository_rows = []
    repository_section = [f"## 🔵 Repositories ({len(repositories)} Total)", ""]
    for repository in repositories:
        name = _text(repository.get("name"), "")
        repository_rows.append([
            name,
            _text(repository.get("file"), ""),
            _repository_entity_name(name),
        ])
    if repository_rows:
        repository_section.append(_md_table(["Name", "File", "Entity"], repository_rows).rstrip())
        repository_section.append("")
    for repository in repositories:
        name = _text(repository.get("name"), "Unknown")
        repository_section.extend([f"### {name}", "", f"**File**: {_text(repository.get('file'), 'Unknown')} (Line: {_text(repository.get('line'), 'N/A')})", f"**Extends**: JpaRepository<{_repository_entity_name(name)}, Long>" if name.endswith("Repository") else "**Extends**: Not captured", f"**Confidence**: {_percent(0.95 if _as_list(repository.get('annotations', [])) else 0.80)}", "", "**Custom Methods**:"])
        methods = _controller_methods(repository)
        repository_section.extend([f"- {method}()" for method in methods] if methods else ["- _None_"])
        repository_section.extend(["", "**Relationships**:"])
        used_by = _relationship_sources(model, name)
        repository_section.extend([f"- Used By → {item}" for item in used_by] if used_by else ["- _Not captured_"])
        repository_section.extend(["", "---", ""])
    sections.append(repository_section)

    dto_rows = []
    dto_section = [f"## 🟣 DTOs ({len(dtos)} Total)", ""]
    for dto in dtos:
        dto_rows.append([
            _text(dto.get("name"), ""),
            _text(dto.get("file"), ""),
            "Not captured in current model",
        ])
    if dto_rows:
        dto_section.append(_md_table(["Name", "File", "Fields"], dto_rows).rstrip())
        dto_section.append("")
    sections.append(dto_section)

    relationship_lines = ["## 🔗 Entity Relationships", "", "The following diagrams summarize the application model from different perspectives.", ""]
    for diagram in MermaidExporter()._generate_mermaid_diagrams(model):
        relationship_lines.extend(diagram)
    relations = _as_list((model.get("relations", {}) or {}).get("calls", []))
    relationship_lines.extend(["### Runtime Relationships", ""])
    if relations:
        for rel in relations:
            if isinstance(rel, dict):
                source = _text(rel.get("from"), "")
                target = _text(rel.get("to"), "")
                if source and target:
                    relationship_lines.append(f"- {source} → {target}")
    else:
        relationship_lines.append("_No relationships detected._")
    relationship_lines.append("")
    sections.append(relationship_lines)

    endpoint_section = ["## 📡 API Endpoints - Complete List", ""]
    if endpoints:
        endpoint_rows = []
        for endpoint in endpoints:
            if not isinstance(endpoint, dict):
                continue
            endpoint_rows.append([
                _text(endpoint.get("method"), "UNKNOWN"),
                _text(endpoint.get("route"), "/"),
                _text(endpoint.get("controller"), "Unknown"),
                _text(endpoint.get("method_name"), "Not captured"),
                _text(endpoint.get("returns"), "Not captured"),
                _text(endpoint.get("auth"), _text(endpoint.get("security"), "Not captured")),
            ])
        endpoint_section.append(_md_table(["HTTP", "Path", "Controller", "Method", "Returns", "Auth"], endpoint_rows).rstrip())
        endpoint_section.append("")
        for endpoint in endpoints:
            if not isinstance(endpoint, dict):
                continue
            route = _text(endpoint.get("route"), "/")
            http = _text(endpoint.get("method"), "UNKNOWN")
            endpoint_section.extend([f"### {http} {route}", "", f"- Controller: {_text(endpoint.get('controller'), 'Unknown')}", f"- Method: {_text(endpoint.get('method_name'), 'Not captured')}", f"- Returns: {_text(endpoint.get('returns'), 'Not captured')}", f"- Security: {_text(endpoint.get('auth'), _text(endpoint.get('security'), 'Not captured'))}", ""])
    else:
        endpoint_section.extend(["_None_", ""])
    sections.append(endpoint_section)

    first_controller = _text(controllers[0].get("name"), "Controller") if controllers else "Controller"
    first_service = _text(services[0].get("name"), "Service") if services else "Service"
    first_repository = _text(repositories[0].get("name"), "Repository") if repositories else "Repository"
    flow_lines = ["## 🔄 Data Flow - Main Use Cases", "", "### Request Lifecycle", "", "```mermaid", "sequenceDiagram", "    actor Client", f"    participant {''.join(ch if ch.isalnum() else '_' for ch in first_controller)} as {first_controller}", f"    participant {''.join(ch if ch.isalnum() else '_' for ch in first_service)} as {first_service}", f"    participant {''.join(ch if ch.isalnum() else '_' for ch in first_repository)} as {first_repository}", "    participant DB as Database", "", f"    Client->>{''.join(ch if ch.isalnum() else '_' for ch in first_controller)}: request", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_controller)}->>{''.join(ch if ch.isalnum() else '_' for ch in first_service)}: service call", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_service)}->>{''.join(ch if ch.isalnum() else '_' for ch in first_repository)}: repository call", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_repository)}->>DB: persistence", f"    DB-->>{''.join(ch if ch.isalnum() else '_' for ch in first_repository)}: result", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_repository)}-->>{''.join(ch if ch.isalnum() else '_' for ch in first_service)}: entity/rows", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_service)}-->>{''.join(ch if ch.isalnum() else '_' for ch in first_controller)}: DTO", f"    {''.join(ch if ch.isalnum() else '_' for ch in first_controller)}-->>Client: response", "```", "", "1. Request arrives at the controller.", "2. Controller delegates to the service layer.", "3. Service calls the repository.", "4. Repository reads or writes data in the database.", "5. Response is transformed into DTOs and returned to the client.", ""]
    sections.append(flow_lines)

    detection = _detection_metadata(model)
    build_tool = detection.get("build_tool") or {}
    tech_rows = [
        ["Framework", _join_detected_names(detection.get("frameworks", []), "Unknown")],
        ["Language", _text((detection.get("language") or {}).get("name"), "Unknown")],
        ["Build Tool", _text(build_tool.get("name"), "Unknown") if isinstance(build_tool, dict) else "Unknown"],
        ["Java Version", _text((model.get("metadata", {}) or {}).get("java_version"), "Not detected")],
        ["Dependencies", _text((model.get("metadata", {}) or {}).get("dependencies"), "Not captured in current model")],
    ]
    sections.append(["## ⚙️ Technology Stack", "", _md_table(["Layer", "Technology"], tech_rows).rstrip()])

    getting_started = ["## 🚀 Getting Started", "", "Prerequisites:", "- Java 11+", "- Maven 3.6+" if _text(build_tool.get("name"), "") == "Maven" else "- Gradle 7+" if _text(build_tool.get("name"), "") == "Gradle" else "- Build tool detected by APKG", "", "Setup:", BASH_FENCE]
    if _text(build_tool.get("name"), "") == "Maven":
        getting_started.extend(["mvn clean install", "mvn spring-boot:run"])
    elif _text(build_tool.get("name"), "") == "Gradle":
        getting_started.extend(["./gradlew build", "./gradlew bootRun"])
    else:
        getting_started.append("# Build with your project build tool")
    getting_started.extend(["```", ""])
    sections.append(getting_started)

    code_lines = _code_line_count(model)
    statistics = ["## 📊 Code Statistics", "", _md_table(["Metric", "Count"], [["Controllers", str(len(controllers))], ["Services", str(len(services))], ["Repositories", str(len(repositories))], ["DTOs", str(len(dtos))], ["Endpoints", str(len(endpoints))], ["Code Lines", str(code_lines) if code_lines else "Not detected"]]).rstrip()]
    sections.append(statistics)

    # Add advanced metrics section
    sections.append(_advanced_metrics_section(model))

    security_lines = ["## 🔐 Security & Authentication", "", _md_table(["Aspect", "Value"], [["Authentication Method", "Not captured in current model"], ["Authorization Levels", "Not captured in current model"], ["Protected Endpoints", "POST/PUT/DELETE endpoints should be reviewed manually"], ["Token Format", "Not captured in current model"], ["Token Expiry", "Not captured in current model"]]).rstrip(), ""]
    sections.append(security_lines)

    performance_rows = []
    duration = _analysis_duration_seconds(model)
    total_files = _unique_java_files(model)
    if duration is not None:
        throughput = f"{(total_files / duration):.1f} files/s" if total_files and duration > 0 else "Not captured"
        performance_rows.append(["Analysis Duration", _format_duration(duration)])
        performance_rows.append(["Throughput", throughput])
    performance_rows.extend([["Repository Limit", "5K files (soft cap)"], ["Parser Memory", "ASTs are the most memory-intensive stage"], ["Caching", "Scanner results, parsed ASTs, and validated model reused when available"]])
    sections.append(["## 📈 Performance Metrics", "", _md_table(["Metric", "Value"], performance_rows).rstrip()])

    issues_lines = ["## ⚠️ Known Issues & Limitations", "", "- Endpoint return types and security metadata are not always available in the current static model.", "- DTO field extraction is limited by parser output and may appear as not captured.", "- Large repositories are capped at 5K files in the current pipeline configuration.", "- Performance numbers depend on repository size and local I/O speed.", ""]
    sections.append(issues_lines)

    support_lines = ["## 📞 Support & Contacts", "", "- Documentation: [docs/](docs/)", "- Architecture reference: [docs/architecture.md](docs/architecture.md)", "- Contribution guide: [CONTRIBUTING.md](CONTRIBUTING.md)", "- Issues: Use the repository issue tracker", ""]
    sections.append(support_lines)

    generated_lines = ["## 📝 Generated by APKG", "", f"**Tool**: APKG v{APKG_VERSION}", f"**Generation Date**: {_generated_at_label(model)}", f"**Analysis Duration**: {_format_duration(_analysis_duration_seconds(model))}", f"**Confidence Score**: {_analysis_confidence(model)}%", "", "For more details, see:", "- architecture.md", "- model.json", "- analysis_report.json", ""]
    sections.append(generated_lines)

    return sections


@dataclass(frozen=True, slots=True)
class MarkdownExporter:
    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = []
        sections = _readme_sections(model)
        for index, section in enumerate(sections):
            if index:
                lines.extend(["", "---", ""])
            lines.extend(section)
        return "\n".join(lines).rstrip() + "\n"
