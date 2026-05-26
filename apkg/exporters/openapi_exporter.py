"""
APKG - OpenAPI 3.0 Exporter

Genera una especificación OpenAPI 3.0 a partir de los endpoints detectados,
permitiendo integración con herramientas como Swagger UI, Postman, etc.
"""

from __future__ import annotations

import json
from typing import Any


class OpenAPIExporter:
    """
    Exportador a formato OpenAPI 3.0 (Swagger).
    
    Genera una especificación OpenAPI completa basada en los endpoints
    detectados en controllers, incluyendo paths, métodos HTTP, parámetros
    y respuestas inferidas.
    """

    def export(self, model: dict[str, Any]) -> str:
        """
        Exporta el modelo a formato OpenAPI 3.0 (JSON).
        
        Args:
            model: Modelo de análisis de APKG
            
        Returns:
            String JSON con la especificación OpenAPI 3.0
        """
        metadata = model.get("metadata", {})
        controllers = model.get("entities", {}).get("controllers", [])
        
        openapi_spec = self._build_openapi_spec(metadata, controllers)
        
        return json.dumps(openapi_spec, indent=2, ensure_ascii=False)

    def _build_openapi_spec(self, metadata: dict[str, Any], controllers: list[dict[str, Any]]) -> dict[str, Any]:
        """Construye la especificación OpenAPI completa."""
        project_name = metadata.get("project_name", "API")
        version = metadata.get("version", "1.0.0")
        timestamp = metadata.get("timestamp", "")
        
        spec = {
            "openapi": "3.0.3",
            "info": {
                "title": f"{project_name} API",
                "version": version,
                "description": f"Especificación OpenAPI generada automáticamente por APKG el {timestamp}. "
                               f"Esta especificación ha sido inferida del análisis estático del código fuente.",
                "contact": {
                    "name": "APKG - Architecture Intelligence",
                    "url": "https://github.com/your-org/apkg"
                }
            },
            "servers": [
                {
                    "url": "http://localhost:8080",
                    "description": "Servidor de desarrollo (inferido)"
                },
                {
                    "url": "https://api.example.com",
                    "description": "Servidor de producción (ejemplo)"
                }
            ],
            "paths": {},
            "components": {
                "schemas": {},
                "securitySchemes": {}
            },
            "tags": []
        }
        
        # Procesar controllers y extraer endpoints
        tags_set = set()
        
        for controller in controllers:
            controller_name = controller.get("name", "Unknown")
            base_path = controller.get("basePath", "")
            
            # Crear tag para el controller
            tag_name = controller_name.replace("Controller", "").replace("Rest", "")
            if tag_name not in tags_set:
                tags_set.add(tag_name)
                spec["tags"].append({
                    "name": tag_name,
                    "description": f"Operaciones del controller {controller_name}"
                })
            
            # Procesar métodos
            methods = controller.get("methods", [])
            for method in methods:
                # Validar que method es un dict
                if not isinstance(method, dict):
                    continue
                
                http_method = method.get("httpMethod")
                if not http_method:
                    continue
                
                http_path = method.get("httpPath", "")
                full_path = self._normalize_path(base_path, http_path)
                
                if full_path not in spec["paths"]:
                    spec["paths"][full_path] = {}
                
                # Construir operación
                operation = self._build_operation(method, tag_name, controller)
                spec["paths"][full_path][http_method.lower()] = operation
        
        # Detectar seguridad (si hay Spring Security)
        frameworks = metadata.get("frameworks", [])
        if "Spring Security" in frameworks:
            spec["components"]["securitySchemes"]["bearerAuth"] = {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT"
            }
            spec["security"] = [{"bearerAuth": []}]
        
        return spec

    def _build_operation(self, method: dict[str, Any], tag: str, controller: dict[str, Any]) -> dict[str, Any]:
        """Construye una operación OpenAPI para un método."""
        method_name = method.get("name", "unknown")
        http_method = method.get("httpMethod", "GET")
        
        operation = {
            "tags": [tag],
            "summary": self._generate_summary(method_name, http_method),
            "operationId": f"{tag}_{method_name}",
            "parameters": [],
            "responses": {}
        }
        
        # Extraer parámetros del path
        http_path = method.get("httpPath", "")
        path_params = self._extract_path_params(http_path)
        for param_name in path_params:
            operation["parameters"].append({
                "name": param_name,
                "in": "path",
                "required": True,
                "schema": {"type": "string"},
                "description": f"ID o identificador de {param_name}"
            })
        
        # Detectar parámetros de query (basado en anotaciones comunes)
        params = method.get("parameters", [])
        for param in params:
            param_name = param.get("name", "")
            param_type = param.get("type", "String")
            
            # Si no es un PathVariable, asumir QueryParam
            if param_name not in path_params and not self._is_request_body_type(param_type):
                operation["parameters"].append({
                    "name": param_name,
                    "in": "query",
                    "required": False,
                    "schema": {"type": self._map_java_type_to_openapi(param_type)},
                    "description": f"Parámetro {param_name}"
                })
        
        # Request body para POST, PUT, PATCH
        if http_method.upper() in ["POST", "PUT", "PATCH"]:
            # Intentar detectar el tipo de request body
            body_type = self._detect_request_body_type(method, params)
            if body_type:
                operation["requestBody"] = {
                    "required": True,
                    "content": {
                        "application/json": {
                            "schema": {
                                "$ref": f"#/components/schemas/{body_type}"
                            }
                        }
                    }
                }
        
        # Respuestas
        return_type = method.get("returnType", "void")
        
        if return_type == "void":
            operation["responses"]["204"] = {
                "description": "Operación exitosa sin contenido"
            }
        else:
            operation["responses"]["200"] = {
                "description": "Operación exitosa",
                "content": {
                    "application/json": {
                        "schema": self._build_response_schema(return_type)
                    }
                }
            }
        
        # Respuestas de error comunes
        operation["responses"]["400"] = {
            "description": "Solicitud inválida"
        }
        operation["responses"]["404"] = {
            "description": "Recurso no encontrado"
        }
        
        if http_method.upper() in ["POST", "PUT", "PATCH", "DELETE"]:
            operation["responses"]["401"] = {
                "description": "No autenticado"
            }
            operation["responses"]["403"] = {
                "description": "No autorizado"
            }
        
        operation["responses"]["500"] = {
            "description": "Error interno del servidor"
        }
        
        return operation

    def _normalize_path(self, base_path: str, http_path: str) -> str:
        """Normaliza y combina base path con http path."""
        # Limpiar slashes
        base = base_path.strip("/") if base_path else ""
        path = http_path.strip("/") if http_path else ""
        
        # Combinar
        if base and path:
            full_path = f"/{base}/{path}"
        elif base:
            full_path = f"/{base}"
        elif path:
            full_path = f"/{path}"
        else:
            full_path = "/"
        
        # Convertir {id} a OpenAPI format
        # Spring usa {id}, OpenAPI también, así que no hay conversión necesaria
        
        return full_path

    def _extract_path_params(self, path: str) -> list[str]:
        """Extrae los nombres de parámetros del path."""
        import re
        return re.findall(r'\{(\w+)\}', path)

    def _is_request_body_type(self, java_type: str) -> bool:
        """Detecta si un tipo Java es probablemente un request body."""
        body_indicators = ["DTO", "Request", "Command", "Input", "Form", "Body"]
        return any(indicator in java_type for indicator in body_indicators)

    def _detect_request_body_type(self, method: dict[str, Any], params: list[dict[str, Any]]) -> str | None:
        """Intenta detectar el tipo del request body."""
        for param in params:
            param_type = param.get("type", "")
            if self._is_request_body_type(param_type):
                # Extraer nombre simple del tipo
                return param_type.split(".")[-1]
        
        return None

    def _build_response_schema(self, return_type: str) -> dict[str, Any]:
        """Construye el schema de respuesta basado en el tipo de retorno."""
        # Limpiar tipo genérico
        if "<" in return_type:
            # ResponseEntity<UserDTO> -> UserDTO
            inner_type = return_type.split("<")[1].split(">")[0].split(".")[-1]
            
            # Si es una colección
            if "List" in return_type or "Collection" in return_type or "Set" in return_type:
                return {
                    "type": "array",
                    "items": {
                        "$ref": f"#/components/schemas/{inner_type}"
                    }
                }
            else:
                return {
                    "$ref": f"#/components/schemas/{inner_type}"
                }
        
        # Tipos primitivos
        openapi_type = self._map_java_type_to_openapi(return_type)
        if openapi_type in ["string", "integer", "number", "boolean"]:
            return {"type": openapi_type}
        
        # Tipo complejo sin genérico
        simple_type = return_type.split(".")[-1]
        return {
            "$ref": f"#/components/schemas/{simple_type}"
        }

    def _map_java_type_to_openapi(self, java_type: str) -> str:
        """Mapea tipos Java a tipos OpenAPI."""
        type_map = {
            "String": "string",
            "int": "integer",
            "Integer": "integer",
            "long": "integer",
            "Long": "integer",
            "double": "number",
            "Double": "number",
            "float": "number",
            "Float": "number",
            "boolean": "boolean",
            "Boolean": "boolean",
            "Date": "string",
            "LocalDate": "string",
            "LocalDateTime": "string",
            "Instant": "string",
            "UUID": "string"
        }
        
        # Limpiar tipo completo a nombre simple
        simple_type = java_type.split(".")[-1].split("<")[0]
        
        return type_map.get(simple_type, "object")

    def _generate_summary(self, method_name: str, http_method: str) -> str:
        """Genera un summary descriptivo para la operación."""
        # Convertir camelCase a palabras
        import re
        words = re.findall(r'[A-Z]?[a-z]+|[A-Z]+(?=[A-Z]|$)', method_name)
        
        action_map = {
            "GET": "Obtener",
            "POST": "Crear",
            "PUT": "Actualizar",
            "PATCH": "Modificar",
            "DELETE": "Eliminar"
        }
        
        action = action_map.get(http_method.upper(), http_method)
        resource = " ".join(words[1:]) if len(words) > 1 else " ".join(words)
        
        return f"{action} {resource.lower()}"
