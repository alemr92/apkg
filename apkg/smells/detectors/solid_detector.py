"""SOLID Principle Detector - Evaluates SRP, OCP, LSP, ISP, and DIP on APKG models."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class SolidDetector(SmellDetector):
    """Detect violations of the five SOLID object-oriented design principles."""

    SRP_MIN_METHODS = 10
    SRP_MIN_DEPENDENCIES = 6
    OCP_COMPLEXITY_THRESHOLD = 12
    ISP_MAX_INTERFACE_METHODS = 10

    def get_smell_type(self) -> SmellType:
        return SmellType.TIGHT_COUPLING

    def get_default_severity(self) -> SmellSeverity:
        return SmellSeverity.MEDIUM

    def detect(self, model: dict[str, Any]) -> list[Smell]:
        smells: list[Smell] = []
        entities = model.get("entities") or {}
        all_entities: list[dict[str, Any]] = []
        for bucket in ("controllers", "services", "repositories", "dtos", "classes", "components"):
            items = entities.get(bucket)
            if isinstance(items, list):
                all_entities.extend(e for e in items if isinstance(e, dict))

        # Also support universal.classes if present
        universal_classes = (model.get("universal") or {}).get("classes")
        if isinstance(universal_classes, list) and not all_entities:
            all_entities.extend(e for e in universal_classes if isinstance(e, dict))

        for entity in all_entities:
            name = str(entity.get("name") or "")
            if not name:
                continue
            file_path = entity.get("file_path") or entity.get("file")
            methods = entity.get("methods") or []
            deps = entity.get("dependencies") or []
            span = entity.get("source_span") or {}
            lines = [span["start_line"]] if isinstance(span, dict) and isinstance(span.get("start_line"), int) else None

            # S — Single Responsibility Principle (SRP)
            stereotype = str(entity.get("stereotype") or entity.get("kind") or "").lower()
            lcom4 = entity.get("lcom4")
            if (
                stereotype != "dto"
                and lcom4 != 1
                and len(methods) >= self.SRP_MIN_METHODS
                and len(deps) >= self.SRP_MIN_DEPENDENCIES
            ):
                srp_conf = "high" if isinstance(lcom4, int) and lcom4 >= 2 else "medium"
                srp_reason = (
                    f"Baja cohesión medida (LCOM4={lcom4}) con {len(methods)} métodos y {len(deps)} dependencias"
                    if srp_conf == "high"
                    else f"Heurística por tamaño ({len(methods)} métodos, {len(deps)} dependencias) sin LCOM4"
                )
                smells.append(
                    Smell(
                        type=SmellType.LOW_COHESION,
                        entity=name,
                        description=(
                            f"Violación SRP: {name} agrupa {len(methods)} métodos y "
                            f"{len(deps)} dependencias directas."
                        ),
                        severity=SmellSeverity.HIGH,
                        recommendation=(
                            f"Dividir {name} en colaboradores cohesivos por dominio funcional."
                        ),
                        file_path=file_path,
                        affected_lines=lines,
                        metrics={
                            "solid_principle": "SRP",
                            "rule_id": "solid:srp",
                            "methods": len(methods),
                            "dependencies": len(deps),
                            "confidence": srp_conf,
                            "confidence_reason": srp_reason,
                        },
                    )
                )

            # O — Open/Closed Principle (OCP)
            for method in methods:
                if not isinstance(method, dict):
                    continue
                cc = method.get("complexity")
                if isinstance(cc, dict):
                    cc_val = cc.get("cyclomatic_complexity", 0)
                else:
                    cc_val = cc or 0
                m_name = str(method.get("name") or "method")
                if isinstance(cc_val, (int, float)) and cc_val >= self.OCP_COMPLEXITY_THRESHOLD:
                    smells.append(
                        Smell(
                            type=SmellType.COMPLEX_METHOD,
                            entity=f"{name}.{m_name}",
                            description=(
                                f"Riesgo OCP en {name}.{m_name}: complejidad ciclomática {cc_val} "
                                f"(>= {self.OCP_COMPLEXITY_THRESHOLD}) sugiere ramificación rígida."
                            ),
                            severity=SmellSeverity.MEDIUM,
                            recommendation=(
                                "Extraer variantes a polimorfismo o patrón Strategy para extender sin modificar."
                            ),
                            file_path=file_path,
                            affected_lines=lines,
                            metrics={
                                "solid_principle": "OCP",
                                "rule_id": "solid:ocp",
                                "cyclomatic_complexity": cc_val,
                                "confidence": "medium",
                                "confidence_reason": f"Complejidad ciclomática {cc_val} supera umbral {self.OCP_COMPLEXITY_THRESHOLD}",
                            },
                        )
                    )

            # L — Liskov Substitution Principle (LSP)
            if entity.get("extends"):
                lsp_hits = [
                    m.get("name", "method")
                    for m in methods
                    if isinstance(m, dict)
                    and (m.get("throws_unsupported") or m.get("not_implemented"))
                ]
                if lsp_hits:
                    smells.append(
                        Smell(
                            type=SmellType.UNSTABLE_DEPENDENCY,
                            entity=name,
                            description=(
                                f"Violación LSP: {name} hereda de {entity['extends']} pero invalida "
                                f"métodos heredados ({', '.join(map(str, lsp_hits))})."
                            ),
                            severity=SmellSeverity.HIGH,
                            recommendation=(
                                "Sustituir herencia por composición o segregar la jerarquía base."
                            ),
                            file_path=file_path,
                            affected_lines=lines,
                            metrics={
                                "solid_principle": "LSP",
                                "rule_id": "solid:lsp",
                                "overridden_unsupported": lsp_hits,
                                "confidence": "high",
                                "confidence_reason": "Método heredado marcado con throws_unsupported / not_implemented",
                            },
                        )
                    )

            # I — Interface Segregation Principle (ISP)
            is_interface = bool(
                entity.get("is_interface")
                or str(entity.get("stereotype") or entity.get("kind") or "").lower() == "interface"
            )
            if is_interface and len(methods) > self.ISP_MAX_INTERFACE_METHODS:
                smells.append(
                    Smell(
                        type=SmellType.HIGH_COUPLING,
                        entity=name,
                        description=(
                            f"Violación ISP: la interfaz {name} expone {len(methods)} métodos "
                            f"(> {self.ISP_MAX_INTERFACE_METHODS})."
                        ),
                        severity=SmellSeverity.MEDIUM,
                        recommendation=(
                            f"Segregar {name} en interfaces más pequeñas orientadas a cada cliente."
                        ),
                        file_path=file_path,
                        affected_lines=lines,
                        metrics={
                            "solid_principle": "ISP",
                            "rule_id": "solid:isp",
                            "methods": len(methods),
                            "confidence": "medium",
                            "confidence_reason": f"Interfaz con {len(methods)} métodos (> {self.ISP_MAX_INTERFACE_METHODS})",
                        },
                    )
                )

            # D — Dependency Inversion Principle (DIP)
            concrete_deps = [
                str(d) for d in deps if isinstance(d, str) and d.endswith("Impl") and d != name
            ]
            if concrete_deps:
                smells.append(
                    Smell(
                        type=SmellType.TIGHT_COUPLING,
                        entity=name,
                        description=(
                            f"Violación DIP: {name} depende de implementaciones concretas "
                            f"({', '.join(concrete_deps)}) en lugar de abstracciones."
                        ),
                        severity=SmellSeverity.MEDIUM,
                        recommendation=(
                            "Inyectar la interfaz correspondiente en lugar de la clase *Impl."
                        ),
                        file_path=file_path,
                        affected_lines=lines,
                        metrics={
                            "solid_principle": "DIP",
                            "rule_id": "solid:dip",
                            "concrete_dependencies": concrete_deps,
                            "confidence": "high",
                            "confidence_reason": "Dependencia directa sobre implementación concreta *Impl",
                        },
                    )
                )

        return smells
