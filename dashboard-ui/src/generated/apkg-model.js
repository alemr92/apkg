export const apkgModel = {
  "analysis_report": {
    "critical_issues": [],
    "dimension_reports": {
      "architecture": {
        "grade": "A",
        "issues": [],
        "metrics": {
          "critical_violations": 0,
          "total_violations": 0,
          "violations_by_severity": {}
        },
        "name": "architecture",
        "recommendations": [],
        "score": 100.0,
        "status": "excellent"
      },
      "cohesion": {
        "grade": "A",
        "issues": [],
        "metrics": {
          "average_lcom4": 1.0,
          "average_tcc": 1.0,
          "low_cohesion_count": 0
        },
        "name": "cohesion",
        "recommendations": [],
        "score": 100.0,
        "status": "excellent"
      },
      "complexity": {
        "grade": "A",
        "issues": [],
        "metrics": {
          "average_complexity": 1.0,
          "total_methods": 2
        },
        "name": "complexity",
        "recommendations": [],
        "score": 100.0,
        "status": "excellent"
      },
      "coupling": {
        "grade": "C",
        "issues": [
          "2 clases inestables (I>0.8)"
        ],
        "metrics": {
          "average_cbo": 0,
          "highly_coupled_count": 0,
          "unstable_count": 0
        },
        "name": "coupling",
        "recommendations": [],
        "score": 70.0,
        "status": "acceptable"
      },
      "smells": {
        "grade": "A",
        "issues": [],
        "metrics": {
          "critical_smells": 0,
          "high_smells": 0,
          "low_smells": 0,
          "medium_smells": 0,
          "total_smells": 0
        },
        "name": "smells",
        "recommendations": [],
        "score": 100.0,
        "status": "excellent"
      }
    },
    "executive_summary": {
      "analysis_date": "2026-10-21 11:41:36",
      "critical_issues_count": 0,
      "health_status": "Excelente",
      "high_issues_count": 0,
      "key_findings": [],
      "overall_grade": "A",
      "overall_score": 94.0,
      "project_name": "Unknown Project",
      "total_entities": 2,
      "total_lines": 20,
      "total_methods": 2
    },
    "insights": [],
    "metadata": {
      "generated_at": "2026-10-21T11:41:36.759730",
      "generator": "APKG Report Generator",
      "model_version": "unknown",
      "report_version": "1.0"
    },
    "metrics_summary": {
      "architecture_metrics": {
        "average_degree": 0,
        "density": 0,
        "num_clusters": 0,
        "num_cycles": 0,
        "total_edges": 0,
        "total_nodes": 0
      },
      "entity_counts": {
        "controllers": 1,
        "dtos": 0,
        "repositories": 0,
        "services": 1,
        "total": 2
      },
      "quality_metrics": {
        "critical_smells": 0,
        "overall_grade": "A",
        "overall_score": 94.0,
        "total_smells": 0
      }
    },
    "recommendations": []
  },
  "architecture_analysis": {
    "entities": [
      {
        "cohesion_metrics": {
          "interpretation": "low",
          "lcom4": 1
        },
        "complexity": {
          "average_complexity": 1.0,
          "total_complexity": 1
        },
        "coupling_metrics": {
          "fan_in": 0,
          "fan_out": 2,
          "instability": 1.0,
          "stability_level": "unstable"
        },
        "dependencies": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "graph_metrics": {
          "betweenness_centrality": 0.0,
          "closeness_centrality": 0.0,
          "clustering_coefficient": 0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "is_hotspot": true,
          "is_isolated": true,
          "out_degree": 0
        },
        "implements": [],
        "imports": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 4,
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/hello\")"
            ],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.web.bind.annotation.RestController",
                "org.springframework.web.bind.annotation.GetMapping"
              ],
              "name": "hello",
              "purpose": "Ejecutar lógica de negocio específica del dominio",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método realiza hello."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "method_calls": [],
            "module": "HelloController",
            "name": "hello",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "HelloController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 41,
              "end_line": 7,
              "start_column": 3,
              "start_line": 6
            },
            "visibility": "public"
          }
        ],
        "name": "HelloController",
        "type": "restcontroller"
      },
      {
        "cohesion_metrics": {
          "interpretation": "low",
          "lcom4": 1
        },
        "complexity": {
          "average_complexity": 1.0,
          "total_complexity": 1
        },
        "coupling_metrics": {
          "fan_in": 0,
          "fan_out": 1,
          "instability": 1.0,
          "stability_level": "unstable"
        },
        "dependencies": [
          "org.springframework.stereotype.Service"
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "graph_metrics": {
          "betweenness_centrality": 0.0,
          "closeness_centrality": 0.0,
          "clustering_coefficient": 0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "is_hotspot": true,
          "is_isolated": true,
          "out_degree": 0
        },
        "implements": [],
        "imports": [
          "org.springframework.stereotype.Service"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 3,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "getUser",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene user."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
            "line": 5,
            "method_calls": [],
            "module": "UserService",
            "name": "getUser",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "UserService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 45,
              "end_line": 5,
              "start_column": 3,
              "start_line": 5
            },
            "visibility": "public"
          }
        ],
        "name": "UserService",
        "type": "service"
      }
    ],
    "graph": {
      "average_degree": 0.0,
      "clusters": [],
      "cycles": [],
      "density": 0.0,
      "hotspots": [
        {
          "betweenness_centrality": 0.0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "name": "HelloController",
          "out_degree": 0,
          "score": 0.0,
          "type": "restcontroller"
        },
        {
          "betweenness_centrality": 0.0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "name": "UserService",
          "out_degree": 0,
          "score": 0.0,
          "type": "service"
        }
      ],
      "isolated_nodes": [
        "HelloController",
        "UserService"
      ],
      "num_cycles": 0,
      "num_edges": 0,
      "num_nodes": 2
    },
    "insights": {
      "all": [
        {
          "affected_entities": [],
          "category": "overall",
          "confidence": 0.95,
          "description": "El score arquitectónico es bajo: . Requiere refactoring.",
          "evidence": {
            "grade": "F",
            "score": 0
          },
          "priority": "critical",
          "title": "Arquitectura necesita mejoras (Score: 0/100, Grado: F)",
          "type": "risk"
        },
        {
          "affected_entities": [
            "HelloController"
          ],
          "category": "architecture",
          "confidence": 0.88,
          "description": "HelloController es un punto central del sistema (centralidad: 0.00). Cambios aquí pueden tener alto impacto.",
          "evidence": {
            "betweenness_centrality": 0.0,
            "degree_centrality": 0.0,
            "in_degree": 0,
            "name": "HelloController",
            "out_degree": 0,
            "score": 0.0,
            "type": "restcontroller"
          },
          "priority": "medium",
          "title": "Hotspot arquitectónico detectado",
          "type": "observation"
        },
        {
          "affected_entities": [],
          "category": "quality",
          "confidence": 0.95,
          "description": "No se detectaron problemas arquitectónicos graves.",
          "evidence": {},
          "priority": "low",
          "title": "Sin smells arquitectónicos detectados",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "dependencies",
          "confidence": 0.95,
          "description": "No se detectaron ciclos en el grafo de dependencias.",
          "evidence": {},
          "priority": "low",
          "title": "Sin dependencias circulares",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "complexity",
          "confidence": 0.9,
          "description": "La complejidad promedio es 1.0, lo cual indica código simple y mantenible.",
          "evidence": {
            "average_complexity": 1.0
          },
          "priority": "low",
          "title": "Complejidad bien controlada",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "coupling",
          "confidence": 0.9,
          "description": "El sistema mantiene bajo acoplamiento (grado promedio 0.0). Esto facilita cambios y testing.",
          "evidence": {
            "average_degree": 0.0
          },
          "priority": "low",
          "title": "Bajo acoplamiento",
          "type": "strength"
        },
        {
          "affected_entities": [
            "HelloController",
            "UserService"
          ],
          "category": "modularity",
          "confidence": 0.75,
          "description": "2 componente(s) no tienen dependencias. Verificar si están integrados correctamente.",
          "evidence": {
            "isolated_count": 2
          },
          "priority": "low",
          "title": "Componentes aislados detectados",
          "type": "observation"
        },
        {
          "affected_entities": [],
          "category": "layering",
          "confidence": 0.7,
          "description": "No se detectaron: repository, controller. Verificar si es intencional o falta análisis.",
          "evidence": {
            "missing_layers": [
              "repository",
              "controller"
            ]
          },
          "priority": "low",
          "title": "Capas faltantes",
          "type": "observation"
        }
      ],
      "summary": {
        "by_category": {
          "architecture": 1,
          "complexity": 1,
          "coupling": 1,
          "dependencies": 1,
          "layering": 1,
          "modularity": 1,
          "overall": 1,
          "quality": 1
        },
        "by_priority": {
          "critical": 1,
          "low": 6,
          "medium": 1
        },
        "by_type": {
          "observation": 3,
          "risk": 1,
          "strength": 4
        },
        "critical_count": 1,
        "risk_count": 1,
        "strength_count": 4,
        "total_insights": 8
      },
      "top_insights": [
        {
          "affected_entities": [],
          "category": "overall",
          "confidence": 0.95,
          "description": "El score arquitectónico es bajo: . Requiere refactoring.",
          "evidence": {
            "grade": "F",
            "score": 0
          },
          "priority": "critical",
          "title": "Arquitectura necesita mejoras (Score: 0/100, Grado: F)",
          "type": "risk"
        },
        {
          "affected_entities": [
            "HelloController"
          ],
          "category": "architecture",
          "confidence": 0.88,
          "description": "HelloController es un punto central del sistema (centralidad: 0.00). Cambios aquí pueden tener alto impacto.",
          "evidence": {
            "betweenness_centrality": 0.0,
            "degree_centrality": 0.0,
            "in_degree": 0,
            "name": "HelloController",
            "out_degree": 0,
            "score": 0.0,
            "type": "restcontroller"
          },
          "priority": "medium",
          "title": "Hotspot arquitectónico detectado",
          "type": "observation"
        },
        {
          "affected_entities": [],
          "category": "quality",
          "confidence": 0.95,
          "description": "No se detectaron problemas arquitectónicos graves.",
          "evidence": {},
          "priority": "low",
          "title": "Sin smells arquitectónicos detectados",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "dependencies",
          "confidence": 0.95,
          "description": "No se detectaron ciclos en el grafo de dependencias.",
          "evidence": {},
          "priority": "low",
          "title": "Sin dependencias circulares",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "complexity",
          "confidence": 0.9,
          "description": "La complejidad promedio es 1.0, lo cual indica código simple y mantenible.",
          "evidence": {
            "average_complexity": 1.0
          },
          "priority": "low",
          "title": "Complejidad bien controlada",
          "type": "strength"
        },
        {
          "affected_entities": [],
          "category": "coupling",
          "confidence": 0.9,
          "description": "El sistema mantiene bajo acoplamiento (grado promedio 0.0). Esto facilita cambios y testing.",
          "evidence": {
            "average_degree": 0.0
          },
          "priority": "low",
          "title": "Bajo acoplamiento",
          "type": "strength"
        },
        {
          "affected_entities": [
            "HelloController",
            "UserService"
          ],
          "category": "modularity",
          "confidence": 0.75,
          "description": "2 componente(s) no tienen dependencias. Verificar si están integrados correctamente.",
          "evidence": {
            "isolated_count": 2
          },
          "priority": "low",
          "title": "Componentes aislados detectados",
          "type": "observation"
        },
        {
          "affected_entities": [],
          "category": "layering",
          "confidence": 0.7,
          "description": "No se detectaron: repository, controller. Verificar si es intencional o falta análisis.",
          "evidence": {
            "missing_layers": [
              "repository",
              "controller"
            ]
          },
          "priority": "low",
          "title": "Capas faltantes",
          "type": "observation"
        }
      ]
    },
    "recommendations": [],
    "score": {
      "dimensions": {
        "complexity": 100.0,
        "coupling": 70.0,
        "layering": 100.0,
        "maintainability": 100.0,
        "modularity": 100.0
      },
      "grade": "A",
      "health_status": "Excellent",
      "overall": 94.0,
      "overall_grade": "A",
      "overall_score": 94.0
    },
    "smells": {
      "detected": [],
      "summary": {
        "affected_entities": 0,
        "by_severity": {
          "critical": 0,
          "high": 0,
          "low": 0,
          "medium": 0
        },
        "by_type": {},
        "critical_smells": [],
        "total_smells": 0
      }
    }
  },
  "architecture_score": {
    "dimensions": {
      "architecture": {
        "grade": "A",
        "issues": [],
        "name": "Architecture",
        "score": 100.0,
        "weight": 0.15
      },
      "cohesion": {
        "grade": "A",
        "issues": [],
        "name": "Cohesion",
        "score": 100.0,
        "weight": 0.15
      },
      "complexity": {
        "grade": "A",
        "issues": [],
        "name": "Complexity",
        "score": 100.0,
        "weight": 0.25
      },
      "coupling": {
        "grade": "C",
        "issues": [
          "2 clases inestables (I>0.8)"
        ],
        "name": "Coupling",
        "score": 70.0,
        "weight": 0.2
      },
      "smells": {
        "grade": "A",
        "issues": [],
        "name": "Code Smells",
        "score": 100.0,
        "weight": 0.25
      }
    },
    "overall_grade": "A",
    "overall_score": 94.0,
    "statistics": {
      "total_entities": 2,
      "total_lines": 20,
      "total_methods": 2
    }
  },
  "cohesion_analysis": {
    "all_classes": [
      {
        "attributes_usage_count": {},
        "class_name": "HelloController",
        "cohesion_level": "high",
        "lcom": 0,
        "lcom4": 1,
        "methods_per_attribute": 0.0,
        "tcc": 1.0,
        "total_attributes": 0,
        "total_methods": 1
      },
      {
        "attributes_usage_count": {},
        "class_name": "UserService",
        "cohesion_level": "high",
        "lcom": 0,
        "lcom4": 1,
        "methods_per_attribute": 0.0,
        "tcc": 1.0,
        "total_attributes": 0,
        "total_methods": 1
      }
    ],
    "low_cohesion": [],
    "summary": {
      "average_lcom4": 1.0,
      "average_tcc": 1.0,
      "low_cohesion_count": 0,
      "total_classes_analyzed": 2
    }
  },
  "endpoints": [
    {
      "controller": "HelloController",
      "method": "GET",
      "route": "/hello"
    }
  ],
  "entities": {
    "controllers": [
      {
        "annotations": [
          "RestController"
        ],
        "annotations_raw": [
          "@RestController"
        ],
        "auto_description": "HelloController es un controlador REST que maneja peticiones HTTP relacionado con hello. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Recibir y validar peticiones HTTP",
          "Invocar servicios de negocio apropiados",
          "Transformar respuestas al formato adecuado",
          "Manejar errores y excepciones HTTP",
          "Buscar y filtrar información"
        ],
        "cohesion_metrics": {
          "cohesion_level": "very_high",
          "connected_pairs": 0,
          "field_access_count": 0,
          "lcc": 1.0,
          "lcom4": 1,
          "method_pairs": 0,
          "tcc": 1.0
        },
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\HelloController.java",
            "name": "HelloController",
            "type": "controller"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "name matches *Controller",
            "score": 0.7
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.95,
          "location": 0.5,
          "pattern": 0.7
        },
        "confidence_level": "baja",
        "coupling_metrics": {
          "abstractness": 0.0,
          "afferent_coupling": 0,
          "coupling_level": "low",
          "distance_from_main": 0.0,
          "efferent_coupling": 2,
          "fan_in": 0,
          "fan_out": 2,
          "instability": 1.0,
          "stability_level": "very_unstable"
        },
        "dependencies": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "description": {
          "complexity_assessment": "Baja - Bien estructurada",
          "dependencies_description": "Coordina con org.springframework.web.bind.annotation.RestController y org.springframework.web.bind.annotation.GetMapping.",
          "entity_type": "controller",
          "key_methods": [
            {
              "description": "maneja hello",
              "name": "hello"
            }
          ],
          "name": "HelloController",
          "recommendations": [
            "Mantener la estructura actual y seguir buenas prácticas"
          ],
          "responsibilities": [
            "Recibir y validar peticiones HTTP",
            "Coordinar la ejecución de lógica de negocio"
          ],
          "risks": [],
          "summary": "HelloController es el controlador responsable de gestionar las operaciones relacionadas con hello."
        },
        "endpoints": [
          {
            "controller": "HelloController",
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "method": "GET",
            "route": "/hello"
          }
        ],
        "extends": [],
        "field_count": 0,
        "fields": [],
        "file": "src\\main\\java\\HelloController.java",
        "implements": [],
        "importance_score": 0.63,
        "imports": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "kind": "class",
        "line": 4,
        "lines_of_code": 10,
        "method_profiles": [
          {
            "explanation": "No coincide con un patrón fuerte, así que probablemente represente una acción de dominio.",
            "intent": "Lógica de negocio",
            "name": "hello",
            "score": 0.72
          }
        ],
        "method_summary": {
          "intent_counts": {
            "Lógica de negocio": 1
          },
          "primary_intent": "Lógica de negocio",
          "ranked_methods": [
            {
              "explanation": "No coincide con un patrón fuerte, así que probablemente represente una acción de dominio.",
              "intent": "Lógica de negocio",
              "name": "hello",
              "score": 0.72
            }
          ],
          "top_methods": [
            "hello"
          ]
        },
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/hello\")"
            ],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.web.bind.annotation.RestController",
                "org.springframework.web.bind.annotation.GetMapping"
              ],
              "name": "hello",
              "purpose": "Ejecutar lógica de negocio específica del dominio",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método realiza hello."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "method_calls": [],
            "module": "HelloController",
            "name": "hello",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "HelloController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 41,
              "end_line": 7,
              "start_column": 3,
              "start_line": 6
            },
            "visibility": "public"
          }
        ],
        "module": "HelloController",
        "name": "HelloController",
        "num_methods": 1,
        "package": "",
        "primary_intent": "Lógica de negocio",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source_span": {
          "end_column": 2,
          "end_line": 8,
          "start_column": 1,
          "start_line": 4
        },
        "stereotype": "RestController",
        "summary": "HelloController actúa como punto de entrada http y su intención dominante es lógica de negocio.",
        "top_methods": [
          "hello"
        ],
        "type": "controller",
        "visibility": "public"
      }
    ],
    "dtos": [],
    "events": [],
    "repositories": [],
    "services": [
      {
        "annotations": [
          "Service"
        ],
        "annotations_raw": [
          "@Service"
        ],
        "auto_description": "UserService es un servicio que contiene lógica de negocio relacionado con user. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Implementar lógica de negocio",
          "Coordinar operaciones entre repositorios",
          "Aplicar reglas de validación",
          "Gestionar transacciones",
          "Buscar y filtrar información"
        ],
        "cohesion_metrics": {
          "cohesion_level": "very_high",
          "connected_pairs": 0,
          "field_access_count": 0,
          "lcc": 1.0,
          "lcom4": 1,
          "method_pairs": 0,
          "tcc": 1.0
        },
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\UserService.java",
            "name": "UserService",
            "type": "service"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "name matches *Service",
            "score": 0.7
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.95,
          "location": 0.5,
          "pattern": 0.7
        },
        "confidence_level": "baja",
        "coupling_metrics": {
          "abstractness": 0.0,
          "afferent_coupling": 0,
          "coupling_level": "low",
          "distance_from_main": 0.0,
          "efferent_coupling": 1,
          "fan_in": 0,
          "fan_out": 1,
          "instability": 1.0,
          "stability_level": "very_unstable"
        },
        "dependencies": [
          "org.springframework.stereotype.Service"
        ],
        "description": {
          "complexity_assessment": "Baja - Bien estructurada",
          "dependencies_description": "Depende de org.springframework.stereotype.Service.",
          "entity_type": "service",
          "key_methods": [
            {
              "description": "obtiene user",
              "name": "getUser"
            }
          ],
          "name": "UserService",
          "recommendations": [
            "Mantener la estructura actual y seguir buenas prácticas"
          ],
          "responsibilities": [
            "Implementar lógica de negocio",
            "Coordinar operaciones entre repositorios",
            "Búsqueda y recuperación de datos"
          ],
          "risks": [],
          "summary": "UserService es el servicio principal encargado de la lógica de negocio de user."
        },
        "extends": [],
        "field_count": 0,
        "fields": [],
        "file": "src\\main\\java\\UserService.java",
        "implements": [],
        "importance_score": 0.61,
        "imports": [
          "org.springframework.stereotype.Service"
        ],
        "kind": "class",
        "line": 3,
        "lines_of_code": 10,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "getUser",
            "score": 0.95
          }
        ],
        "method_summary": {
          "intent_counts": {
            "Lectura / consulta": 1
          },
          "primary_intent": "Lectura / consulta",
          "ranked_methods": [
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "getUser",
              "score": 0.95
            }
          ],
          "top_methods": [
            "getUser"
          ]
        },
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "getUser",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene user."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
            "line": 5,
            "method_calls": [],
            "module": "UserService",
            "name": "getUser",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "UserService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 45,
              "end_line": 5,
              "start_column": 3,
              "start_line": 5
            },
            "visibility": "public"
          }
        ],
        "module": "UserService",
        "name": "UserService",
        "num_methods": 1,
        "package": "",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source_span": {
          "end_column": 2,
          "end_line": 6,
          "start_column": 1,
          "start_line": 3
        },
        "stereotype": "Service",
        "summary": "UserService actúa como capa de orquestación del negocio y su intención dominante es lectura / consulta.",
        "top_methods": [
          "getUser"
        ],
        "type": "service",
        "visibility": "public"
      }
    ]
  },
  "metadata": {
    "analysis_duration_seconds": 0.01496709999992163,
    "apkg_version": "2.1.0.dev",
    "detection": {
      "build_tool": {
        "confidence": 0.95,
        "name": "Maven"
      },
      "frameworks": [
        {
          "confidence": 0.95,
          "name": "Spring Boot"
        }
      ],
      "language": {
        "confidence": 0.95,
        "name": "Java"
      },
      "languages": [
        {
          "confidence": 0.95,
          "file_count": 2,
          "name": "Java"
        }
      ]
    },
    "fingerprints": {
      "endpoints_hash": "3a9576276ce76fc8caa68f8e281244c8c87a17d436cc22e38c3213da680a6218",
      "entities_hash": "8ed05e6a71b07036a60306e27a97aaa5b910f6b23f5a0b1c6496d4d305dd42ab",
      "repo_hash": "f6c7a44729142ab845fafb206963fb016824e7e22e8df9cee8eaf88eb32de3e1"
    },
    "generated_at": "2026-10-21T09:41:36.759730+00:00",
    "generation_time": "0.01s",
    "generation_time_seconds": 0.01496709999992163,
    "performance": {
      "architecture": {
        "central_nodes": [
          {
            "degree": 0,
            "incoming": 0,
            "name": "UserService",
            "outgoing": 0
          },
          {
            "degree": 0,
            "incoming": 0,
            "name": "HelloController",
            "outgoing": 0
          }
        ],
        "cycle_count": 0,
        "cycles": [],
        "density": 0.0,
        "edge_total": 0,
        "has_cycles": false,
        "node_total": 2
      },
      "counts": {
        "endpoints": 1,
        "entities": 2,
        "files": 2,
        "methods": 2
      },
      "fingerprints": {
        "endpoints_hash": "3a9576276ce76fc8caa68f8e281244c8c87a17d436cc22e38c3213da680a6218",
        "entities_hash": "8ed05e6a71b07036a60306e27a97aaa5b910f6b23f5a0b1c6496d4d305dd42ab",
        "repo_hash": "f6c7a44729142ab845fafb206963fb016824e7e22e8df9cee8eaf88eb32de3e1"
      },
      "throughput_files_per_second": 133.63,
      "timing": {
        "analyzer": 5.400000009103678e-05,
        "detector": 0.005517100000361097,
        "enrichment": 0.00044209999941813294,
        "model": 0.000998299999992014,
        "parser": 0.005151800000021467,
        "scanner": 0.002694099999644095,
        "total": 0.01496709999992163
      }
    },
    "project_name": "demo",
    "project_path": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo"
  },
  "relations": {
    "calls": [],
    "dependencies": []
  },
  "request_traces": [
    {
      "endpoint": "/hello",
      "http_method": "GET",
      "layers_crossed": [
        "presentation"
      ],
      "performance_hints": [
        "✅ Request estimado en 2.0ms. Performance óptima.",
        "💡 Request GET puede beneficiarse de caché (Redis, Caffeine, @Cacheable)."
      ],
      "steps": [
        {
          "component": "HelloController",
          "component_type": "controller",
          "estimated_time_ms": 2.0,
          "layer": "presentation",
          "method": "",
          "operation_type": "validation",
          "order": 1
        }
      ],
      "total_estimated_time_ms": 2.0,
      "total_steps": 1
    }
  ],
  "schema_version": "1.0",
  "smell_analysis": {
    "by_severity": {
      "critical": [],
      "high": [],
      "info": [],
      "low": [],
      "medium": []
    },
    "by_type": {},
    "critical": [],
    "smells": [],
    "summary": {
      "critical": 0,
      "high": 0,
      "info": 0,
      "low": 0,
      "medium": 0
    },
    "total_count": 0
  },
  "technology_stack": {
    "confidence": {},
    "frameworks": [
      "Spring Framework"
    ],
    "libraries": [],
    "patterns": [],
    "platforms": [
      "Java",
      "Spring Ecosystem"
    ],
    "version_hints": {}
  },
  "universal": {
    "classes": [
      {
        "annotations": [
          "RestController"
        ],
        "annotations_raw": [
          "@RestController"
        ],
        "auto_description": "HelloController es un controlador REST que maneja peticiones HTTP relacionado con hello. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Recibir y validar peticiones HTTP",
          "Invocar servicios de negocio apropiados",
          "Transformar respuestas al formato adecuado",
          "Manejar errores y excepciones HTTP",
          "Buscar y filtrar información"
        ],
        "cohesion_metrics": {
          "interpretation": "low",
          "lcom4": 1
        },
        "coupling_metrics": {
          "fan_in": 0,
          "fan_out": 2,
          "instability": 1.0,
          "stability_level": "unstable"
        },
        "dependencies": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "endpoints": [
          {
            "controller": "HelloController",
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "method": "GET",
            "route": "/hello"
          }
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "graph_metrics": {
          "betweenness_centrality": 0.0,
          "closeness_centrality": 0.0,
          "clustering_coefficient": 0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "is_hotspot": true,
          "is_isolated": true,
          "out_degree": 0
        },
        "implements": [],
        "imports": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 4,
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/hello\")"
            ],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.web.bind.annotation.RestController",
                "org.springframework.web.bind.annotation.GetMapping"
              ],
              "name": "hello",
              "purpose": "Ejecutar lógica de negocio específica del dominio",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método realiza hello."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "method_calls": [],
            "module": "HelloController",
            "name": "hello",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "HelloController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 41,
              "end_line": 7,
              "start_column": 3,
              "start_line": 6
            },
            "visibility": "public"
          }
        ],
        "module": "HelloController",
        "name": "HelloController",
        "package": "",
        "source_span": {
          "end_column": 2,
          "end_line": 8,
          "start_column": 1,
          "start_line": 4
        },
        "stereotype": "RestController",
        "visibility": "public"
      },
      {
        "annotations": [
          "Service"
        ],
        "annotations_raw": [
          "@Service"
        ],
        "auto_description": "UserService es un servicio que contiene lógica de negocio relacionado con user. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Implementar lógica de negocio",
          "Coordinar operaciones entre repositorios",
          "Aplicar reglas de validación",
          "Gestionar transacciones",
          "Buscar y filtrar información"
        ],
        "cohesion_metrics": {
          "interpretation": "low",
          "lcom4": 1
        },
        "coupling_metrics": {
          "fan_in": 0,
          "fan_out": 1,
          "instability": 1.0,
          "stability_level": "unstable"
        },
        "dependencies": [
          "org.springframework.stereotype.Service"
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "graph_metrics": {
          "betweenness_centrality": 0.0,
          "closeness_centrality": 0.0,
          "clustering_coefficient": 0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "is_hotspot": true,
          "is_isolated": true,
          "out_degree": 0
        },
        "implements": [],
        "imports": [
          "org.springframework.stereotype.Service"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 3,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 0,
              "cyclomatic_complexity": 1,
              "decision_points": 0,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 0,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "getUser",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene user."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
            "line": 5,
            "method_calls": [],
            "module": "UserService",
            "name": "getUser",
            "num_method_calls": 0,
            "package": "",
            "parameters": [],
            "parent_class": "UserService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 45,
              "end_line": 5,
              "start_column": 3,
              "start_line": 5
            },
            "visibility": "public"
          }
        ],
        "module": "UserService",
        "name": "UserService",
        "package": "",
        "source_span": {
          "end_column": 2,
          "end_line": 6,
          "start_column": 1,
          "start_line": 3
        },
        "stereotype": "Service",
        "visibility": "public"
      }
    ],
    "contracts": {
      "classes": [
        {
          "complexity": {
            "average_complexity": 1.0,
            "complex_methods_count": 0,
            "complexity_distribution": {
              "high": 0,
              "low": 1,
              "medium": 0,
              "very_high": 0
            },
            "max_complexity": 1,
            "total_complexity": 1
          },
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.web.bind.annotation.RestController",
            "org.springframework.web.bind.annotation.GetMapping"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
          "implements": [],
          "imports": [
            "org.springframework.web.bind.annotation.RestController",
            "org.springframework.web.bind.annotation.GetMapping"
          ],
          "kind": "class",
          "line": 4,
          "method_count": 1,
          "methods": [
            {
              "annotations": [
                "GetMapping"
              ],
              "annotations_raw": [
                "@GetMapping(\"/hello\")"
              ],
              "complexity": {
                "cognitive_complexity": 0,
                "cyclomatic_complexity": 1,
                "decision_points": 0,
                "is_complex": false,
                "is_critical": false,
                "nesting_depth": 0,
                "risk_level": "low"
              },
              "complexity_estimate": 1.2,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
              "line": 6,
              "method_calls": [],
              "name": "hello",
              "num_method_calls": 0,
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "HelloController",
              "return_type": "String",
              "source_span": {
                "end_column": 41,
                "end_line": 7,
                "start_column": 3,
                "start_line": 6
              },
              "visibility": "public"
            }
          ],
          "module": "HelloController",
          "name": "HelloController",
          "package": "",
          "source_span": {
            "end_column": 2,
            "end_line": 8,
            "start_column": 1,
            "start_line": 4
          },
          "visibility": "public"
        },
        {
          "complexity": {
            "average_complexity": 1.0,
            "complex_methods_count": 0,
            "complexity_distribution": {
              "high": 0,
              "low": 1,
              "medium": 0,
              "very_high": 0
            },
            "max_complexity": 1,
            "total_complexity": 1
          },
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.stereotype.Service"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
          "implements": [],
          "imports": [
            "org.springframework.stereotype.Service"
          ],
          "kind": "class",
          "line": 3,
          "method_count": 1,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity": {
                "cognitive_complexity": 0,
                "cyclomatic_complexity": 1,
                "decision_points": 0,
                "is_complex": false,
                "is_critical": false,
                "nesting_depth": 0,
                "risk_level": "low"
              },
              "complexity_estimate": 1.0,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
              "line": 5,
              "method_calls": [],
              "name": "getUser",
              "num_method_calls": 0,
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserService",
              "return_type": "String",
              "source_span": {
                "end_column": 45,
                "end_line": 5,
                "start_column": 3,
                "start_line": 5
              },
              "visibility": "public"
            }
          ],
          "module": "UserService",
          "name": "UserService",
          "package": "",
          "source_span": {
            "end_column": 2,
            "end_line": 6,
            "start_column": 1,
            "start_line": 3
          },
          "visibility": "public"
        }
      ],
      "fields": [],
      "methods": [
        {
          "annotations": [
            "GetMapping"
          ],
          "annotations_raw": [
            "@GetMapping(\"/hello\")"
          ],
          "complexity": {
            "cognitive_complexity": 0,
            "cyclomatic_complexity": 1,
            "decision_points": 0,
            "is_complex": false,
            "is_critical": false,
            "nesting_depth": 0,
            "risk_level": "low"
          },
          "complexity_estimate": 1.2,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
          "line": 6,
          "method_calls": [],
          "name": "hello",
          "num_method_calls": 0,
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "HelloController",
          "return_type": "String",
          "source_span": {
            "end_column": 41,
            "end_line": 7,
            "start_column": 3,
            "start_line": 6
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity": {
            "cognitive_complexity": 0,
            "cyclomatic_complexity": 1,
            "decision_points": 0,
            "is_complex": false,
            "is_critical": false,
            "nesting_depth": 0,
            "risk_level": "low"
          },
          "complexity_estimate": 1.0,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
          "line": 5,
          "method_calls": [],
          "name": "getUser",
          "num_method_calls": 0,
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserService",
          "return_type": "String",
          "source_span": {
            "end_column": 45,
            "end_line": 5,
            "start_column": 3,
            "start_line": 5
          },
          "visibility": "public"
        }
      ]
    },
    "dependencies": [
      {
        "from": "HelloController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.RestController"
      },
      {
        "from": "HelloController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.GetMapping"
      },
      {
        "from": "UserService",
        "kind": "import",
        "to": "org.springframework.stereotype.Service"
      }
    ],
    "endpoints": [
      {
        "controller": "HelloController",
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "line": 6,
        "method": "GET",
        "route": "/hello"
      }
    ],
    "fields": [],
    "imports": [],
    "language": "",
    "methods": [
      {
        "annotations": [
          "GetMapping"
        ],
        "annotations_raw": [
          "@GetMapping(\"/hello\")"
        ],
        "complexity": {
          "cognitive_complexity": 0,
          "cyclomatic_complexity": 1,
          "decision_points": 0,
          "is_complex": false,
          "is_critical": false,
          "nesting_depth": 0,
          "risk_level": "low"
        },
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "line": 6,
        "method_calls": [],
        "module": "HelloController",
        "name": "hello",
        "num_method_calls": 0,
        "package": "",
        "parameters": [],
        "parent_class": "HelloController",
        "purity": {
          "is_pure": true,
          "is_read_only": true,
          "num_side_effects": 0,
          "purity_level": "pure"
        },
        "return_type": "String",
        "side_effects": [],
        "source_span": {
          "end_column": 41,
          "end_line": 7,
          "start_column": 3,
          "start_line": 6
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "complexity": {
          "cognitive_complexity": 0,
          "cyclomatic_complexity": 1,
          "decision_points": 0,
          "is_complex": false,
          "is_critical": false,
          "nesting_depth": 0,
          "risk_level": "low"
        },
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "line": 5,
        "method_calls": [],
        "module": "UserService",
        "name": "getUser",
        "num_method_calls": 0,
        "package": "",
        "parameters": [],
        "parent_class": "UserService",
        "purity": {
          "is_pure": true,
          "is_read_only": true,
          "num_side_effects": 0,
          "purity_level": "pure"
        },
        "return_type": "String",
        "side_effects": [],
        "source_span": {
          "end_column": 45,
          "end_line": 5,
          "start_column": 3,
          "start_line": 5
        },
        "visibility": "public"
      }
    ],
    "module": "",
    "modules": [
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "name": "HelloController",
        "package": ""
      },
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-14\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "name": "UserService",
        "package": ""
      }
    ],
    "package": "",
    "packages": []
  }
};
