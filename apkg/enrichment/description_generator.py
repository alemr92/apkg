"""
Description Generator - Generador de descripciones automáticas.

Este módulo genera narrativa automática para clases y métodos basándose en:
- Nombres y convenciones
- Anotaciones Spring
- Patrones arquitectónicos
- Dependencias
- Métricas de complejidad
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any
import re


@dataclass
class EntityDescription:
    """Descripción de una entidad."""
    
    name: str
    entity_type: str
    summary: str
    responsibilities: list[str]
    key_methods: list[dict[str, str]]
    dependencies_description: str
    complexity_assessment: str
    risks: list[str]
    recommendations: list[str]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "name": self.name,
            "entity_type": self.entity_type,
            "summary": self.summary,
            "responsibilities": self.responsibilities,
            "key_methods": self.key_methods,
            "dependencies_description": self.dependencies_description,
            "complexity_assessment": self.complexity_assessment,
            "risks": self.risks,
            "recommendations": self.recommendations
        }


@dataclass
class MethodDescription:
    """Descripción de un método."""
    
    name: str
    summary: str
    purpose: str
    dependencies_used: list[str]
    side_effects: list[str]
    complexity_level: str
    risks: list[str]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "name": self.name,
            "summary": self.summary,
            "purpose": self.purpose,
            "dependencies_used": self.dependencies_used,
            "side_effects": self.side_effects,
            "complexity_level": self.complexity_level,
            "risks": self.risks
        }


class DescriptionGenerator:
    """
    Generador de descripciones automáticas para entidades y métodos.
    
    Usa heurísticas basadas en nombres, anotaciones y patrones comunes
    para generar narrativa comprensible.
    """
    
    # Verbos comunes en nombres de métodos
    CRUD_VERBS = {
        "create": "crea",
        "save": "guarda",
        "update": "actualiza",
        "delete": "elimina",
        "remove": "elimina",
        "find": "busca",
        "get": "obtiene",
        "fetch": "obtiene",
        "list": "lista",
        "search": "busca",
        "validate": "valida",
        "check": "verifica",
        "process": "procesa",
        "handle": "maneja",
        "send": "envía",
        "receive": "recibe",
        "calculate": "calcula",
        "compute": "calcula",
        "generate": "genera",
        "build": "construye",
        "parse": "parsea",
        "convert": "convierte",
        "transform": "transforma"
    }
    
    # Patrones de responsabilidades por tipo
    RESPONSIBILITIES_BY_TYPE = {
        "controller": [
            "Recibir y validar peticiones HTTP",
            "Coordinar la ejecución de lógica de negocio",
            "Transformar respuestas al formato adecuado",
            "Manejar errores y excepciones de la petición"
        ],
        "service": [
            "Implementar lógica de negocio",
            "Coordinar operaciones entre repositorios",
            "Aplicar reglas de validación",
            "Gestionar transacciones"
        ],
        "repository": [
            "Acceder a la capa de persistencia",
            "Ejecutar consultas a base de datos",
            "Mapear entidades de dominio"
        ],
        "dto": [
            "Transferir datos entre capas",
            "Validar estructura de datos de entrada/salida"
        ],
        "config": [
            "Configurar componentes del sistema",
            "Definir beans y dependencias",
            "Establecer propiedades de la aplicación"
        ]
    }
    
    def __init__(self):
        """Inicializa el generador de descripciones."""
        pass
    
    def generate_entity_description(self, entity: dict[str, Any]) -> EntityDescription:
        """
        Genera descripción completa de una entidad.
        
        Args:
            entity: Diccionario con información de la entidad
            
        Returns:
            Descripción de la entidad
        """
        name = entity.get("name", "Unknown")
        entity_type = entity.get("type", "unknown")
        
        # Generar resumen
        summary = self._generate_entity_summary(entity)
        
        # Generar responsabilidades
        responsibilities = self._generate_responsibilities(entity)
        
        # Describir métodos clave
        key_methods = self._describe_key_methods(entity)
        
        # Describir dependencias
        dependencies_desc = self._describe_dependencies(entity)
        
        # Evaluar complejidad
        complexity = self._assess_complexity(entity)
        
        # Identificar riesgos
        risks = self._identify_entity_risks(entity)
        
        # Generar recomendaciones
        recommendations = self._generate_entity_recommendations(entity)
        
        return EntityDescription(
            name=name,
            entity_type=entity_type,
            summary=summary,
            responsibilities=responsibilities,
            key_methods=key_methods,
            dependencies_description=dependencies_desc,
            complexity_assessment=complexity,
            risks=risks,
            recommendations=recommendations
        )
    
    def generate_method_description(
        self, 
        method: dict[str, Any],
        entity_context: dict[str, Any]
    ) -> MethodDescription:
        """
        Genera descripción de un método.
        
        Args:
            method: Diccionario con información del método
            entity_context: Contexto de la entidad contenedora
            
        Returns:
            Descripción del método
        """
        name = method.get("name", "unknown")
        
        # Generar resumen
        summary = self._generate_method_summary(method, entity_context)
        
        # Describir propósito
        purpose = self._describe_method_purpose(method, entity_context)
        
        # Listar dependencias usadas
        dependencies = self._list_method_dependencies(method, entity_context)
        
        # Identificar side effects
        side_effects = self._identify_side_effects(method, entity_context)
        
        # Evaluar complejidad
        complexity_level = self._assess_method_complexity(method)
        
        # Identificar riesgos
        risks = self._identify_method_risks(method)
        
        return MethodDescription(
            name=name,
            summary=summary,
            purpose=purpose,
            dependencies_used=dependencies,
            side_effects=side_effects,
            complexity_level=complexity_level,
            risks=risks
        )
    
    def _generate_entity_summary(self, entity: dict[str, Any]) -> str:
        """Genera resumen de la entidad."""
        name = entity.get("name", "")
        entity_type = entity.get("type", "unknown")
        
        # Extraer concepto del nombre
        concept = self._extract_concept(name)
        
        # Plantillas por tipo
        templates = {
            "controller": f"{name} es el controlador responsable de gestionar las operaciones relacionadas con {concept}.",
            "service": f"{name} es el servicio principal encargado de la lógica de negocio de {concept}.",
            "repository": f"{name} proporciona acceso a la persistencia de {concept}.",
            "dto": f"{name} representa la estructura de datos para transferir información de {concept}.",
            "config": f"{name} configura los componentes relacionados con {concept}."
        }
        
        return templates.get(entity_type, f"{name} es un componente del sistema.")
    
    def _extract_concept(self, name: str) -> str:
        """Extrae el concepto del nombre de la clase."""
        # Remover sufijos comunes
        concept = re.sub(r'(Controller|Service|Repository|Dto|Config|Impl)$', '', name)
        
        # Convertir CamelCase a palabras
        concept = re.sub(r'([A-Z])', r' \1', concept).strip().lower()
        
        return concept if concept else "el sistema"
    
    def _generate_responsibilities(self, entity: dict[str, Any]) -> list[str]:
        """Genera lista de responsabilidades."""
        entity_type = entity.get("type", "unknown")
        responsibilities = []
        
        # Responsabilidades genéricas por tipo
        generic_resp = self.RESPONSIBILITIES_BY_TYPE.get(entity_type, [])
        responsibilities.extend(generic_resp[:2])  # Primeras 2
        
        # Responsabilidades específicas basadas en métodos
        methods = entity.get("methods", [])
        method_patterns = self._analyze_method_patterns(methods)
        
        for pattern, description in method_patterns.items():
            responsibilities.append(description)
        
        # Limitar a 5 responsabilidades
        return responsibilities[:5]
    
    def _analyze_method_patterns(self, methods: list[dict]) -> dict[str, str]:
        """Analiza patrones en nombres de métodos."""
        patterns = {}
        
        # Contar verbos CRUD
        crud_counts = {}
        for method in methods:
            name = method.get("name", "").lower()
            for verb in self.CRUD_VERBS:
                if name.startswith(verb):
                    crud_counts[verb] = crud_counts.get(verb, 0) + 1
        
        # Generar descripciones
        if crud_counts.get("create", 0) > 0 or crud_counts.get("save", 0) > 0:
            patterns["create"] = "Creación y registro de nuevas entidades"
        
        if crud_counts.get("update", 0) > 0:
            patterns["update"] = "Actualización de información existente"
        
        if crud_counts.get("delete", 0) > 0 or crud_counts.get("remove", 0) > 0:
            patterns["delete"] = "Eliminación de entidades"
        
        if crud_counts.get("find", 0) > 0 or crud_counts.get("get", 0) > 0:
            patterns["find"] = "Búsqueda y recuperación de datos"
        
        if crud_counts.get("validate", 0) > 0 or crud_counts.get("check", 0) > 0:
            patterns["validate"] = "Validación de datos y reglas de negocio"
        
        return patterns
    
    def _describe_key_methods(self, entity: dict[str, Any]) -> list[dict[str, str]]:
        """Describe métodos clave de la entidad."""
        methods = entity.get("methods", [])
        key_methods = []
        
        # Priorizar métodos por complejidad o endpoints
        sorted_methods = sorted(
            methods,
            key=lambda m: (
                m.get("complexity", {}).get("cyclomatic_complexity", 0),
                len(m.get("name", ""))
            ),
            reverse=True
        )
        
        # Tomar top 5
        for method in sorted_methods[:5]:
            name = method.get("name", "")
            description = self._generate_method_summary_short(method, entity)
            
            key_methods.append({
                "name": name,
                "description": description
            })
        
        return key_methods
    
    def _generate_method_summary_short(
        self, 
        method: dict[str, Any],
        entity: dict[str, Any]
    ) -> str:
        """Genera resumen corto de un método."""
        name = method.get("name", "").lower()
        
        # Detectar verbo
        verb_es = "maneja"
        for verb_en, verb_spanish in self.CRUD_VERBS.items():
            if name.startswith(verb_en):
                verb_es = verb_spanish
                break
        
        # Extraer objeto del nombre
        obj = re.sub(r'^(create|save|update|delete|find|get|list|validate|check|process|handle)',
                     '', method.get("name", ""), flags=re.IGNORECASE)
        obj = re.sub(r'([A-Z])', r' \1', obj).strip().lower()
        
        if not obj:
            obj = "la operación"
        
        return f"{verb_es} {obj}"
    
    def _describe_dependencies(self, entity: dict[str, Any]) -> str:
        """Describe las dependencias de la entidad."""
        dependencies = entity.get("dependencies", [])
        
        if not dependencies:
            return "No tiene dependencias externas directas."
        
        if len(dependencies) == 1:
            return f"Depende de {dependencies[0]}."
        
        if len(dependencies) <= 3:
            deps_str = ", ".join(dependencies[:-1]) + f" y {dependencies[-1]}"
            return f"Coordina con {deps_str}."
        
        # Muchas dependencias
        return f"Coordina con {len(dependencies)} componentes: {', '.join(dependencies[:3])}, entre otros."
    
    def _assess_complexity(self, entity: dict[str, Any]) -> str:
        """Evalúa la complejidad de la entidad."""
        methods = entity.get("methods", [])
        total_complexity = sum(
            m.get("complexity", {}).get("cyclomatic_complexity", 0)
            for m in methods
        )
        
        avg_complexity = total_complexity / len(methods) if methods else 0
        lines = entity.get("lines_of_code", 0)
        
        if avg_complexity > 15 or lines > 500:
            return "Alta - Requiere refactorización"
        elif avg_complexity > 8 or lines > 300:
            return "Media - Monitorear crecimiento"
        else:
            return "Baja - Bien estructurada"
    
    def _identify_entity_risks(self, entity: dict[str, Any]) -> list[str]:
        """Identifica riesgos de la entidad."""
        risks = []
        
        methods = entity.get("methods", [])
        lines = entity.get("lines_of_code", 0)
        dependencies = entity.get("dependencies", [])
        
        # God class
        if lines > 500 or len(methods) > 20:
            risks.append("Clase demasiado grande - Posible violación de SRP")
        
        # Alto acoplamiento
        if len(dependencies) > 10:
            risks.append("Alto acoplamiento - Muchas dependencias externas")
        
        # Métodos complejos
        complex_methods = [
            m for m in methods
            if m.get("complexity", {}).get("cyclomatic_complexity", 0) > 15
        ]
        if complex_methods:
            risks.append(f"{len(complex_methods)} método(s) con complejidad muy alta")
        
        # Controller con lógica
        if entity.get("type") == "controller" and lines > 200:
            risks.append("Controller con posible lógica de negocio")
        
        return risks
    
    def _generate_entity_recommendations(self, entity: dict[str, Any]) -> list[str]:
        """Genera recomendaciones para la entidad."""
        recommendations = []
        
        lines = entity.get("lines_of_code", 0)
        methods = entity.get("methods", [])
        entity_type = entity.get("type", "")
        
        # God class
        if lines > 500:
            recommendations.append(
                "Considerar dividir en clases más pequeñas aplicando Extract Class"
            )
        
        # Muchos métodos
        if len(methods) > 20:
            recommendations.append(
                "Agrupar métodos relacionados y extraer responsabilidades secundarias"
            )
        
        # Controller grande
        if entity_type == "controller" and lines > 200:
            recommendations.append(
                "Mover lógica de negocio a la capa de servicio"
            )
        
        # Si no hay recomendaciones
        if not recommendations:
            recommendations.append("Mantener la estructura actual y seguir buenas prácticas")
        
        return recommendations[:3]
    
    def _generate_method_summary(
        self,
        method: dict[str, Any],
        entity_context: dict[str, Any]
    ) -> str:
        """Genera resumen del método."""
        name = method.get("name", "")
        
        # Detectar verbo y objeto
        verb_es = "realiza"
        for verb_en, verb_spanish in self.CRUD_VERBS.items():
            if name.lower().startswith(verb_en):
                verb_es = verb_spanish
                break
        
        # Extraer objeto
        obj = re.sub(r'^(create|save|update|delete|find|get|list|validate|check|process)',
                     '', name, flags=re.IGNORECASE)
        obj = re.sub(r'([A-Z])', r' \1', obj).strip()
        
        if not obj:
            concept = self._extract_concept(entity_context.get("name", ""))
            obj = f"operaciones de {concept}"
        
        return f"Este método {verb_es} {obj.lower()}."
    
    def _describe_method_purpose(
        self,
        method: dict[str, Any],
        entity_context: dict[str, Any]
    ) -> str:
        """Describe el propósito del método."""
        name = method.get("name", "").lower()
        
        # Patrones comunes
        if name.startswith("create") or name.startswith("save"):
            return "Crear y persistir una nueva entidad, aplicando validaciones necesarias"
        elif name.startswith("update"):
            return "Actualizar información existente verificando reglas de negocio"
        elif name.startswith("delete") or name.startswith("remove"):
            return "Eliminar entidad y limpiar relaciones asociadas"
        elif name.startswith("find") or name.startswith("get"):
            return "Buscar y recuperar información de la base de datos"
        elif name.startswith("list") or name.startswith("search"):
            return "Obtener conjunto de resultados aplicando criterios de búsqueda"
        elif name.startswith("validate") or name.startswith("check"):
            return "Verificar cumplimiento de reglas y restricciones"
        else:
            return "Ejecutar lógica de negocio específica del dominio"
    
    def _list_method_dependencies(
        self,
        method: dict[str, Any],
        entity_context: dict[str, Any]
    ) -> list[str]:
        """Lista dependencias usadas por el método."""
        # Por ahora, usar las dependencias de la entidad
        # En el futuro, con call graph, se podría detectar qué dependencias usa cada método
        return entity_context.get("dependencies", [])[:3]
    
    def _identify_side_effects(
        self,
        method: dict[str, Any],
        entity_context: dict[str, Any]
    ) -> list[str]:
        """Identifica side effects del método."""
        name = method.get("name", "").lower()
        side_effects = []
        
        # Heurísticas basadas en nombre
        if any(verb in name for verb in ["create", "save", "insert"]):
            side_effects.append("Modifica el estado de la base de datos (INSERT)")
        
        if any(verb in name for verb in ["update", "modify", "change"]):
            side_effects.append("Modifica registros existentes (UPDATE)")
        
        if any(verb in name for verb in ["delete", "remove"]):
            side_effects.append("Elimina datos de la base de datos (DELETE)")
        
        if "send" in name or "notify" in name or "email" in name:
            side_effects.append("Envía notificaciones o mensajes externos")
        
        if "publish" in name or "emit" in name:
            side_effects.append("Publica eventos en el sistema")
        
        if not side_effects:
            side_effects.append("Solo lectura - No modifica estado")
        
        return side_effects
    
    def _assess_method_complexity(self, method: dict[str, Any]) -> str:
        """Evalúa complejidad del método."""
        complexity = method.get("complexity", {}).get("cyclomatic_complexity", 0)
        
        if complexity > 20:
            return "Muy Alta - Requiere refactorización urgente"
        elif complexity > 10:
            return "Alta - Considerar simplificación"
        elif complexity > 5:
            return "Media - Aceptable"
        else:
            return "Baja - Bien estructurado"
    
    def _identify_method_risks(self, method: dict[str, Any]) -> list[str]:
        """Identifica riesgos del método."""
        risks = []
        
        complexity = method.get("complexity", {}).get("cyclomatic_complexity", 0)
        
        if complexity > 15:
            risks.append("Complejidad ciclomática muy alta - Difícil de mantener y testear")
        
        if complexity > 10:
            risks.append("Complejidad alta - Considerar dividir en métodos más pequeños")
        
        # Si el nombre sugiere múltiples responsabilidades
        name = method.get("name", "")
        if "And" in name or "Or" in name:
            risks.append("Nombre sugiere múltiples responsabilidades")
        
        if not risks:
            risks.append("Sin riesgos detectados")
        
        return risks


def enrich_with_descriptions(model: dict[str, Any]) -> dict[str, Any]:
    """
    Enriquece el modelo con descripciones automáticas.
    
    Args:
        model: Modelo APKG
        
    Returns:
        Modelo enriquecido con descripciones
    """
    generator = DescriptionGenerator()
    
    entities = model.get("entities", {})
    
    # Enriquecer cada tipo de entidad
    for entity_type in ["controllers", "services", "repositories", "dtos", "configs"]:
        for entity in entities.get(entity_type, []):
            # Generar descripción de entidad
            description = generator.generate_entity_description(entity)
            entity["description"] = description.to_dict()
            
            # Generar descripciones de métodos
            for method in entity.get("methods", []):
                method_desc = generator.generate_method_description(method, entity)
                method["description"] = method_desc.to_dict()
    
    return model
