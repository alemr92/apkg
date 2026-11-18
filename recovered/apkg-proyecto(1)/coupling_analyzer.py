"""
Coupling Analyzer - Análisis de acoplamiento entre clases.

Este módulo implementa métricas de acoplamiento (coupling) que miden el grado de
interdependencia entre componentes del sistema:

- CBO (Coupling Between Objects): Número de clases acopladas
- Afferent Coupling (Ca): Número de clases que dependen de esta clase
- Efferent Coupling (Ce): Número de clases de las que esta clase depende
- Instability (I): Ce / (Ca + Ce) - Inestabilidad del componente
- Abstractness (A): Proporción de clases abstractas
- Distance from Main Sequence (D): |A + I - 1|

Un alto acoplamiento dificulta el mantenimiento y la evolución del código.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class CouplingMetrics:
    """Métricas de acoplamiento para una clase."""
    
    class_name: str
    cbo: int  # Coupling Between Objects
    afferent_coupling: int  # Ca - Clases que dependen de esta
    efferent_coupling: int  # Ce - Clases de las que esta depende
    instability: float  # I = Ce / (Ca + Ce)
    
    # Dependencias detalladas
    incoming_dependencies: list[str]  # Clases que llaman a esta
    outgoing_dependencies: list[str]  # Clases que esta llama
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte las métricas a diccionario."""
        return {
            "class_name": self.class_name,
            "cbo": self.cbo,
            "afferent_coupling": self.afferent_coupling,
            "efferent_coupling": self.efferent_coupling,
            "instability": self.instability,
            "incoming_dependencies": self.incoming_dependencies,
            "outgoing_dependencies": self.outgoing_dependencies,
            "coupling_level": self._get_coupling_level()
        }
    
    def _get_coupling_level(self) -> str:
        """Determina el nivel de acoplamiento basado en CBO."""
        if self.cbo <= 5:
            return "low"
        elif self.cbo <= 10:
            return "medium"
        elif self.cbo <= 15:
            return "high"
        else:
            return "very_high"


@dataclass
class PackageCouplingMetrics:
    """Métricas de acoplamiento para un paquete/módulo."""
    
    package_name: str
    abstractness: float  # A = Abstract classes / Total classes
    instability: float  # I = Ce / (Ca + Ce)
    distance_from_main_sequence: float  # D = |A + I - 1|
    
    total_classes: int
    abstract_classes: int
    concrete_classes: int
    
    afferent_coupling: int  # Paquetes que dependen de este
    efferent_coupling: int  # Paquetes de los que este depende
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte las métricas a diccionario."""
        return {
            "package_name": self.package_name,
            "abstractness": self.abstractness,
            "instability": self.instability,
            "distance_from_main_sequence": self.distance_from_main_sequence,
            "total_classes": self.total_classes,
            "abstract_classes": self.abstract_classes,
            "concrete_classes": self.concrete_classes,
            "afferent_coupling": self.afferent_coupling,
            "efferent_coupling": self.efferent_coupling,
            "zone": self._get_zone()
        }
    
    def _get_zone(self) -> str:
        """
        Determina la zona en el diagrama A vs I.
        
        - Zone of Pain: A=0, I=1 (concreto e inestable)
        - Zone of Uselessness: A=1, I=0 (abstracto y estable, pero sin uso)
        - Main Sequence: A + I ≈ 1 (equilibrio ideal)
        """
        if self.abstractness < 0.2 and self.instability > 0.8:
            return "zone_of_pain"
        elif self.abstractness > 0.8 and self.instability < 0.2:
            return "zone_of_uselessness"
        elif self.distance_from_main_sequence < 0.2:
            return "main_sequence"
        else:
            return "normal"


class CouplingAnalyzer:
    """
    Analizador de acoplamiento entre clases y paquetes.
    
    Calcula métricas de acoplamiento que ayudan a identificar componentes
    fuertemente acoplados que pueden ser difíciles de mantener o testear.
    """
    
    def __init__(self):
        """Inicializa el analizador de acoplamiento."""
        self.class_dependencies: dict[str, set[str]] = {}
        self.package_dependencies: dict[str, set[str]] = {}
        self.abstract_classes: set[str] = set()
    
    def add_dependency(
        self,
        from_class: str,
        to_class: str,
        from_package: str | None = None,
        to_package: str | None = None
    ) -> None:
        """
        Registra una dependencia entre clases.
        
        Args:
            from_class: Clase origen
            to_class: Clase destino
            from_package: Paquete de la clase origen (opcional)
            to_package: Paquete de la clase destino (opcional)
        """
        # Ignorar self-dependencies
        if from_class == to_class:
            return
        
        # Registrar dependencia de clase
        if from_class not in self.class_dependencies:
            self.class_dependencies[from_class] = set()
        self.class_dependencies[from_class].add(to_class)
        
        # Registrar dependencia de paquete si está disponible
        if from_package and to_package and from_package != to_package:
            if from_package not in self.package_dependencies:
                self.package_dependencies[from_package] = set()
            self.package_dependencies[from_package].add(to_package)
    
    def mark_as_abstract(self, class_name: str) -> None:
        """
        Marca una clase como abstracta.
        
        Args:
            class_name: Nombre de la clase abstracta
        """
        self.abstract_classes.add(class_name)
    
    def calculate_class_coupling(self, class_name: str) -> CouplingMetrics:
        """
        Calcula métricas de acoplamiento para una clase.
        
        Args:
            class_name: Nombre de la clase a analizar
            
        Returns:
            Métricas de acoplamiento de la clase
        """
        # Efferent coupling (Ce): Clases de las que esta depende
        outgoing = list(self.class_dependencies.get(class_name, set()))
        ce = len(outgoing)
        
        # Afferent coupling (Ca): Clases que dependen de esta
        incoming = []
        for source, targets in self.class_dependencies.items():
            if class_name in targets and source != class_name:
                incoming.append(source)
        ca = len(incoming)
        
        # CBO: Total de clases acopladas (sin duplicados)
        cbo = len(set(incoming + outgoing))
        
        # Instability: I = Ce / (Ca + Ce)
        total = ca + ce
        instability = ce / total if total > 0 else 0.0
        
        return CouplingMetrics(
            class_name=class_name,
            cbo=cbo,
            afferent_coupling=ca,
            efferent_coupling=ce,
            instability=instability,
            incoming_dependencies=incoming,
            outgoing_dependencies=outgoing
        )
    
    def calculate_package_coupling(
        self,
        package_name: str,
        classes_in_package: list[str]
    ) -> PackageCouplingMetrics:
        """
        Calcula métricas de acoplamiento para un paquete.
        
        Args:
            package_name: Nombre del paquete
            classes_in_package: Lista de clases en el paquete
            
        Returns:
            Métricas de acoplamiento del paquete
        """
        total_classes = len(classes_in_package)
        
        if total_classes == 0:
            return PackageCouplingMetrics(
                package_name=package_name,
                abstractness=0.0,
                instability=0.0,
                distance_from_main_sequence=1.0,
                total_classes=0,
                abstract_classes=0,
                concrete_classes=0,
                afferent_coupling=0,
                efferent_coupling=0
            )
        
        # Contar clases abstractas
        abstract_count = sum(
            1 for cls in classes_in_package
            if cls in self.abstract_classes
        )
        concrete_count = total_classes - abstract_count
        
        # Abstractness: A = Abstract classes / Total classes
        abstractness = abstract_count / total_classes
        
        # Calcular acoplamiento del paquete
        outgoing_packages = self.package_dependencies.get(package_name, set())
        ce = len(outgoing_packages)
        
        # Paquetes que dependen de este
        incoming_packages = set()
        for pkg, targets in self.package_dependencies.items():
            if package_name in targets and pkg != package_name:
                incoming_packages.add(pkg)
        ca = len(incoming_packages)
        
        # Instability: I = Ce / (Ca + Ce)
        total = ca + ce
        instability = ce / total if total > 0 else 0.0
        
        # Distance from Main Sequence: D = |A + I - 1|
        distance = abs(abstractness + instability - 1.0)
        
        return PackageCouplingMetrics(
            package_name=package_name,
            abstractness=abstractness,
            instability=instability,
            distance_from_main_sequence=distance,
            total_classes=total_classes,
            abstract_classes=abstract_count,
            concrete_classes=concrete_count,
            afferent_coupling=ca,
            efferent_coupling=ce
        )
    
    def get_highly_coupled_classes(self, threshold: int = 10) -> list[CouplingMetrics]:
        """
        Identifica clases con alto acoplamiento.
        
        Args:
            threshold: Umbral de CBO para considerar alto acoplamiento
            
        Returns:
            Lista de clases con alto acoplamiento, ordenadas por CBO
        """
        highly_coupled = []
        
        # Analizar todas las clases conocidas
        all_classes = set(self.class_dependencies.keys())
        for deps in self.class_dependencies.values():
            all_classes.update(deps)
        
        for class_name in all_classes:
            metrics = self.calculate_class_coupling(class_name)
            if metrics.cbo >= threshold:
                highly_coupled.append(metrics)
        
        # Ordenar por CBO descendente
        highly_coupled.sort(key=lambda m: m.cbo, reverse=True)
        
        return highly_coupled
    
    def get_unstable_classes(self, threshold: float = 0.8) -> list[CouplingMetrics]:
        """
        Identifica clases inestables (alta instabilidad).
        
        Args:
            threshold: Umbral de instabilidad (0.0 - 1.0)
            
        Returns:
            Lista de clases inestables, ordenadas por instabilidad
        """
        unstable = []
        
        all_classes = set(self.class_dependencies.keys())
        for deps in self.class_dependencies.values():
            all_classes.update(deps)
        
        for class_name in all_classes:
            metrics = self.calculate_class_coupling(class_name)
            if metrics.instability >= threshold:
                unstable.append(metrics)
        
        # Ordenar por instabilidad descendente
        unstable.sort(key=lambda m: m.instability, reverse=True)
        
        return unstable
    
    def analyze_all_classes(self) -> list[CouplingMetrics]:
        """
        Analiza el acoplamiento de todas las clases conocidas.
        
        Returns:
            Lista de métricas de acoplamiento para todas las clases
        """
        all_classes = set(self.class_dependencies.keys())
        for deps in self.class_dependencies.values():
            all_classes.update(deps)
        
        metrics = [
            self.calculate_class_coupling(cls)
            for cls in all_classes
        ]
        
        # Ordenar por CBO descendente
        metrics.sort(key=lambda m: m.cbo, reverse=True)
        
        return metrics
    
    def get_coupling_summary(self) -> dict[str, Any]:
        """
        Genera un resumen del análisis de acoplamiento.
        
        Returns:
            Diccionario con estadísticas de acoplamiento
        """
        all_metrics = self.analyze_all_classes()
        
        if not all_metrics:
            return {
                "total_classes": 0,
                "average_cbo": 0.0,
                "max_cbo": 0,
                "highly_coupled_count": 0
            }
        
        # Calcular estadísticas
        cbos = [m.cbo for m in all_metrics]
        instabilities = [m.instability for m in all_metrics]
        
        return {
            "total_classes": len(all_metrics),
            "average_cbo": sum(cbos) / len(cbos),
            "max_cbo": max(cbos),
            "min_cbo": min(cbos),
            "average_instability": sum(instabilities) / len(instabilities),
            "highly_coupled_count": sum(1 for cbo in cbos if cbo > 10),
            "unstable_count": sum(1 for i in instabilities if i > 0.8),
            "stable_count": sum(1 for i in instabilities if i < 0.2)
        }


def analyze_coupling_from_calls(call_data: list[dict[str, Any]]) -> dict[str, Any]:
    """
    Analiza acoplamiento desde datos de llamadas.
    
    Args:
        call_data: Lista de llamadas (ej: desde call_graph_data)
        
    Returns:
        Diccionario con análisis de acoplamiento
    """
    analyzer = CouplingAnalyzer()
    
    # Procesar llamadas
    for call in call_data:
        caller = call.get("caller_class", "")
        callee = call.get("callee", "")
        
        if not caller or not callee:
            continue
        
        # Extraer clase del callee (puede estar en formato "Class.method")
        callee_class = callee.split(".")[0] if "." in callee else callee
        
        # Registrar dependencia
        analyzer.add_dependency(caller, callee_class)
    
    # Generar análisis
    all_metrics = analyzer.analyze_all_classes()
    highly_coupled = analyzer.get_highly_coupled_classes()
    unstable = analyzer.get_unstable_classes()
    summary = analyzer.get_coupling_summary()
    
    return {
        "summary": summary,
        "all_classes": [m.to_dict() for m in all_metrics[:50]],  # Top 50
        "highly_coupled": [m.to_dict() for m in highly_coupled[:20]],  # Top 20
        "unstable": [m.to_dict() for m in unstable[:20]]  # Top 20
    }
