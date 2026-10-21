"""
Flow Analyzer.

Analiza flujos de ejecución entre capas arquitectónicas,
detecta violaciones y genera visualizaciones de secuencia.
"""

from typing import Dict, List, Any, Set, Tuple, Optional
from dataclasses import dataclass, field
from collections import defaultdict


@dataclass
class FlowStep:
    """Representa un paso en un flujo de ejecución."""
    
    entity: str
    method: str
    layer: str
    order: int
    
    def to_dict(self) -> Dict[str, Any]:
        """Serializa a diccionario."""
        return {
            "entity": self.entity,
            "method": self.method,
            "layer": self.layer,
            "order": self.order
        }


@dataclass
class ExecutionFlow:
    """Representa un flujo completo de ejecución."""
    
    name: str
    entry_point: str
    steps: List[FlowStep] = field(default_factory=list)
    violations: List[str] = field(default_factory=list)
    complexity: str = "Baja"
    layers_involved: Set[str] = field(default_factory=set)
    
    def to_dict(self) -> Dict[str, Any]:
        """Serializa a diccionario."""
        return {
            "name": self.name,
            "entry_point": self.entry_point,
            "steps": [step.to_dict() for step in self.steps],
            "violations": self.violations,
            "complexity": self.complexity,
            "layers_involved": list(self.layers_involved)
        }
    
    def add_step(self, entity: str, method: str, layer: str):
        """Añade un paso al flujo."""
        order = len(self.steps)
        self.steps.append(FlowStep(entity, method, layer, order))
        self.layers_involved.add(layer)
    
    def detect_violations(self):
        """Detecta violaciones de arquitectura en el flujo."""
        violations = []
        
        # Verificar orden correcto de capas
        expected_order = ["controller", "service", "repository"]
        layer_positions = {}
        
        for step in self.steps:
            if step.layer in expected_order:
                if step.layer not in layer_positions:
                    layer_positions[step.layer] = step.order
        
        # Detectar controller → repository directo
        if "controller" in layer_positions and "repository" in layer_positions:
            if "service" not in layer_positions:
                violations.append(
                    "Controller accede directamente a Repository sin pasar por Service"
                )
            elif layer_positions["repository"] < layer_positions["service"]:
                violations.append(
                    "Repository llamado antes que Service (orden incorrecto)"
                )
        
        # Detectar llamadas inversas (repository → controller)
        for i, step in enumerate(self.steps[:-1]):
            next_step = self.steps[i + 1]
            if step.layer == "repository" and next_step.layer == "controller":
                violations.append(
                    "Llamada inversa: Repository → Controller"
                )
            if step.layer == "service" and next_step.layer == "controller":
                violations.append(
                    "Llamada inversa: Service → Controller"
                )
        
        # Detectar saltos de capas
        for i, step in enumerate(self.steps[:-1]):
            next_step = self.steps[i + 1]
            if step.layer == "controller" and next_step.layer == "repository":
                violations.append(
                    f"{step.entity}.{step.method} salta Service y llama directamente a {next_step.entity}"
                )
        
        self.violations = violations
    
    def calculate_complexity(self):
        """Calcula la complejidad del flujo."""
        num_steps = len(self.steps)
        num_layers = len(self.layers_involved)
        num_violations = len(self.violations)
        
        if num_violations > 2 or num_steps > 10:
            self.complexity = "Alta"
        elif num_violations > 0 or num_steps > 5 or num_layers > 3:
            self.complexity = "Media"
        else:
            self.complexity = "Baja"


class FlowAnalyzer:
    """
    Analiza flujos de ejecución entre capas arquitectónicas.
    """
    
    def __init__(self):
        """Inicializa el analizador de flujos."""
        self.flows: List[ExecutionFlow] = []
        self.violations_by_type: Dict[str, int] = defaultdict(int)
    
    def analyze_flows(self, model: Dict[str, Any]) -> List[ExecutionFlow]:
        """
        Analiza flujos de ejecución desde el modelo.
        
        Args:
            model: Modelo APKG con call_graph y entidades
            
        Returns:
            Lista de ExecutionFlow detectados
        """
        self.flows = []
        
        # Obtener call graph
        call_graph_data = model.get("call_graph", {})
        if not call_graph_data:
            return self.flows
        
        calls = call_graph_data.get("calls", [])
        
        # Construir índice de entidades por nombre
        entity_index = self._build_entity_index(model)
        
        # Identificar entry points (métodos de controllers con @GetMapping, @PostMapping, etc.)
        entry_points = self._identify_entry_points(model, entity_index)
        
        # Para cada entry point, trazar el flujo
        for entry_point in entry_points:
            flow = self._trace_flow(entry_point, calls, entity_index)
            if flow:
                flow.detect_violations()
                flow.calculate_complexity()
                self.flows.append(flow)
        
        # Recopilar estadísticas de violaciones
        self._collect_violation_stats()
        
        return self.flows
    
    def _build_entity_index(self, model: Dict[str, Any]) -> Dict[str, Tuple[str, str]]:
        """
        Construye un índice de entidades: nombre → (tipo, layer).
        
        Returns:
            Dict mapping entity_name → (entity_type, layer)
        """
        index = {}
        entities = model.get("entities", {})
        
        layer_map = {
            "controllers": "controller",
            "services": "service",
            "repositories": "repository",
            "dtos": "dto",
        }
        for layer in ["controllers", "services", "repositories", "dtos"]:
            layer_clean = layer_map.get(layer, layer.rstrip("s"))
            for entity in entities.get(layer, []):
                name = entity.get("name", "")
                if name:
                    index[name] = (layer, layer_clean)
        
        return index
    
    def _identify_entry_points(
        self, 
        model: Dict[str, Any], 
        entity_index: Dict[str, Tuple[str, str]]
    ) -> List[Tuple[str, str, str]]:
        """
        Identifica entry points (endpoints HTTP).
        
        Returns:
            Lista de (controller_name, method_name, endpoint_description)
        """
        entry_points = []
        endpoints = model.get("endpoints", [])
        
        for endpoint in endpoints:
            controller = endpoint.get("controller", "")
            method_name = endpoint.get("handler", "")
            description = f"{endpoint.get('method', 'GET')} {endpoint.get('route', '/')}"
            
            if controller and method_name:
                entry_points.append((controller, method_name, description))
        
        return entry_points
    
    def _trace_flow(
        self,
        entry_point: Tuple[str, str, str],
        calls: List[Dict[str, Any]],
        entity_index: Dict[str, Tuple[str, str]]
    ) -> Optional[ExecutionFlow]:
        """
        Traza un flujo desde un entry point siguiendo las llamadas.
        
        Args:
            entry_point: (controller, method, description)
            calls: Lista de llamadas del call graph
            entity_index: Índice de entidades
            
        Returns:
            ExecutionFlow trazado o None
        """
        controller, method_name, description = entry_point
        
        # Crear flujo
        flow = ExecutionFlow(
            name=f"{controller}.{method_name}",
            entry_point=description
        )
        
        # Obtener layer del controller
        if controller in entity_index:
            _, layer = entity_index[controller]
            flow.add_step(controller, method_name, layer)
        else:
            # Si no está en el índice, asumir controller
            flow.add_step(controller, method_name, "controller")
        
        # Buscar llamadas desde este método
        visited = set()
        self._trace_calls_recursive(
            controller, 
            method_name, 
            calls, 
            entity_index, 
            flow, 
            visited,
            depth=0,
            max_depth=5  # Limitar profundidad para evitar ciclos infinitos
        )
        
        return flow if len(flow.steps) > 1 else None
    
    def _trace_calls_recursive(
        self,
        caller_entity: str,
        caller_method: str,
        calls: List[Dict[str, Any]],
        entity_index: Dict[str, Tuple[str, str]],
        flow: ExecutionFlow,
        visited: Set[str],
        depth: int,
        max_depth: int
    ):
        """
        Traza llamadas recursivamente desde un método.
        
        Args:
            caller_entity: Entidad que llama
            caller_method: Método que llama
            calls: Lista de todas las llamadas
            entity_index: Índice de entidades
            flow: Flujo que se está construyendo
            visited: Set de métodos ya visitados
            depth: Profundidad actual
            max_depth: Profundidad máxima
        """
        if depth >= max_depth:
            return
        
        # Marcar como visitado
        call_signature = f"{caller_entity}.{caller_method}"
        if call_signature in visited:
            return
        visited.add(call_signature)
        
        # Buscar llamadas desde este método
        for call in calls:
            caller = call.get("caller", {})
            callee = call.get("callee", {})
            
            caller_class = caller.get("class", "")
            caller_method_name = caller.get("method", "")
            callee_class = callee.get("class", "")
            callee_method_name = callee.get("method", "")
            
            # Si la llamada proviene del método actual
            if caller_class == caller_entity and caller_method_name == caller_method:
                # Obtener layer del callee
                if callee_class in entity_index:
                    _, layer = entity_index[callee_class]
                else:
                    # Intentar inferir layer del nombre
                    layer = self._infer_layer(callee_class)
                
                # Añadir paso al flujo
                flow.add_step(callee_class, callee_method_name, layer)
                
                # Continuar trazando desde el callee
                self._trace_calls_recursive(
                    callee_class,
                    callee_method_name,
                    calls,
                    entity_index,
                    flow,
                    visited,
                    depth + 1,
                    max_depth
                )
    
    def _infer_layer(self, class_name: str) -> str:
        """Infiere la capa arquitectónica del nombre de la clase."""
        name_lower = class_name.lower()
        
        if "controller" in name_lower or "rest" in name_lower:
            return "controller"
        elif "service" in name_lower:
            return "service"
        elif "repository" in name_lower or "dao" in name_lower:
            return "repository"
        elif "dto" in name_lower or "model" in name_lower or "entity" in name_lower:
            return "dto"
        else:
            return "unknown"
    
    def _collect_violation_stats(self):
        """Recopila estadísticas de violaciones."""
        self.violations_by_type = defaultdict(int)
        
        for flow in self.flows:
            for violation in flow.violations:
                # Categorizar violación
                if "directo" in violation.lower() or "salta" in violation.lower():
                    self.violations_by_type["layer_skip"] += 1
                elif "inversa" in violation.lower():
                    self.violations_by_type["reverse_call"] += 1
                elif "orden incorrecto" in violation.lower():
                    self.violations_by_type["wrong_order"] += 1
                else:
                    self.violations_by_type["other"] += 1
    
    def get_critical_flows(self, limit: int = 10) -> List[ExecutionFlow]:
        """
        Obtiene los flujos más críticos (con violaciones o alta complejidad).
        
        Args:
            limit: Número máximo de flujos a retornar
            
        Returns:
            Lista de flujos críticos ordenados por importancia
        """
        # Ordenar por: violaciones > complejidad > número de pasos
        def flow_priority(flow: ExecutionFlow) -> Tuple[int, int, int]:
            complexity_score = {"Alta": 3, "Media": 2, "Baja": 1}.get(flow.complexity, 0)
            return (
                -len(flow.violations),  # Más violaciones primero
                -complexity_score,      # Mayor complejidad primero
                -len(flow.steps)        # Más pasos primero
            )
        
        sorted_flows = sorted(self.flows, key=flow_priority)
        return sorted_flows[:limit]
    
    def get_summary(self) -> Dict[str, Any]:
        """
        Obtiene un resumen del análisis de flujos.
        
        Returns:
            Dict con estadísticas del análisis
        """
        total_flows = len(self.flows)
        flows_with_violations = sum(1 for flow in self.flows if flow.violations)
        total_violations = sum(len(flow.violations) for flow in self.flows)
        
        complexity_distribution = {"Alta": 0, "Media": 0, "Baja": 0}
        for flow in self.flows:
            complexity_distribution[flow.complexity] = complexity_distribution.get(flow.complexity, 0) + 1
        
        return {
            "total_flows": total_flows,
            "flows_with_violations": flows_with_violations,
            "total_violations": total_violations,
            "violation_rate": flows_with_violations / total_flows if total_flows > 0 else 0,
            "violations_by_type": dict(self.violations_by_type),
            "complexity_distribution": complexity_distribution,
            "critical_flows_count": len([f for f in self.flows if f.complexity == "Alta" or len(f.violations) > 0])
        }


def analyze_flows(model: Dict[str, Any]) -> Tuple[List[ExecutionFlow], Dict[str, Any]]:
    """
    Función de conveniencia para analizar flujos.
    
    Args:
        model: Modelo APKG completo
        
    Returns:
        Tupla de (flows, summary)
    """
    analyzer = FlowAnalyzer()
    flows = analyzer.analyze_flows(model)
    summary = analyzer.get_summary()
    return flows, summary
