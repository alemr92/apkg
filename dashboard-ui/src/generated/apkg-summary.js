export const apkgSummary = {
  "architecture": {
    "context_health": {
      "context_count": 2,
      "contexts": [
        {
          "context": "orderservice.java",
          "dominant_kind": "services",
          "entity_count": 1,
          "key": "orderservice.java",
          "kinds": [
            "services"
          ],
          "summary": "orderservice.java agrupa 1 entidad(es) y combina services."
        },
        {
          "context": "ordercontroller.java",
          "dominant_kind": "controllers",
          "entity_count": 1,
          "key": "ordercontroller.java",
          "kinds": [
            "controllers"
          ],
          "summary": "ordercontroller.java agrupa 1 entidad(es) y combina controllers."
        }
      ],
      "cross_context_relations": [
        "OrderController -> OrderService"
      ],
      "internal_relations": [],
      "issue_count": 1,
      "issues": [
        {
          "detail": "Se detectaron relaciones cruzando contextos: OrderController -> OrderService.",
          "topic": "Contextos mal delimitados"
        }
      ],
      "status": "alerta"
    },
    "context_map": [
      {
        "context": "orderservice.java",
        "dominant_kind": "services",
        "entities": [
          {
            "file": "src\\main\\java\\OrderService.java",
            "kind": "services",
            "name": "OrderService"
          }
        ],
        "entity_count": 1,
        "key": "orderservice.java",
        "kinds": [
          "services"
        ],
        "summary": "orderservice.java agrupa 1 entidad(es) y combina services."
      },
      {
        "context": "ordercontroller.java",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\OrderController.java",
            "kind": "controllers",
            "name": "OrderController"
          }
        ],
        "entity_count": 1,
        "key": "ordercontroller.java",
        "kinds": [
          "controllers"
        ],
        "summary": "ordercontroller.java agrupa 1 entidad(es) y combina controllers."
      }
    ],
    "entity_insights": [
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 2 conexión(es) (1 entrantes, 1 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "OrderService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 1,
        "name": "OrderService",
        "responsibilities": [
          "reglas de negocio y orquestación"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/1 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 1
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 2 conexión(es) (0 entrantes, 2 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "OrderController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 1,
        "name": "OrderController",
        "responsibilities": [
          "entrada HTTP y coordinación de casos de uso"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/1 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 1
        }
      }
    ],
    "graph": {
      "central_nodes": [
        {
          "degree": 2,
          "incoming": 0,
          "name": "OrderController",
          "outgoing": 2
        },
        {
          "degree": 2,
          "incoming": 1,
          "name": "OrderService",
          "outgoing": 1
        }
      ],
      "critical_paths": [],
      "cycle_count": 0,
      "cycles": [],
      "density": 2.5,
      "edge_total": 5,
      "edges": [
        {
          "from": "OrderController",
          "kind": "calls",
          "to": "OrderService"
        },
        {
          "from": "OrderController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "org.springframework.stereotype.Service",
          "kind": "external",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "org.springframework.web.bind.annotation.*",
          "kind": "external",
          "to": "org.springframework.web.bind.annotation.*"
        }
      ],
      "has_cycles": false,
      "hotspots": [
        {
          "name": "OrderController",
          "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
        },
        {
          "name": "OrderService",
          "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
        }
      ],
      "layers": [
        {
          "count": 1,
          "items": [
            "OrderController"
          ],
          "name": "controllers"
        },
        {
          "count": 1,
          "items": [
            "OrderService"
          ],
          "name": "services"
        },
        {
          "count": 0,
          "items": [],
          "name": "repositories"
        },
        {
          "count": 0,
          "items": [],
          "name": "dtos"
        },
        {
          "count": 0,
          "items": [],
          "name": "events"
        }
      ],
      "modules": [
        {
          "entities": [
            {
              "file": "src\\main\\java\\OrderController.java",
              "kind": "controllers",
              "name": "OrderController"
            },
            {
              "file": "src\\main\\java\\OrderService.java",
              "kind": "services",
              "name": "OrderService"
            }
          ],
          "entity_count": 2,
          "key": "order",
          "kinds": [
            "controllers",
            "services"
          ],
          "module": "Order",
          "summary": "Order agrupa 2 entidad(es) y combina controllers, services."
        }
      ],
      "node_total": 2,
      "nodes": [
        {
          "field_count": 1,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderController.java",
          "kind": "class",
          "line": 5,
          "method_count": 1,
          "module": "OrderController",
          "name": "OrderController",
          "package": "com.example",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo\\src\\main\\java\\OrderService.java",
          "kind": "class",
          "line": 5,
          "method_count": 1,
          "module": "OrderService",
          "name": "OrderService",
          "package": "com.example",
          "visibility": "public"
        }
      ]
    },
    "heavy_classes": [],
    "hotspots": [
      {
        "name": "OrderController",
        "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
      },
      {
        "name": "OrderService",
        "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
      }
    ],
    "insight_engine": {
      "antipattern_rules": [],
      "health": "moderada",
      "overall": 75,
      "recommendation_count": 2,
      "recommendations": [
        {
          "action": "Eliminar accesos directos controlador->repositorio y asegurar delegación controlador->servicio->repositorio.",
          "priority": "media",
          "subject": "arquitectura por capas",
          "topic": "alinear capas"
        },
        {
          "action": "Reducir dependencias cruzadas y encapsular integraciones entre bounded contexts.",
          "priority": "media",
          "subject": "módulos y contextos",
          "topic": "limitar fronteras de contexto"
        }
      ],
      "rule_count": 0
    },
    "insights": [
      {
        "kind": "hallazgo",
        "message": "OrderController concentra 2 conexión(es) y merece revisión como nodo de paso.",
        "subject": "OrderController"
      },
      {
        "kind": "riesgo",
        "message": "Se detectaron 1 señal(es) de desalineación por capas.",
        "subject": "capas"
      },
      {
        "kind": "riesgo",
        "message": "Se detectaron 1 señal(es) de contexto mal delimitado.",
        "subject": "contextos"
      },
      {
        "kind": "recomendación",
        "message": "Prioriza reducir ciclos, inestabilidad y clases pesadas antes de ampliar funcionalidad.",
        "subject": "prioridad"
      }
    ],
    "layer_health": {
      "controller_to_service": [
        "OrderController -> OrderService"
      ],
      "direct_controller_repository": [],
      "dto_outgoing": [],
      "issue_count": 1,
      "issues": [
        {
          "detail": "Hay servicios, pero no se detectaron repositorios para cerrar la capa de persistencia.",
          "topic": "Capas mal definidas"
        }
      ],
      "repository_outgoing": [],
      "service_to_repository": [],
      "status": "alerta"
    },
    "layer_narrative": [
      {
        "count": 1,
        "issue_count": 0,
        "layer": "Controladores",
        "summary": "1 controlador(es) gestionan la entrada HTTP. Delega correctamente en servicios."
      },
      {
        "count": 1,
        "issue_count": 0,
        "layer": "Servicios",
        "summary": "1 servicio(s) concentran la lógica de negocio. Es la capa con más responsabilidad y la que más conviene revisar en clases pesadas."
      },
      {
        "count": 0,
        "issue_count": 1,
        "layer": "Repositorios",
        "summary": "0 repositorio(s) gestionan el borde de persistencia. Se detectaron dependencias hacia capas superiores que complican la separación."
      },
      {
        "count": 0,
        "issue_count": 0,
        "layer": "DTOs",
        "summary": "0 DTO(s) definen los contratos de transporte. Los DTOs se mantienen como contratos de transporte."
      }
    ],
    "layers": [
      {
        "name": "Cliente",
        "responsibility": "Inicia la petición.",
        "visual_role": "punto de entrada"
      },
      {
        "name": "Controlador",
        "responsibility": "Recibe HTTP y delega en servicios.",
        "visual_role": "API pública"
      },
      {
        "name": "Servicio",
        "responsibility": "Aplica reglas de negocio y coordina trabajo.",
        "visual_role": "motor de flujo"
      },
      {
        "name": "Repositorio",
        "responsibility": "Habla con la persistencia y oculta detalles de almacenamiento.",
        "visual_role": "borde de datos"
      },
      {
        "name": "Base de datos",
        "responsibility": "Almacena el estado del sistema.",
        "visual_role": "almacén de estado"
      }
    ],
    "main_flow": [
      "Cliente -> Controlador",
      "Controlador -> Servicio",
      "Servicio -> Repositorio",
      "Repositorio -> Base de datos"
    ],
    "module_dependencies": {
      "cross_module_relations": [],
      "issue_count": 0,
      "issues": [],
      "module_count": 1,
      "module_edges": [],
      "status": "sana"
    },
    "module_map": [
      {
        "entities": [
          {
            "file": "src\\main\\java\\OrderController.java",
            "kind": "controllers",
            "name": "OrderController"
          },
          {
            "file": "src\\main\\java\\OrderService.java",
            "kind": "services",
            "name": "OrderService"
          }
        ],
        "entity_count": 2,
        "key": "order",
        "kinds": [
          "controllers",
          "services"
        ],
        "module": "Order",
        "summary": "Order agrupa 2 entidad(es) y combina controllers, services."
      }
    ],
    "notable_components": {
      "controllers": [
        "OrderController"
      ],
      "repositories": [],
      "services": [
        "OrderService"
      ]
    },
    "score": {
      "overall": 75,
      "severity": "moderada",
      "signals": {
        "context_issues": 1,
        "cycles": 0,
        "density": 2.5,
        "edges": 5,
        "heavy_classes": 0,
        "layer_issues": 1,
        "module_issues": 0,
        "nodes": 2,
        "unstable_entities": 0
      },
      "subscores": {
        "complexity": 95,
        "coupling": 0,
        "instability": 100,
        "layering": 86,
        "modularity": 92
      }
    },
    "smells": {
      "fat_controllers": [],
      "fat_services": [],
      "god_classes": [],
      "other_heavy": [],
      "total": 0,
      "unstable_entities": []
    },
    "style": "layered-controller-service-repository",
    "summary": "La aplicación sigue un flujo por capas: las peticiones HTTP entran por controladores, la lógica vive en servicios y la persistencia se aisla tras repositorios.",
    "why_it_matters": [
      "La estructura es fácil de explicar a una persona nueva.",
      "Las fronteras de responsabilidad quedan claras y reducen fricción en el onboarding.",
      "El recorrido de una petición se puede seguir desde la API hasta la persistencia."
    ]
  },
  "artifact_type": "resumen_onboarding",
  "communications": {
    "controllers": [
      "OrderController"
    ],
    "endpoint_count": 1,
    "endpoints": [
      {
        "controller": "OrderController",
        "description": "GET /orders/{id} es atendido por OrderController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/orders/{id}"
      }
    ],
    "http_methods_observed": [
      "GET"
    ],
    "repositories": [],
    "request_lifecycle": [
      "Un cliente o navegador envía una petición HTTP a la aplicación.",
      "Un controlador recibe la petición e identifica el caso de uso.",
      "Un servicio aplica el flujo de negocio y coordina dependencias.",
      "Un repositorio lee o escribe datos a través del borde de persistencia.",
      "La respuesta vuelve con DTOs u otros payloads seguros para transporte."
    ],
    "services": [
      "OrderService"
    ],
    "summary": "El patrón dominante es petición -> controlador -> servicio -> repositorio -> base de datos -> respuesta."
  },
  "document_map": [
    {
      "purpose": "Explica qué es la aplicación, cómo está estructurada y por qué importa el análisis.",
      "section": "Resumen ejecutivo"
    },
    {
      "purpose": "Muestra las capas y el recorrido principal de una petición.",
      "section": "Mapa de arquitectura"
    },
    {
      "purpose": "Explica cómo viajan las peticiones entre controlador, servicio, repositorio y persistencia.",
      "section": "Flujo de comunicación"
    },
    {
      "purpose": "Lista las clases más importantes con archivo, línea, rol y confianza.",
      "section": "Inventario de entidades"
    },
    {
      "purpose": "Resume la superficie pública de la API y la enlaza con el código fuente.",
      "section": "Catálogo de endpoints"
    },
    {
      "purpose": "Define los términos que necesita un nuevo miembro del equipo para leer el informe sin dudas.",
      "section": "Glosario"
    },
    {
      "purpose": "Muestra dónde el análisis estático puede ser incompleto o heurístico.",
      "section": "Riesgos y límites"
    }
  ],
  "endpoints": [
    {
      "controller": "OrderController",
      "description": "GET /orders/{id} es atendido por OrderController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/orders/{id}"
    }
  ],
  "entities": {
    "controllers": [
      {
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
        "endpoint_count": 1,
        "endpoints": [
          {
            "description": "Gestiona GET /orders/{id}",
            "method": "GET",
            "route": "/orders/{id}"
          }
        ],
        "file": "src\\main\\java\\OrderController.java",
        "importance_score": 0.63,
        "kind": "controllers",
        "line": 5,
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
          "{'name': 'getOrder', 'file': 'C:\\\\Users\\\\amilan\\\\AppData\\\\Local\\\\Temp\\\\apkg_e2e_0z5z0lqe\\\\sample_java_repo\\\\src\\\\main\\\\java\\\\OrderController.java', 'annotations': ['GetMapping'], 'annotations_raw': ['@GetMapping(\"/{id}\")'], 'line': 12, 'package': 'com.example', 'module': 'OrderController', 'visibility': 'package-private', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 15, 'end_column': 6}, 'parent_class': 'OrderController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['getOrder', 'findById'], 'num_method_calls': 2, 'description': {'name': 'getOrder', 'summary': 'Este método obtiene order.', 'purpose': 'Buscar y recuperar información de la base de datos', 'dependencies_used': ['org.springframework.web.bind.annotation.*'], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderController",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\OrderController.java",
          "line": 5
        },
        "summary": "OrderController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": [
          "getOrder"
        ]
      }
    ],
    "dtos": [],
    "events": [],
    "repositories": [],
    "services": [
      {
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
        "file": "src\\main\\java\\OrderService.java",
        "importance_score": 0.61,
        "kind": "services",
        "line": 5,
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
          "{'name': 'findById', 'file': 'C:\\\\Users\\\\amilan\\\\AppData\\\\Local\\\\Temp\\\\apkg_e2e_0z5z0lqe\\\\sample_java_repo\\\\src\\\\main\\\\java\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 7, 'package': 'com.example', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'String', 'parameters': ['String id'], 'source_span': {'start_line': 7, 'start_column': 5, 'end_line': 10, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0, 'description': {'name': 'findById', 'summary': 'Este método busca by id.', 'purpose': 'Buscar y recuperar información de la base de datos', 'dependencies_used': ['org.springframework.stereotype.Service'], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "OrderService",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\OrderService.java",
          "line": 5
        },
        "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": [
          "findById"
        ]
      }
    ]
  },
  "glossary": [
    {
      "definition": "Clase que recibe peticiones HTTP y decide qué método de servicio debe atenderlas.",
      "term": "Controlador",
      "why_it_matters": "Es el primer lugar que revisar para entender cómo responde la aplicación."
    },
    {
      "definition": "Clase que contiene el flujo de negocio y la lógica de orquestación.",
      "term": "Servicio",
      "why_it_matters": "Aquí suele vivir el caso de uso real."
    },
    {
      "definition": "Objeto de borde que oculta los detalles del acceso a datos o almacenamiento.",
      "term": "Repositorio",
      "why_it_matters": "Te indica dónde se persiste la información y cómo se recupera."
    },
    {
      "definition": "Objeto de transferencia de datos para mover información entre capas o exponerla en una API.",
      "term": "DTO",
      "why_it_matters": "Evita que los modelos internos se filtren directamente al contrato externo."
    },
    {
      "definition": "Puntuación heurística que describe cuán seguro está el analizador de una entidad o endpoint.",
      "term": "Confianza",
      "why_it_matters": "Ayuda a priorizar qué confiar y qué revisar manualmente."
    },
    {
      "definition": "Capacidad de ir desde un hallazgo generado hasta el archivo y la línea exacta en el código fuente.",
      "term": "Trazabilidad",
      "why_it_matters": "Mantiene la documentación auditable."
    },
    {
      "definition": "Hash determinista para detectar estabilidad o deriva en el código analizado.",
      "term": "Huella",
      "why_it_matters": "Permite comparar resultados entre ejecuciones con confianza."
    }
  ],
  "heavy_classes": [],
  "next_steps": [
    "Abre primero REPORT.html para obtener la historia visual para humanos.",
    "Usa SUMMARY.json cuando quieras un briefing compacto o cuando otra herramienta necesite un resumen estructurado.",
    "Consulta model.json solo cuando necesites el modelo técnico completo y exhaustivo.",
    "Sigue los archivos y las líneas del inventario de entidades para verificar el comportamiento en el código."
  ],
  "overview": {
    "analysis_duration": "0.02s",
    "analysis_scope": "Análisis estático determinista de una base de código Java/Spring.",
    "build_tool": "Desconocido",
    "code_lines": 27,
    "confidence": "95%",
    "frameworks": [],
    "java_files": 2,
    "language": "Java",
    "project_name": "sample_java_repo",
    "project_path": "C:\\Users\\amilan\\AppData\\Local\\Temp\\apkg_e2e_0z5z0lqe\\sample_java_repo",
    "summary": "sample_java_repo parece una aplicación Java/Spring por capas con 1 controlador(es), 1 servicio(s), 0 repositorio(s) y 1 endpoint(s).",
    "takeaways": [
      "Los controladores definen la superficie pública HTTP y suelen ser el primer sitio a revisar.",
      "Los servicios contienen el flujo de negocio y ayudan a entender cómo se procesan las peticiones.",
      "Los repositorios muestran dónde se accede al estado persistente y dónde termina la frontera del sistema.",
      "Los DTOs separan los datos de transporte de la estructura interna del dominio."
    ]
  },
  "risks": [
    {
      "detail": "Algunos comportamientos se infieren por heurística y conviene confirmar en el código fuente.",
      "topic": "Límites del análisis estático"
    },
    {
      "detail": "Autenticación y autorización pueden quedar parciales si el código no las expresa claramente.",
      "topic": "Metadatos de seguridad"
    },
    {
      "detail": "Clientes de API, colas e integraciones de terceros pueden quedar infrarrepresentados.",
      "topic": "Integraciones externas"
    },
    {
      "detail": "Se detectaron 1 señal(es) de desalineación de capas. Ejemplo: Hay servicios, pero no se detectaron repositorios para cerrar la capa de persistencia. ",
      "topic": "Capas mal definidas"
    },
    {
      "detail": "Hay servicios, pero no se detectaron repositorios para cerrar la capa de persistencia.",
      "topic": "Capas mal definidas"
    },
    {
      "detail": "Se detectaron 1 señal(es) de desalineación de contextos. Ejemplo: Se detectaron relaciones cruzando contextos: OrderController -> OrderService. ",
      "topic": "Contextos mal delimitados"
    },
    {
      "detail": "Se detectaron relaciones cruzando contextos: OrderController -> OrderService.",
      "topic": "Contextos mal delimitados"
    },
    {
      "detail": "El analizador no detectó con confianza un framework, así que la lectura arquitectónica es más genérica.",
      "topic": "Detección de framework"
    }
  ],
  "schema_version": "1.0",
  "traceability": {
    "apkg_version": "2.1.0.dev",
    "fidelity": "Cada entidad conserva su archivo fuente y su línea cuando está disponible.",
    "generated_at": "2026-10-21T10:13:02.586859+00:00",
    "notes": [
      "Este JSON está pensado tanto para personas como para automatizaciones posteriores.",
      "Úsalo como entrada compacta antes de abrir el PDF o el HTML completo."
    ],
    "source_model": "model.json"
  },
  "visual_legend": [
    {
      "color": "azul",
      "meaning": "Controladores / superficie API"
    },
    {
      "color": "verde",
      "meaning": "Servicios / flujo de negocio"
    },
    {
      "color": "ámbar",
      "meaning": "Repositorios / persistencia"
    },
    {
      "color": "turquesa",
      "meaning": "DTOs / capa de transporte"
    }
  ]
};
