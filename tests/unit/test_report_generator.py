"""
Tests for Report Generator.

Tests the generation of comprehensive analysis reports.
"""

import pytest
from apkg.insights.report_generator import (
    ReportGenerator,
    AnalysisReport,
    ExecutiveSummary,
    DimensionReport,
    CriticalIssue,
    generate_analysis_report
)


@pytest.fixture
def complete_model():
    """Modelo completo con todos los análisis."""
    return {
        "project_name": "Test Project",
        "version": "1.0",
        "entities": {
            "controllers": [
                {
                    "name": "UserController",
                    "type": "controller",
                    "methods": [
                        {"name": "getUser", "complexity": {"cyclomatic_complexity": 3}},
                        {"name": "createUser", "complexity": {"cyclomatic_complexity": 5}}
                    ],
                    "lines_of_code": 100,
                    "dependencies": ["UserService"]
                }
            ],
            "services": [
                {
                    "name": "UserService",
                    "type": "service",
                    "methods": [
                        {"name": "findUser", "complexity": {"cyclomatic_complexity": 2}},
                        {"name": "saveUser", "complexity": {"cyclomatic_complexity": 4}}
                    ],
                    "lines_of_code": 80,
                    "dependencies": ["UserRepository"]
                }
            ],
            "repositories": [
                {
                    "name": "UserRepository",
                    "type": "repository",
                    "methods": [
                        {"name": "findById", "complexity": {"cyclomatic_complexity": 1}}
                    ],
                    "lines_of_code": 50,
                    "dependencies": []
                }
            ],
            "dtos": []
        },
        "call_graph": {
            "coupling_analysis": {
                "summary": {
                    "total_classes": 3,
                    "average_cbo": 4.5,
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
                },
                "violations": []
            },
            "graph_analysis": {
                "num_nodes": 3,
                "num_edges": 2,
                "density": 0.33,
                "average_degree": 1.33,
                "num_cycles": 0,
                "clusters": []
            }
        },
        "cohesion_analysis": {
            "summary": {
                "total_classes_analyzed": 3,
                "average_lcom4": 1.2,
                "average_tcc": 0.75,
                "low_cohesion_count": 0
            }
        },
        "smell_analysis": {
            "summary": {
                "critical": 1,
                "high": 2,
                "medium": 3,
                "low": 5
            },
            "total_count": 11,
            "critical": [
                {
                    "type": "GOD_CLASS",
                    "entity": "UserController",
                    "description": "UserController tiene demasiadas responsabilidades",
                    "metrics": {"lines_of_code": 600, "method_count": 25},
                    "recommendation": "Dividir en clases más pequeñas"
                }
            ],
            "by_type": {
                "GOD_CLASS": [
                    {
                        "type": "GOD_CLASS",
                        "entity": "UserController",
                        "description": "UserController tiene demasiadas responsabilidades",
                        "metrics": {"lines_of_code": 600, "method_count": 25},
                        "recommendation": "Dividir en clases más pequeñas"
                    }
                ]
            }
        },
        "architecture_score": {
            "overall_score": 75.5,
            "overall_grade": "C",
            "dimensions": {
                "complexity": {
                    "score": 85.0,
                    "grade": "B",
                    "issues": [],
                    "weight": 0.25
                },
                "coupling": {
                    "score": 80.0,
                    "grade": "B",
                    "issues": ["CBO promedio: 4.5"],
                    "weight": 0.20
                },
                "cohesion": {
                    "score": 90.0,
                    "grade": "A",
                    "issues": [],
                    "weight": 0.15
                },
                "smells": {
                    "score": 60.0,
                    "grade": "D",
                    "issues": ["1 smell crítico", "2 smells altos"],
                    "weight": 0.25
                },
                "architecture": {
                    "score": 100.0,
                    "grade": "A",
                    "issues": [],
                    "weight": 0.15
                }
            },
            "statistics": {
                "total_entities": 3,
                "total_methods": 5,
                "total_lines": 230
            }
        },
        "insights": []
    }


@pytest.fixture
def minimal_model():
    """Modelo mínimo para testing."""
    return {
        "project_name": "Minimal Project",
        "entities": {
            "controllers": [],
            "services": [],
            "repositories": [],
            "dtos": []
        },
        "architecture_score": {
            "overall_score": 100.0,
            "overall_grade": "A",
            "dimensions": {},
            "statistics": {
                "total_entities": 0,
                "total_methods": 0,
                "total_lines": 0
            }
        },
        "smell_analysis": {
            "summary": {
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            },
            "total_count": 0
        },
        "call_graph": {
            "coupling_analysis": {"summary": {}},
            "architecture_validation": {"summary": {"total": 0}},
            "graph_analysis": {}
        },
        "cohesion_analysis": {"summary": {}},
        "insights": []
    }


class TestReportGenerator:
    """Tests para la clase ReportGenerator."""
    
    def test_initialization(self):
        """Test que el generador se inicializa correctamente."""
        generator = ReportGenerator(project_name="Test")
        assert generator.project_name == "Test"
    
    def test_generate_report_structure(self, complete_model):
        """Test que el reporte tiene la estructura correcta."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        assert isinstance(report, AnalysisReport)
        assert isinstance(report.executive_summary, ExecutiveSummary)
        assert isinstance(report.dimension_reports, dict)
        assert isinstance(report.critical_issues, list)
        assert isinstance(report.insights, list)
        assert isinstance(report.recommendations, list)
        assert isinstance(report.metrics_summary, dict)
        assert isinstance(report.metadata, dict)
    
    def test_executive_summary_content(self, complete_model):
        """Test que el resumen ejecutivo tiene la información correcta."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        summary = report.executive_summary
        assert summary.project_name == "Test Project"
        assert summary.overall_score == 75.5
        assert summary.overall_grade == "C"
        assert summary.health_status == "Bueno"
        assert summary.total_entities == 3
        assert summary.total_methods == 5
        assert summary.total_lines == 230
        assert summary.critical_issues_count == 1
        assert summary.high_issues_count == 2
    
    def test_dimension_reports_generation(self, complete_model):
        """Test que se generan reportes por dimensión."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        assert len(report.dimension_reports) == 5
        assert "complexity" in report.dimension_reports
        assert "coupling" in report.dimension_reports
        assert "cohesion" in report.dimension_reports
        assert "smells" in report.dimension_reports
        assert "architecture" in report.dimension_reports
        
        # Verificar estructura de un dimension report
        complexity_report = report.dimension_reports["complexity"]
        assert isinstance(complexity_report, DimensionReport)
        assert complexity_report.name == "complexity"
        assert complexity_report.score == 85.0
        assert complexity_report.grade == "B"
        assert complexity_report.status in ["excellent", "good", "acceptable", 
                                            "needs_improvement", "critical"]
    
    def test_dimension_status_mapping(self, complete_model):
        """Test que el status se mapea correctamente según el score."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        # Score 85 -> good
        assert report.dimension_reports["complexity"].status == "good"
        # Score 90 -> excellent
        assert report.dimension_reports["cohesion"].status == "excellent"
        # Score 60 -> acceptable
        assert report.dimension_reports["smells"].status == "acceptable"
    
    def test_critical_issues_extraction(self, complete_model):
        """Test que se extraen los problemas críticos."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        assert len(report.critical_issues) > 0
        
        # Verificar que hay al menos un critical issue del smell
        critical_issue = report.critical_issues[0]
        assert isinstance(critical_issue, CriticalIssue)
        assert critical_issue.severity == "CRITICAL"
        assert critical_issue.category == "GOD_CLASS"
    
    def test_recommendations_generation(self, complete_model):
        """Test que se generan recomendaciones priorizadas."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        assert len(report.recommendations) > 0
        
        # Verificar estructura de recomendaciones
        # El formato puede variar dependiendo de si se usa RecommendationEngine o método básico
        for rec in report.recommendations:
            assert "priority" in rec
            assert "category" in rec
            # RecommendationEngine usa 'title' y 'description', método básico usa 'recommendation'
            assert "title" in rec or "recommendation" in rec
            # RecommendationEngine tiene más campos
            if "effort" in rec:
                assert "impact" in rec
                assert "rationale" in rec
            else:
                # Método básico
                assert "estimated_effort" in rec
                assert "expected_impact" in rec
        
        # Las recomendaciones deben estar ordenadas por prioridad
        priorities = [rec["priority"] for rec in report.recommendations]
        priority_map = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        priority_values = [priority_map.get(p, 0) for p in priorities]
        assert priority_values == sorted(priority_values, reverse=True)
    
    def test_metrics_summary(self, complete_model):
        """Test que el resumen de métricas es correcto."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        
        metrics = report.metrics_summary
        
        assert "entity_counts" in metrics
        assert metrics["entity_counts"]["controllers"] == 1
        assert metrics["entity_counts"]["services"] == 1
        assert metrics["entity_counts"]["repositories"] == 1
        assert metrics["entity_counts"]["total"] == 3
        
        assert "quality_metrics" in metrics
        assert metrics["quality_metrics"]["overall_score"] == 75.5
        assert metrics["quality_metrics"]["overall_grade"] == "C"
        
        assert "architecture_metrics" in metrics
    
    def test_to_dict_conversion(self, complete_model):
        """Test que el reporte se convierte correctamente a diccionario."""
        generator = ReportGenerator(project_name="Test Project")
        report = generator.generate_report(complete_model)
        report_dict = report.to_dict()
        
        assert isinstance(report_dict, dict)
        assert "executive_summary" in report_dict
        assert "dimension_reports" in report_dict
        assert "critical_issues" in report_dict
        assert "insights" in report_dict
        assert "recommendations" in report_dict
        assert "metrics_summary" in report_dict
        assert "metadata" in report_dict
        
        # Verificar que se pueden serializar todos los valores
        import json
        json_str = json.dumps(report_dict)  # No debe lanzar excepción
        assert len(json_str) > 0
    
    def test_convenience_function(self, complete_model):
        """Test que la función de conveniencia funciona."""
        report_dict = generate_analysis_report(complete_model, "Test Project")
        
        assert isinstance(report_dict, dict)
        assert "executive_summary" in report_dict
        assert report_dict["executive_summary"]["project_name"] == "Test Project"
    
    def test_minimal_model_handling(self, minimal_model):
        """Test que el generador maneja modelos mínimos sin errores."""
        generator = ReportGenerator(project_name="Minimal")
        report = generator.generate_report(minimal_model)
        
        assert report.executive_summary.total_entities == 0
        assert report.executive_summary.overall_score == 100.0
        assert len(report.critical_issues) == 0


class TestExecutiveSummary:
    """Tests para la clase ExecutiveSummary."""
    
    def test_to_dict(self):
        """Test conversión a diccionario."""
        summary = ExecutiveSummary(
            project_name="Test",
            analysis_date="2026-05-27",
            overall_score=85.5,
            overall_grade="B",
            health_status="Bueno",
            total_entities=10,
            total_methods=50,
            total_lines=1000,
            critical_issues_count=2,
            high_issues_count=5,
            key_findings=["Finding 1", "Finding 2"]
        )
        
        summary_dict = summary.to_dict()
        assert summary_dict["project_name"] == "Test"
        assert summary_dict["overall_score"] == 85.5
        assert len(summary_dict["key_findings"]) == 2


class TestDimensionReport:
    """Tests para la clase DimensionReport."""
    
    def test_to_dict(self):
        """Test conversión a diccionario."""
        report = DimensionReport(
            name="complexity",
            score=75.3,
            grade="C",
            status="acceptable",
            issues=["Issue 1"],
            recommendations=["Rec 1"],
            metrics={"avg": 5.5}
        )
        
        report_dict = report.to_dict()
        assert report_dict["name"] == "complexity"
        assert report_dict["score"] == 75.3
        assert report_dict["grade"] == "C"


class TestCriticalIssue:
    """Tests para la clase CriticalIssue."""
    
    def test_to_dict(self):
        """Test conversión a diccionario."""
        issue = CriticalIssue(
            severity="CRITICAL",
            category="complexity",
            title="High complexity",
            description="Method too complex",
            affected_entities=["Entity1"],
            recommendation="Refactor",
            impact="high"
        )
        
        issue_dict = issue.to_dict()
        assert issue_dict["severity"] == "CRITICAL"
        assert issue_dict["category"] == "complexity"
        assert len(issue_dict["affected_entities"]) == 1


class TestHealthStatusMapping:
    """Tests para el mapeo de health status."""
    
    def test_health_status_excellent(self, complete_model):
        """Test que score >= 90 es Excelente."""
        complete_model["architecture_score"]["overall_score"] = 95.0
        generator = ReportGenerator()
        report = generator.generate_report(complete_model)
        assert report.executive_summary.health_status == "Excelente"
    
    def test_health_status_good(self, complete_model):
        """Test que score 75-89 es Bueno."""
        complete_model["architecture_score"]["overall_score"] = 80.0
        generator = ReportGenerator()
        report = generator.generate_report(complete_model)
        assert report.executive_summary.health_status == "Bueno"
    
    def test_health_status_acceptable(self, complete_model):
        """Test que score 60-74 es Aceptable."""
        complete_model["architecture_score"]["overall_score"] = 65.0
        generator = ReportGenerator()
        report = generator.generate_report(complete_model)
        assert report.executive_summary.health_status == "Aceptable"
    
    def test_health_status_needs_improvement(self, complete_model):
        """Test que score 40-59 es Necesita Mejoras."""
        complete_model["architecture_score"]["overall_score"] = 50.0
        generator = ReportGenerator()
        report = generator.generate_report(complete_model)
        assert report.executive_summary.health_status == "Necesita Mejoras"
    
    def test_health_status_critical(self, complete_model):
        """Test que score < 40 es Crítico."""
        complete_model["architecture_score"]["overall_score"] = 30.0
        generator = ReportGenerator()
        report = generator.generate_report(complete_model)
        assert report.executive_summary.health_status == "Crítico"
