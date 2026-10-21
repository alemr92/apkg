"""
Call Graph Extractor - Extracción de llamadas entre métodos usando tree-sitter AST.

Este módulo implementa la extracción de llamadas de métodos desde el código fuente Java,
identificando relaciones de dependencia entre métodos y clases.

Tipos de llamadas detectadas:
- Llamadas internas (this.method())
- Llamadas a dependencias inyectadas (@Autowired field.method())
- Llamadas estáticas (Class.staticMethod())
- Llamadas a métodos heredados (super.method())
- Llamadas a librerías externas

El análisis se basa en el AST de tree-sitter para precisión máxima.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from tree_sitter import Node


@dataclass(frozen=True, slots=True)
class MethodCall:
    """Representa una llamada de método detectada en el código."""
    
    caller_class: str
    """Clase que contiene el método que hace la llamada."""
    
    caller_method: str
    """Método que realiza la llamada."""
    
    callee: str
    """Método o clase.método que es llamado."""
    
    call_type: str
    """Tipo de llamada: 'internal' | 'dependency' | 'static' | 'super' | 'external'."""
    
    line: int
    """Número de línea donde ocurre la llamada."""
    
    qualifier: str | None = None
    """Calificador de la llamada (this, super, nombre de variable, clase estática)."""
    
    @property
    def is_internal(self) -> bool:
        """Retorna True si es una llamada interna (this.method)."""
        return self.call_type == "internal"
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario para serialización JSON."""
        return {
            "caller_class": self.caller_class,
            "caller_method": self.caller_method,
            "callee": self.callee,
            "call_type": self.call_type,
            "line": self.line,
            "qualifier": self.qualifier
        }
    
    @property
    def is_dependency_injection(self) -> bool:
        """Retorna True si es una llamada a dependencia inyectada."""
        return self.call_type == "dependency"
    
    @property
    def full_call_signature(self) -> str:
        """Retorna la firma completa: caller_class.caller_method -> callee."""
        return f"{self.caller_class}.{self.caller_method} -> {self.callee}"


class CallGraphExtractor:
    """
    Extractor de grafo de llamadas (call graph) desde código Java.
    
    Analiza el AST de tree-sitter para detectar todas las llamadas de métodos
    y clasificarlas según su tipo (internas, a dependencias, estáticas, etc.).
    
    El análisis distingue entre:
    - Llamadas explícitas con this
    - Llamadas implícitas en la misma clase
    - Llamadas a campos inyectados (@Autowired)
    - Llamadas estáticas (ClassName.method)
    - Llamadas a super
    """
    
    def __init__(self):
        """Inicializa el extractor de call graph."""
        self._injected_fields: dict[str, str] = {}  # field_name -> field_type
    
    def extract_calls_from_class(
        self,
        class_node: Node,
        source_code: bytes,
        class_name: str,
        package: str = ""
    ) -> list[MethodCall]:
        """
        Extrae todas las llamadas de métodos desde una clase.
        
        Args:
            class_node: Nodo tree-sitter de class_declaration
            source_code: Código fuente como bytes
            class_name: Nombre de la clase
            package: Paquete de la clase
            
        Returns:
            Lista de MethodCall detectadas
        """
        calls: list[MethodCall] = []
        
        # Primero, identificar campos inyectados
        self._extract_injected_fields(class_node, source_code)
        
        # Luego, analizar cada método
        body_node = class_node.child_by_field_name("body")
        if not body_node:
            return calls
        
        for method_node in self._find_methods(body_node):
            method_name = self._get_method_name(method_node, source_code)
            if not method_name:
                continue
            
            # Extraer llamadas dentro de este método
            method_calls = self._extract_calls_from_method(
                method_node,
                source_code,
                class_name,
                method_name
            )
            calls.extend(method_calls)
        
        return calls
    
    def _extract_injected_fields(self, class_node: Node, source_code: bytes):
        """Detecta campos inyectados (@Autowired, @Inject) para identificar dependencias."""
        self._injected_fields.clear()
        
        body_node = class_node.child_by_field_name("body")
        if not body_node:
            return
        
        for child in body_node.children:
            if child.type != "field_declaration":
                continue
            
            # Verificar si tiene anotación de inyección
            has_injection = False
            for annotation_node in self._find_annotations(child):
                annotation_text = self._node_text(source_code, annotation_node)
                if any(ann in annotation_text for ann in ["@Autowired", "@Inject", "@Resource"]):
                    has_injection = True
                    break
            
            if not has_injection:
                continue
            
            # Extraer tipo y nombre del campo
            field_type = self._get_field_type(child, source_code)
            field_name = self._get_field_name(child, source_code)
            
            if field_type and field_name:
                self._injected_fields[field_name] = field_type
    
    def _extract_calls_from_method(
        self,
        method_node: Node,
        source_code: bytes,
        class_name: str,
        method_name: str
    ) -> list[MethodCall]:
        """Extrae todas las llamadas dentro de un método específico."""
        calls: list[MethodCall] = []
        
        # Buscar nodos method_invocation en el método
        for invocation_node in self._find_method_invocations(method_node):
            call = self._analyze_method_invocation(
                invocation_node,
                source_code,
                class_name,
                method_name
            )
            if call:
                calls.append(call)
        
        return calls
    
    def _analyze_method_invocation(
        self,
        invocation_node: Node,
        source_code: bytes,
        caller_class: str,
        caller_method: str
    ) -> MethodCall | None:
        """
        Analiza un nodo method_invocation y determina el tipo de llamada.
        
        Estructura típica de method_invocation en tree-sitter-java:
        - object (opcional): this, super, field_name, ClassName
        - name: nombre del método
        - arguments: lista de argumentos
        """
        # Obtener nombre del método llamado
        name_node = invocation_node.child_by_field_name("name")
        if not name_node:
            return None
        
        callee_method = self._node_text(source_code, name_node)
        if not callee_method:
            return None
        
        # Obtener el objeto/calificador (opcional)
        object_node = invocation_node.child_by_field_name("object")
        
        # Determinar tipo de llamada y calificador
        call_type, qualifier, full_callee = self._classify_call(
            object_node,
            callee_method,
            source_code,
            caller_class
        )
        
        # Línea de la llamada
        line = invocation_node.start_point[0] + 1 if hasattr(invocation_node, "start_point") else 0
        
        return MethodCall(
            caller_class=caller_class,
            caller_method=caller_method,
            callee=full_callee,
            call_type=call_type,
            line=line,
            qualifier=qualifier
        )
    
    def _classify_call(
        self,
        object_node: Node | None,
        callee_method: str,
        source_code: bytes,
        caller_class: str
    ) -> tuple[str, str | None, str]:
        """
        Clasifica una llamada de método según su contexto.
        
        Returns:
            Tupla (call_type, qualifier, full_callee)
        """
        # Sin calificador -> llamada interna implícita
        if object_node is None:
            return ("internal", None, f"{caller_class}.{callee_method}")
        
        # Obtener texto del calificador
        qualifier_text = self._node_text(source_code, object_node)
        
        # Llamada explícita a this
        if qualifier_text == "this":
            return ("internal", "this", f"{caller_class}.{callee_method}")
        
        # Llamada a super
        if qualifier_text == "super":
            return ("super", "super", f"super.{callee_method}")
        
        # Llamada estática (ClassName.method)
        if self._is_class_name(qualifier_text):
            return ("static", qualifier_text, f"{qualifier_text}.{callee_method}")
        
        # Llamada a dependencia inyectada
        if qualifier_text in self._injected_fields:
            field_type = self._injected_fields[qualifier_text]
            return ("dependency", qualifier_text, f"{field_type}.{callee_method}")
        
        # Llamada a variable local o parámetro
        # Intentamos inferir el tipo, pero si no podemos, marcamos como external
        return ("external", qualifier_text, f"{qualifier_text}.{callee_method}")
    
    def _is_class_name(self, text: str) -> bool:
        """Determina si un texto es un nombre de clase (PascalCase)."""
        if not text:
            return False
        # Heurística: nombres de clase empiezan con mayúscula
        return text[0].isupper() and not text.isupper()
    
    def _find_methods(self, body_node: Node) -> list[Node]:
        """Encuentra todos los nodos method_declaration en un body."""
        methods = []
        for child in body_node.children:
            if child.type == "method_declaration":
                methods.append(child)
        return methods
    
    def _find_method_invocations(self, node: Node) -> list[Node]:
        """Encuentra recursivamente todos los nodos method_invocation."""
        invocations = []
        
        def visit(n: Node):
            if n.type == "method_invocation":
                invocations.append(n)
            for child in n.children:
                visit(child)
        
        visit(node)
        return invocations
    
    def _find_annotations(self, node: Node) -> list[Node]:
        """Encuentra nodos de anotación en un nodo."""
        annotations = []
        for child in node.children:
            if child.type in ("annotation", "marker_annotation", "normal_annotation", "single_element_annotation"):
                annotations.append(child)
        return annotations
    
    def _get_method_name(self, method_node: Node, source_code: bytes) -> str | None:
        """Obtiene el nombre de un método desde su nodo."""
        name_node = method_node.child_by_field_name("name")
        if name_node:
            return self._node_text(source_code, name_node)
        return None
    
    def _get_field_type(self, field_node: Node, source_code: bytes) -> str | None:
        """Obtiene el tipo de un campo desde su nodo."""
        type_node = field_node.child_by_field_name("type")
        if type_node:
            return self._node_text(source_code, type_node).strip()
        return None
    
    def _get_field_name(self, field_node: Node, source_code: bytes) -> str | None:
        """Obtiene el nombre de un campo desde su nodo."""
        # El nombre del campo está en variable_declarator -> identifier
        for child in field_node.children:
            if child.type == "variable_declarator":
                for subchild in child.children:
                    if subchild.type == "identifier":
                        return self._node_text(source_code, subchild)
        return None
    
    def _node_text(self, source_code: bytes, node: Node) -> str:
        """Extrae texto de un nodo."""
        return source_code[node.start_byte:node.end_byte].decode("utf-8", errors="ignore")


def extract_call_graph(
    class_node: Node,
    source_code: bytes,
    class_name: str,
    package: str = ""
) -> dict[str, Any]:
    """
    Función de conveniencia para extraer call graph de una clase.
    
    Args:
        class_node: Nodo tree-sitter de la clase
        source_code: Código fuente como bytes
        class_name: Nombre de la clase
        package: Paquete de la clase
        
    Returns:
        Diccionario con información del call graph
    """
    extractor = CallGraphExtractor()
    calls = extractor.extract_calls_from_class(class_node, source_code, class_name, package)
    
    # Agrupar por tipo de llamada
    by_type: dict[str, int] = {
        "internal": 0,
        "dependency": 0,
        "static": 0,
        "super": 0,
        "external": 0
    }
    
    for call in calls:
        by_type[call.call_type] += 1
    
    # Método más llamado
    callee_counts: dict[str, int] = {}
    for call in calls:
        callee_counts[call.callee] = callee_counts.get(call.callee, 0) + 1
    
    most_called = max(callee_counts.items(), key=lambda x: x[1]) if callee_counts else (None, 0)
    
    return {
        "class_name": class_name,
        "package": package,
        "total_calls": len(calls),
        "calls_by_type": by_type,
        "most_called_method": most_called[0],
        "most_called_count": most_called[1],
        "calls": [
            {
                "caller": f"{c.caller_class}.{c.caller_method}",
                "callee": c.callee,
                "type": c.call_type,
                "line": c.line,
                "qualifier": c.qualifier
            }
            for c in calls
        ]
    }
