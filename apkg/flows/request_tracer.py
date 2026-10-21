"""
Request Tracer - Trazado de requests HTTP a través del sistema.

Analiza el flujo completo de un request HTTP desde el endpoint
hasta la base de datos y vuelta.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class TraceStep:
    """Paso en el trace de un request."""
    
    component: str
    component_type: str  # controller, service, repository
    method: str
    order: int
    layer: str  # presentation, application, domain, infrastructure
    operation_type: str  # read, write, validation, transformation
    estimated_time_ms: float = 0.0
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "component": self.component,
            "component_type": self.component_type,
            "method": self.method,
            "order": self.order,
            "layer": self.layer,
            "operation_type": self.operation_type,
            "estimated_time_ms": self.estimated_time_ms
        }


@dataclass
class RequestTrace:
    """Trace completo de un request HTTP."""
    
    endpoint: str
    http_method: str
    total_steps: int
    steps: list[TraceStep]
    total_estimated_time_ms: float
    layers_crossed: list[str]
    performance_hints: list[str]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "endpoint": self.endpoint,
            "http_method": self.http_method,
            "total_steps": self.total_steps,
            "steps": [step.to_dict() for step in self.steps],
            "total_estimated_time_ms": self.total_estimated_time_ms,
            "layers_crossed": self.layers_crossed,
            "performance_hints": self.performance_hints
        }


class RequestTracer:
    """
    Trazador de requests.
    
    Analiza el flujo completo de un request HTTP y genera
    traces con información de performance y arquitectura.
    """
    
    # Tiempos estimados por tipo de operación (ms)
    OPERATION_TIMES = {
        "validation": 2.0,
        "transformation": 5.0,
        "business_logic": 10.0,
        "database_query": 25.0,
        "database_write": 35.0,
        "rest_call": 100.0,
        "cache_hit": 1.0,
        "cache_miss": 25.0
    }
    
    @staticmethod
    def trace_endpoint_request(
        endpoint_data: dict[str, Any],
        model: dict[str, Any]
    ) -> RequestTrace:
        """
        Traza un request HTTP completo.
        
        Args:
            endpoint_data: Datos del endpoint
            model: Modelo APKG completo
            
        Returns:
            RequestTrace con el flujo completo
        """
        method = endpoint_data.get("http_method", "GET")
        path = endpoint_data.get("path", "/")
        controller = endpoint_data.get("controller", "")
        handler = endpoint_data.get("handler_method", "")
        
        steps = []
        order = 1
        total_time = 0.0
        layers = set()
        
        # Paso 1: Controller (Presentation Layer)
        controller_step = TraceStep(
            component=controller,
            component_type="controller",
            method=handler,
            order=order,
            layer="presentation",
            operation_type="validation",
            estimated_time_ms=RequestTracer.OPERATION_TIMES["validation"]
        )
        steps.append(controller_step)
        total_time += controller_step.estimated_time_ms
        layers.add("presentation")
        order += 1
        
        # Buscar servicio relacionado
        service = RequestTracer._find_related_service(controller, model)
        
        if service:
            # Paso 2: Service (Application Layer)
            service_method = RequestTracer._infer_service_method(handler, method)
            service_step = TraceStep(
                component=service.get("name", "Service"),
                component_type="service",
                method=service_method,
                order=order,
                layer="application",
                operation_type="business_logic",
                estimated_time_ms=RequestTracer.OPERATION_TIMES["business_logic"]
            )
            steps.append(service_step)
            total_time += service_step.estimated_time_ms
            layers.add("application")
            order += 1
            
            # Buscar repositorio relacionado
            repository = RequestTracer._find_related_repository(
                service.get("name", ""), model
            )
            
            if repository:
                # Paso 3: Repository (Infrastructure Layer)
                repo_method = RequestTracer._infer_repository_method(method)
                operation_type = "database_write" if method in ["POST", "PUT", "DELETE"] else "database_query"
                
                repo_step = TraceStep(
                    component=repository.get("name", "Repository"),
                    component_type="repository",
                    method=repo_method,
                    order=order,
                    layer="infrastructure",
                    operation_type=operation_type,
                    estimated_time_ms=RequestTracer.OPERATION_TIMES[operation_type]
                )
                steps.append(repo_step)
                total_time += repo_step.estimated_time_ms
                layers.add("infrastructure")
                order += 1
        
        # Generar performance hints
        hints = RequestTracer._generate_performance_hints(steps, total_time, method)
        
        return RequestTrace(
            endpoint=path,
            http_method=method,
            total_steps=len(steps),
            steps=steps,
            total_estimated_time_ms=total_time,
            layers_crossed=sorted(list(layers)),
            performance_hints=hints
        )
    
    @staticmethod
    def _find_related_service(controller_name: str, model: dict[str, Any]) -> dict[str, Any] | None:
        """Encuentra el servicio relacionado al controller."""
        # Buscar en relaciones
        relationships = model.get("relationships", {}).get("calls", [])
        
        for rel in relationships:
            if isinstance(rel, dict):
                source = rel.get("from")
                target = rel.get("to")
                
                if source == controller_name and "Service" in target:
                    # Buscar datos del servicio
                    services = model.get("entities", {}).get("services", [])
                    for svc in services:
                        if svc.get("name") == target:
                            return svc
        
        return None
    
    @staticmethod
    def _find_related_repository(service_name: str, model: dict[str, Any]) -> dict[str, Any] | None:
        """Encuentra el repositorio relacionado al servicio."""
        relationships = model.get("relationships", {}).get("calls", [])
        
        for rel in relationships:
            if isinstance(rel, dict):
                source = rel.get("from")
                target = rel.get("to")
                
                if source == service_name and "Repository" in target:
                    repos = model.get("entities", {}).get("repositories", [])
                    for repo in repos:
                        if repo.get("name") == target:
                            return repo
        
        return None
    
    @staticmethod
    def _infer_service_method(handler: str, http_method: str) -> str:
        """Infiere el método del servicio."""
        if http_method == "POST":
            return "create(dto)"
        elif http_method == "PUT":
            return "update(id, dto)"
        elif http_method == "DELETE":
            return "delete(id)"
        elif http_method == "GET":
            if "list" in handler.lower() or "all" in handler.lower():
                return "findAll()"
            else:
                return "findById(id)"
        else:
            return "process()"
    
    @staticmethod
    def _infer_repository_method(http_method: str) -> str:
        """Infiere el método del repositorio."""
        if http_method in ["POST", "PUT"]:
            return "save(entity)"
        elif http_method == "DELETE":
            return "deleteById(id)"
        elif http_method == "GET":
            return "findById(id)"
        else:
            return "query()"
    
    @staticmethod
    def _generate_performance_hints(
        steps: list[TraceStep],
        total_time: float,
        http_method: str
    ) -> list[str]:
        """Genera hints de performance basándose en el trace."""
        hints = []
        
        # Hint 1: Tiempo total
        if total_time > 100:
            hints.append(
                f"⚠️ Request estimado en {total_time:.1f}ms. "
                "Considera usar caché para reducir latencia."
            )
        elif total_time > 50:
            hints.append(
                f"ℹ️ Request estimado en {total_time:.1f}ms. "
                "Performance aceptable pero monitoreable."
            )
        else:
            hints.append(
                f"✅ Request estimado en {total_time:.1f}ms. "
                "Performance óptima."
            )
        
        # Hint 2: Número de capas
        if len(steps) > 3:
            hints.append(
                "ℹ️ Request cruza múltiples capas. "
                "Verifica que cada capa añade valor necesario."
            )
        
        # Hint 3: Operaciones de escritura
        db_writes = sum(1 for step in steps if step.operation_type == "database_write")
        if db_writes > 1:
            hints.append(
                f"⚠️ Detectadas {db_writes} escrituras a base de datos. "
                "Considera usar batch operations si es posible."
            )
        
        # Hint 4: GET con writes
        if http_method == "GET":
            has_writes = any(step.operation_type == "database_write" for step in steps)
            if has_writes:
                hints.append(
                    "⚠️ Request GET realiza escrituras. "
                    "Esto puede causar side effects no esperados."
                )
        
        # Hint 5: Oportunidades de caché
        if http_method == "GET":
            hints.append(
                "💡 Request GET puede beneficiarse de caché "
                "(Redis, Caffeine, @Cacheable)."
            )
        
        return hints


def trace_endpoint_request(
    endpoint_data: dict[str, Any],
    model: dict[str, Any]
) -> RequestTrace:
    """Helper function: traza request de endpoint."""
    return RequestTracer.trace_endpoint_request(endpoint_data, model)
