"""
Architecture Doctor V2 - Diagnostic engine with enriched findings.

Extiende el ArchitectureValidator con nuevas categorías:
- Complexity Risk
- Dependency Risk
- Layer Violations (enhanced)
- Context Violations
- Dead Code
- Change Risk

Cada finding incluye: categoría, evidencia, impacto, prioridad,
recomendación y componentes afectados.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class FindingCategory(Enum):
    COMPLEXITY_RISK = "complexity_risk"
    DEPENDENCY_RISK = "dependency_risk"
    LAYER_VIOLATION = "layer_violation"
    CONTEXT_VIOLATION = "context_violation"
    DEAD_CODE = "dead_code"
    CHANGE_RISK = "change_risk"


def _extract_numeric_complexity(val: Any) -> float:
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, dict):
        return float(
            val.get("total_complexity", 0)
            or val.get("average_complexity", 0)
            or val.get("cyclomatic", 0)
            or 0
        )
    return 0.0


def _extract_numeric_coupling(val: Any) -> float:
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, dict):
        return float(
            val.get("coupling", 0)
            or (val.get("fan_in", 0) or 0) + (val.get("fan_out", 0) or 0)
            or 0
        )
    return 0.0


class FindingPriority(Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"


@dataclass
class FindingEvidence:
    source: str
    detail: str
    metrics: dict[str, Any] = field(default_factory=dict)
    line_numbers: list[int] | None = None
    file_path: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "detail": self.detail,
            "metrics": self.metrics,
            "line_numbers": self.line_numbers,
            "file_path": self.file_path,
        }


@dataclass
class ArchitectureFinding:
    category: FindingCategory
    priority: FindingPriority
    title: str
    description: str
    impact: str
    recommendation: str
    affected_components: list[str] = field(default_factory=list)
    evidence: list[FindingEvidence] = field(default_factory=list)
    context: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "category": self.category.value,
            "priority": self.priority.value,
            "title": self.title,
            "description": self.description,
            "impact": self.impact,
            "recommendation": self.recommendation,
            "affected_components": self.affected_components,
            "evidence": [e.to_dict() for e in self.evidence],
            "context": self.context,
        }


class ArchitectureDoctorV2:
    """
    Motor de diagnóstico arquitectónico V2.

    Analiza el modelo completo y produce findings enriquecidos
    con evidencia, impacto y recomendaciones accionables.
    """

    # Thresholds configurables
    THRESHOLDS = {
        "god_class_complexity": 50,
        "god_class_methods": 15,
        "large_service_methods": 20,
        "excessive_method_complexity": 15,
        "high_coupling": 10,
        "dependency_chain_length": 5,
        "dead_class_threshold": 0,  # No dependencies at all
    }

    def __init__(self, model: dict[str, Any]):
        self.model = model
        self.findings: list[ArchitectureFinding] = []

    def diagnose(self) -> list[ArchitectureFinding]:
        self.findings = []
        self._detect_complexity_risks()
        self._detect_dependency_risks()
        self._detect_layer_violations()
        self._detect_context_violations()
        self._detect_dead_code()
        self._detect_change_risks()
        self.findings.sort(
            key=lambda f: [
                "critical", "high", "medium", "low", "info"
            ].index(f.priority.value)
        )
        return self.findings

    # ─── Complexity Risk ────────────────────────────────────

    def _detect_complexity_risks(self) -> None:
        entities = self.model.get("entities", {})
        for category in ["controllers", "services", "repositories"]:
            for ent in entities.get(category, []):
                name = ent.get("name", "Unknown")
                methods = ent.get("methods", []) or []
                if isinstance(methods, int):
                    methods = []
                complexity = _extract_numeric_complexity(ent.get("complexity", 0))

                if complexity >= self.THRESHOLDS["god_class_complexity"]:
                    self.findings.append(ArchitectureFinding(
                        category=FindingCategory.COMPLEXITY_RISK,
                        priority=FindingPriority.HIGH,
                        title=f"God Class: {name}",
                        description=(
                            f"{name} tiene una complejidad de {complexity}, "
                            f"superando el umbral de {self.THRESHOLDS['god_class_complexity']}."
                        ),
                        impact=(
                            "Clases con alta complejidad son difíciles de entender, "
                            "probar y mantener. Aumentan el riesgo de defectos."
                        ),
                        recommendation=(
                            f"Dividir {name} en múltiples clases más pequeñas y "
                            "especializadas siguiendo el Principio de Responsabilidad Única."
                        ),
                        affected_components=[name],
                        evidence=[FindingEvidence(
                            source=f"{name} ({category})",
                            detail=f"Complexity score: {complexity}",
                            metrics={"complexity": complexity, "threshold": self.THRESHOLDS["god_class_complexity"]},
                        )],
                    ))

                if len(methods) >= self.THRESHOLDS["large_service_methods"]:
                    self.findings.append(ArchitectureFinding(
                        category=FindingCategory.COMPLEXITY_RISK,
                        priority=FindingPriority.MEDIUM,
                        title=f"Large Service: {name}",
                        description=(
                            f"{name} tiene {len(methods)} métodos, "
                            f"excediendo el umbral de {self.THRESHOLDS['large_service_methods']}."
                        ),
                        impact="Servicios grandes tienden a acumular múltiples responsabilidades.",
                        recommendation=f"Extraer grupos de métodos relacionados en servicios separados.",
                        affected_components=[name],
                        evidence=[FindingEvidence(
                            source=f"{name} ({category})",
                            detail=f"{len(methods)} métodos",
                            metrics={"method_count": len(methods)},
                        )],
                    ))

                for method in methods[:20]:
                    m_complexity = 0
                    m_name = ""
                    if isinstance(method, dict):
                        m_complexity = _extract_numeric_complexity(method.get("complexity", 0))
                        m_name = method.get("name", "unknown")
                    if m_complexity >= self.THRESHOLDS["excessive_method_complexity"]:
                        self.findings.append(ArchitectureFinding(
                            category=FindingCategory.COMPLEXITY_RISK,
                            priority=FindingPriority.MEDIUM,
                            title=f"Excessive Method Complexity: {name}.{m_name}",
                            description=f"Complejidad de {m_complexity} en {name}.{m_name}.",
                            impact="Métodos muy complejos son difíciles de probar y mantener.",
                            recommendation="Extraer sub-métodos para reducir la complejidad ciclomática.",
                            affected_components=[name],
                            evidence=[FindingEvidence(
                                source=f"{name}.{m_name}",
                                detail=f"Complexity: {m_complexity}",
                                metrics={"method_complexity": m_complexity},
                            )],
                        ))

    # ─── Dependency Risk ────────────────────────────────────

    def _detect_dependency_risks(self) -> None:
        entities = self.model.get("entities", {})
        all_entities: list[dict[str, Any]] = []
        for cat in ["controllers", "services", "repositories", "dtos"]:
            all_entities.extend(
                {**e, "_category": cat} for e in entities.get(cat, [])
            )

        for ent in all_entities:
            name = ent.get("name", "")
            coupling = _extract_numeric_coupling(ent.get("coupling", 0))
            deps = ent.get("dependencies", []) or []
            dep_count = len(deps) if isinstance(deps, (list, tuple)) else 0

            if coupling >= self.THRESHOLDS["high_coupling"]:
                self.findings.append(ArchitectureFinding(
                    category=FindingCategory.DEPENDENCY_RISK,
                    priority=FindingPriority.HIGH,
                    title=f"High Coupling: {name}",
                    description=(
                        f"{name} tiene un acoplamiento de {coupling}, "
                        f"superando el umbral de {self.THRESHOLDS['high_coupling']}."
                    ),
                    impact=(
                        "Alto acoplamiento significa que cambios en otras clases "
                        "pueden romper esta clase fácilmente."
                    ),
                    recommendation=(
                        f"Reducir dependencias de {name} aplicando "
                        "Inversión de Dependencias (DIP)."
                    ),
                    affected_components=[name],
                    evidence=[FindingEvidence(
                        source=name,
                        detail=f"Coupling score: {coupling}",
                        metrics={"coupling": coupling, "threshold": self.THRESHOLDS["high_coupling"]},
                    )],
                ))

            if dep_count >= self.THRESHOLDS["dependency_chain_length"]:
                self.findings.append(ArchitectureFinding(
                    category=FindingCategory.DEPENDENCY_RISK,
                    priority=FindingPriority.MEDIUM,
                    title=f"Long Dependency Chain: {name}",
                    description=(
                        f"{name} depende directamente de {dep_count} componentes."
                    ),
                    impact="Cadenas largas aumentan el acoplamiento y dificultan el testing.",
                    recommendation="Introducir interfaces o abstracciones para romper la cadena.",
                    affected_components=[name],
                    evidence=[FindingEvidence(
                        source=name,
                        detail=f"{dep_count} dependencias directas",
                        metrics={"dependency_count": dep_count},
                    )],
                ))

    # ─── Layer Violations (enhanced) ───────────────────────

    def _detect_layer_violations(self) -> None:
        entities = self.model.get("entities", {})
        controllers = entities.get("controllers", [])
        repositories = entities.get("repositories", [])
        dtos = entities.get("dtos", [])

        layer_map: dict[str, str] = {}
        for cat, items in [
            ("controller", controllers),
            ("repository", repositories),
            ("dto", dtos),
        ]:
            for item in items:
                name = item.get("name", "")
                if name:
                    layer_map[name] = cat

        for ctrl in controllers:
            name = ctrl.get("name", "")
            deps = ctrl.get("dependencies", [])
            if isinstance(deps, list):
                for dep in deps:
                    dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                    dep_layer = layer_map.get(dep_name)
                    if dep_layer == "repository":
                        self.findings.append(ArchitectureFinding(
                            category=FindingCategory.LAYER_VIOLATION,
                            priority=FindingPriority.HIGH,
                            title=f"Controller -> Repository: {name}",
                            description=(
                                f"{name} (Controller) depende directamente de {dep_name} (Repository)."
                            ),
                            impact="Violación de arquitectura en capas. Los controllers deben pasar por servicios.",
                            recommendation=(
                                f"Mover la lógica de {dep_name} a un Service e "
                                f"inyectarlo en {name}."
                            ),
                            affected_components=[name, dep_name],
                            evidence=[FindingEvidence(
                                source=f"{name} -> {dep_name}",
                                detail="Acceso directo a capa de datos",
                            )],
                        ))

    # ─── Context Violations ─────────────────────────────────

    def _detect_context_violations(self) -> None:
        entities = self.model.get("entities", {})

        domain_prefixes = {
            "Product": "Catalog", "Order": "Orders", "Payment": "Payments",
            "User": "Identity", "Auth": "Identity", "Cart": "Cart",
            "Inventory": "Inventory", "Review": "Reviews", "Notification": "Notifications",
        }

        def detect_context(name: str) -> str:
            for prefix, ctx in domain_prefixes.items():
                if name.startswith(prefix):
                    return ctx
            return "Shared Kernel"

        all_entities: list[dict[str, Any]] = []
        for cat in ["controllers", "services", "repositories"]:
            all_entities.extend(
                {**e, "_category": cat} for e in entities.get(cat, [])
            )

        context_deps: dict[tuple[str, str], list[str]] = {}
        for ent in all_entities:
            name = ent.get("name", "")
            src_ctx = detect_context(name)
            deps = ent.get("dependencies", [])
            if isinstance(deps, list):
                for dep in deps:
                    dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                    tgt_ctx = detect_context(dep_name)
                    if src_ctx != tgt_ctx and tgt_ctx != "Shared Kernel":
                        key = (src_ctx, tgt_ctx)
                        if key not in context_deps:
                            context_deps[key] = []
                        context_deps[key].append(f"{name} -> {dep_name}")

        for (src_ctx, tgt_ctx), deps_list in context_deps.items():
            self.findings.append(ArchitectureFinding(
                category=FindingCategory.CONTEXT_VIOLATION,
                priority=FindingPriority.MEDIUM,
                title=f"Cross-Context Dependency: {src_ctx} -> {tgt_ctx}",
                description=(
                    f"El contexto '{src_ctx}' depende del contexto '{tgt_ctx}' "
                    f"a través de {len(deps_list)} relación(es)."
                ),
                impact=(
                    "Dependencias entre bounded contexts pueden causar "
                    "acoplamiento indeseado y dificultar la evolución independiente."
                ),
                recommendation=(
                    f"Evaluar si la dependencia de '{src_ctx}' a '{tgt_ctx}' "
                    "es necesaria. Considerar eventos de dominio o interfaces "
                    "para desacoplar."
                ),
                affected_components=list({d.split(" -> ")[0] for d in deps_list}),
                evidence=[FindingEvidence(
                    source=f"{src_ctx} -> {tgt_ctx}",
                    detail=f"{len(deps_list)} dependencias cruzadas",
                    metrics={"dependency_count": len(deps_list)},
                )],
            ))

    # ─── Dead Code ──────────────────────────────────────────

    def _detect_dead_code(self) -> None:
        entities = self.model.get("entities", {})
        all_entities: list[dict[str, int]] = []

        graph = self.model.get("graph", {})
        dependencies = graph.get("dependencies", [])

        used_set: set[str] = set()
        for dep in dependencies:
            src = dep.get("source", "") if isinstance(dep, dict) else ""
            tgt = dep.get("target", "") if isinstance(dep, dict) else ""
            if src:
                used_set.add(src)
            if tgt:
                used_set.add(tgt)

        for cat in ["controllers", "services", "repositories", "dtos"]:
            for ent in entities.get(cat, []):
                name = ent.get("name", "")
                if not name:
                    continue
                deps = ent.get("dependencies", []) or []
                dep_count = len(deps) if isinstance(deps, (list, tuple)) else 0

                if dep_count == 0 and name not in used_set:
                    self.findings.append(ArchitectureFinding(
                        category=FindingCategory.DEAD_CODE,
                        priority=FindingPriority.MEDIUM,
                        title=f"Potentially Dead Code: {name}",
                        description=(
                            f"{name} no tiene dependencias salientes ni es "
                            f"referenciado por otros componentes."
                        ),
                        impact="Código no utilizado aumenta la deuda técnica y confunde.",
                        recommendation=(
                            f"Verificar si {name} es usado en tiempo de ejecución "
                            "(reflexión, XML, etc.). Si no, eliminarlo."
                        ),
                        affected_components=[name],
                        evidence=[FindingEvidence(
                            source=name,
                            detail="Sin dependencias entrantes ni salientes",
                            metrics={"in_degree": 0, "out_degree": 0},
                        )],
                    ))

    # ─── Change Risk ────────────────────────────────────────

    def _detect_change_risks(self) -> None:
        entities = self.model.get("entities", {})
        all_entities: list[dict[str, Any]] = []
        for cat in ["controllers", "services", "repositories"]:
            all_entities.extend(
                {**e, "_category": cat} for e in entities.get(cat, [])
            )

        for ent in all_entities:
            name = ent.get("name", "")
            coupling = _extract_numeric_coupling(ent.get("coupling", 0))
            complexity = _extract_numeric_complexity(ent.get("complexity", 0))
            deps = ent.get("dependencies", [])
            dep_count = len(deps) if isinstance(deps, list) else 0

            risk_score = (coupling * 0.35) + (complexity * 0.35) + (dep_count * 0.3)

            if risk_score >= 15:
                self.findings.append(ArchitectureFinding(
                    category=FindingCategory.CHANGE_RISK,
                    priority=FindingPriority.HIGH if risk_score >= 20 else FindingPriority.MEDIUM,
                    title=f"High Change Risk: {name}",
                    description=(
                        f"{name} tiene un riesgo de cambio de {risk_score:.1f} "
                        f"(coupling={coupling}, complexity={complexity}, "
                        f"dependencies={dep_count})."
                    ),
                    impact=(
                        "Componentes con alto riesgo de cambio son propensos a "
                        "defectos cuando se modifican. Requieren pruebas exhaustivas."
                    ),
                    recommendation=(
                        f"Reducir el riesgo de {name} aplicando: "
                        "1) Extraer interfaces, "
                        "2) Reducir acoplamiento, "
                        "3) Dividir responsabilidades."
                    ),
                    affected_components=[name],
                    evidence=[FindingEvidence(
                        source=name,
                        detail=f"Change risk score: {risk_score:.1f}",
                        metrics={
                            "risk_score": round(risk_score, 1),
                            "coupling": coupling,
                            "complexity": complexity,
                            "dependencies": dep_count,
                        },
                    )],
                ))
