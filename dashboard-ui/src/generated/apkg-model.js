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
          "average_complexity": 1.5,
          "total_methods": 2
        },
        "name": "complexity",
        "recommendations": [],
        "score": 100.0,
        "status": "excellent"
      },
      "coupling": {
        "grade": "B",
        "issues": [
          "1 clases inestables (I>0.8)"
        ],
        "metrics": {
          "average_cbo": 1.0,
          "highly_coupled_count": 0,
          "unstable_count": 1
        },
        "name": "coupling",
        "recommendations": [],
        "score": 85.0,
        "status": "good"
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
      "analysis_date": "2026-10-21 12:13:02",
      "critical_issues_count": 0,
      "health_status": "Excelente",
      "high_issues_count": 0,
      "key_findings": [],
      "overall_grade": "A",
      "overall_score": 97.0,
      "project_name": "Unknown Project",
      "total_entities": 2,
      "total_lines": 20,
      "total_methods": 2
    },
    "insights": [],
    "metadata": {
      "generated_at": "2026-10-21T12:13:02.589865",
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
        "overall_score": 97.0,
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
          "fan_out": 1,
          "instability": 1.0,
          "stability_level": "unstable"
        },
        "dependencies": [
          "org.springframework.web.bind.annotation.*"
        ],
        "extends": [],
        "fields": [
          {
            "class_name": "OrderController",
            "end_column": 45,
            "end_line": 8,
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 8,
            "name": "orderService",
            "start_column": 5,
            "start_line": 8,
            "type": "OrderService",
            "visibility": "private"
          }
        ],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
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
          "org.springframework.web.bind.annotation.*"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 5,
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/{id}\")"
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
                "org.springframework.web.bind.annotation.*"
              ],
              "name": "getOrder",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Nombre sugiere múltiples responsabilidades"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene order."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 12,
            "method_calls": [
              "getOrder",
              "findById"
            ],
            "module": "OrderController",
            "name": "getOrder",
            "num_method_calls": 2,
            "package": "com.example",
            "parameters": [],
            "parent_class": "OrderController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 15,
              "start_column": 5,
              "start_line": 12
            },
            "visibility": "package-private"
          }
        ],
        "name": "OrderController",
        "type": "restcontroller"
      },
      {
        "cohesion_metrics": {
          "interpretation": "low",
          "lcom4": 1
        },
        "complexity": {
          "average_complexity": 2.0,
          "total_complexity": 2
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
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
        "line": 5,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 1,
              "cyclomatic_complexity": 2,
              "decision_points": 1,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 1,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "findById",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método busca by id."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
            "line": 7,
            "method_calls": [],
            "module": "OrderService",
            "name": "findById",
            "num_method_calls": 0,
            "package": "com.example",
            "parameters": [
              "String id"
            ],
            "parent_class": "OrderService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 10,
              "start_column": 5,
              "start_line": 7
            },
            "visibility": "public"
          }
        ],
        "name": "OrderService",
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
          "name": "OrderController",
          "out_degree": 0,
          "score": 0.0,
          "type": "restcontroller"
        },
        {
          "betweenness_centrality": 0.0,
          "degree_centrality": 0.0,
          "in_degree": 0,
          "name": "OrderService",
          "out_degree": 0,
          "score": 0.0,
          "type": "service"
        }
      ],
      "isolated_nodes": [
        "OrderController",
        "OrderService"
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
            "OrderController"
          ],
          "category": "architecture",
          "confidence": 0.88,
          "description": "OrderController es un punto central del sistema (centralidad: 0.00). Cambios aquí pueden tener alto impacto.",
          "evidence": {
            "betweenness_centrality": 0.0,
            "degree_centrality": 0.0,
            "in_degree": 0,
            "name": "OrderController",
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
          "description": "La complejidad promedio es 1.5, lo cual indica código simple y mantenible.",
          "evidence": {
            "average_complexity": 1.5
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
            "OrderController",
            "OrderService"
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
          "description": "No se detectaron: controller, repository. Verificar si es intencional o falta análisis.",
          "evidence": {
            "missing_layers": [
              "controller",
              "repository"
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
            "OrderController"
          ],
          "category": "architecture",
          "confidence": 0.88,
          "description": "OrderController es un punto central del sistema (centralidad: 0.00). Cambios aquí pueden tener alto impacto.",
          "evidence": {
            "betweenness_centrality": 0.0,
            "degree_centrality": 0.0,
            "in_degree": 0,
            "name": "OrderController",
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
          "description": "La complejidad promedio es 1.5, lo cual indica código simple y mantenible.",
          "evidence": {
            "average_complexity": 1.5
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
            "OrderController",
            "OrderService"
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
          "description": "No se detectaron: controller, repository. Verificar si es intencional o falta análisis.",
          "evidence": {
            "missing_layers": [
              "controller",
              "repository"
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
        "coupling": 85.0,
        "layering": 100.0,
        "maintainability": 100.0,
        "modularity": 100.0
      },
      "grade": "A",
      "health_status": "Excellent",
      "overall": 97.0,
      "overall_grade": "A",
      "overall_score": 97.0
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
        "grade": "B",
        "issues": [
          "1 clases inestables (I>0.8)"
        ],
        "name": "Coupling",
        "score": 85.0,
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
    "overall_score": 97.0,
    "statistics": {
      "total_entities": 2,
      "total_lines": 20,
      "total_methods": 2
    }
  },
  "call_graph": {
    "architecture_validation": {
      "summary": {
        "by_severity": {},
        "by_type": {},
        "critical_count": 0,
        "has_critical": false,
        "total": 0
      },
      "violations": []
    },
    "coupling_analysis": {
      "all_classes": [
        {
          "afferent_coupling": 1,
          "cbo": 1,
          "class_name": "OrderService",
          "coupling_level": "low",
          "efferent_coupling": 0,
          "incoming_dependencies": [
            "OrderController"
          ],
          "instability": 0.0,
          "outgoing_dependencies": []
        },
        {
          "afferent_coupling": 0,
          "cbo": 1,
          "class_name": "OrderController",
          "coupling_level": "low",
          "efferent_coupling": 1,
          "incoming_dependencies": [],
          "instability": 1.0,
          "outgoing_dependencies": [
            "OrderService"
          ]
        }
      ],
      "highly_coupled": [],
      "summary": {
        "average_cbo": 1.0,
        "average_instability": 0.5,
        "highly_coupled_count": 0,
        "max_cbo": 1,
        "min_cbo": 1,
        "stable_count": 1,
        "total_classes": 2,
        "unstable_count": 1
      },
      "unstable": [
        {
          "afferent_coupling": 0,
          "cbo": 1,
          "class_name": "OrderController",
          "coupling_level": "low",
          "efferent_coupling": 1,
          "incoming_dependencies": [],
          "instability": 1.0,
          "outgoing_dependencies": [
            "OrderService"
          ]
        }
      ]
    },
    "cycles": [],
    "graph_analysis": {
      "centrality_summary": {
        "top_by_betweenness": [
          {
            "node": "OrderController.getOrder",
            "score": 0.0
          },
          {
            "node": "OrderService.findById",
            "score": 0.0
          }
        ],
        "top_by_pagerank": [
          {
            "node": "OrderService.findById",
            "score": 0.649122638064138
          },
          {
            "node": "OrderController.getOrder",
            "score": 0.3508773619358619
          }
        ]
      },
      "communities": [
        [
          "OrderController.getOrder",
          "OrderService.findById"
        ]
      ],
      "global_metrics": {
        "average_degree": 1.0,
        "density": 0.5,
        "diameter": 1,
        "edges": 1,
        "is_connected": true,
        "nodes": 2,
        "number_of_components": 1,
        "radius": 1
      },
      "hotspots": [
        {
          "betweenness_centrality": 0.0,
          "degree_centrality": 1.0,
          "in_degree": 1,
          "node": "OrderService.findById",
          "out_degree": 0,
          "pagerank": 0.649122638064138,
          "score": 0.5596490552256552,
          "total_degree": 1
        },
        {
          "betweenness_centrality": 0.0,
          "degree_centrality": 1.0,
          "in_degree": 0,
          "node": "OrderController.getOrder",
          "out_degree": 1,
          "pagerank": 0.3508773619358619,
          "score": 0.4403509447743448,
          "total_degree": 1
        }
      ]
    },
    "metrics": {
      "average_degree": 1.0,
      "density": 0.5,
      "hub_methods": [
        {
          "method": "OrderController.getOrder",
          "out_degree": 1
        },
        {
          "method": "OrderService.findById",
          "out_degree": 0
        }
      ],
      "isolated_methods": [],
      "sink_methods": [
        {
          "in_degree": 1,
          "method": "OrderService.findById"
        },
        {
          "in_degree": 0,
          "method": "OrderController.getOrder"
        }
      ],
      "total_calls": 1,
      "total_edges": 1,
      "total_nodes": 2
    },
    "strongly_connected_components": []
  },
  "cohesion_analysis": {
    "all_classes": [
      {
        "attributes_usage_count": {},
        "class_name": "OrderController",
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
        "class_name": "OrderService",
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
      "controller": "OrderController",
      "method": "GET",
      "route": "/orders/{id}"
    }
  ],
  "entities": {
    "controllers": [
      {
        "annotations": [
          "RestController",
          "RequestMapping"
        ],
        "annotations_raw": [
          "@RestController",
          "@RequestMapping(\"/orders\")"
        ],
        "auto_description": "OrderController es un controlador REST que maneja peticiones HTTP relacionado con order. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Recibir y validar peticiones HTTP",
          "Invocar servicios de negocio apropiados",
          "Transformar respuestas al formato adecuado",
          "Manejar errores y excepciones HTTP",
          "Buscar y filtrar información"
        ],
        "call_graph": {
          "calls": [
            {
              "call_type": "dependency",
              "callee": "OrderService.findById",
              "caller_method": "getOrder",
              "line": 14,
              "qualifier": "orderService"
            }
          ],
          "total_calls": 1
        },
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
            "file": "src\\main\\java\\OrderController.java",
            "name": "OrderController",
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
          "efferent_coupling": 1,
          "fan_in": 0,
          "fan_out": 1,
          "instability": 1.0,
          "stability_level": "very_unstable"
        },
        "dependencies": [
          "org.springframework.web.bind.annotation.*"
        ],
        "description": {
          "complexity_assessment": "Baja - Bien estructurada",
          "dependencies_description": "Depende de org.springframework.web.bind.annotation.*.",
          "entity_type": "controller",
          "key_methods": [
            {
              "description": "obtiene order",
              "name": "getOrder"
            }
          ],
          "name": "OrderController",
          "recommendations": [
            "Mantener la estructura actual y seguir buenas prácticas"
          ],
          "responsibilities": [
            "Recibir y validar peticiones HTTP",
            "Coordinar la ejecución de lógica de negocio",
            "Búsqueda y recuperación de datos"
          ],
          "risks": [],
          "summary": "OrderController es el controlador responsable de gestionar las operaciones relacionadas con order."
        },
        "endpoints": [
          {
            "controller": "OrderController",
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 12,
            "method": "GET",
            "route": "/{id}"
          }
        ],
        "extends": [],
        "field_count": 1,
        "fields": [
          {
            "class_name": "OrderController",
            "end_column": 45,
            "end_line": 8,
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 8,
            "name": "orderService",
            "start_column": 5,
            "start_line": 8,
            "type": "OrderService",
            "visibility": "private"
          }
        ],
        "file": "src\\main\\java\\OrderController.java",
        "implements": [],
        "importance_score": 0.63,
        "imports": [
          "org.springframework.web.bind.annotation.*"
        ],
        "kind": "class",
        "line": 5,
        "lines_of_code": 10,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "getOrder",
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
              "name": "getOrder",
              "score": 0.95
            }
          ],
          "top_methods": [
            "getOrder"
          ]
        },
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/{id}\")"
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
                "org.springframework.web.bind.annotation.*"
              ],
              "name": "getOrder",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Nombre sugiere múltiples responsabilidades"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene order."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 12,
            "method_calls": [
              "getOrder",
              "findById"
            ],
            "module": "OrderController",
            "name": "getOrder",
            "num_method_calls": 2,
            "package": "com.example",
            "parameters": [],
            "parent_class": "OrderController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 15,
              "start_column": 5,
              "start_line": 12
            },
            "visibility": "package-private"
          }
        ],
        "module": "OrderController",
        "name": "OrderController",
        "num_methods": 1,
        "package": "com.example",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source_span": {
          "end_column": 2,
          "end_line": 16,
          "start_column": 1,
          "start_line": 5
        },
        "stereotype": "RestController",
        "summary": "OrderController actúa como punto de entrada http y su intención dominante es lectura / consulta.",
        "top_methods": [
          "getOrder"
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
        "auto_description": "OrderService es un servicio que contiene lógica de negocio relacionado con order. Contiene 1 método(s) público(s).",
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
            "file": "src\\main\\java\\OrderService.java",
            "name": "OrderService",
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
              "description": "busca by id",
              "name": "findById"
            }
          ],
          "name": "OrderService",
          "recommendations": [
            "Mantener la estructura actual y seguir buenas prácticas"
          ],
          "responsibilities": [
            "Implementar lógica de negocio",
            "Coordinar operaciones entre repositorios",
            "Búsqueda y recuperación de datos"
          ],
          "risks": [],
          "summary": "OrderService es el servicio principal encargado de la lógica de negocio de order."
        },
        "extends": [],
        "field_count": 0,
        "fields": [],
        "file": "src\\main\\java\\OrderService.java",
        "implements": [],
        "importance_score": 0.61,
        "imports": [
          "org.springframework.stereotype.Service"
        ],
        "kind": "class",
        "line": 5,
        "lines_of_code": 10,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "findById",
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
              "name": "findById",
              "score": 0.95
            }
          ],
          "top_methods": [
            "findById"
          ]
        },
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 1,
              "cyclomatic_complexity": 2,
              "decision_points": 1,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 1,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "findById",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método busca by id."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
            "line": 7,
            "method_calls": [],
            "module": "OrderService",
            "name": "findById",
            "num_method_calls": 0,
            "package": "com.example",
            "parameters": [
              "String id"
            ],
            "parent_class": "OrderService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 10,
              "start_column": 5,
              "start_line": 7
            },
            "visibility": "public"
          }
        ],
        "module": "OrderService",
        "name": "OrderService",
        "num_methods": 1,
        "package": "com.example",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source_span": {
          "end_column": 2,
          "end_line": 11,
          "start_column": 1,
          "start_line": 5
        },
        "stereotype": "Service",
        "summary": "OrderService actúa como capa de orquestación del negocio y su intención dominante es lectura / consulta.",
        "top_methods": [
          "findById"
        ],
        "type": "service",
        "visibility": "public"
      }
    ]
  },
  "flow_analysis": {
    "critical_flows": [],
    "flows": [],
    "summary": {
      "complexity_distribution": {
        "Alta": 0,
        "Baja": 0,
        "Media": 0
      },
      "critical_flows_count": 0,
      "flows_with_violations": 0,
      "total_flows": 0,
      "total_violations": 0,
      "violation_rate": 0,
      "violations_by_type": {}
    }
  },
  "metadata": {
    "analysis_duration_seconds": 0.017546600000059698,
    "apkg_version": "2.1.0.dev",
    "detection": {
      "build_tool": null,
      "frameworks": [],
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
      "endpoints_hash": "f87a1d23078e08bc33abfa36d25320bee1d66ccddc0ffdefff414913928bd71d",
      "entities_hash": "a90d2d897adcad7caacb9da9c03453c25db3971c0c55d64a35c9ed72cd476328",
      "repo_hash": "d2c3c54954a550247e57f0a0933a94977400bbe0994689973056c83eff4a05e5"
    },
    "generated_at": "2026-10-21T10:13:02.586859+00:00",
    "generation_time": "0.02s",
    "generation_time_seconds": 0.017546600000059698,
    "performance": {
      "architecture": {
        "central_nodes": [
          {
            "degree": 1,
            "incoming": 0,
            "name": "OrderController",
            "outgoing": 1
          },
          {
            "degree": 1,
            "incoming": 1,
            "name": "OrderService",
            "outgoing": 0
          }
        ],
        "cycle_count": 0,
        "cycles": [],
        "density": 0.5,
        "edge_total": 1,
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
        "endpoints_hash": "f87a1d23078e08bc33abfa36d25320bee1d66ccddc0ffdefff414913928bd71d",
        "entities_hash": "a90d2d897adcad7caacb9da9c03453c25db3971c0c55d64a35c9ed72cd476328",
        "repo_hash": "d2c3c54954a550247e57f0a0933a94977400bbe0994689973056c83eff4a05e5"
      },
      "throughput_files_per_second": 113.98,
      "timing": {
        "analyzer": 3.889999970851932e-05,
        "detector": 0.004704400000264286,
        "enrichment": 0.0003577999996196013,
        "model": 0.0034457000001566485,
        "parser": 0.006321599999864702,
        "scanner": 0.002570700000433135,
        "total": 0.017546600000059698
      }
    },
    "project_name": "sample_java_repo",
    "project_path": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo"
  },
  "relations": {
    "calls": [
      {
        "from": "OrderController",
        "to": "OrderService"
      }
    ],
    "dependencies": []
  },
  "request_traces": [
    {
      "endpoint": "/{id}",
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
          "component": "OrderController",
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
  "sequence_diagrams": [
    {
      "endpoint": "/{id}",
      "http_method": "GET",
      "mermaid": "sequenceDiagram\n    title GET /{id}\n    participant Client\n    participant OrderController\n    Client-->>OrderController: GET /{id}\n    OrderController--->Client: Response",
      "participants": [
        "Client",
        "OrderController"
      ],
      "step_count": 1
    }
  ],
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
          "RestController",
          "RequestMapping"
        ],
        "annotations_raw": [
          "@RestController",
          "@RequestMapping(\"/orders\")"
        ],
        "auto_description": "OrderController es un controlador REST que maneja peticiones HTTP relacionado con order. Contiene 1 método(s) público(s).",
        "auto_responsibilities": [
          "Recibir y validar peticiones HTTP",
          "Invocar servicios de negocio apropiados",
          "Transformar respuestas al formato adecuado",
          "Manejar errores y excepciones HTTP",
          "Buscar y filtrar información"
        ],
        "call_graph": {
          "calls": [
            {
              "call_type": "dependency",
              "callee": "OrderService.findById",
              "caller_method": "getOrder",
              "line": 14,
              "qualifier": "orderService"
            }
          ],
          "total_calls": 1
        },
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
          "org.springframework.web.bind.annotation.*"
        ],
        "endpoints": [
          {
            "controller": "OrderController",
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 12,
            "method": "GET",
            "route": "/{id}"
          }
        ],
        "extends": [],
        "fields": [
          {
            "class_name": "OrderController",
            "end_column": 45,
            "end_line": 8,
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 8,
            "name": "orderService",
            "start_column": 5,
            "start_line": 8,
            "type": "OrderService",
            "visibility": "private"
          }
        ],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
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
          "org.springframework.web.bind.annotation.*"
        ],
        "instability": 0.0,
        "kind": "class",
        "line": 5,
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/{id}\")"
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
                "org.springframework.web.bind.annotation.*"
              ],
              "name": "getOrder",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Nombre sugiere múltiples responsabilidades"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método obtiene order."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
            "line": 12,
            "method_calls": [
              "getOrder",
              "findById"
            ],
            "module": "OrderController",
            "name": "getOrder",
            "num_method_calls": 2,
            "package": "com.example",
            "parameters": [],
            "parent_class": "OrderController",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 15,
              "start_column": 5,
              "start_line": 12
            },
            "visibility": "package-private"
          }
        ],
        "module": "OrderController",
        "name": "OrderController",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 16,
          "start_column": 1,
          "start_line": 5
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
        "auto_description": "OrderService es un servicio que contiene lógica de negocio relacionado con order. Contiene 1 método(s) público(s).",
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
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
        "line": 5,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "complexity": {
              "cognitive_complexity": 1,
              "cyclomatic_complexity": 2,
              "decision_points": 1,
              "is_complex": false,
              "is_critical": false,
              "nesting_depth": 1,
              "risk_level": "low"
            },
            "description": {
              "complexity_level": "Baja - Bien estructurado",
              "dependencies_used": [
                "org.springframework.stereotype.Service"
              ],
              "name": "findById",
              "purpose": "Buscar y recuperar información de la base de datos",
              "risks": [
                "Sin riesgos detectados"
              ],
              "side_effects": [
                "Solo lectura - No modifica estado"
              ],
              "summary": "Este método busca by id."
            },
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
            "line": 7,
            "method_calls": [],
            "module": "OrderService",
            "name": "findById",
            "num_method_calls": 0,
            "package": "com.example",
            "parameters": [
              "String id"
            ],
            "parent_class": "OrderService",
            "purity": {
              "is_pure": true,
              "is_read_only": true,
              "num_side_effects": 0,
              "purity_level": "pure"
            },
            "return_type": "String",
            "side_effects": [],
            "source_span": {
              "end_column": 6,
              "end_line": 10,
              "start_column": 5,
              "start_line": 7
            },
            "visibility": "public"
          }
        ],
        "module": "OrderService",
        "name": "OrderService",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 11,
          "start_column": 1,
          "start_line": 5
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
          "complexity_estimate": 1.9,
          "dependencies": [
            "org.springframework.web.bind.annotation.*"
          ],
          "extends": [],
          "field_count": 1,
          "fields": [
            {
              "class_name": "OrderController",
              "end_column": 45,
              "end_line": 8,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
              "line": 8,
              "name": "orderService",
              "start_column": 5,
              "start_line": 8,
              "type": "OrderService",
              "visibility": "private"
            }
          ],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
          "implements": [],
          "imports": [
            "org.springframework.web.bind.annotation.*"
          ],
          "kind": "class",
          "line": 5,
          "method_count": 1,
          "methods": [
            {
              "annotations": [
                "GetMapping"
              ],
              "annotations_raw": [
                "@GetMapping(\"/{id}\")"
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
              "complexity_estimate": 1.3,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
              "line": 12,
              "method_calls": [
                "getOrder",
                "findById"
              ],
              "name": "getOrder",
              "num_method_calls": 2,
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "OrderController",
              "return_type": "String",
              "source_span": {
                "end_column": 6,
                "end_line": 15,
                "start_column": 5,
                "start_line": 12
              },
              "visibility": "package-private"
            }
          ],
          "module": "OrderController",
          "name": "OrderController",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 16,
            "start_column": 1,
            "start_line": 5
          },
          "visibility": "public"
        },
        {
          "complexity": {
            "average_complexity": 2.0,
            "complex_methods_count": 0,
            "complexity_distribution": {
              "high": 0,
              "low": 1,
              "medium": 0,
              "very_high": 0
            },
            "max_complexity": 2,
            "total_complexity": 2
          },
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.stereotype.Service"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
          "implements": [],
          "imports": [
            "org.springframework.stereotype.Service"
          ],
          "kind": "class",
          "line": 5,
          "method_count": 1,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity": {
                "cognitive_complexity": 1,
                "cyclomatic_complexity": 2,
                "decision_points": 1,
                "is_complex": false,
                "is_critical": false,
                "nesting_depth": 1,
                "risk_level": "low"
              },
              "complexity_estimate": 1.3,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
              "line": 7,
              "method_calls": [],
              "name": "findById",
              "num_method_calls": 0,
              "parameter_count": 1,
              "parameters": [
                "String id"
              ],
              "parent_class": "OrderService",
              "return_type": "String",
              "source_span": {
                "end_column": 6,
                "end_line": 10,
                "start_column": 5,
                "start_line": 7
              },
              "visibility": "public"
            }
          ],
          "module": "OrderService",
          "name": "OrderService",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 11,
            "start_column": 1,
            "start_line": 5
          },
          "visibility": "public"
        }
      ],
      "fields": [
        {
          "class_name": "OrderController",
          "end_column": 45,
          "end_line": 8,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
          "line": 8,
          "name": "orderService",
          "start_column": 5,
          "start_line": 8,
          "type": "OrderService",
          "visibility": "private"
        }
      ],
      "methods": [
        {
          "annotations": [
            "GetMapping"
          ],
          "annotations_raw": [
            "@GetMapping(\"/{id}\")"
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
          "complexity_estimate": 1.3,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
          "line": 12,
          "method_calls": [
            "getOrder",
            "findById"
          ],
          "name": "getOrder",
          "num_method_calls": 2,
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "OrderController",
          "return_type": "String",
          "source_span": {
            "end_column": 6,
            "end_line": 15,
            "start_column": 5,
            "start_line": 12
          },
          "visibility": "package-private"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity": {
            "cognitive_complexity": 1,
            "cyclomatic_complexity": 2,
            "decision_points": 1,
            "is_complex": false,
            "is_critical": false,
            "nesting_depth": 1,
            "risk_level": "low"
          },
          "complexity_estimate": 1.3,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
          "line": 7,
          "method_calls": [],
          "name": "findById",
          "num_method_calls": 0,
          "parameter_count": 1,
          "parameters": [
            "String id"
          ],
          "parent_class": "OrderService",
          "return_type": "String",
          "source_span": {
            "end_column": 6,
            "end_line": 10,
            "start_column": 5,
            "start_line": 7
          },
          "visibility": "public"
        }
      ]
    },
    "dependencies": [
      {
        "from": "OrderController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.*"
      },
      {
        "from": "OrderService",
        "kind": "import",
        "to": "org.springframework.stereotype.Service"
      }
    ],
    "endpoints": [
      {
        "controller": "OrderController",
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
        "line": 12,
        "method": "GET",
        "route": "/{id}"
      }
    ],
    "fields": [
      {
        "class_name": "OrderController",
        "end_column": 45,
        "end_line": 8,
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
        "line": 8,
        "name": "orderService",
        "start_column": 5,
        "start_line": 8,
        "type": "OrderService",
        "visibility": "private"
      }
    ],
    "imports": [],
    "language": "",
    "methods": [
      {
        "annotations": [
          "GetMapping"
        ],
        "annotations_raw": [
          "@GetMapping(\"/{id}\")"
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
        "line": 12,
        "method_calls": [
          "getOrder",
          "findById"
        ],
        "module": "OrderController",
        "name": "getOrder",
        "num_method_calls": 2,
        "package": "com.example",
        "parameters": [],
        "parent_class": "OrderController",
        "purity": {
          "is_pure": true,
          "is_read_only": true,
          "num_side_effects": 0,
          "purity_level": "pure"
        },
        "return_type": "String",
        "side_effects": [],
        "source_span": {
          "end_column": 6,
          "end_line": 15,
          "start_column": 5,
          "start_line": 12
        },
        "visibility": "package-private"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "complexity": {
          "cognitive_complexity": 1,
          "cyclomatic_complexity": 2,
          "decision_points": 1,
          "is_complex": false,
          "is_critical": false,
          "nesting_depth": 1,
          "risk_level": "low"
        },
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
        "line": 7,
        "method_calls": [],
        "module": "OrderService",
        "name": "findById",
        "num_method_calls": 0,
        "package": "com.example",
        "parameters": [
          "String id"
        ],
        "parent_class": "OrderService",
        "purity": {
          "is_pure": true,
          "is_read_only": true,
          "num_side_effects": 0,
          "purity_level": "pure"
        },
        "return_type": "String",
        "side_effects": [],
        "source_span": {
          "end_column": 6,
          "end_line": 10,
          "start_column": 5,
          "start_line": 7
        },
        "visibility": "public"
      }
    ],
    "module": "",
    "modules": [
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
        "name": "OrderController",
        "package": "com.example"
      },
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
        "name": "OrderService",
        "package": "com.example"
      }
    ],
    "package": "",
    "packages": [
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
        "name": "com.example"
      },
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
        "name": "com.example"
      }
    ]
  }
};
