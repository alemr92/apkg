"""
Tests for Stack Technology Detector.

Tests the automatic detection of technology stack from Java Spring projects.
"""

import pytest
from apkg.enrichment.stack_detector import (
    StackDetector,
    TechnologyStack,
    detect_stack
)


@pytest.fixture
def spring_boot_model():
    """Modelo de ejemplo de un proyecto Spring Boot."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "UserController",
                    "annotations": [
                        "@RestController",
                        "@RequestMapping(\"/api/users\")",
                        "@Slf4j"
                    ],
                    "dependencies": ["UserService", "JwtService"],
                    "methods": [
                        {
                            "name": "getUsers",
                            "annotations": ["@GetMapping", "@ResponseBody"]
                        },
                        {
                            "name": "createUser",
                            "annotations": ["@PostMapping", "@Valid"]
                        }
                    ]
                }
            ],
            "services": [
                {
                    "name": "UserService",
                    "annotations": ["@Service", "@Transactional"],
                    "dependencies": ["UserRepository", "PasswordEncoder"],
                    "methods": [
                        {
                            "name": "createUser",
                            "annotations": []
                        }
                    ]
                }
            ],
            "repositories": [
                {
                    "name": "UserRepository",
                    "annotations": ["@Repository"],
                    "dependencies": [],
                    "methods": [
                        {
                            "name": "findByEmail",
                            "annotations": []
                        },
                        {
                            "name": "save",
                            "annotations": []
                        }
                    ]
                }
            ],
            "dtos": [
                {
                    "name": "UserDto",
                    "annotations": ["@Data", "@Builder"],
                    "dependencies": [],
                    "methods": []
                }
            ]
        }
    }


@pytest.fixture
def jpa_model():
    """Modelo con JPA entities."""
    return {
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": [
                {
                    "name": "OrderRepository",
                    "annotations": ["@Repository"],
                    "dependencies": [],
                    "methods": []
                }
            ],
            "dtos": [
                {
                    "name": "Order",
                    "annotations": [
                        "@Entity",
                        "@Table(name=\"orders\")",
                        "javax.persistence.Entity",
                        "javax.persistence.Id"
                    ],
                    "dependencies": [],
                    "methods": []
                }
            ]
        }
    }


@pytest.fixture
def jakarta_model():
    """Modelo con Jakarta EE (JPA 3.0+)."""
    return {
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": [],
            "dtos": [
                {
                    "name": "Product",
                    "annotations": [
                        "@Entity",
                        "jakarta.persistence.Entity",
                        "jakarta.persistence.Id"
                    ],
                    "dependencies": [],
                    "methods": []
                }
            ]
        }
    }


@pytest.fixture
def spring_security_model():
    """Modelo con Spring Security."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "AuthController",
                    "annotations": ["@RestController"],
                    "dependencies": [],
                    "methods": []
                }
            ],
            "services": [
                {
                    "name": "SecurityConfig",
                    "annotations": [
                        "@Configuration",
                        "@EnableWebSecurity"
                    ],
                    "dependencies": [],
                    "methods": []
                }
            ],
            "repositories": [],
            "dtos": []
        }
    }


class TestTechnologyStack:
    """Tests para la clase TechnologyStack."""
    
    def test_to_dict(self):
        """Test serialización a dict."""
        stack = TechnologyStack(
            frameworks=["Spring Boot", "Spring Web"],
            libraries=["Jackson", "Lombok"],
            patterns=["MVC", "REST API"],
            platforms=["Java", "Spring Ecosystem"],
            version_hints={"JPA": "3.0+"},
            confidence={"Spring Boot": 0.95}
        )
        
        result = stack.to_dict()
        
        assert result["frameworks"] == ["Spring Boot", "Spring Web"]
        assert result["libraries"] == ["Jackson", "Lombok"]
        assert result["patterns"] == ["MVC", "REST API"]
        assert result["platforms"] == ["Java", "Spring Ecosystem"]
        assert result["version_hints"]["JPA"] == "3.0+"
        assert result["confidence"]["Spring Boot"] == 0.95
    
    def test_get_summary(self):
        """Test generación de resumen."""
        stack = TechnologyStack(
            frameworks=["Spring Boot", "Spring Web"],
            libraries=["Jackson", "Lombok", "SLF4J"],
            patterns=["MVC", "REST API"]
        )
        
        summary = stack.get_summary()
        
        assert "Spring Boot" in summary
        assert "Spring Web" in summary
        assert "3 libraries" in summary
        assert "MVC" in summary or "REST API" in summary
    
    def test_get_summary_empty(self):
        """Test resumen de stack vacío."""
        stack = TechnologyStack()
        
        summary = stack.get_summary()
        
        assert summary == "Stack no detectado"


class TestStackDetector:
    """Tests para la clase StackDetector."""
    
    def test_initialization(self):
        """Test inicialización del detector."""
        detector = StackDetector()
        
        assert detector is not None
        assert len(detector.FRAMEWORK_ANNOTATIONS) > 0
        assert len(detector.PATTERN_INDICATORS) > 0
    
    def test_detect_spring_boot(self, spring_boot_model):
        """Test detección de Spring Boot."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Spring Web" in stack.frameworks
        assert "Spring Core" in stack.frameworks
        assert "Spring Data" in stack.frameworks
        assert len(stack.frameworks) > 0
    
    def test_detect_lombok(self, spring_boot_model):
        """Test detección de Lombok."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Lombok" in stack.libraries or "SLF4J Logging" in stack.libraries
    
    def test_detect_jpa_javax(self, jpa_model):
        """Test detección de JPA con javax."""
        detector = StackDetector()
        stack = detector.detect_from_model(jpa_model)
        
        assert "JPA" in stack.frameworks or "Spring Data" in stack.frameworks
        assert "JPA" in stack.version_hints
        assert stack.version_hints["JPA"] == "2.x"
    
    def test_detect_jpa_jakarta(self, jakarta_model):
        """Test detección de JPA con jakarta."""
        detector = StackDetector()
        stack = detector.detect_from_model(jakarta_model)
        
        assert "Jakarta EE (JPA 3.0+)" in stack.frameworks or "JPA" in stack.frameworks
        if "JPA" in stack.version_hints:
            assert stack.version_hints["JPA"] == "3.0+"
    
    def test_detect_spring_security(self, spring_security_model):
        """Test detección de Spring Security."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_security_model)
        
        assert "Spring Security" in stack.frameworks or "Spring Configuration" in stack.frameworks
    
    def test_detect_patterns_mvc(self, spring_boot_model):
        """Test detección de patrón MVC."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "REST API" in stack.patterns
        assert "Layered Architecture" in stack.patterns
    
    def test_detect_patterns_repository(self, spring_boot_model):
        """Test detección de patrón Repository."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Repository Pattern" in stack.patterns
    
    def test_detect_patterns_service_layer(self, spring_boot_model):
        """Test detección de Service Layer."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Service Layer" in stack.patterns
    
    def test_detect_patterns_dto(self, spring_boot_model):
        """Test detección de DTO Pattern."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "DTO Pattern" in stack.patterns
    
    def test_detect_platform_java(self, spring_boot_model):
        """Test detección de plataforma Java."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Java" in stack.platforms
        assert "Spring Ecosystem" in stack.platforms
    
    def test_empty_model(self):
        """Test con modelo vacío."""
        detector = StackDetector()
        empty_model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": [],
                "dtos": []
            }
        }
        
        stack = detector.detect_from_model(empty_model)
        
        # Debe devolver un stack vacío o con Java como mínimo
        assert isinstance(stack, TechnologyStack)
        assert "Java" in stack.platforms
    
    def test_confidence_calculation(self, spring_boot_model):
        """Test cálculo de confianza."""
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        # Debe haber scores de confianza para al menos algunos frameworks
        assert len(stack.confidence) > 0
        
        # Los scores deben estar entre 0.5 y 1.0
        for framework, score in stack.confidence.items():
            assert 0.5 <= score <= 1.0
    
    def test_process_annotation(self):
        """Test procesamiento de anotaciones individuales."""
        detector = StackDetector()
        detector._reset()
        
        detector._process_annotation("@RestController")
        
        assert "Spring Web" in detector.detected_frameworks
        assert "@RestController" in detector.annotation_counts
        assert detector.annotation_counts["@RestController"] == 1
    
    def test_process_annotation_multiple_times(self):
        """Test conteo de anotaciones repetidas."""
        detector = StackDetector()
        detector._reset()
        
        detector._process_annotation("@Service")
        detector._process_annotation("@Service")
        detector._process_annotation("@Service")
        
        assert detector.annotation_counts["@Service"] == 3
    
    def test_detect_dependency_injection_pattern(self, spring_boot_model):
        """Test detección de patrón Dependency Injection."""
        # Añadir @Autowired al modelo
        spring_boot_model["entities"]["services"][0]["annotations"].append("@Autowired")
        
        detector = StackDetector()
        stack = detector.detect_from_model(spring_boot_model)
        
        assert "Dependency Injection" in stack.patterns


class TestDetectStackFunction:
    """Tests para la función de conveniencia detect_stack."""
    
    def test_detect_stack_function(self, spring_boot_model):
        """Test de la función detect_stack."""
        stack = detect_stack(spring_boot_model)
        
        assert isinstance(stack, TechnologyStack)
        assert len(stack.frameworks) > 0
        assert "Java" in stack.platforms
    
    def test_detect_stack_returns_technology_stack(self, jpa_model):
        """Test que detect_stack devuelve TechnologyStack."""
        stack = detect_stack(jpa_model)
        
        assert isinstance(stack, TechnologyStack)
        assert hasattr(stack, 'frameworks')
        assert hasattr(stack, 'libraries')
        assert hasattr(stack, 'patterns')
        assert hasattr(stack, 'platforms')


class TestComplexScenarios:
    """Tests para escenarios complejos."""
    
    def test_full_spring_stack(self):
        """Test detección de stack Spring completo."""
        model = {
            "entities": {
                "controllers": [
                    {
                        "name": "UserController",
                        "annotations": ["@RestController", "@RequestMapping"],
                        "dependencies": [],
                        "methods": [{"name": "get", "annotations": ["@GetMapping"]}]
                    }
                ],
                "services": [
                    {
                        "name": "UserService",
                        "annotations": ["@Service", "@Transactional"],
                        "dependencies": [],
                        "methods": []
                    }
                ],
                "repositories": [
                    {
                        "name": "UserRepository",
                        "annotations": ["@Repository"],
                        "dependencies": [],
                        "methods": []
                    }
                ],
                "dtos": [
                    {
                        "name": "User",
                        "annotations": ["@Entity", "@Table", "@Data"],
                        "dependencies": [],
                        "methods": []
                    }
                ]
            }
        }
        
        stack = detect_stack(model)
        
        # Debe detectar Spring ecosystem completo
        assert "Spring Web" in stack.frameworks
        assert "Spring Core" in stack.frameworks
        assert "Spring Data" in stack.frameworks
        assert "JPA" in stack.frameworks
        assert "Lombok" in stack.libraries
        
        # Debe detectar patrones arquitectónicos
        assert "REST API" in stack.patterns
        assert "Layered Architecture" in stack.patterns
        assert "Repository Pattern" in stack.patterns
        assert "Service Layer" in stack.patterns


def test_python_stack_uses_detector_frameworks() -> None:
    model = {
        "metadata": {
            "detection": {
                "language": {"name": "python"},
                "frameworks": [
                    {"name": "FastAPI", "confidence": 0.96},
                    {"name": "SQLAlchemy", "confidence": 0.81},
                ],
            }
        },
        "entities": {
            "controllers": [{"name": "UsersController"}],
            "services": [{"name": "UserService"}],
            "repositories": [{"name": "UserRepository"}],
        },
        "endpoints": [{"method": "GET", "route": "/users"}],
    }

    stack = detect_stack(model)

    assert stack.frameworks == ["FastAPI"]
    assert stack.libraries == ["SQLAlchemy"]
    assert stack.platforms == ["Python"]
    assert "Layered Architecture" in stack.patterns
    assert "REST API" in stack.patterns
    assert "Dependency Injection" in stack.patterns
    assert stack.confidence["FastAPI"] == 0.96


def test_typescript_stack_uses_detector_frameworks() -> None:
    model = {
        "metadata": {
            "detection": {
                "language": {"name": "typescript"},
                "frameworks": [
                    {"name": "NestJS", "confidence": 0.93},
                    {"name": "TypeORM", "confidence": 0.77},
                ],
            }
        },
        "entities": {
            "controllers": [{"name": "UsersController"}],
            "services": [{"name": "UsersService"}],
            "repositories": [{"name": "UsersRepository"}],
        },
        "endpoints": [{"method": "POST", "route": "/users"}],
    }

    stack = detect_stack(model)

    assert stack.frameworks == ["NestJS"]
    assert stack.libraries == ["TypeORM"]
    assert stack.platforms == ["TypeScript", "Node.js"]
    assert "Module System" in stack.patterns
    assert "REST API" in stack.patterns
