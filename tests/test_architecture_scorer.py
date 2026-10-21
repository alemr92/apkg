"""
Tests for Architecture Scoring System.

Tests the calculation of architecture quality scores based on:
- Complexity metrics
- Coupling metrics
- Cohesion metrics
- Code smells
- Architecture violations
"""

import pytest
from apkg.scoring.architecture_scorer import (
    ArchitectureScorer,
    ArchitectureScore,
    DimensionScore,
    calculate_architecture_score
)


@pytest.fixture
def minimal_model():
    """Modelo mínimo sin problemas."""
    return {
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": [],
            "dtos": [],
            "events": []
        },
        "call_graph": {
            "coupling_analysis": {
                "summary": {
                    "total_classes": 0,
                    "average_cbo": 0,
                    "highly_coupled_count": 0,
                    "unstable_count": 0
                }
            },
            "architecture_validation": {
                "summary": {
                    "total": 0,
                    "critical_count": 0,
                    "by_severity": {
                        "critical": 0,
                        "high": 0,
                        "medium": 0
                    }
                }
            }
        },
        "cohesion_analysis": {
            "summary": {
                "total_classes_analyzed": 0,
                "average_lcom4": 1.0,
                "average_tcc": 1.0,
                "low_cohesion_count": 0
            }
        },
        "smell_analysis": {
            "summary": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            }
        }
    }


@pytest.fixture
def model_with_complexity_issues():
    """Modelo con problemas de complejidad."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "UserController",
                    "methods": [
                        {
                            "name": "createUser",
                            "complexity": {"cyclomatic_complexity": 25}
                        },
                        {
                            "name": "updateUser",
                            "complexity": {"cyclomatic_complexity": 18}
                        }
                    ],
                    "lines_of_code": 200
                }
            ],
            "services": [],
            "repositories": [],
            "dtos": [],
            "events": []
        },
        "call_graph": {
            "coupling_analysis": {
                "summary": {
                    "total_classes": 1,
                    "average_cbo": 3,
                    "highly_coupled_count": 0,
                    "unstable_count": 0
                }
            },
            "architecture_validation": {
                "summary": {
                    "total": 0,
                    "critical_count": 0,
                    "by_severity": {}
                }
            }
        },
        "cohesion_analysis": {
            "summary": {
                "total_classes_analyzed": 1,
                "average_lcom4": 1.0,
                "average_tcc": 0.8,
                "low_cohesion_count": 0
            }
        },
        "smell_analysis": {
            "summary": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            }
        }
    }


@pytest.fixture
def model_with_coupling_issues():
    """Modelo con problemas de acoplamiento."""
    return {
        "entities": {
            "controllers": [],
            "services": [
                {
                    "name": "OrderService",
                    "methods": [{"name": "processOrder", "complexity": {"cyclomatic_complexity": 3}}],
                    "lines_of_code": 100,
                    "dependencies": ["RepoA", "RepoB", "RepoC", "RepoD", "RepoE", "RepoF"],
                    "coupling_metrics": {
                        "fan_in": 1,
                        "fan_out": 6,
                        "instability": 0.86,
                        "stability_level": "unstable"
                    }
                },
                {
                    "name": "PaymentService",
                    "methods": [{"name": "pay", "complexity": {"cyclomatic_complexity": 2}}],
                    "lines_of_code": 50,
                    "dependencies": ["RepoA", "RepoB", "RepoC", "RepoD", "RepoE", "RepoF", "RepoG"],
                    "coupling_metrics": {
                        "fan_in": 0,
                        "fan_out": 7,
                        "instability": 1.0,
                        "stability_level": "unstable"
                    }
                }
            ],
            "repositories": [],
            "dtos": [],
            "events": []
        },
        "smell_analysis": {
            "summary": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            }
        }
    }


@pytest.fixture
def model_with_smells():
    """Modelo con code smells."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "ProductController",
                    "methods": [{"name": "list", "complexity": {"cyclomatic_complexity": 5}}],
                    "lines_of_code": 150
                }
            ],
            "services": [],
            "repositories": [],
            "dtos": [],
            "events": []
        },
        "call_graph": {
            "coupling_analysis": {
                "summary": {
                    "total_classes": 1,
                    "average_cbo": 4,
                    "highly_coupled_count": 0,
                    "unstable_count": 0
                }
            },
            "architecture_validation": {
                "summary": {
                    "total": 0,
                    "critical_count": 0,
                    "by_severity": {}
                }
            }
        },
        "cohesion_analysis": {
            "summary": {
                "total_classes_analyzed": 1,
                "average_lcom4": 1.2,
                "average_tcc": 0.75,
                "low_cohesion_count": 0
            }
        },
        "smell_analysis": {
            "summary": {
                "critical": 2,
                "high": 5,
                "medium": 10,
                "low": 15
            }
        }
    }


@pytest.fixture
def model_with_architecture_violations():
    """Modelo con violaciones arquitectónicas (controller depende directamente de repository)."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "ApiController",
                    "methods": [{"name": "handle", "complexity": {"cyclomatic_complexity": 4}}],
                    "lines_of_code": 120,
                    "dependencies": ["UserRepository", "OrderRepository"]
                }
            ],
            "services": [],
            "repositories": [
                {"name": "UserRepository", "methods": [], "lines_of_code": 50, "dependencies": []},
                {"name": "OrderRepository", "methods": [], "lines_of_code": 50, "dependencies": []},
            ],
            "dtos": [],
            "events": []
        },
        "smell_analysis": {
            "summary": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            }
        }
    }


class TestArchitectureScorer:
    """Tests para la clase ArchitectureScorer."""
    
    def test_scorer_initialization(self):
        """Test que el scorer se inicializa correctamente."""
        scorer = ArchitectureScorer()
        
        assert scorer.weights is not None
        assert "complexity" in scorer.weights
        assert "coupling" in scorer.weights
        assert "cohesion" in scorer.weights
        assert "smells" in scorer.weights
        assert "architecture" in scorer.weights
        
        # Verificar que los pesos suman 1.0
        total_weight = sum(scorer.weights.values())
        assert abs(total_weight - 1.0) < 0.01
    
    def test_custom_weights(self):
        """Test que se pueden usar pesos personalizados."""
        custom_weights = {
            "complexity": 0.3,
            "coupling": 0.2,
            "cohesion": 0.1,
            "smells": 0.3,
            "architecture": 0.1
        }
        
        scorer = ArchitectureScorer(weights=custom_weights)
        assert scorer.weights == custom_weights
    
    def test_perfect_score(self, minimal_model):
        """Test que un modelo sin problemas obtiene score perfecto."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(minimal_model)
        
        assert isinstance(score, ArchitectureScore)
        assert score.overall_score == 100.0
        assert score.overall_grade == "A"
        
        # Verificar que todas las dimensiones tienen score perfecto
        assert score.complexity_score.score == 100.0
        assert score.coupling_score.score == 100.0
        assert score.cohesion_score.score == 100.0
        assert score.smells_score.score == 100.0
        assert score.architecture_score.score == 100.0
    
    def test_complexity_penalties(self, model_with_complexity_issues):
        """Test que se penaliza correctamente la complejidad alta."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(model_with_complexity_issues)
        
        # El score de complejidad debe ser menor a 100
        assert score.complexity_score.score < 100.0
        assert score.overall_score < 100.0
        
        # Debe haber issues reportados
        assert len(score.complexity_score.issues) > 0
        assert score.complexity_score.grade in ["B", "C", "D", "F"]
    
    def test_coupling_penalties(self, model_with_coupling_issues):
        """Test que se penaliza correctamente el acoplamiento alto."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(model_with_coupling_issues)
        
        # El score de coupling debe ser menor a 100
        assert score.coupling_score.score < 100.0
        assert score.overall_score < 100.0
        
        # Debe haber issues reportados
        assert len(score.coupling_score.issues) > 0
    
    def test_smell_penalties(self, model_with_smells):
        """Test que se penalizan fuertemente los smells."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(model_with_smells)
        
        # El score de smells debe ser significativamente bajo
        assert score.smells_score.score < 50.0  # 2*15 + 5*8 + 10*3 + 15*1 = 115 pts de penalización
        
        # Debe haber issues críticos reportados
        assert len(score.smells_score.issues) > 0
        assert any("críticos" in issue for issue in score.smells_score.issues)
        assert score.smells_score.grade == "F"
    
    def test_architecture_violation_penalties(self, model_with_architecture_violations):
        """Test que se penalizan las violaciones arquitectónicas."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(model_with_architecture_violations)
        
        # El score de arquitectura debe estar penalizado (layer violations + missing layers)
        assert score.architecture_score.score < 80.0
        
        # Debe haber issues reportados
        assert len(score.architecture_score.issues) > 0
    
    def test_grade_calculation(self):
        """Test que las letras se asignan correctamente."""
        scorer = ArchitectureScorer()
        
        assert scorer._calculate_grade(95) == "A"
        assert scorer._calculate_grade(85) == "B"
        assert scorer._calculate_grade(75) == "C"
        assert scorer._calculate_grade(65) == "D"
        assert scorer._calculate_grade(55) == "F"
        assert scorer._calculate_grade(50) == "F"
    
    def test_statistics_calculation(self, model_with_complexity_issues):
        """Test que se calculan correctamente las estadísticas."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(model_with_complexity_issues)
        
        assert score.total_entities == 1
        assert score.total_methods == 2
        assert score.total_lines == 200
    
    def test_to_dict_conversion(self, minimal_model):
        """Test que el score se convierte correctamente a diccionario."""
        scorer = ArchitectureScorer()
        score = scorer.calculate_score(minimal_model)
        score_dict = score.to_dict()
        
        assert isinstance(score_dict, dict)
        assert "overall_score" in score_dict
        assert "overall_grade" in score_dict
        assert "dimensions" in score_dict
        assert "statistics" in score_dict
        
        # Verificar dimensiones
        dimensions = score_dict["dimensions"]
        assert "complexity" in dimensions
        assert "coupling" in dimensions
        assert "cohesion" in dimensions
        assert "smells" in dimensions
        assert "architecture" in dimensions
        
        # Verificar que cada dimensión tiene los campos requeridos
        for dim in dimensions.values():
            assert "name" in dim
            assert "score" in dim
            assert "weight" in dim
            assert "grade" in dim
            assert "issues" in dim
    
    def test_convenience_function(self, minimal_model):
        """Test que la función de conveniencia funciona correctamente."""
        score_dict = calculate_architecture_score(minimal_model)
        
        assert isinstance(score_dict, dict)
        assert score_dict["overall_score"] == 100.0
        assert score_dict["overall_grade"] == "A"


class TestDimensionScore:
    """Tests para la clase DimensionScore."""
    
    def test_dimension_score_creation(self):
        """Test que se puede crear un DimensionScore."""
        dim_score = DimensionScore(
            name="Test",
            score=85.5,
            weight=0.25,
            grade="B",
            issues=["Issue 1", "Issue 2"]
        )
        
        assert dim_score.name == "Test"
        assert dim_score.score == 85.5
        assert dim_score.weight == 0.25
        assert dim_score.grade == "B"
        assert len(dim_score.issues) == 2
    
    def test_dimension_score_to_dict(self):
        """Test que DimensionScore se convierte correctamente a dict."""
        dim_score = DimensionScore(
            name="Complexity",
            score=75.3456,
            weight=0.25,
            grade="C",
            issues=["High complexity"]
        )
        
        dim_dict = dim_score.to_dict()
        
        assert dim_dict["name"] == "Complexity"
        assert dim_dict["score"] == 75.35  # Redondeado a 2 decimales
        assert dim_dict["weight"] == 0.25
        assert dim_dict["grade"] == "C"
        assert dim_dict["issues"] == ["High complexity"]


class TestWeightedScoring:
    """Tests para verificar el scoring ponderado."""
    
    def test_weights_affect_overall_score(self):
        """Test que los pesos afectan el score global."""
        # Modelo con solo problemas de smells
        model = {
            "entities": {
                "controllers": [{"name": "C1", "methods": [], "lines_of_code": 50}],
                "services": [],
                "repositories": [],
                "dtos": [],
                "events": []
            },
            "call_graph": {
                "coupling_analysis": {
                    "summary": {
                        "total_classes": 0,
                        "average_cbo": 0,
                        "highly_coupled_count": 0,
                        "unstable_count": 0
                    }
                },
                "architecture_validation": {
                    "summary": {"total": 0, "critical_count": 0, "by_severity": {}}
                }
            },
            "cohesion_analysis": {
                "summary": {
                    "total_classes_analyzed": 0,
                    "average_lcom4": 1.0,
                    "average_tcc": 1.0,
                    "low_cohesion_count": 0
                }
            },
            "smell_analysis": {
                "summary": {"critical": 2, "high": 0, "medium": 0, "low": 0}
            }
        }
        
        # Con peso normal (0.25 para smells)
        scorer1 = ArchitectureScorer()
        score1 = scorer1.calculate_score(model)
        
        # Con peso alto para smells (0.5)
        scorer2 = ArchitectureScorer(weights={
            "complexity": 0.2,
            "coupling": 0.15,
            "cohesion": 0.1,
            "smells": 0.5,
            "architecture": 0.05
        })
        score2 = scorer2.calculate_score(model)
        
        # El score2 debe ser más bajo porque smells tiene más peso
        assert score2.overall_score < score1.overall_score


def _layered_model() -> dict:
    return {
        "entities": {
            "controllers": [{"name": "OrderController", "methods": [], "dependencies": []}],
            "services": [{"name": "OrderService", "methods": [], "dependencies": []}],
            "repositories": [{"name": "OrderRepository", "methods": [], "dependencies": []}],
            "dtos": [],
        },
        "call_graph": {
            "coupling_analysis": {"summary": {}},
            "architecture_validation": {"summary": {}},
        },
        "cohesion_analysis": {"summary": {}},
        "smell_analysis": {"summary": {}},
    }


def test_coupling_score_uses_entity_coupling_metrics() -> None:
    model = _layered_model()
    model["entities"]["services"][0]["coupling_metrics"] = {
        "fan_in": 0,
        "fan_out": 7,
        "instability": 0.9,
    }

    score = ArchitectureScorer().calculate_score(model)

    assert score.coupling_score.score < 100.0
    assert any("fan_out" in issue for issue in score.coupling_score.issues)
    assert any("inestables" in issue for issue in score.coupling_score.issues)


def test_architecture_score_detects_controller_repository_bypass() -> None:
    model = _layered_model()
    model["entities"]["controllers"][0]["dependencies"] = ["OrderRepository"]

    score = ArchitectureScorer().calculate_score(model)

    assert score.architecture_score.score < 100.0
    assert any("Controller→Repository" in issue for issue in score.architecture_score.issues)


def test_architecture_score_honours_legacy_validation_severities() -> None:
    model = _layered_model()
    model["call_graph"]["architecture_validation"]["summary"] = {
        "total": 2,
        "critical_count": 1,
        "by_severity": {"critical": 1, "high": 1},
    }

    score = ArchitectureScorer().calculate_score(model)

    assert score.architecture_score.score == 70.0
    assert any("críticas" in issue for issue in score.architecture_score.issues)
