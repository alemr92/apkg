"""
Stack Technology Detector.

Detecta automáticamente el stack tecnológico utilizado en el proyecto
basándose en anotaciones, imports, y patrones de código.
"""

from typing import Dict, List, Any, Set
from dataclasses import dataclass, field


@dataclass
class TechnologyStack:
    """Representa el stack tecnológico detectado."""
    
    frameworks: List[str] = field(default_factory=list)
    libraries: List[str] = field(default_factory=list)
    patterns: List[str] = field(default_factory=list)
    platforms: List[str] = field(default_factory=list)
    version_hints: Dict[str, str] = field(default_factory=dict)
    confidence: Dict[str, float] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        """Serializa a diccionario."""
        return {
            "frameworks": self.frameworks,
            "libraries": self.libraries,
            "patterns": self.patterns,
            "platforms": self.platforms,
            "version_hints": self.version_hints,
            "confidence": self.confidence
        }
    
    def get_summary(self) -> str:
        """Genera un resumen del stack en una línea."""
        parts = []
        if self.frameworks:
            parts.append(f"{', '.join(self.frameworks[:3])}")
        if self.libraries:
            parts.append(f"+ {len(self.libraries)} libraries")
        if self.patterns:
            parts.append(f"({', '.join(self.patterns[:2])})")
        return " ".join(parts) if parts else "Stack no detectado"


class StackDetector:
    """
    Detecta el stack tecnológico basándose en anotaciones, imports y patrones.
    """
    
    # Mapeo de anotaciones a frameworks
    FRAMEWORK_ANNOTATIONS = {
        "org.springframework": "Spring Framework",
        "@SpringBootApplication": "Spring Boot",
        "@RestController": "Spring Web",
        "@Controller": "Spring MVC",
        "@Service": "Spring Core",
        "@Repository": "Spring Data",
        "@Entity": "JPA",
        "@Table": "JPA",
        "@Configuration": "Spring Configuration",
        "@Component": "Spring Core",
        "@Autowired": "Spring DI",
        "@Transactional": "Spring Transactions",
        "@EnableWebSecurity": "Spring Security",
        "@EnableJpaRepositories": "Spring Data JPA",
        "javax.persistence": "JPA",
        "jakarta.persistence": "Jakarta EE (JPA 3.0+)",
        "@GetMapping": "Spring Web",
        "@PostMapping": "Spring Web",
        "@PutMapping": "Spring Web",
        "@DeleteMapping": "Spring Web",
        "@RequestMapping": "Spring Web",
        "@PathVariable": "Spring Web",
        "@RequestBody": "Spring Web",
        "@ResponseBody": "Spring Web",
        "org.hibernate": "Hibernate",
        "com.fasterxml.jackson": "Jackson JSON",
        "@JsonProperty": "Jackson",
        "@JsonIgnore": "Jackson",
        "lombok": "Lombok",
        "@Data": "Lombok",
        "@Getter": "Lombok",
        "@Setter": "Lombok",
        "@Builder": "Lombok",
        "@AllArgsConstructor": "Lombok",
        "@NoArgsConstructor": "Lombok",
        "org.slf4j": "SLF4J Logging",
        "org.apache.logging.log4j": "Log4j2",
        "@Test": "JUnit/Testing",
        "@Mock": "Mockito",
        "@InjectMocks": "Mockito",
        "org.junit": "JUnit",
        "org.mockito": "Mockito",
        "org.springframework.kafka": "Spring Kafka",
        "org.springframework.amqp": "Spring AMQP (RabbitMQ)",
        "org.springframework.data.redis": "Spring Data Redis",
        "org.springframework.data.mongodb": "Spring Data MongoDB",
        "io.swagger": "Swagger/OpenAPI",
        "org.springdoc": "SpringDoc OpenAPI",
        "@ApiOperation": "Swagger",
        "@Api": "Swagger",
        "org.springframework.security": "Spring Security",
        "org.springframework.cloud": "Spring Cloud",
        "@EnableEurekaClient": "Spring Cloud Netflix",
        "@EnableCircuitBreaker": "Spring Cloud Circuit Breaker",
        "@FeignClient": "Spring Cloud OpenFeign",
        "org.springframework.boot.actuator": "Spring Boot Actuator",
        "org.springframework.validation": "Bean Validation",
        "@Valid": "Bean Validation",
        "@NotNull": "Bean Validation",
        "@Size": "Bean Validation",
        "org.springframework.cache": "Spring Cache",
        "@Cacheable": "Spring Cache",
        "org.springframework.scheduling": "Spring Scheduling",
        "@Scheduled": "Spring Scheduling",
        "@Async": "Spring Async",
    }
    
    # Patrones arquitectónicos detectables
    PATTERN_INDICATORS = {
        "MVC": ["@Controller", "@RestController", "@GetMapping", "@PostMapping"],
        "REST API": ["@RestController", "@RequestMapping", "@PathVariable", "@RequestBody"],
        "Dependency Injection": ["@Autowired", "@Inject", "@Component", "@Service"],
        "Repository Pattern": ["@Repository", "Repository", "Dao"],
        "Service Layer": ["@Service", "Service"],
        "DTO Pattern": ["Dto", "DTO"],
        "Microservices": ["@FeignClient", "@EnableEurekaClient", "RestTemplate"],
        "Event-Driven": ["@KafkaListener", "@RabbitListener", "@EventListener"],
        "CQRS": ["Command", "Query", "Handler"],
        "Hexagonal Architecture": ["Port", "Adapter", "UseCase"],
        "Clean Architecture": ["UseCase", "Presenter", "Gateway"],
        "Domain-Driven Design": ["@Entity", "@Aggregate", "@ValueObject", "Repository"],
    }
    
    def __init__(self):
        """Inicializa el detector."""
        self.detected_frameworks: Set[str] = set()
        self.detected_libraries: Set[str] = set()
        self.detected_patterns: Set[str] = set()
        self.annotation_counts: Dict[str, int] = {}
        self.confidence_scores: Dict[str, float] = {}
    
    def detect_from_model(self, model: Dict[str, Any]) -> TechnologyStack:
        """
        Detecta el stack tecnológico desde el modelo completo.
        
        Args:
            model: Modelo APKG con entidades analizadas
            
        Returns:
            TechnologyStack con toda la información detectada
        """
        self._reset()
        
        # Check if detection info is available (from Detector module)
        metadata = model.get("metadata", {})
        detection = metadata.get("detection", {})
        detected_language = (detection.get("language") or {}).get("name", "")
        detected_frameworks_list = detection.get("frameworks", [])
        
        # If it's a Python project, use the Detector's framework info directly
        if detected_language and detected_language.lower() == "python":
            return self._build_python_stack(detected_frameworks_list, model)
        
        # If it's a TypeScript project, use the Detector's framework info
        if detected_language and detected_language.lower() == "typescript":
            return self._build_typescript_stack(detected_frameworks_list, model)
        
        # Analizar todas las entidades (Java/Spring path)
        entities = model.get("entities", {})
        for entity_type in ["controllers", "services", "repositories", "dtos"]:
            for entity in entities.get(entity_type, []):
                self._analyze_entity(entity)
        
        # Detectar patrones arquitectónicos
        self._detect_patterns(entities)
        
        # Calcular confianza
        self._calculate_confidence()
        
        # Detectar plataforma
        platforms = self._detect_platform()
        
        # Construir resultado
        return TechnologyStack(
            frameworks=sorted(list(self.detected_frameworks)),
            libraries=sorted(list(self.detected_libraries)),
            patterns=sorted(list(self.detected_patterns)),
            platforms=platforms,
            version_hints=self._detect_versions(),
            confidence=self.confidence_scores
        )
    
    def _build_python_stack(self, detected_frameworks: List[Dict[str, Any]], model: Dict[str, Any]) -> TechnologyStack:
        """Build technology stack for Python projects using Detector info."""
        frameworks: List[str] = []
        libraries: List[str] = []
        patterns: List[str] = []
        confidence: Dict[str, float] = {}
        
        # Main frameworks vs libraries
        main_frameworks = {"FastAPI", "Flask", "Django", "Django REST Framework"}
        
        for fw in detected_frameworks:
            name = fw.get("name", "")
            conf = fw.get("confidence", 0.9)
            if name in main_frameworks:
                frameworks.append(name)
            else:
                libraries.append(name)
            confidence[name] = conf
        
        # Detect patterns from entity structure
        entities = model.get("entities", {})
        has_controllers = len(entities.get("controllers", [])) > 0
        has_services = len(entities.get("services", [])) > 0
        has_repositories = len(entities.get("repositories", [])) > 0
        
        if has_controllers and has_services and has_repositories:
            patterns.append("Layered Architecture")
        if has_services:
            patterns.append("Service Layer")
        if has_repositories:
            patterns.append("Repository Pattern")
        
        # Detect patterns from endpoints
        endpoints = model.get("endpoints", [])
        if endpoints:
            patterns.append("REST API")
        
        # Detect pattern based on framework
        if "FastAPI" in frameworks:
            patterns.append("Dependency Injection")
        if "Django" in frameworks or "Django REST Framework" in frameworks:
            patterns.append("MVC")
        
        return TechnologyStack(
            frameworks=sorted(frameworks),
            libraries=sorted(libraries),
            patterns=sorted(set(patterns)),
            platforms=["Python"],
            version_hints={},
            confidence=confidence,
        )
    
    def _build_typescript_stack(self, detected_frameworks: List[Dict[str, Any]], model: Dict[str, Any]) -> TechnologyStack:
        """Build technology stack for TypeScript projects using Detector info."""
        frameworks: List[str] = []
        libraries: List[str] = []
        patterns: List[str] = []
        confidence: Dict[str, float] = {}
        
        main_frameworks = {"NestJS", "Express", "Fastify"}
        
        for fw in detected_frameworks:
            name = fw.get("name", "")
            conf = fw.get("confidence", 0.9)
            if name in main_frameworks:
                frameworks.append(name)
            else:
                libraries.append(name)
            confidence[name] = conf
        
        # Detect patterns from entity structure
        entities = model.get("entities", {})
        has_controllers = len(entities.get("controllers", [])) > 0
        has_services = len(entities.get("services", [])) > 0
        has_repositories = len(entities.get("repositories", [])) > 0
        
        if has_controllers and has_services and has_repositories:
            patterns.append("Layered Architecture")
        if has_services:
            patterns.append("Service Layer")
        if has_repositories:
            patterns.append("Repository Pattern")
        
        endpoints = model.get("endpoints", [])
        if endpoints:
            patterns.append("REST API")
        
        if "NestJS" in frameworks:
            patterns.append("Dependency Injection")
            patterns.append("Module System")
        
        return TechnologyStack(
            frameworks=sorted(frameworks),
            libraries=sorted(libraries),
            patterns=sorted(set(patterns)),
            platforms=["TypeScript", "Node.js"],
            version_hints={},
            confidence=confidence,
        )
    
    def _reset(self):
        """Reinicia el estado del detector."""
        self.detected_frameworks = set()
        self.detected_libraries = set()
        self.detected_patterns = set()
        self.annotation_counts = {}
        self.confidence_scores = {}
    
    def _analyze_entity(self, entity: Dict[str, Any]):
        """Analiza una entidad para detectar tecnologías."""
        # Analizar anotaciones
        annotations = entity.get("annotations", [])
        for annotation in annotations:
            self._process_annotation(annotation)
        
        # Analizar dependencias
        dependencies = entity.get("dependencies", [])
        for dep in dependencies:
            self._process_dependency(dep)
        
        # Analizar métodos
        methods = entity.get("methods", [])
        for method in methods:
            method_annotations = method.get("annotations", [])
            for annotation in method_annotations:
                self._process_annotation(annotation)
    
    def _process_annotation(self, annotation: str):
        """Procesa una anotación para detectar frameworks."""
        # Incrementar contador
        self.annotation_counts[annotation] = self.annotation_counts.get(annotation, 0) + 1
        
        # Buscar en mapeo de frameworks
        for key, framework in self.FRAMEWORK_ANNOTATIONS.items():
            if key in annotation:
                if "Spring" in framework or "Jakarta" in framework or "JPA" in framework:
                    self.detected_frameworks.add(framework)
                else:
                    self.detected_libraries.add(framework)
    
    def _process_dependency(self, dependency: str):
        """Procesa una dependencia para detectar frameworks."""
        # Buscar patrones de paquetes conocidos
        for key, framework in self.FRAMEWORK_ANNOTATIONS.items():
            if "." in key and key in dependency:
                if "Spring" in framework or "Jakarta" in framework or "JPA" in framework:
                    self.detected_frameworks.add(framework)
                else:
                    self.detected_libraries.add(framework)
    
    def _detect_patterns(self, entities: Dict[str, List[Dict[str, Any]]]):
        """Detecta patrones arquitectónicos basándose en las entidades."""
        # Contar tipos de entidades
        has_controllers = len(entities.get("controllers", [])) > 0
        has_services = len(entities.get("services", [])) > 0
        has_repositories = len(entities.get("repositories", [])) > 0
        has_dtos = len(entities.get("dtos", [])) > 0
        
        # Detectar patrones basados en estructura
        if has_controllers and has_services and has_repositories:
            self.detected_patterns.add("Layered Architecture")
        
        # Detectar DTO Pattern basándose en nombres de entidades
        if has_dtos:
            self.detected_patterns.add("DTO Pattern")
        
        # Detectar patrones basados en anotaciones
        for pattern_name, indicators in self.PATTERN_INDICATORS.items():
            if pattern_name == "DTO Pattern":  # Ya lo manejamos arriba
                continue
            matches = sum(1 for ind in indicators if any(ind in ann for ann in self.annotation_counts.keys()))
            if matches >= 2:  # Al menos 2 indicadores
                self.detected_patterns.add(pattern_name)
    
    def _calculate_confidence(self):
        """Calcula scores de confianza para cada tecnología detectada."""
        # Confianza basada en frecuencia de anotaciones
        for tech in self.detected_frameworks:
            related_annotations = [
                count for ann, count in self.annotation_counts.items()
                if any(key in ann for key, fw in self.FRAMEWORK_ANNOTATIONS.items() if fw == tech)
            ]
            if related_annotations:
                # Normalizar entre 0.5 y 1.0
                avg_count = sum(related_annotations) / len(related_annotations)
                confidence = min(1.0, 0.5 + (avg_count / 10))
                self.confidence_scores[tech] = confidence
    
    def _detect_platform(self) -> List[str]:
        """Detecta la plataforma base."""
        platforms = []
        
        # Detectar Spring ecosystem si hay cualquier framework de Spring
        has_spring = any("Spring" in fw for fw in self.detected_frameworks)
        
        if has_spring:
            platforms.append("Java")
            platforms.append("Spring Ecosystem")
        
        if "Jakarta EE (JPA 3.0+)" in self.detected_frameworks:
            if "Jakarta EE" not in platforms:
                platforms.append("Jakarta EE")
        elif "JPA" in self.detected_frameworks:
            if "Java EE" not in platforms:
                platforms.append("Java EE")
        
        if not platforms:
            platforms.append("Java")
        
        return platforms
    
    def _detect_versions(self) -> Dict[str, str]:
        """Intenta detectar versiones basándose en patrones."""
        versions = {}
        
        # Jakarta vs javax indica versión de JPA
        has_jakarta = any("jakarta.persistence" in ann for ann in self.annotation_counts.keys())
        has_javax = any("javax.persistence" in ann for ann in self.annotation_counts.keys())
        
        if has_jakarta:
            versions["JPA"] = "3.0+"
        elif has_javax:
            versions["JPA"] = "2.x"
        
        return versions


def detect_stack(model: Dict[str, Any]) -> TechnologyStack:
    """
    Función de conveniencia para detectar el stack tecnológico.
    
    Args:
        model: Modelo APKG completo
        
    Returns:
        TechnologyStack detectado
    """
    detector = StackDetector()
    return detector.detect_from_model(model)
