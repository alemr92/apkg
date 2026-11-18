"""
Tests for Recommendation Engine.

Tests the generation of contextual, actionable recommendations.
"""

import pytest
from apkg.insights.recommendation_engine import (
    RecommendationEngine,
    Recommendation,
    RecommendationRoadmap,
    Priority,
    Effort,
    Impact,
    ActionStep,
    generate_recommendations,
    generate_roadmap
)


@pytest.fixture
def model_with_complexity_issues():
    """Modelo con problemas de complejidad."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "OrderController",
                    "methods": [
                        {"name": "processOrder", "complexity": {"cyclomatic_complexity": 25}},
                        {"name": "validateOrder", "complexity": {"cyclomatic_complexity": 20}}
                    ]
                }
            ],
            "services": [],
            "repositories": []
        },
        "call_graph": {
            "coupling_analysis": {"summary": {"highly_coupled_count": 0, "average_cbo": 3}},
            "architecture_validation": {"summary": {"total": 0, "critical_count": 0}}
        },
        "cohesion_analysis": {"summary": {"low_cohesion_count": 0, "average_lcom4": 1.0}},
        "smell_analysis": {
            "summary": {"critical": 0, "high": 0},
            "by_type": {}
        }
    }


@pytest.fixture
def model_with_smells():
    """Modelo con code smells."""
    return {
        "entities": {
            "controllers": [{"name": "UserController", "methods": []}],
            "services": [{"name": "OrderService", "methods": []}],
            "repositories": []
        },
        "call_graph": {
            "coupling_analysis": {"summary": {"highly_coupled_count": 0, "average_cbo": 3}},
            "architecture_validation": {"summary": {"total": 0, "critical_count": 0}}
        },
        "cohesion_analysis": {"summary": {"low_cohesion_count": 0}},
        "smell_analysis": {
            "summary": {"critical": 2, "high": 3},
            "by_type": {
                "GOD_CLASS": [
                    {
                        "entity": "UserController",
                        "description": "UserController tiene demasiadas responsabilidades",
                        "metrics": {"lines_of_code": 800, "method_count": 30},
                        "recommendation": "Dividir en clases más pequeñas"
                    }
                ],
                "FAT_CONTROLLER": [
                    {
                        "entity": "OrderService",
                        "description": "OrderService contiene lógica de presentación"
                    }
                ],
                "CYCLIC_DEPENDENCY": [
                    {
                        "description": "Ciclo detectado entre A y B"
                    }
                ]
            }
        }
    }


@pytest.fixture
def model_with_coupling_issues():
    """Modelo con problemas de acoplamiento."""
    return {
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": []
        },
        "call_graph": {
            "coupling_analysis": {
                "summary": {
                    "highly_coupled_count": 5,
                    "average_cbo": 12.5
                }
            },
            "architecture_validation": {"summary": {"total": 0, "critical_count": 0}}
        },
        "cohesion_analysis": {"summary": {"low_cohesion_count": 0}},
        "smell_analysis": {
            "summary": {"critical": 0, "high": 0},
            "by_type": {}
        }
    }


@pytest.fixture
def model_with_architecture_violations():
    """Modelo con violaciones arquitectónicas."""
    return {
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": []
        },
        "call_graph": {
            "coupling_analysis": {"summary": {"highly_coupled_count": 0, "average_cbo": 3}},
            "architecture_validation": {
                "summary": {
                    "total": 8,
                    "critical_count": 3
                }
            }
        },
        "cohesion_analysis": {"summary": {"low_cohesion_count": 0}},
        "smell_analysis": {
            "summary": {"critical": 0, "high": 0},
            "by_type": {}
        }
    }


class TestRecommendationEngine:
    """Tests para la clase RecommendationEngine."""
    
    def test_initialization(self):
        """Test que el engine se inicializa correctamente."""
        engine = RecommendationEngine()
        assert engine.recommendations == []
        assert engine.next_id == 1
    
    def test_generate_recommendations_complexity(self, model_with_complexity_issues):
        """Test generación de recomendaciones de complejidad."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_complexity_issues)
        
        assert len(recommendations) > 0
        
        # Debe haber al menos una recomendación de complejidad
        complexity_recs = [r for r in recommendations if r.category == "complexity"]
        assert len(complexity_recs) > 0
        
        # Verificar estructura
        rec = complexity_recs[0]
        assert rec.title is not None
        assert rec.description is not None
        assert rec.category == "complexity"
        assert rec.priority in [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.CRITICAL]
        assert rec.effort in [Effort.VERY_LOW, Effort.LOW, Effort.MEDIUM, Effort.HIGH, Effort.VERY_HIGH]
        assert rec.impact in [Impact.VERY_LOW, Impact.LOW, Impact.MEDIUM, Impact.HIGH, Impact.VERY_HIGH]
    
    def test_generate_recommendations_smells(self, model_with_smells):
        """Test generación de recomendaciones de smells."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_smells)
        
        # Debe haber recomendaciones para god class, fat controller, cyclic dependency
        categories = [r.category for r in recommendations]
        assert "smells" in categories
        
        # Verificar que hay recomendaciones específicas
        titles = [r.title for r in recommendations]
        assert any("God Class" in title for title in titles)
    
    def test_generate_recommendations_coupling(self, model_with_coupling_issues):
        """Test generación de recomendaciones de acoplamiento."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_coupling_issues)
        
        coupling_recs = [r for r in recommendations if r.category == "coupling"]
        assert len(coupling_recs) > 0
        
        rec = coupling_recs[0]
        assert "acoplamiento" in rec.title.lower()
        # Con 5 clases acopladas, puede ser MEDIUM o HIGH
        assert rec.priority in [Priority.MEDIUM, Priority.HIGH, Priority.CRITICAL]
        assert rec.impact == Impact.VERY_HIGH
    
    def test_generate_recommendations_architecture(self, model_with_architecture_violations):
        """Test generación de recomendaciones arquitectónicas."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_architecture_violations)
        
        arch_recs = [r for r in recommendations if r.category == "architecture"]
        assert len(arch_recs) > 0
        
        rec = arch_recs[0]
        assert "arquitectura" in rec.title.lower() or "violación" in rec.title.lower()
        assert rec.priority == Priority.CRITICAL
    
    def test_recommendation_has_action_steps(self, model_with_complexity_issues):
        """Test que las recomendaciones tienen pasos de acción."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_complexity_issues)
        
        for rec in recommendations:
            assert len(rec.action_steps) > 0
            
            for step in rec.action_steps:
                assert isinstance(step, ActionStep)
                assert step.step_number > 0
                assert step.description is not None
                assert step.expected_outcome is not None
    
    def test_recommendation_has_rationale(self, model_with_complexity_issues):
        """Test que las recomendaciones tienen justificación."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_complexity_issues)
        
        for rec in recommendations:
            assert rec.rationale is not None
            assert len(rec.rationale) > 0
    
    def test_recommendation_has_metrics(self, model_with_complexity_issues):
        """Test que las recomendaciones tienen métricas before/after."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_complexity_issues)
        
        for rec in recommendations:
            assert rec.metrics_before is not None
            assert rec.metrics_after_expected is not None
    
    def test_recommendation_roi_score(self):
        """Test cálculo de ROI score."""
        rec = Recommendation(
            id="REC-001",
            title="Test",
            description="Test",
            category="test",
            priority=Priority.HIGH,
            effort=Effort.LOW,
            impact=Impact.VERY_HIGH,
            rationale="Test",
            affected_entities=[],
            metrics_before={},
            metrics_after_expected={},
            action_steps=[]
        )
        
        roi = rec.get_roi_score()
        assert 0.0 <= roi <= 1.0
        
        # Alto impacto + bajo esfuerzo = ROI alto
        assert roi > 0.5
    
    def test_recommendations_sorted_by_roi(self, model_with_smells):
        """Test que las recomendaciones están ordenadas por ROI."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_smells)
        
        # Verificar que están ordenadas de mayor a menor ROI
        roi_scores = [r.get_roi_score() for r in recommendations]
        assert roi_scores == sorted(roi_scores, reverse=True)
    
    def test_recommendation_to_dict(self, model_with_complexity_issues):
        """Test serialización de recomendaciones a dict."""
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(model_with_complexity_issues)
        
        for rec in recommendations:
            rec_dict = rec.to_dict()
            
            assert isinstance(rec_dict, dict)
            assert "id" in rec_dict
            assert "title" in rec_dict
            assert "description" in rec_dict
            assert "category" in rec_dict
            assert "priority" in rec_dict
            assert "effort" in rec_dict
            assert "impact" in rec_dict
            assert "rationale" in rec_dict
            assert "action_steps" in rec_dict
            assert "roi_score" in rec_dict
            
            # Verificar que action_steps se serializan correctamente
            for step in rec_dict["action_steps"]:
                assert "step_number" in step
                assert "description" in step
                assert "expected_outcome" in step


class TestRecommendationRoadmap:
    """Tests para el roadmap de recomendaciones."""
    
    def test_generate_roadmap(self, model_with_smells):
        """Test generación de roadmap."""
        engine = RecommendationEngine()
        roadmap = engine.generate_roadmap(model_with_smells)
        
        assert isinstance(roadmap, RecommendationRoadmap)
        assert isinstance(roadmap.quick_wins, list)
        assert isinstance(roadmap.strategic_improvements, list)
        assert isinstance(roadmap.technical_debt, list)
        assert isinstance(roadmap.long_term, list)
    
    def test_roadmap_quick_wins(self):
        """Test que quick wins son bajo esfuerzo, alto impacto."""
        model = {
            "entities": {"controllers": [], "services": [], "repositories": []},
            "call_graph": {
                "coupling_analysis": {"summary": {"highly_coupled_count": 3, "average_cbo": 8}},
                "architecture_validation": {"summary": {"total": 0}}
            },
            "cohesion_analysis": {"summary": {"low_cohesion_count": 0}},
            "smell_analysis": {"summary": {"critical": 0}, "by_type": {}}
        }
        
        engine = RecommendationEngine()
        roadmap = engine.generate_roadmap(model)
        
        # Quick wins deben tener bajo esfuerzo y alto impacto
        for rec in roadmap.quick_wins:
            assert rec.effort in [Effort.VERY_LOW, Effort.LOW]
            assert rec.impact in [Impact.HIGH, Impact.VERY_HIGH]
    
    def test_roadmap_to_dict(self, model_with_smells):
        """Test serialización del roadmap."""
        engine = RecommendationEngine()
        roadmap = engine.generate_roadmap(model_with_smells)
        roadmap_dict = roadmap.to_dict()
        
        assert isinstance(roadmap_dict, dict)
        assert "quick_wins" in roadmap_dict
        assert "strategic_improvements" in roadmap_dict
        assert "technical_debt" in roadmap_dict
        assert "long_term" in roadmap_dict
        
        # Verificar que cada sección es una lista de dicts
        for key in roadmap_dict:
            assert isinstance(roadmap_dict[key], list)


class TestConvenienceFunctions:
    """Tests para las funciones de conveniencia."""
    
    def test_generate_recommendations_function(self, model_with_complexity_issues):
        """Test función generate_recommendations."""
        recommendations = generate_recommendations(model_with_complexity_issues)
        
        assert isinstance(recommendations, list)
        assert len(recommendations) > 0
        
        for rec in recommendations:
            assert isinstance(rec, dict)
            assert "id" in rec
            assert "title" in rec
    
    def test_generate_roadmap_function(self, model_with_smells):
        """Test función generate_roadmap."""
        roadmap = generate_roadmap(model_with_smells)
        
        assert isinstance(roadmap, dict)
        assert "quick_wins" in roadmap
        assert "strategic_improvements" in roadmap


class TestPriorityEnums:
    """Tests para los enums de prioridad, esfuerzo e impacto."""
    
    def test_priority_enum(self):
        """Test enum Priority."""
        assert Priority.CRITICAL.value == "critical"
        assert Priority.HIGH.value == "high"
        assert Priority.MEDIUM.value == "medium"
        assert Priority.LOW.value == "low"
    
    def test_effort_enum(self):
        """Test enum Effort."""
        assert Effort.VERY_LOW.value == "very_low"
        assert Effort.LOW.value == "low"
        assert Effort.MEDIUM.value == "medium"
        assert Effort.HIGH.value == "high"
        assert Effort.VERY_HIGH.value == "very_high"
    
    def test_impact_enum(self):
        """Test enum Impact."""
        assert Impact.VERY_LOW.value == "very_low"
        assert Impact.LOW.value == "low"
        assert Impact.MEDIUM.value == "medium"
        assert Impact.HIGH.value == "high"
        assert Impact.VERY_HIGH.value == "very_high"


class TestActionStep:
    """Tests para la clase ActionStep."""
    
    def test_action_step_creation(self):
        """Test creación de ActionStep."""
        step = ActionStep(
            step_number=1,
            description="Do something",
            expected_outcome="Something done",
            resources=["Tool A", "Tool B"]
        )
        
        assert step.step_number == 1
        assert step.description == "Do something"
        assert step.expected_outcome == "Something done"
        assert len(step.resources) == 2
