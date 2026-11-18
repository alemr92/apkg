"""
Cohesion Calculator - Cálculo de métricas de cohesión de clases.

Implementa:
- LCOM4 (Lack of Cohesion in Methods 4): Mide componentes conectados de métodos
- TCC (Tight Class Cohesion): Porcentaje de pares de métodos que acceden atributos comunes
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class CohesionMetrics:
    """Métricas de cohesión de una clase."""
    
    lcom4: int  # Número de componentes conectados (1 = alta cohesión)
    tcc: float  # Tight Class Cohesion (0.0 - 1.0)
    lcc: float  # Loose Class Cohesion (0.0 - 1.0)
    field_access_count: int  # Total de accesos a fields
    method_pairs: int  # Total de pares de métodos
    connected_pairs: int  # Pares de métodos conectados
    
    def cohesion_level(self) -> str:
        """Retorna nivel de cohesión (very_high, high, medium, low, very_low)."""
        if self.lcom4 == 1 and self.tcc >= 0.7:
            return "very_high"
        elif self.lcom4 <= 2 and self.tcc >= 0.5:
            return "high"
        elif self.lcom4 <= 3 or self.tcc >= 0.3:
            return "medium"
        elif self.lcom4 <= 5 or self.tcc >= 0.15:
            return "low"
        else:
            return "very_low"
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "lcom4": self.lcom4,
            "tcc": round(self.tcc, 3),
            "lcc": round(self.lcc, 3),
            "field_access_count": self.field_access_count,
            "method_pairs": self.method_pairs,
            "connected_pairs": self.connected_pairs,
            "cohesion_level": self.cohesion_level()
        }


class CohesionCalculator:
    """
    Calculador de métricas de cohesión.
    
    Analiza cómo los métodos de una clase acceden a sus atributos
    para determinar el nivel de cohesión.
    """
    
    @staticmethod
    def calculate_lcom4(class_data: dict[str, Any]) -> int:
        """
        Calcula LCOM4 (Lack of Cohesion in Methods 4).
        
        LCOM4 cuenta el número de componentes conectados en el grafo
        de métodos donde dos métodos están conectados si acceden al
        menos un field común.
        
        Interpretación:
        - LCOM4 = 1: Alta cohesión (todos los métodos conectados)
        - LCOM4 > 1: Baja cohesión (clase hace múltiples cosas)
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            Número de componentes conectados
        """
        methods = class_data.get("methods", [])
        fields = class_data.get("fields", [])
        
        if not methods or not fields:
            return 1  # Sin métodos o fields, cohesión no aplica
        
        # Construir grafo de acceso a fields por método
        field_names = {f.get("name") if isinstance(f, dict) else f for f in fields}
        method_field_access = {}
        
        for method in methods:
            if isinstance(method, dict):
                method_name = method.get("name", "")
                # Buscar accesos a fields en el código del método
                # Por ahora, asumimos que un método accede a fields si los menciona
                accessed_fields = set()
                
                # Análisis simple: buscar nombres de fields en el cuerpo
                method_body = method.get("body", "")
                if method_body:
                    for field_name in field_names:
                        if field_name and field_name in method_body:
                            accessed_fields.add(field_name)
                
                method_field_access[method_name] = accessed_fields
        
        # Calcular componentes conectados usando DFS
        visited = set()
        components = 0
        
        def dfs(method_name: str) -> None:
            """DFS para encontrar métodos conectados."""
            if method_name in visited:
                return
            visited.add(method_name)
            
            current_fields = method_field_access.get(method_name, set())
            
            # Visitar métodos que acceden a fields comunes
            for other_method, other_fields in method_field_access.items():
                if other_method not in visited:
                    if current_fields & other_fields:  # Intersección
                        dfs(other_method)
        
        # Contar componentes
        for method_name in method_field_access:
            if method_name not in visited:
                dfs(method_name)
                components += 1
        
        return max(1, components)
    
    @staticmethod
    def calculate_tcc(class_data: dict[str, Any]) -> float:
        """
        Calcula TCC (Tight Class Cohesion).
        
        TCC = NP / NP_max
        
        Donde:
        - NP: Número de pares de métodos que acceden directamente a fields comunes
        - NP_max: Número máximo de pares posibles = N*(N-1)/2
        
        Interpretación:
        - TCC = 1.0: Cohesión perfecta
        - TCC ≥ 0.5: Cohesión aceptable
        - TCC < 0.3: Cohesión baja
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            TCC entre 0.0 y 1.0
        """
        methods = class_data.get("methods", [])
        fields = class_data.get("fields", [])
        
        if len(methods) < 2:
            return 1.0  # Con 0-1 métodos, cohesión es perfecta por defecto
        
        field_names = {f.get("name") if isinstance(f, dict) else f for f in fields}
        
        # Construir accesos a fields por método
        method_field_access = {}
        for method in methods:
            if isinstance(method, dict):
                method_name = method.get("name", "")
                accessed_fields = set()
                
                method_body = method.get("body", "")
                if method_body:
                    for field_name in field_names:
                        if field_name and field_name in method_body:
                            accessed_fields.add(field_name)
                
                method_field_access[method_name] = accessed_fields
        
        # Contar pares conectados
        method_names = list(method_field_access.keys())
        connected_pairs = 0
        
        for i in range(len(method_names)):
            for j in range(i + 1, len(method_names)):
                fields_i = method_field_access[method_names[i]]
                fields_j = method_field_access[method_names[j]]
                
                if fields_i & fields_j:  # Si comparten al menos un field
                    connected_pairs += 1
        
        # Calcular TCC
        max_pairs = len(method_names) * (len(method_names) - 1) // 2
        return connected_pairs / max_pairs if max_pairs > 0 else 1.0
    
    @staticmethod
    def calculate_lcc(class_data: dict[str, Any]) -> float:
        """
        Calcula LCC (Loose Class Cohesion).
        
        Similar a TCC pero considera conexiones directas e indirectas.
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            LCC entre 0.0 y 1.0
        """
        # Por ahora, LCC = TCC (simplificación)
        # Implementación completa requeriría analizar conexiones transitivas
        return CohesionCalculator.calculate_tcc(class_data)
    
    @staticmethod
    def calculate_all(class_data: dict[str, Any]) -> CohesionMetrics:
        """
        Calcula todas las métricas de cohesión.
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            CohesionMetrics con todas las métricas
        """
        lcom4 = CohesionCalculator.calculate_lcom4(class_data)
        tcc = CohesionCalculator.calculate_tcc(class_data)
        lcc = CohesionCalculator.calculate_lcc(class_data)
        
        methods = class_data.get("methods", [])
        n_methods = len(methods)
        method_pairs = n_methods * (n_methods - 1) // 2 if n_methods > 1 else 0
        connected_pairs = int(tcc * method_pairs) if method_pairs > 0 else 0
        
        return CohesionMetrics(
            lcom4=lcom4,
            tcc=tcc,
            lcc=lcc,
            field_access_count=0,  # TODO: contar accesos reales
            method_pairs=method_pairs,
            connected_pairs=connected_pairs
        )


def calculate_lcom4(class_data: dict[str, Any]) -> int:
    """Helper function: calcula LCOM4."""
    return CohesionCalculator.calculate_lcom4(class_data)


def calculate_tcc(class_data: dict[str, Any]) -> float:
    """Helper function: calcula TCC."""
    return CohesionCalculator.calculate_tcc(class_data)
