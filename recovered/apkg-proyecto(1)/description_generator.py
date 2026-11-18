"""
Description Generator - Generación automática de descripciones de componentes.

Usa heurísticas basadas en:
- Nombres de clases y métodos
- Anotaciones
- Paquetes
- Patrones comunes de Spring Boot
"""

from __future__ import annotations

from typing import Any
import re


class DescriptionGenerator:
    """
    Generador de descripciones automáticas.
    
    Analiza el código para generar descripciones legibles
    de clases y métodos sin usar LLMs.
    """
    
    # Mapeo de sufijos comunes a descripciones
    SUFFIXES = {
        "Controller": "controlador REST que maneja peticiones HTTP",
        "Service": "servicio que contiene lógica de negocio",
        "Repository": "repositorio que maneja persistencia de datos",
        "DTO": "objeto de transferencia de datos entre capas",
        "Entity": "entidad que representa un modelo de dominio",
        "Config": "clase de configuración",
        "Exception": "excepción personalizada",
        "Factory": "factoría que crea instancias",
        "Builder": "constructor que facilita la creación de objetos complejos",
        "Mapper": "mapeador que convierte entre tipos",
        "Validator": "validador que verifica reglas de negocio",
        "Handler": "manejador de eventos o solicitudes",
        "Listener": "listener que reacciona a eventos",
        "Interceptor": "interceptor que procesa peticiones",
        "Filter": "filtro que procesa peticiones",
        "Adapter": "adaptador que conecta interfaces incompatibles"
    }
    
    # Mapeo de prefijos de métodos a acciones
    METHOD_PREFIXES = {
        "create": "crea",
        "save": "guarda",
        "update": "actualiza",
        "delete": "elimina",
        "remove": "elimina",
        "get": "obtiene",
        "find": "busca",
        "search": "busca",
        "list": "lista",
        "fetch": "obtiene",
        "load": "carga",
        "validate": "valida",
        "check": "verifica",
        "is": "verifica si",
        "has": "verifica si tiene",
        "can": "verifica si puede",
        "should": "verifica si debe",
        "calculate": "calcula",
        "compute": "calcula",
        "process": "procesa",
        "handle": "maneja",
        "send": "envía",
        "receive": "recibe",
        "publish": "publica",
        "subscribe": "suscribe",
        "notify": "notifica",
        "convert": "convierte",
        "transform": "transforma",
        "map": "mapea",
        "parse": "parsea",
        "format": "formatea",
        "build": "construye",
        "generate": "genera",
        "execute": "ejecuta",
        "run": "ejecuta",
        "start": "inicia",
        "stop": "detiene",
        "close": "cierra",
        "open": "abre"
    }
    
    @staticmethod
    def generate_class_description(class_data: dict[str, Any]) -> str:
        """
        Genera descripción de una clase.
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            Descripción generada
        """
        name = class_data.get("name", "Unknown")
        annotations = class_data.get("annotations", [])
        package = class_data.get("package", "")
        methods = class_data.get("methods", [])
        
        # Detectar tipo por sufijo
        class_type = "clase"
        purpose = None
        
        for suffix, desc in DescriptionGenerator.SUFFIXES.items():
            if name.endswith(suffix):
                class_type = suffix
                purpose = desc
                break
        
        # Extraer dominio del nombre (quitar sufijo)
        domain = name
        for suffix in DescriptionGenerator.SUFFIXES.keys():
            if domain.endswith(suffix):
                domain = domain[:-len(suffix)]
                break
        
        # Separar camelCase
        domain_words = re.findall(r'[A-Z][a-z]*', domain)
        domain_readable = " ".join(word.lower() for word in domain_words)
        
        # Generar descripción base
        if purpose:
            description = f"{name} es un {purpose}"
            if domain_readable:
                description += f" relacionado con {domain_readable}"
        else:
            description = f"{name} es una clase"
            if domain_readable:
                description += f" que gestiona {domain_readable}"
        
        description += "."
        
        # Añadir información de anotaciones importantes
        if "@RestController" in annotations or "@Controller" in annotations:
            description += " Expone endpoints REST para operaciones HTTP."
        elif "@Service" in annotations:
            description += " Encapsula lógica de negocio y coordina operaciones entre capas."
        elif "@Repository" in annotations:
            description += " Proporciona acceso a datos y operaciones de persistencia."
        elif "@Configuration" in annotations:
            description += " Define beans y configuración de la aplicación."
        
        # Añadir número de métodos si es significativo
        if methods and len(methods) > 0:
            description += f" Contiene {len(methods)} método(s) público(s)."
        
        return description
    
    @staticmethod
    def generate_method_description(method_data: dict[str, Any]) -> str:
        """
        Genera descripción de un método.
        
        Args:
            method_data: Diccionario con información del método
            
        Returns:
            Descripción generada
        """
        name = method_data.get("name", "unknown")
        return_type = method_data.get("return_type", "void")
        parameters = method_data.get("parameters", [])
        annotations = method_data.get("annotations", [])
        
        # Detectar acción por prefijo
        action = None
        rest_suffix = ""
        
        for prefix, verb in DescriptionGenerator.METHOD_PREFIXES.items():
            if name.lower().startswith(prefix):
                action = verb
                rest_suffix = name[len(prefix):]
                break
        
        # Separar camelCase del sufijo
        if rest_suffix:
            words = re.findall(r'[A-Z][a-z]*', rest_suffix)
            object_name = " ".join(word.lower() for word in words)
        else:
            object_name = ""
        
        # Generar descripción base
        if action and object_name:
            description = f"Método que {action} {object_name}"
        elif action:
            description = f"Método que {action}"
        else:
            description = f"Método {name}"
        
        # Añadir información de HTTP method
        http_method = None
        for ann in annotations:
            if "GetMapping" in ann:
                http_method = "GET"
            elif "PostMapping" in ann:
                http_method = "POST"
            elif "PutMapping" in ann:
                http_method = "PUT"
            elif "DeleteMapping" in ann:
                http_method = "DELETE"
            elif "PatchMapping" in ann:
                http_method = "PATCH"
        
        if http_method:
            description += f" mediante petición HTTP {http_method}"
        
        description += "."
        
        # Añadir información de parámetros
        if parameters and len(parameters) > 0:
            param_count = len(parameters)
            description += f" Recibe {param_count} parámetro(s)."
        
        # Añadir información de retorno
        if return_type and return_type != "void":
            if "List" in return_type or "Collection" in return_type:
                description += " Retorna una colección."
            elif "ResponseEntity" in return_type:
                description += " Retorna una respuesta HTTP."
            elif "Optional" in return_type:
                description += " Retorna un valor opcional."
            else:
                description += f" Retorna un objeto de tipo {return_type}."
        
        return description
    
    @staticmethod
    def generate_endpoint_description(endpoint_data: dict[str, Any]) -> str:
        """
        Genera descripción de un endpoint REST.
        
        Args:
            endpoint_data: Diccionario con información del endpoint
            
        Returns:
            Descripción generada
        """
        method = endpoint_data.get("http_method", "GET")
        path = endpoint_data.get("path", "/")
        handler = endpoint_data.get("handler_method", "")
        
        # Analizar path para entender el recurso
        path_parts = [p for p in path.split("/") if p and not p.startswith("{")]
        resource = path_parts[-1] if path_parts else "recurso"
        
        # Generar descripción basada en HTTP method
        descriptions = {
            "GET": f"Endpoint que recupera información de {resource}",
            "POST": f"Endpoint que crea un nuevo {resource}",
            "PUT": f"Endpoint que actualiza un {resource} existente",
            "DELETE": f"Endpoint que elimina un {resource}",
            "PATCH": f"Endpoint que modifica parcialmente un {resource}"
        }
        
        description = descriptions.get(method, f"Endpoint {method} en {path}")
        
        # Detectar path parameters
        path_params = re.findall(r'\{([^}]+)\}', path)
        if path_params:
            description += f" identificado por {', '.join(path_params)}"
        
        description += "."
        
        return description


def generate_class_description(class_data: dict[str, Any]) -> str:
    """Helper function: genera descripción de clase."""
    return DescriptionGenerator.generate_class_description(class_data)


def generate_method_description(method_data: dict[str, Any]) -> str:
    """Helper function: genera descripción de método."""
    return DescriptionGenerator.generate_method_description(method_data)
