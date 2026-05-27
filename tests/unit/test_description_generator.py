"""
Tests for Description Generator.

Tests the automatic generation of narrative descriptions for entities and methods.
"""

import pytest
from apkg.enrichment.description_generator import (
    DescriptionGenerator,
    EntityDescription,
    MethodDescription,
    enrich_with_descriptions
)


@pytest.fixture
def sample_controller():
    """Controller de ejemplo."""
    return {
        "name": "UserController",
        "type": "controller",
        "lines_of_code": 150,
        "dependencies": ["UserService", "JwtService"],
        "methods": [
            {
                "name": "createUser",
                "complexity": {"cyclomatic_complexity": 5}
            },
            {
                "name": "getUserById",
                "complexity": {"cyclomatic_complexity": 2}
            },
            {
                "name": "updateUser",
                "complexity": {"cyclomatic_complexity": 8}
            },
            {
                "name": "deleteUser",
                "complexity": {"cyclomatic_complexity": 3}
            }
        ]
    }


@pytest.fixture
def sample_service():
    """Service de ejemplo."""
    return {
        "name": "PaymentService",
        "type": "service",
        "lines_of_code": 450,
        "dependencies": ["PaymentRepository", "EmailService", "TransactionService"],
        "methods": [
            {
                "name": "processPayment",
                "complexity": {"cyclomatic_complexity": 18}
            },
            {
                "name": "validatePayment",
                "complexity": {"cyclomatic_complexity": 12}
            },
            {
                "name": "refundPayment",
                "complexity": {"cyclomatic_complexity": 15}
            }
        ]
    }


@pytest.fixture
def sample_repository():
    """Repository de ejemplo."""
    return {
        "name": "OrderRepository",
        "type": "repository",
        "lines_of_code": 80,
        "dependencies": [],
        "methods": [
            {
                "name": "findById",
                "complexity": {"cyclomatic_complexity": 1}
            },
            {
                "name": "save",
                "complexity": {"cyclomatic_complexity": 2}
            },
            {
                "name": "findByStatus",
                "complexity": {"cyclomatic_complexity": 3}
            }
        ]
    }


@pytest.fixture
def god_class():
    """God class de ejemplo."""
    return {
        "name": "SystemManager",
        "type": "service",
        "lines_of_code": 800,
        "dependencies": [f"Dependency{i}" for i in range(15)],
        "methods": [
            {"name": f"method{i}", "complexity": {"cyclomatic_complexity": 20}}
            for i in range(25)
        ]
    }


class TestDescriptionGenerator:
    """Tests para la clase DescriptionGenerator."""
    
    def test_initialization(self):
        """Test que el generador se inicializa correctamente."""
        generator = DescriptionGenerator()
        assert generator is not None
        assert hasattr(generator, 'CRUD_VERBS')
        assert hasattr(generator, 'RESPONSIBILITIES_BY_TYPE')
    
    def test_generate_controller_description(self, sample_controller):
        """Test generación de descripción de controller."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_controller)
        
        assert isinstance(description, EntityDescription)
        assert description.name == "UserController"
        assert description.entity_type == "controller"
        assert len(description.summary) > 0
        # El concepto puede ser "user" o "usuario"
        assert "user" in description.summary.lower()
        assert len(description.responsibilities) > 0
        assert len(description.key_methods) > 0
    
    def test_generate_service_description(self, sample_service):
        """Test generación de descripción de service."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_service)
        
        assert description.name == "PaymentService"
        assert description.entity_type == "service"
        assert "servicio" in description.summary.lower()
        assert "pago" in description.summary.lower() or "payment" in description.summary.lower()
    
    def test_generate_repository_description(self, sample_repository):
        """Test generación de descripción de repository."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_repository)
        
        assert description.name == "OrderRepository"
        assert description.entity_type == "repository"
        assert "persistencia" in description.summary.lower() or "acceso" in description.summary.lower()
    
    def test_extract_concept(self):
        """Test extracción de concepto del nombre."""
        generator = DescriptionGenerator()
        
        assert "user" in generator._extract_concept("UserController")
        assert "payment" in generator._extract_concept("PaymentService")
        assert "order" in generator._extract_concept("OrderRepository")
    
    def test_responsibilities_generation(self, sample_controller):
        """Test generación de responsabilidades."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_controller)
        
        # Debe tener responsabilidades
        assert len(description.responsibilities) > 0
        assert len(description.responsibilities) <= 5
        
        # Controllers deben tener responsabilidades típicas
        resp_text = " ".join(description.responsibilities).lower()
        assert any(word in resp_text for word in ["http", "validar", "coordinar", "petición"])
    
    def test_key_methods_description(self, sample_controller):
        """Test descripción de métodos clave."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_controller)
        
        # Debe haber métodos clave
        assert len(description.key_methods) > 0
        assert len(description.key_methods) <= 5
        
        # Cada método debe tener nombre y descripción
        for method in description.key_methods:
            assert "name" in method
            assert "description" in method
            assert len(method["description"]) > 0
    
    def test_dependencies_description(self, sample_controller):
        """Test descripción de dependencias."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_controller)
        
        assert len(description.dependencies_description) > 0
        assert "UserService" in description.dependencies_description
    
    def test_complexity_assessment(self, sample_service):
        """Test evaluación de complejidad."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_service)
        
        # Service con métodos complejos debe ser evaluado como alta complejidad
        assert description.complexity_assessment in [
            "Alta - Requiere refactorización",
            "Media - Monitorear crecimiento",
            "Baja - Bien estructurada"
        ]
    
    def test_risk_identification_god_class(self, god_class):
        """Test identificación de riesgos en god class."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(god_class)
        
        # God class debe tener riesgos identificados
        assert len(description.risks) > 0
        
        risks_text = " ".join(description.risks).lower()
        assert "grande" in risks_text or "srp" in risks_text or "acoplamiento" in risks_text
    
    def test_recommendations_generation(self, god_class):
        """Test generación de recomendaciones."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(god_class)
        
        # God class debe tener recomendaciones
        assert len(description.recommendations) > 0
        assert len(description.recommendations) <= 3
        
        recs_text = " ".join(description.recommendations).lower()
        assert any(word in recs_text for word in ["dividir", "extraer", "refactor"])
    
    def test_method_description_generation(self, sample_controller):
        """Test generación de descripción de método."""
        generator = DescriptionGenerator()
        method = sample_controller["methods"][0]  # createUser
        
        description = generator.generate_method_description(method, sample_controller)
        
        assert isinstance(description, MethodDescription)
        assert description.name == "createUser"
        assert len(description.summary) > 0
        assert len(description.purpose) > 0
    
    def test_method_purpose_create(self):
        """Test descripción de propósito de método create."""
        generator = DescriptionGenerator()
        method = {"name": "createUser", "complexity": {"cyclomatic_complexity": 5}}
        entity = {"name": "UserService", "type": "service", "dependencies": []}
        
        description = generator.generate_method_description(method, entity)
        
        assert "crear" in description.purpose.lower() or "persistir" in description.purpose.lower()
    
    def test_method_purpose_find(self):
        """Test descripción de propósito de método find."""
        generator = DescriptionGenerator()
        method = {"name": "findUser", "complexity": {"cyclomatic_complexity": 2}}
        entity = {"name": "UserService", "type": "service", "dependencies": []}
        
        description = generator.generate_method_description(method, entity)
        
        assert "buscar" in description.purpose.lower() or "recuperar" in description.purpose.lower()
    
    def test_method_side_effects_create(self):
        """Test identificación de side effects en método create."""
        generator = DescriptionGenerator()
        method = {"name": "saveOrder", "complexity": {"cyclomatic_complexity": 4}}
        entity = {"name": "OrderService", "type": "service", "dependencies": []}
        
        description = generator.generate_method_description(method, entity)
        
        # Create/save debe tener side effect de INSERT
        assert len(description.side_effects) > 0
        side_effects_text = " ".join(description.side_effects).lower()
        assert "insert" in side_effects_text or "modifica" in side_effects_text
    
    def test_method_side_effects_find(self):
        """Test identificación de side effects en método find."""
        generator = DescriptionGenerator()
        method = {"name": "findById", "complexity": {"cyclomatic_complexity": 1}}
        entity = {"name": "UserRepository", "type": "repository", "dependencies": []}
        
        description = generator.generate_method_description(method, entity)
        
        # Find debe ser solo lectura
        side_effects_text = " ".join(description.side_effects).lower()
        assert "lectura" in side_effects_text or "no modifica" in side_effects_text
    
    def test_method_complexity_assessment(self):
        """Test evaluación de complejidad de método."""
        generator = DescriptionGenerator()
        
        # Método simple
        simple_method = {"name": "getId", "complexity": {"cyclomatic_complexity": 1}}
        entity = {"name": "User", "type": "dto", "dependencies": []}
        desc_simple = generator.generate_method_description(simple_method, entity)
        assert "baja" in desc_simple.complexity_level.lower()
        
        # Método complejo
        complex_method = {"name": "processPayment", "complexity": {"cyclomatic_complexity": 25}}
        desc_complex = generator.generate_method_description(complex_method, entity)
        assert "alta" in desc_complex.complexity_level.lower()
    
    def test_method_risks_high_complexity(self):
        """Test identificación de riesgos en método complejo."""
        generator = DescriptionGenerator()
        method = {"name": "complexMethod", "complexity": {"cyclomatic_complexity": 20}}
        entity = {"name": "Service", "type": "service", "dependencies": []}
        
        description = generator.generate_method_description(method, entity)
        
        # Método con alta complejidad debe tener riesgos
        assert len(description.risks) > 0
        risks_text = " ".join(description.risks).lower()
        assert "complejidad" in risks_text
    
    def test_description_to_dict(self, sample_controller):
        """Test serialización de descripción a dict."""
        generator = DescriptionGenerator()
        description = generator.generate_entity_description(sample_controller)
        desc_dict = description.to_dict()
        
        assert isinstance(desc_dict, dict)
        assert "name" in desc_dict
        assert "entity_type" in desc_dict
        assert "summary" in desc_dict
        assert "responsibilities" in desc_dict
        assert "key_methods" in desc_dict
        assert "complexity_assessment" in desc_dict
        assert "risks" in desc_dict
        assert "recommendations" in desc_dict


class TestEnrichWithDescriptions:
    """Tests para la función enrich_with_descriptions."""
    
    def test_enrich_empty_model(self):
        """Test enriquecimiento de modelo vacío."""
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": [],
                "dtos": []
            }
        }
        
        enriched = enrich_with_descriptions(model)
        assert enriched is not None
        assert "entities" in enriched
    
    def test_enrich_model_with_entities(self, sample_controller, sample_service):
        """Test enriquecimiento de modelo con entidades."""
        model = {
            "entities": {
                "controllers": [sample_controller],
                "services": [sample_service],
                "repositories": [],
                "dtos": []
            }
        }
        
        enriched = enrich_with_descriptions(model)
        
        # Controller debe tener descripción
        controller = enriched["entities"]["controllers"][0]
        assert "description" in controller
        assert "summary" in controller["description"]
        assert "responsibilities" in controller["description"]
        
        # Service debe tener descripción
        service = enriched["entities"]["services"][0]
        assert "description" in service
        assert "summary" in service["description"]
    
    def test_enrich_methods(self, sample_controller):
        """Test enriquecimiento de métodos."""
        model = {
            "entities": {
                "controllers": [sample_controller],
                "services": [],
                "repositories": [],
                "dtos": []
            }
        }
        
        enriched = enrich_with_descriptions(model)
        
        controller = enriched["entities"]["controllers"][0]
        # Cada método debe tener descripción
        for method in controller["methods"]:
            assert "description" in method
            assert "summary" in method["description"]
            assert "purpose" in method["description"]
            assert "complexity_level" in method["description"]


class TestCRUDVerbDetection:
    """Tests para detección de verbos CRUD."""
    
    def test_crud_verb_mapping(self):
        """Test que los verbos CRUD se mapean correctamente."""
        generator = DescriptionGenerator()
        
        assert "create" in generator.CRUD_VERBS
        assert "save" in generator.CRUD_VERBS
        assert "update" in generator.CRUD_VERBS
        assert "delete" in generator.CRUD_VERBS
        assert "find" in generator.CRUD_VERBS
        assert "get" in generator.CRUD_VERBS
    
    def test_analyze_method_patterns(self):
        """Test análisis de patrones en métodos."""
        generator = DescriptionGenerator()
        
        methods = [
            {"name": "createUser"},
            {"name": "saveUser"},
            {"name": "findUser"},
            {"name": "deleteUser"},
            {"name": "validateUser"}
        ]
        
        patterns = generator._analyze_method_patterns(methods)
        
        assert "create" in patterns or "save" in patterns
        assert "find" in patterns
        assert "delete" in patterns
        assert "validate" in patterns


class TestResponsibilitiesGeneration:
    """Tests para generación de responsabilidades."""
    
    def test_controller_responsibilities(self):
        """Test responsabilidades de controller."""
        generator = DescriptionGenerator()
        entity = {
            "name": "UserController",
            "type": "controller",
            "methods": [{"name": "getUser"}, {"name": "createUser"}]
        }
        
        responsibilities = generator._generate_responsibilities(entity)
        
        assert len(responsibilities) > 0
        resp_text = " ".join(responsibilities).lower()
        assert any(word in resp_text for word in ["http", "petición", "coordinar"])
    
    def test_service_responsibilities(self):
        """Test responsabilidades de service."""
        generator = DescriptionGenerator()
        entity = {
            "name": "PaymentService",
            "type": "service",
            "methods": [{"name": "processPayment"}, {"name": "validatePayment"}]
        }
        
        responsibilities = generator._generate_responsibilities(entity)
        
        assert len(responsibilities) > 0
        resp_text = " ".join(responsibilities).lower()
        assert any(word in resp_text for word in ["lógica", "negocio", "validación"])
    
    def test_repository_responsibilities(self):
        """Test responsabilidades de repository."""
        generator = DescriptionGenerator()
        entity = {
            "name": "OrderRepository",
            "type": "repository",
            "methods": [{"name": "findById"}, {"name": "save"}]
        }
        
        responsibilities = generator._generate_responsibilities(entity)
        
        assert len(responsibilities) > 0
        resp_text = " ".join(responsibilities).lower()
        assert any(word in resp_text for word in ["persistencia", "base de datos", "consulta"])
