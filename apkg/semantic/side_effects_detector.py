"""
Side Effects Detector - Detecta efectos secundarios en métodos.

Este módulo analiza el AST para identificar side effects en métodos:
- Modificaciones de estado (asignaciones a fields)
- Operaciones I/O (DB, archivos, red)
- Mutación de parámetros
- Llamadas a métodos con efectos conocidos

Permite clasificar métodos como: pure, read-only, mutating.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from typing import Any

from tree_sitter import Node


class SideEffectType(str, Enum):
    """Tipos de side effects detectables."""
    
    STATE_MUTATION = "state_mutation"
    """Modificación de un field de la clase."""
    
    PARAMETER_MUTATION = "parameter_mutation"  
    """Modificación de un parámetro."""
    
    DATABASE_WRITE = "database_write"
    """Operación de escritura en base de datos."""
    
    DATABASE_READ = "database_read"
    """Operación de lectura en base de datos."""
    
    FILE_IO = "file_io"
    """Operación de I/O con archivos."""
    
    NETWORK_IO = "network_io"
    """Operación de red (HTTP, socket, etc.)."""
    
    LOGGING = "logging"
    """Operación de logging."""
    
    EXCEPTION_THROW = "exception_throw"
    """Lanzamiento de excepción."""


@dataclass(frozen=True, slots=True)
class SideEffect:
    """Representa un side effect detectado."""
    
    type: SideEffectType
    """Tipo de side effect."""
    
    description: str
    """Descripción del efecto."""
    
    line: int
    """Línea donde ocurre."""
    
    target: str | None = None
    """Variable/field afectado (si aplica)."""


@dataclass(frozen=True, slots=True)
class MethodPurity:
    """Clasificación de pureza de un método."""
    
    is_pure: bool
    """True si el método no tiene side effects."""
    
    is_read_only: bool
    """True si solo lee pero no modifica estado."""
    
    side_effects: list[SideEffect]
    """Lista de side effects detectados."""
    
    purity_level: str
    """Nivel de pureza: 'pure' | 'read_only' | 'mutating' | 'io_heavy'."""


class SideEffectsDetector:
    """
    Detector de side effects en métodos.
    
    Analiza el AST de un método para identificar todos los efectos
    secundarios que produce.
    """
    
    # Métodos conocidos que producen side effects de DB
    DB_WRITE_METHODS = {
        "save", "persist", "update", "delete", "remove",
        "insert", "create", "flush", "merge", "saveAll",
        "deleteAll", "deleteById"
    }
    
    DB_READ_METHODS = {
        "find", "findById", "findAll", "findBy", "get",
        "query", "select", "load", "loadAll", "count",
        "exists", "existsById"
    }
    
    # Métodos de I/O
    FILE_IO_METHODS = {
        "write", "read", "open", "close", "flush",
        "createFile", "deleteFile", "copy", "move"
    }
    
    NETWORK_METHODS = {
        "get", "post", "put", "delete", "patch",
        "sendRequest", "fetch", "call", "invoke"
    }
    
    LOGGING_METHODS = {
        "log", "debug", "info", "warn", "error", "trace"
    }
    
    def detect(self, method_node: Node, source_code: bytes) -> MethodPurity:
        """
        Detecta todos los side effects en un método.
        
        Args:
            method_node: Nodo del método a analizar
            source_code: Código fuente como bytes
            
        Returns:
            MethodPurity con clasificación y lista de efectos
        """
        side_effects: list[SideEffect] = []
        
        # Obtener body del método
        body = self._get_method_body(method_node)
        if not body:
            # Método sin body (abstract/interface) - considerado pure
            return MethodPurity(
                is_pure=True,
                is_read_only=True,
                side_effects=[],
                purity_level="pure"
            )
        
        # Detectar diferentes tipos de side effects
        side_effects.extend(self._detect_field_mutations(body, source_code))
        side_effects.extend(self._detect_parameter_mutations(body, source_code))
        side_effects.extend(self._detect_db_operations(body, source_code))
        side_effects.extend(self._detect_io_operations(body, source_code))
        side_effects.extend(self._detect_exception_throws(body))
        
        # Clasificar pureza
        is_pure = len(side_effects) == 0
        is_read_only = not any(
            e.type in {
                SideEffectType.STATE_MUTATION,
                SideEffectType.PARAMETER_MUTATION,
                SideEffectType.DATABASE_WRITE,
                SideEffectType.FILE_IO
            }
            for e in side_effects
        )
        
        purity_level = self._determine_purity_level(side_effects)
        
        return MethodPurity(
            is_pure=is_pure,
            is_read_only=is_read_only,
            side_effects=side_effects,
            purity_level=purity_level
        )
    
    def _get_method_body(self, method_node: Node) -> Node | None:
        """Extrae el body del método."""
        for child in method_node.children:
            if child.type == "block":
                return child
        return None
    
    def _detect_field_mutations(self, body: Node, source_code: bytes) -> list[SideEffect]:
        """Detecta modificaciones a fields de la clase (this.field = value)."""
        mutations: list[SideEffect] = []
        
        def visit(node: Node):
            # Asignaciones: x = value
            if node.type == "assignment_expression":
                # Verificar si el lado izquierdo es un field access (this.field)
                left_child = node.children[0] if node.children else None
                if left_child and left_child.type == "field_access":
                    # Extraer nombre del field
                    field_name = self._extract_field_name(left_child, source_code)
                    if field_name:
                        mutations.append(SideEffect(
                            type=SideEffectType.STATE_MUTATION,
                            description=f"Modifica el field '{field_name}'",
                            line=node.start_point[0] + 1,
                            target=field_name
                        ))
            
            for child in node.children:
                visit(child)
        
        visit(body)
        return mutations
    
    def _detect_parameter_mutations(self, body: Node, source_code: bytes) -> list[SideEffect]:
        """Detecta modificaciones a parámetros del método."""
        # En Java, los parámetros son efectivamente final (no se pueden reasignar)
        # Pero podemos modificar sus propiedades
        mutations: list[SideEffect] = []
        
        # TODO: Implementar detección de param.setXxx() llamadas
        # Por ahora, retornar lista vacía
        
        return mutations
    
    def _detect_db_operations(self, body: Node, source_code: bytes) -> list[SideEffect]:
        """Detecta operaciones de base de datos."""
        db_ops: list[SideEffect] = []
        
        def visit(node: Node):
            if node.type == "method_invocation":
                method_name = self._extract_invocation_method_name(node, source_code)
                
                if method_name in self.DB_WRITE_METHODS:
                    db_ops.append(SideEffect(
                        type=SideEffectType.DATABASE_WRITE,
                        description=f"Operación de escritura DB: {method_name}()",
                        line=node.start_point[0] + 1,
                        target=method_name
                    ))
                
                elif method_name in self.DB_READ_METHODS:
                    db_ops.append(SideEffect(
                        type=SideEffectType.DATABASE_READ,
                        description=f"Operación de lectura DB: {method_name}()",
                        line=node.start_point[0] + 1,
                        target=method_name
                    ))
            
            for child in node.children:
                visit(child)
        
        visit(body)
        return db_ops
    
    def _detect_io_operations(self, body: Node, source_code: bytes) -> list[SideEffect]:
        """Detecta operaciones de I/O (archivos, red, logging)."""
        io_ops: list[SideEffect] = []
        
        def visit(node: Node):
            if node.type == "method_invocation":
                method_name = self._extract_invocation_method_name(node, source_code)
                
                if method_name in self.FILE_IO_METHODS:
                    io_ops.append(SideEffect(
                        type=SideEffectType.FILE_IO,
                        description=f"Operación de I/O archivo: {method_name}()",
                        line=node.start_point[0] + 1,
                        target=method_name
                    ))
                
                elif method_name in self.NETWORK_METHODS:
                    # Verificar contexto para evitar falsos positivos (ej: .get() de Map)
                    # Por ahora, solo detectar si está en un contexto REST
                    io_ops.append(SideEffect(
                        type=SideEffectType.NETWORK_IO,
                        description=f"Operación de red: {method_name}()",
                        line=node.start_point[0] + 1,
                        target=method_name
                    ))
                
                elif method_name in self.LOGGING_METHODS:
                    io_ops.append(SideEffect(
                        type=SideEffectType.LOGGING,
                        description=f"Logging: {method_name}()",
                        line=node.start_point[0] + 1,
                        target=method_name
                    ))
            
            for child in node.children:
                visit(child)
        
        visit(body)
        return io_ops
    
    def _detect_exception_throws(self, body: Node) -> list[SideEffect]:
        """Detecta lanzamiento de excepciones."""
        throws: list[SideEffect] = []
        
        def visit(node: Node):
            if node.type == "throw_statement":
                throws.append(SideEffect(
                    type=SideEffectType.EXCEPTION_THROW,
                    description="Lanza una excepción",
                    line=node.start_point[0] + 1
                ))
            
            for child in node.children:
                visit(child)
        
        visit(body)
        return throws
    
    def _extract_field_name(self, field_access_node: Node, source_code: bytes) -> str | None:
        """Extrae el nombre del field desde un nodo field_access."""
        for child in field_access_node.children:
            if child.type == "identifier":
                # El último identifier es el nombre del field
                return child.text.decode("utf-8", errors="ignore") if child.text else None
        return None
    
    def _extract_invocation_method_name(self, invocation_node: Node, source_code: bytes) -> str | None:
        """Extrae el nombre del método desde method_invocation."""
        for child in invocation_node.children:
            if child.type == "identifier":
                return child.text.decode("utf-8", errors="ignore") if child.text else None
            
            elif child.type == "field_access":
                # Para llamadas encadenadas
                for subchild in child.children:
                    if subchild.type == "identifier":
                        method_name = subchild.text.decode("utf-8", errors="ignore") if subchild.text else None
                        if method_name:
                            return method_name
        return None
    
    def _determine_purity_level(self, side_effects: list[SideEffect]) -> str:
        """
        Determina el nivel de pureza basado en los side effects.
        
        Returns:
            'pure' | 'read_only' | 'mutating' | 'io_heavy'
        """
        if not side_effects:
            return "pure"
        
        has_mutations = any(
            e.type in {SideEffectType.STATE_MUTATION, SideEffectType.PARAMETER_MUTATION}
            for e in side_effects
        )
        
        has_writes = any(
            e.type in {SideEffectType.DATABASE_WRITE, SideEffectType.FILE_IO}
            for e in side_effects
        )
        
        io_count = sum(
            1 for e in side_effects
            if e.type in {
                SideEffectType.DATABASE_READ,
                SideEffectType.DATABASE_WRITE,
                SideEffectType.FILE_IO,
                SideEffectType.NETWORK_IO
            }
        )
        
        if io_count >= 3:
            return "io_heavy"
        elif has_writes or has_mutations:
            return "mutating"
        else:
            return "read_only"


def detect_side_effects(method_node: Node, source_code: bytes) -> dict[str, Any]:
    """
    Función de conveniencia para detectar side effects.
    
    Args:
        method_node: Nodo del método
        source_code: Código fuente como bytes
        
    Returns:
        Diccionario con información de pureza y side effects
    """
    detector = SideEffectsDetector()
    purity = detector.detect(method_node, source_code)
    
    return {
        "is_pure": purity.is_pure,
        "is_read_only": purity.is_read_only,
        "purity_level": purity.purity_level,
        "side_effects": [
            {
                "type": effect.type.value,
                "description": effect.description,
                "line": effect.line,
                "target": effect.target
            }
            for effect in purity.side_effects
        ]
    }
