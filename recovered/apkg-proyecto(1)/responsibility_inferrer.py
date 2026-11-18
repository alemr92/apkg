"""
Responsibility Inferrer - Inferencia de responsabilidades de componentes.

Analiza el código para inferir:
- Responsabilidades principales de una clase
- Propósito de métodos
- Patrones arquitectónicos utilizados
"""

from __future__ import annotations

from typing import Any
import re


class ResponsibilityInferrer:
    """
    Inferidor de responsabilidades.
    
    Analiza clases y métodos para determinar sus responsabilidades
    principales basándose en patrones y heurísticas.
    """
    
    # Responsabilidades por tipo de componente
    COMPONENT_RESPONSIBILITIES = {
        "Controller": [
            "Recibir y validar peticiones HTTP",
            "Invocar servicios de negocio apropiados",
            "Transformar respuestas al formato adecuado",
            "Manejar errores y excepciones HTTP"
        ],
        "Service": [
            "Implementar lógica de negocio",
            "Coordinar operaciones entre repositorios",
            "Aplicar reglas de validación",
            "Gestionar transacciones"
        ],
        "Repository": [
            "Persistir y recuperar entidades",
            "Ejecutar queries de base de datos",
            "Gestionar relaciones entre entidades",
            "Proporcionar acceso a datos"
        ],
        "DTO": [
            "Transferir datos entre capas",
            "Validar estructura de datos de entrada/salida",
            "Serializar/deserializar información"
        ],
        "Entity": [
            "Representar modelo de dominio",
            "Mantener integridad de datos",
            "Encapsular reglas de negocio del dominio"
        ],
        "Config": [
            "Configurar beans de la aplicación",
            "Definir parámetros de configuración",
            "Establecer comportamiento del framework"
        ],
        "Validator": [
            "Validar reglas de negocio",
            "Verificar integridad de datos",
            "Aplicar restricciones"
        ],
        "Mapper": [
            "Convertir entre DTOs y entidades",
            "Transformar estructuras de datos",
            "Adaptar formatos"
        ]
    }
    
    @staticmethod
    def infer_class_responsibilities(class_data: dict[str, Any]) -> list[str]:
        """
        Infiere responsabilidades de una clase.
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            Lista de responsabilidades inferidas
        """
        name = class_data.get("name", "")
        annotations = class_data.get("annotations", [])
        methods = class_data.get("methods", [])
        
        # Determinar tipo de componente
        component_type = None
        for suffix in ResponsibilityInferrer.COMPONENT_RESPONSIBILITIES.keys():
            if name.endswith(suffix):
                component_type = suffix
                break
        
        # Obtener responsabilidades base del tipo
        if component_type:
            responsibilities = ResponsibilityInferrer.COMPONENT_RESPONSIBILITIES[component_type].copy()
        else:
            responsibilities = ["Proporcionar funcionalidad específica del dominio"]
        
        # Añadir responsabilidades específicas basadas en métodos
        method_patterns = ResponsibilityInferrer._analyze_method_patterns(methods)
        
        if method_patterns.get("creates_entities"):
            responsibilities.append("Crear nuevas entidades en el sistema")
        
        if method_patterns.get("updates_entities"):
            responsibilities.append("Actualizar entidades existentes")
        
        if method_patterns.get("deletes_entities"):
            responsibilities.append("Eliminar entidades del sistema")
        
        if method_patterns.get("searches"):
            responsibilities.append("Buscar y filtrar información")
        
        if method_patterns.get("validations"):
            responsibilities.append("Validar datos y reglas de negocio")
        
        if method_patterns.get("notifications"):
            responsibilities.append("Enviar notificaciones")
        
        if method_patterns.get("async_operations"):
            responsibilities.append("Ejecutar operaciones asíncronas")
        
        # Detectar responsabilidades por anotaciones
        if "@Transactional" in annotations:
            if "Gestionar transacciones" not in responsibilities:
                responsibilities.append("Gestionar transacciones de base de datos")
        
        if "@Async" in annotations:
            if "Ejecutar operaciones asíncronas" not in responsibilities:
                responsibilities.append("Ejecutar operaciones asíncronas")
        
        if "@Cacheable" in annotations or "@CacheEvict" in annotations:
            responsibilities.append("Gestionar caché de datos")
        
        if "@Scheduled" in annotations:
            responsibilities.append("Ejecutar tareas programadas")
        
        return responsibilities
    
    @staticmethod
    def _analyze_method_patterns(methods: list[dict[str, Any]]) -> dict[str, bool]:
        """
        Analiza patrones en los métodos de una clase.
        
        Args:
            methods: Lista de métodos
            
        Returns:
            Diccionario con patrones detectados
        """
        patterns = {
            "creates_entities": False,
            "updates_entities": False,
            "deletes_entities": False,
            "searches": False,
            "validations": False,
            "notifications": False,
            "async_operations": False
        }
        
        for method in methods:
            if not isinstance(method, dict):
                continue
            
            name = method.get("name", "").lower()
            annotations = method.get("annotations", [])
            
            # Detectar operaciones CRUD
            if any(prefix in name for prefix in ["create", "save", "insert", "add"]):
                patterns["creates_entities"] = True
            
            if any(prefix in name for prefix in ["update", "modify", "edit", "change"]):
                patterns["updates_entities"] = True
            
            if any(prefix in name for prefix in ["delete", "remove", "drop"]):
                patterns["deletes_entities"] = True
            
            if any(prefix in name for prefix in ["find", "search", "get", "list", "query"]):
                patterns["searches"] = True
            
            if any(prefix in name for prefix in ["validate", "check", "verify", "ensure"]):
                patterns["validations"] = True
            
            if any(prefix in name for prefix in ["send", "notify", "publish", "emit"]):
                patterns["notifications"] = True
            
            if "@Async" in annotations:
                patterns["async_operations"] = True
        
        return patterns
    
    @staticmethod
    def infer_method_purpose(method_data: dict[str, Any]) -> str:
        """
        Infiere el propósito principal de un método.
        
        Args:
            method_data: Diccionario con información del método
            
        Returns:
            Descripción del propósito
        """
        name = method_data.get("name", "").lower()
        annotations = method_data.get("annotations", [])
        return_type = method_data.get("return_type", "")
        
        # Detectar propósito por nombre
        if name.startswith("create") or name.startswith("save"):
            return "Crear o guardar una entidad en el sistema"
        
        if name.startswith("update") or name.startswith("modify"):
            return "Actualizar una entidad existente"
        
        if name.startswith("delete") or name.startswith("remove"):
            return "Eliminar una entidad del sistema"
        
        if name.startswith("find") or name.startswith("get"):
            if "all" in name or "list" in name:
                return "Recuperar una lista de entidades"
            else:
                return "Recuperar una entidad específica"
        
        if name.startswith("search") or name.startswith("query"):
            return "Buscar entidades según criterios"
        
        if name.startswith("validate") or name.startswith("check"):
            return "Validar datos o reglas de negocio"
        
        if name.startswith("calculate") or name.startswith("compute"):
            return "Calcular un valor o resultado"
        
        if name.startswith("send") or name.startswith("notify"):
            return "Enviar notificaciones o mensajes"
        
        if name.startswith("process") or name.startswith("handle"):
            return "Procesar una operación de negocio"
        
        # Detectar por anotaciones HTTP
        for ann in annotations:
            if "GetMapping" in ann:
                return "Manejar peticiones HTTP GET"
            elif "PostMapping" in ann:
                return "Manejar peticiones HTTP POST para crear recursos"
            elif "PutMapping" in ann:
                return "Manejar peticiones HTTP PUT para actualizar recursos"
            elif "DeleteMapping" in ann:
                return "Manejar peticiones HTTP DELETE para eliminar recursos"
        
        # Detectar por tipo de retorno
        if "boolean" in return_type.lower():
            return "Verificar una condición o estado"
        
        if "List" in return_type or "Collection" in return_type:
            return "Obtener una colección de elementos"
        
        return "Ejecutar una operación específica"
    
    @staticmethod
    def detect_architectural_patterns(class_data: dict[str, Any]) -> list[str]:
        """
        Detecta patrones arquitectónicos utilizados.
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            Lista de patrones detectados
        """
        patterns = []
        
        name = class_data.get("name", "")
        annotations = class_data.get("annotations", [])
        
        # Detectar patrones por nombre
        if name.endswith("Factory"):
            patterns.append("Factory Pattern")
        
        if name.endswith("Builder"):
            patterns.append("Builder Pattern")
        
        if name.endswith("Adapter"):
            patterns.append("Adapter Pattern")
        
        if name.endswith("Facade"):
            patterns.append("Facade Pattern")
        
        if name.endswith("Proxy"):
            patterns.append("Proxy Pattern")
        
        if name.endswith("Strategy"):
            patterns.append("Strategy Pattern")
        
        if name.endswith("Observer") or name.endswith("Listener"):
            patterns.append("Observer Pattern")
        
        # Detectar patrones por anotaciones
        if "@Repository" in annotations:
            patterns.append("Repository Pattern")
        
        if "@Service" in annotations:
            patterns.append("Service Layer Pattern")
        
        if "@RestController" in annotations or "@Controller" in annotations:
            patterns.append("MVC Pattern")
        
        if "@Component" in annotations:
            patterns.append("Dependency Injection")
        
        return patterns


def infer_class_responsibilities(class_data: dict[str, Any]) -> list[str]:
    """Helper function: infiere responsabilidades de clase."""
    return ResponsibilityInferrer.infer_class_responsibilities(class_data)


def infer_method_purpose(method_data: dict[str, Any]) -> str:
    """Helper function: infiere propósito de método."""
    return ResponsibilityInferrer.infer_method_purpose(method_data)
