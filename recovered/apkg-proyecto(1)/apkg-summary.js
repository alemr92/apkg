export const apkgSummary = {
  "architecture": {
    "context_health": {
      "context_count": 7,
      "contexts": [
        {
          "context": "examples.spring-rest-full.example.full.catalog",
          "dominant_kind": "controllers",
          "entity_count": 8,
          "key": "examples.spring-rest-full.example.full.catalog",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "context": "examples.spring-rest-full.example.full.orders",
          "dominant_kind": "controllers",
          "entity_count": 6,
          "key": "examples.spring-rest-full.example.full.orders",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "context": "examples.spring-rest-full.example.full.auth",
          "dominant_kind": "controllers",
          "entity_count": 4,
          "key": "examples.spring-rest-full.example.full.auth",
          "kinds": [
            "controllers",
            "repositories",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.auth agrupa 4 entidad(es) y combina controllers, repositories, services."
        },
        {
          "context": "examples.spring-rest-full.example.full.payment",
          "dominant_kind": "controllers",
          "entity_count": 3,
          "key": "examples.spring-rest-full.example.full.payment",
          "kinds": [
            "controllers",
            "dtos",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.payment agrupa 3 entidad(es) y combina controllers, dtos, services."
        },
        {
          "context": "examples.spring-rest-full.example.full.shared",
          "dominant_kind": "services",
          "entity_count": 2,
          "key": "examples.spring-rest-full.example.full.shared",
          "kinds": [
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.shared agrupa 2 entidad(es) y combina services."
        },
        {
          "context": "examples.spring-rest-full.example.full.cart",
          "dominant_kind": "controllers",
          "entity_count": 2,
          "key": "examples.spring-rest-full.example.full.cart",
          "kinds": [
            "controllers",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.cart agrupa 2 entidad(es) y combina controllers, services."
        },
        {
          "context": "examples.spring-rest-full.example.full.admin",
          "dominant_kind": "controllers",
          "entity_count": 2,
          "key": "examples.spring-rest-full.example.full.admin",
          "kinds": [
            "controllers",
            "services"
          ],
          "summary": "examples.spring-rest-full.example.full.admin agrupa 2 entidad(es) y combina controllers, services."
        }
      ],
      "cross_context_relations": [],
      "internal_relations": [
        "AdminController -> AdminService",
        "AuthController -> AuthService",
        "CartController -> CartService",
        "CatalogController -> CatalogService",
        "PaymentController -> PaymentService",
        "OrderService -> OrderRepository"
      ],
      "issue_count": 1,
      "issues": [
        {
          "detail": "Existen varios contextos detectados, pero no se observan relaciones entre ellos; conviene verificar si el split real es correcto.",
          "topic": "Contextos mal delimitados"
        }
      ],
      "status": "alerta"
    },
    "context_map": [
      {
        "context": "examples.spring-rest-full.example.full.catalog",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
            "kind": "controllers",
            "name": "CatalogController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "CategoryRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "ProductRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
            "kind": "services",
            "name": "CatalogService"
          }
        ],
        "entity_count": 8,
        "key": "examples.spring-rest-full.example.full.catalog",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "context": "examples.spring-rest-full.example.full.orders",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
            "kind": "controllers",
            "name": "CheckoutController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderLineDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderStatsDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
            "kind": "repositories",
            "name": "OrderRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
            "kind": "services",
            "name": "OrderService"
          }
        ],
        "entity_count": 6,
        "key": "examples.spring-rest-full.example.full.orders",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "context": "examples.spring-rest-full.example.full.auth",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
            "kind": "controllers",
            "name": "AuthController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
            "kind": "repositories",
            "name": "AccountRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
            "kind": "services",
            "name": "AuthService"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
            "kind": "services",
            "name": "TokenService"
          }
        ],
        "entity_count": 4,
        "key": "examples.spring-rest-full.example.full.auth",
        "kinds": [
          "controllers",
          "repositories",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.auth agrupa 4 entidad(es) y combina controllers, repositories, services."
      },
      {
        "context": "examples.spring-rest-full.example.full.payment",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
            "kind": "controllers",
            "name": "PaymentController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
            "kind": "dtos",
            "name": "PaymentStatusDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
            "kind": "services",
            "name": "PaymentService"
          }
        ],
        "entity_count": 3,
        "key": "examples.spring-rest-full.example.full.payment",
        "kinds": [
          "controllers",
          "dtos",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.payment agrupa 3 entidad(es) y combina controllers, dtos, services."
      },
      {
        "context": "examples.spring-rest-full.example.full.shared",
        "dominant_kind": "services",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
            "kind": "services",
            "name": "AuditService"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
            "kind": "services",
            "name": "EmailService"
          }
        ],
        "entity_count": 2,
        "key": "examples.spring-rest-full.example.full.shared",
        "kinds": [
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.shared agrupa 2 entidad(es) y combina services."
      },
      {
        "context": "examples.spring-rest-full.example.full.cart",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
            "kind": "controllers",
            "name": "CartController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
            "kind": "services",
            "name": "CartService"
          }
        ],
        "entity_count": 2,
        "key": "examples.spring-rest-full.example.full.cart",
        "kinds": [
          "controllers",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.cart agrupa 2 entidad(es) y combina controllers, services."
      },
      {
        "context": "examples.spring-rest-full.example.full.admin",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
            "kind": "controllers",
            "name": "AdminController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
            "kind": "services",
            "name": "AdminService"
          }
        ],
        "entity_count": 2,
        "key": "examples.spring-rest-full.example.full.admin",
        "kinds": [
          "controllers",
          "services"
        ],
        "summary": "examples.spring-rest-full.example.full.admin agrupa 2 entidad(es) y combina controllers, services."
      }
    ],
    "entity_insights": [
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 2 conexión(es) (0 entrantes, 2 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "ProductRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 4,
        "name": "ProductRepository",
        "responsibilities": [
          "persistencia y acceso a datos"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/4 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 4
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 16 métodos (god class; severidad: crítica). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "ProductDTO se orienta a transporte de datos entre capas.",
        "kind": "dtos",
        "method_count": 16,
        "name": "ProductDTO",
        "responsibilities": [
          "transporte de datos entre capas"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/16 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 16
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 16 métodos (god class; severidad: crítica). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "ProductDTO se orienta a transporte de datos entre capas.",
        "kind": "dtos",
        "method_count": 16,
        "name": "ProductDTO",
        "responsibilities": [
          "transporte de datos entre capas"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/16 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 16
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 1 conexión(es) (0 entrantes, 1 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "PaymentController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 3,
        "name": "PaymentController",
        "responsibilities": [
          "entrada HTTP y coordinación de casos de uso"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/3 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 3
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 7 métodos (fat service; severidad: moderada). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "OrderService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 7,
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
            "0/7 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 7
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 3 conexión(es) (1 entrantes, 2 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "OrderRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 5,
        "name": "OrderRepository",
        "responsibilities": [
          "persistencia y acceso a datos"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/5 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 5
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 6 métodos (heavy class; severidad: moderada). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "OrderLineDTO se orienta a transporte de datos entre capas.",
        "kind": "dtos",
        "method_count": 6,
        "name": "OrderLineDTO",
        "responsibilities": [
          "transporte de datos entre capas"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/6 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 6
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
        "intent": "CategoryRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 2,
        "name": "CategoryRepository",
        "responsibilities": [
          "persistencia y acceso a datos"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/2 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 2
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 6 métodos (heavy class; severidad: moderada). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "CategoryDTO se orienta a transporte de datos entre capas.",
        "kind": "dtos",
        "method_count": 6,
        "name": "CategoryDTO",
        "responsibilities": [
          "transporte de datos entre capas"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/6 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 6
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 6 métodos (heavy class; severidad: moderada). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "CategoryDTO se orienta a transporte de datos entre capas.",
        "kind": "dtos",
        "method_count": 6,
        "name": "CategoryDTO",
        "responsibilities": [
          "transporte de datos entre capas"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/6 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 6
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 10 métodos (fat service; severidad: alta). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "CatalogService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 10,
        "name": "CatalogService",
        "responsibilities": [
          "reglas de negocio y orquestación"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/10 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 10
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Tiene 7 métodos (fat controller; severidad: moderada). Considera dividir en clases más especializadas."
          }
        ],
        "intent": "CatalogController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 7,
        "name": "CatalogController",
        "responsibilities": [
          "entrada HTTP y coordinación de casos de uso"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/7 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 7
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
        "intent": "AccountRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 2,
        "name": "AccountRepository",
        "responsibilities": [
          "persistencia y acceso a datos"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "0/2 método(s) con prefijo semántico",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 2
        }
      }
    ],
    "graph": {
      "central_nodes": [
        {
          "degree": 3,
          "incoming": 1,
          "name": "OrderRepository",
          "outgoing": 2
        },
        {
          "degree": 2,
          "incoming": 0,
          "name": "ProductRepository",
          "outgoing": 2
        },
        {
          "degree": 2,
          "incoming": 0,
          "name": "CategoryRepository",
          "outgoing": 2
        },
        {
          "degree": 2,
          "incoming": 0,
          "name": "AccountRepository",
          "outgoing": 2
        },
        {
          "degree": 1,
          "incoming": 0,
          "name": "PaymentController",
          "outgoing": 1
        }
      ],
      "critical_paths": [],
      "cycle_count": 0,
      "cycles": [],
      "density": 0.0158,
      "edge_total": 21,
      "edges": [
        {
          "from": "AdminController",
          "kind": "calls",
          "to": "AdminService"
        },
        {
          "from": "AuthController",
          "kind": "calls",
          "to": "AuthService"
        },
        {
          "from": "CartController",
          "kind": "calls",
          "to": "CartService"
        },
        {
          "from": "CatalogController",
          "kind": "calls",
          "to": "CatalogService"
        },
        {
          "from": "OrderService",
          "kind": "calls",
          "to": "OrderRepository"
        },
        {
          "from": "PaymentController",
          "kind": "calls",
          "to": "PaymentService"
        },
        {
          "from": "AccountRepository",
          "kind": "extends",
          "to": "JpaRepository<Account"
        },
        {
          "from": "AccountRepository",
          "kind": "extends",
          "to": "Long>"
        },
        {
          "from": "AuthException",
          "kind": "extends",
          "to": "RuntimeException"
        },
        {
          "from": "CategoryRepository",
          "kind": "extends",
          "to": "JpaRepository<Category"
        },
        {
          "from": "CategoryRepository",
          "kind": "extends",
          "to": "Long>"
        },
        {
          "from": "OrderRepository",
          "kind": "extends",
          "to": "JpaRepository<Order"
        },
        {
          "from": "OrderRepository",
          "kind": "extends",
          "to": "Long>"
        },
        {
          "from": "ProductRepository",
          "kind": "extends",
          "to": "JpaRepository<Product"
        },
        {
          "from": "ProductRepository",
          "kind": "extends",
          "to": "Long>"
        },
        {
          "from": "JpaRepository<Account",
          "kind": "external",
          "to": "JpaRepository<Account"
        },
        {
          "from": "JpaRepository<Category",
          "kind": "external",
          "to": "JpaRepository<Category"
        },
        {
          "from": "JpaRepository<Order",
          "kind": "external",
          "to": "JpaRepository<Order"
        },
        {
          "from": "JpaRepository<Product",
          "kind": "external",
          "to": "JpaRepository<Product"
        },
        {
          "from": "Long>",
          "kind": "external",
          "to": "Long>"
        },
        {
          "from": "RuntimeException",
          "kind": "external",
          "to": "RuntimeException"
        }
      ],
      "has_cycles": false,
      "hotspots": [
        {
          "name": "OrderRepository",
          "why_it_matters": "Tiene 3 conexión(es) y actúa como nodo de paso frecuente."
        },
        {
          "name": "ProductRepository",
          "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
        },
        {
          "name": "CategoryRepository",
          "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
        }
      ],
      "layers": [
        {
          "count": 6,
          "items": [
            "AdminController",
            "AuthController",
            "CartController",
            "CatalogController",
            "CheckoutController"
          ],
          "name": "controllers"
        },
        {
          "count": 9,
          "items": [
            "AdminService",
            "AuthService",
            "TokenService",
            "CartService",
            "CatalogService"
          ],
          "name": "services"
        },
        {
          "count": 4,
          "items": [
            "AccountRepository",
            "ProductRepository",
            "CategoryRepository",
            "OrderRepository"
          ],
          "name": "repositories"
        },
        {
          "count": 8,
          "items": [
            "ProductDTO",
            "CategoryDTO",
            "ProductDTO",
            "CategoryDTO",
            "OrderDTO"
          ],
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
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
              "kind": "controllers",
              "name": "CatalogController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
              "kind": "dtos",
              "name": "CategoryDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
              "kind": "dtos",
              "name": "CategoryDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
              "kind": "dtos",
              "name": "ProductDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
              "kind": "dtos",
              "name": "ProductDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
              "kind": "repositories",
              "name": "CategoryRepository"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
              "kind": "repositories",
              "name": "ProductRepository"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
              "kind": "services",
              "name": "CatalogService"
            }
          ],
          "entity_count": 8,
          "key": "catalog",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "module": "Catalog",
          "summary": "Catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
              "kind": "controllers",
              "name": "CheckoutController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderLineDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderStatsDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
              "kind": "repositories",
              "name": "OrderRepository"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
              "kind": "services",
              "name": "OrderService"
            }
          ],
          "entity_count": 6,
          "key": "orders",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "module": "Orders",
          "summary": "Orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
              "kind": "controllers",
              "name": "AuthController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
              "kind": "repositories",
              "name": "AccountRepository"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
              "kind": "services",
              "name": "AuthService"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
              "kind": "services",
              "name": "TokenService"
            }
          ],
          "entity_count": 4,
          "key": "auth",
          "kinds": [
            "controllers",
            "repositories",
            "services"
          ],
          "module": "Auth",
          "summary": "Auth agrupa 4 entidad(es) y combina controllers, repositories, services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
              "kind": "controllers",
              "name": "PaymentController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
              "kind": "dtos",
              "name": "PaymentStatusDTO"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
              "kind": "services",
              "name": "PaymentService"
            }
          ],
          "entity_count": 3,
          "key": "payment",
          "kinds": [
            "controllers",
            "dtos",
            "services"
          ],
          "module": "Payment",
          "summary": "Payment agrupa 3 entidad(es) y combina controllers, dtos, services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
              "kind": "services",
              "name": "AuditService"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
              "kind": "services",
              "name": "EmailService"
            }
          ],
          "entity_count": 2,
          "key": "full",
          "kinds": [
            "services"
          ],
          "module": "Full",
          "summary": "Full agrupa 2 entidad(es) y combina services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
              "kind": "controllers",
              "name": "CartController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
              "kind": "services",
              "name": "CartService"
            }
          ],
          "entity_count": 2,
          "key": "cart",
          "kinds": [
            "controllers",
            "services"
          ],
          "module": "Cart",
          "summary": "Cart agrupa 2 entidad(es) y combina controllers, services."
        },
        {
          "entities": [
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
              "kind": "controllers",
              "name": "AdminController"
            },
            {
              "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
              "kind": "services",
              "name": "AdminService"
            }
          ],
          "entity_count": 2,
          "key": "admin",
          "kinds": [
            "controllers",
            "services"
          ],
          "module": "Admin",
          "summary": "Admin agrupa 2 entidad(es) y combina controllers, services."
        }
      ],
      "node_total": 37,
      "nodes": [
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
          "kind": "component",
          "line": 9,
          "method_count": 5,
          "module": "AdminController",
          "name": "AdminController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
          "kind": "component",
          "line": 15,
          "method_count": 3,
          "module": "AdminService",
          "name": "AdminService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\Account.java",
          "kind": "component",
          "line": 6,
          "method_count": 8,
          "module": "Account",
          "name": "Account",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
          "kind": "component",
          "line": 7,
          "method_count": 2,
          "module": "AccountRepository",
          "name": "AccountRepository",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
          "kind": "component",
          "line": 6,
          "method_count": 4,
          "module": "AuthController",
          "name": "AuthController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthDTOs.java",
          "kind": "component",
          "line": 10,
          "method_count": 0,
          "module": "AuthDTOs",
          "name": "AuthException",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
          "kind": "component",
          "line": 10,
          "method_count": 4,
          "module": "AuthService",
          "name": "AuthService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
          "kind": "component",
          "line": 10,
          "method_count": 2,
          "module": "TokenService",
          "name": "TokenService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
          "kind": "component",
          "line": 8,
          "method_count": 4,
          "module": "CartController",
          "name": "CartController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
          "kind": "component",
          "line": 15,
          "method_count": 5,
          "module": "CartService",
          "name": "CartService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
          "kind": "component",
          "line": 7,
          "method_count": 7,
          "module": "CatalogController",
          "name": "CatalogController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "kind": "component",
          "line": 7,
          "method_count": 16,
          "module": "CatalogDTOs",
          "name": "ProductDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "kind": "component",
          "line": 41,
          "method_count": 6,
          "module": "CatalogDTOs",
          "name": "CategoryDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
          "kind": "component",
          "line": 10,
          "method_count": 10,
          "module": "CatalogService",
          "name": "CatalogService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "component",
          "line": 8,
          "method_count": 5,
          "module": "Category",
          "name": "Category",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "component",
          "line": 27,
          "method_count": 16,
          "module": "Category",
          "name": "Product",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "component",
          "line": 58,
          "method_count": 4,
          "module": "Category",
          "name": "ProductImage",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Product.java",
          "kind": "component",
          "line": 8,
          "method_count": 19,
          "module": "Product",
          "name": "Product",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "kind": "component",
          "line": 7,
          "method_count": 16,
          "module": "ProductDTO",
          "name": "ProductDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "kind": "component",
          "line": 41,
          "method_count": 6,
          "module": "ProductDTO",
          "name": "CategoryDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "kind": "component",
          "line": 9,
          "method_count": 4,
          "module": "ProductRepository",
          "name": "ProductRepository",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "kind": "component",
          "line": 19,
          "method_count": 2,
          "module": "ProductRepository",
          "name": "CategoryRepository",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
          "kind": "component",
          "line": 12,
          "method_count": 5,
          "module": "CheckoutController",
          "name": "CheckoutController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\Order.java",
          "kind": "component",
          "line": 9,
          "method_count": 23,
          "module": "Order",
          "name": "Order",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "component",
          "line": 8,
          "method_count": 5,
          "module": "OrderDTO",
          "name": "OrderDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "component",
          "line": 48,
          "method_count": 6,
          "module": "OrderDTO",
          "name": "OrderLineDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "component",
          "line": 72,
          "method_count": 5,
          "module": "OrderDTO",
          "name": "OrderStatsDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "component",
          "line": 91,
          "method_count": 4,
          "module": "OrderDTO",
          "name": "CheckoutRequest",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderLine.java",
          "kind": "component",
          "line": 6,
          "method_count": 16,
          "module": "OrderLine",
          "name": "OrderLine",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
          "kind": "component",
          "line": 10,
          "method_count": 5,
          "module": "OrderRepository",
          "name": "OrderRepository",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
          "kind": "component",
          "line": 16,
          "method_count": 7,
          "module": "OrderService",
          "name": "OrderService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
          "kind": "component",
          "line": 13,
          "method_count": 3,
          "module": "PaymentController",
          "name": "PaymentController",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
          "kind": "component",
          "line": 13,
          "method_count": 3,
          "module": "PaymentService",
          "name": "PaymentService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
          "kind": "component",
          "line": 3,
          "method_count": 3,
          "module": "PaymentStatusDTO",
          "name": "PaymentStatusDTO",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
          "kind": "component",
          "line": 15,
          "method_count": 3,
          "module": "AuditService",
          "name": "AuditService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
          "kind": "component",
          "line": 12,
          "method_count": 5,
          "module": "EmailService",
          "name": "EmailService",
          "package": "",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\SpringRestFullApplication.java",
          "kind": "component",
          "line": 7,
          "method_count": 1,
          "module": "SpringRestFullApplication",
          "name": "SpringRestFullApplication",
          "package": "",
          "visibility": "public"
        }
      ]
    },
    "heavy_classes": [
      {
        "kind": "dtos",
        "method_count": 16,
        "name": "ProductDTO",
        "role": "Contrato de datos",
        "severity": "crítica",
        "smell": "god_class",
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "dtos",
        "method_count": 16,
        "name": "ProductDTO",
        "role": "Contrato de datos",
        "severity": "crítica",
        "smell": "god_class",
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "services",
        "method_count": 10,
        "name": "CatalogService",
        "role": "Capa de orquestación del negocio",
        "severity": "alta",
        "smell": "fat_service",
        "summary": "CatalogService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "why_it_matters": "Tiene 10 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "services",
        "method_count": 7,
        "name": "OrderService",
        "role": "Capa de orquestación del negocio",
        "severity": "moderada",
        "smell": "fat_service",
        "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "why_it_matters": "Tiene 7 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "controllers",
        "method_count": 7,
        "name": "CatalogController",
        "role": "Punto de entrada HTTP",
        "severity": "moderada",
        "smell": "fat_controller",
        "summary": "CatalogController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "why_it_matters": "Tiene 7 método(s) (fat controller); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "dtos",
        "method_count": 6,
        "name": "OrderLineDTO",
        "role": "Contrato de datos",
        "severity": "moderada",
        "smell": "heavy_class",
        "summary": "OrderLineDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "dtos",
        "method_count": 6,
        "name": "CategoryDTO",
        "role": "Contrato de datos",
        "severity": "moderada",
        "smell": "heavy_class",
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
      },
      {
        "kind": "dtos",
        "method_count": 6,
        "name": "CategoryDTO",
        "role": "Contrato de datos",
        "severity": "moderada",
        "smell": "heavy_class",
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
      }
    ],
    "hotspots": [
      {
        "name": "OrderRepository",
        "why_it_matters": "Tiene 3 conexión(es) y actúa como nodo de paso frecuente."
      },
      {
        "name": "ProductRepository",
        "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
      },
      {
        "name": "CategoryRepository",
        "why_it_matters": "Tiene 2 conexión(es) y actúa como nodo de paso frecuente."
      }
    ],
    "insight_engine": {
      "antipattern_rules": [],
      "health": "sólida",
      "overall": 85,
      "recommendation_count": 2,
      "recommendations": [
        {
          "action": "Extraer responsabilidades en colaboradores especializados (actualmente 16 métodos).",
          "estimated_effort": "4-8 horas",
          "impact": "medio-alto",
          "order": 1,
          "priority": "alta",
          "subject": "ProductDTO",
          "topic": "dividir clase pesada"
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
        "message": "OrderRepository concentra 3 conexión(es) y merece revisión como nodo de paso.",
        "subject": "OrderRepository"
      },
      {
        "kind": "riesgo",
        "message": "ProductDTO (god class) concentra 16 métodos; conviene dividir responsabilidades.",
        "subject": "ProductDTO"
      },
      {
        "kind": "riesgo",
        "message": "Se detectaron 1 señal(es) de contexto mal delimitado.",
        "subject": "contextos"
      },
      {
        "kind": "recomendación",
        "message": "La arquitectura está relativamente estable; el siguiente paso útil es aumentar trazabilidad entre módulos y dependencias críticas.",
        "subject": "base sólida"
      }
    ],
    "layer_health": {
      "controller_to_service": [
        "AdminController -> AdminService",
        "AuthController -> AuthService",
        "CartController -> CartService",
        "CatalogController -> CatalogService",
        "PaymentController -> PaymentService"
      ],
      "direct_controller_repository": [],
      "dto_outgoing": [],
      "issue_count": 0,
      "issues": [],
      "repository_outgoing": [],
      "service_to_repository": [
        "OrderService -> OrderRepository"
      ],
      "status": "sana"
    },
    "layer_narrative": [
      {
        "count": 6,
        "issue_count": 0,
        "layer": "Controladores",
        "summary": "6 controlador(es) gestionan la entrada HTTP. Delega correctamente en servicios."
      },
      {
        "count": 9,
        "issue_count": 0,
        "layer": "Servicios",
        "summary": "9 servicio(s) concentran la lógica de negocio. Es la capa con más responsabilidad y la que más conviene revisar en clases pesadas."
      },
      {
        "count": 4,
        "issue_count": 0,
        "layer": "Repositorios",
        "summary": "4 repositorio(s) gestionan el borde de persistencia. Flujo correcto desde servicios."
      },
      {
        "count": 8,
        "issue_count": 0,
        "layer": "DTOs",
        "summary": "8 DTO(s) definen los contratos de transporte. Los DTOs se mantienen como contratos de transporte."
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
      "module_count": 7,
      "module_edges": [],
      "status": "sana"
    },
    "module_map": [
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
            "kind": "controllers",
            "name": "CatalogController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "CategoryRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "ProductRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
            "kind": "services",
            "name": "CatalogService"
          }
        ],
        "entity_count": 8,
        "key": "catalog",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "module": "Catalog",
        "summary": "Catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
            "kind": "controllers",
            "name": "CheckoutController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderLineDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderStatsDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
            "kind": "repositories",
            "name": "OrderRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
            "kind": "services",
            "name": "OrderService"
          }
        ],
        "entity_count": 6,
        "key": "orders",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "module": "Orders",
        "summary": "Orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
            "kind": "controllers",
            "name": "AuthController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
            "kind": "repositories",
            "name": "AccountRepository"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
            "kind": "services",
            "name": "AuthService"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
            "kind": "services",
            "name": "TokenService"
          }
        ],
        "entity_count": 4,
        "key": "auth",
        "kinds": [
          "controllers",
          "repositories",
          "services"
        ],
        "module": "Auth",
        "summary": "Auth agrupa 4 entidad(es) y combina controllers, repositories, services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
            "kind": "controllers",
            "name": "PaymentController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
            "kind": "dtos",
            "name": "PaymentStatusDTO"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
            "kind": "services",
            "name": "PaymentService"
          }
        ],
        "entity_count": 3,
        "key": "payment",
        "kinds": [
          "controllers",
          "dtos",
          "services"
        ],
        "module": "Payment",
        "summary": "Payment agrupa 3 entidad(es) y combina controllers, dtos, services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
            "kind": "services",
            "name": "AuditService"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
            "kind": "services",
            "name": "EmailService"
          }
        ],
        "entity_count": 2,
        "key": "full",
        "kinds": [
          "services"
        ],
        "module": "Full",
        "summary": "Full agrupa 2 entidad(es) y combina services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
            "kind": "controllers",
            "name": "CartController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
            "kind": "services",
            "name": "CartService"
          }
        ],
        "entity_count": 2,
        "key": "cart",
        "kinds": [
          "controllers",
          "services"
        ],
        "module": "Cart",
        "summary": "Cart agrupa 2 entidad(es) y combina controllers, services."
      },
      {
        "entities": [
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
            "kind": "controllers",
            "name": "AdminController"
          },
          {
            "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
            "kind": "services",
            "name": "AdminService"
          }
        ],
        "entity_count": 2,
        "key": "admin",
        "kinds": [
          "controllers",
          "services"
        ],
        "module": "Admin",
        "summary": "Admin agrupa 2 entidad(es) y combina controllers, services."
      }
    ],
    "notable_components": {
      "controllers": [
        "AdminController",
        "AuthController",
        "CartController",
        "CatalogController",
        "CheckoutController",
        "PaymentController"
      ],
      "repositories": [
        "AccountRepository",
        "ProductRepository",
        "CategoryRepository",
        "OrderRepository"
      ],
      "services": [
        "AdminService",
        "AuthService",
        "TokenService",
        "CartService",
        "CatalogService",
        "OrderService",
        "PaymentService",
        "AuditService",
        "EmailService"
      ]
    },
    "score": {
      "overall": 85,
      "severity": "sana",
      "signals": {
        "context_issues": 1,
        "cycles": 0,
        "density": 0.0158,
        "edges": 21,
        "heavy_classes": 8,
        "layer_issues": 0,
        "module_issues": 0,
        "nodes": 37,
        "unstable_entities": 0
      },
      "subscores": {
        "complexity": 36,
        "coupling": 98,
        "instability": 100,
        "layering": 100,
        "modularity": 92
      }
    },
    "smells": {
      "fat_controllers": [
        {
          "kind": "controllers",
          "method_count": 7,
          "name": "CatalogController",
          "role": "Punto de entrada HTTP",
          "severity": "moderada",
          "smell": "fat_controller",
          "summary": "CatalogController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
          "why_it_matters": "Tiene 7 método(s) (fat controller); conviene revisar si concentra demasiadas responsabilidades."
        }
      ],
      "fat_services": [
        {
          "kind": "services",
          "method_count": 10,
          "name": "CatalogService",
          "role": "Capa de orquestación del negocio",
          "severity": "alta",
          "smell": "fat_service",
          "summary": "CatalogService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
          "why_it_matters": "Tiene 10 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
        },
        {
          "kind": "services",
          "method_count": 7,
          "name": "OrderService",
          "role": "Capa de orquestación del negocio",
          "severity": "moderada",
          "smell": "fat_service",
          "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
          "why_it_matters": "Tiene 7 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
        }
      ],
      "god_classes": [
        {
          "kind": "dtos",
          "method_count": 16,
          "name": "ProductDTO",
          "role": "Contrato de datos",
          "severity": "crítica",
          "smell": "god_class",
          "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
          "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
        },
        {
          "kind": "dtos",
          "method_count": 16,
          "name": "ProductDTO",
          "role": "Contrato de datos",
          "severity": "crítica",
          "smell": "god_class",
          "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
          "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
        }
      ],
      "other_heavy": [
        {
          "kind": "dtos",
          "method_count": 6,
          "name": "OrderLineDTO",
          "role": "Contrato de datos",
          "severity": "moderada",
          "smell": "heavy_class",
          "summary": "OrderLineDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
          "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
        },
        {
          "kind": "dtos",
          "method_count": 6,
          "name": "CategoryDTO",
          "role": "Contrato de datos",
          "severity": "moderada",
          "smell": "heavy_class",
          "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
          "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
        },
        {
          "kind": "dtos",
          "method_count": 6,
          "name": "CategoryDTO",
          "role": "Contrato de datos",
          "severity": "moderada",
          "smell": "heavy_class",
          "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
          "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
        }
      ],
      "total": 8,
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
      "AdminController",
      "AuthController",
      "CartController",
      "CatalogController",
      "CheckoutController",
      "PaymentController"
    ],
    "endpoint_count": 27,
    "endpoints": [
      {
        "controller": "AdminController",
        "description": "GET /api/admin/stats es atendido por AdminController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/admin/stats"
      },
      {
        "controller": "AdminController",
        "description": "GET /api/admin/health es atendido por AdminController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/admin/health"
      },
      {
        "controller": "AdminController",
        "description": "GET /api/admin/audit es atendido por AdminController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/admin/audit"
      },
      {
        "controller": "AdminController",
        "description": "POST /api/admin/orders/{id}/status es atendido por AdminController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/admin/orders/{id}/status"
      },
      {
        "controller": "AdminController",
        "description": "DELETE /api/admin/catalog/cache es atendido por AdminController.",
        "file": "No capturado",
        "method": "DELETE",
        "route": "/api/admin/catalog/cache"
      },
      {
        "controller": "AuthController",
        "description": "POST /api/auth/login es atendido por AuthController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/auth/login"
      },
      {
        "controller": "AuthController",
        "description": "POST /api/auth/register es atendido por AuthController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/auth/register"
      },
      {
        "controller": "AuthController",
        "description": "GET /api/auth/me es atendido por AuthController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/auth/me"
      },
      {
        "controller": "AuthController",
        "description": "PUT /api/auth/password es atendido por AuthController.",
        "file": "No capturado",
        "method": "PUT",
        "route": "/api/auth/password"
      },
      {
        "controller": "CartController",
        "description": "GET /api/cart es atendido por CartController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/cart"
      },
      {
        "controller": "CartController",
        "description": "POST /api/cart/items es atendido por CartController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/cart/items"
      },
      {
        "controller": "CartController",
        "description": "DELETE /api/cart/items/{productId} es atendido por CartController.",
        "file": "No capturado",
        "method": "DELETE",
        "route": "/api/cart/items/{productId}"
      },
      {
        "controller": "CartController",
        "description": "DELETE /api/cart es atendido por CartController.",
        "file": "No capturado",
        "method": "DELETE",
        "route": "/api/cart"
      },
      {
        "controller": "CatalogController",
        "description": "GET /api/catalog/products es atendido por CatalogController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/catalog/products"
      },
      {
        "controller": "CatalogController",
        "description": "GET /api/catalog/products/{id} es atendido por CatalogController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/catalog/products/{id}"
      },
      {
        "controller": "CatalogController",
        "description": "GET /api/catalog/products/sku/{sku} es atendido por CatalogController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/catalog/products/sku/{sku}"
      },
      {
        "controller": "CatalogController",
        "description": "GET /api/catalog/categories es atendido por CatalogController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/catalog/categories"
      },
      {
        "controller": "CatalogController",
        "description": "POST /api/catalog/products es atendido por CatalogController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/catalog/products"
      },
      {
        "controller": "CatalogController",
        "description": "PUT /api/catalog/products/{id} es atendido por CatalogController.",
        "file": "No capturado",
        "method": "PUT",
        "route": "/api/catalog/products/{id}"
      },
      {
        "controller": "CatalogController",
        "description": "DELETE /api/catalog/products/{id} es atendido por CatalogController.",
        "file": "No capturado",
        "method": "DELETE",
        "route": "/api/catalog/products/{id}"
      },
      {
        "controller": "CheckoutController",
        "description": "GET /api/orders es atendido por CheckoutController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/orders"
      },
      {
        "controller": "CheckoutController",
        "description": "GET /api/orders/{id} es atendido por CheckoutController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/orders/{id}"
      },
      {
        "controller": "CheckoutController",
        "description": "POST /api/orders/checkout es atendido por CheckoutController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/orders/checkout"
      },
      {
        "controller": "CheckoutController",
        "description": "DELETE /api/orders/{id}/cancel es atendido por CheckoutController.",
        "file": "No capturado",
        "method": "DELETE",
        "route": "/api/orders/{id}/cancel"
      },
      {
        "controller": "PaymentController",
        "description": "GET /api/payments/{orderId}/status es atendido por PaymentController.",
        "file": "No capturado",
        "method": "GET",
        "route": "/api/payments/{orderId}/status"
      },
      {
        "controller": "PaymentController",
        "description": "POST /api/payments/{orderId}/process es atendido por PaymentController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/payments/{orderId}/process"
      },
      {
        "controller": "PaymentController",
        "description": "POST /api/payments/{orderId}/refund es atendido por PaymentController.",
        "file": "No capturado",
        "method": "POST",
        "route": "/api/payments/{orderId}/refund"
      }
    ],
    "http_methods_observed": [
      "DELETE",
      "GET",
      "POST",
      "PUT"
    ],
    "repositories": [
      "AccountRepository",
      "ProductRepository",
      "CategoryRepository",
      "OrderRepository"
    ],
    "request_lifecycle": [
      "Un cliente o navegador envía una petición HTTP a la aplicación.",
      "Un controlador recibe la petición e identifica el caso de uso.",
      "Un servicio aplica el flujo de negocio y coordina dependencias.",
      "Un repositorio lee o escribe datos a través del borde de persistencia.",
      "La respuesta vuelve con DTOs u otros payloads seguros para transporte."
    ],
    "services": [
      "AdminService",
      "AuthService",
      "TokenService",
      "CartService",
      "CatalogService",
      "OrderService",
      "PaymentService",
      "AuditService",
      "EmailService"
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
      "controller": "AdminController",
      "description": "GET /api/admin/stats es atendido por AdminController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/admin/stats"
    },
    {
      "controller": "AdminController",
      "description": "GET /api/admin/health es atendido por AdminController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/admin/health"
    },
    {
      "controller": "AdminController",
      "description": "GET /api/admin/audit es atendido por AdminController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/admin/audit"
    },
    {
      "controller": "AdminController",
      "description": "POST /api/admin/orders/{id}/status es atendido por AdminController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/admin/orders/{id}/status"
    },
    {
      "controller": "AdminController",
      "description": "DELETE /api/admin/catalog/cache es atendido por AdminController.",
      "file": "No capturado",
      "method": "DELETE",
      "route": "/api/admin/catalog/cache"
    },
    {
      "controller": "AuthController",
      "description": "POST /api/auth/login es atendido por AuthController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/auth/login"
    },
    {
      "controller": "AuthController",
      "description": "POST /api/auth/register es atendido por AuthController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/auth/register"
    },
    {
      "controller": "AuthController",
      "description": "GET /api/auth/me es atendido por AuthController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/auth/me"
    },
    {
      "controller": "AuthController",
      "description": "PUT /api/auth/password es atendido por AuthController.",
      "file": "No capturado",
      "method": "PUT",
      "route": "/api/auth/password"
    },
    {
      "controller": "CartController",
      "description": "GET /api/cart es atendido por CartController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/cart"
    },
    {
      "controller": "CartController",
      "description": "POST /api/cart/items es atendido por CartController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/cart/items"
    },
    {
      "controller": "CartController",
      "description": "DELETE /api/cart/items/{productId} es atendido por CartController.",
      "file": "No capturado",
      "method": "DELETE",
      "route": "/api/cart/items/{productId}"
    },
    {
      "controller": "CartController",
      "description": "DELETE /api/cart es atendido por CartController.",
      "file": "No capturado",
      "method": "DELETE",
      "route": "/api/cart"
    },
    {
      "controller": "CatalogController",
      "description": "GET /api/catalog/products es atendido por CatalogController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/catalog/products"
    },
    {
      "controller": "CatalogController",
      "description": "GET /api/catalog/products/{id} es atendido por CatalogController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/catalog/products/{id}"
    },
    {
      "controller": "CatalogController",
      "description": "GET /api/catalog/products/sku/{sku} es atendido por CatalogController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/catalog/products/sku/{sku}"
    },
    {
      "controller": "CatalogController",
      "description": "GET /api/catalog/categories es atendido por CatalogController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/catalog/categories"
    },
    {
      "controller": "CatalogController",
      "description": "POST /api/catalog/products es atendido por CatalogController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/catalog/products"
    },
    {
      "controller": "CatalogController",
      "description": "PUT /api/catalog/products/{id} es atendido por CatalogController.",
      "file": "No capturado",
      "method": "PUT",
      "route": "/api/catalog/products/{id}"
    },
    {
      "controller": "CatalogController",
      "description": "DELETE /api/catalog/products/{id} es atendido por CatalogController.",
      "file": "No capturado",
      "method": "DELETE",
      "route": "/api/catalog/products/{id}"
    },
    {
      "controller": "CheckoutController",
      "description": "GET /api/orders es atendido por CheckoutController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/orders"
    },
    {
      "controller": "CheckoutController",
      "description": "GET /api/orders/{id} es atendido por CheckoutController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/orders/{id}"
    },
    {
      "controller": "CheckoutController",
      "description": "POST /api/orders/checkout es atendido por CheckoutController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/orders/checkout"
    },
    {
      "controller": "CheckoutController",
      "description": "DELETE /api/orders/{id}/cancel es atendido por CheckoutController.",
      "file": "No capturado",
      "method": "DELETE",
      "route": "/api/orders/{id}/cancel"
    },
    {
      "controller": "PaymentController",
      "description": "GET /api/payments/{orderId}/status es atendido por PaymentController.",
      "file": "No capturado",
      "method": "GET",
      "route": "/api/payments/{orderId}/status"
    },
    {
      "controller": "PaymentController",
      "description": "POST /api/payments/{orderId}/process es atendido por PaymentController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/payments/{orderId}/process"
    },
    {
      "controller": "PaymentController",
      "description": "POST /api/payments/{orderId}/refund es atendido por PaymentController.",
      "file": "No capturado",
      "method": "POST",
      "route": "/api/payments/{orderId}/refund"
    }
  ],
  "entities": {
    "controllers": [
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 5,
        "endpoints": [
          {
            "description": "Gestiona GET /api/admin/stats",
            "method": "GET",
            "route": "/api/admin/stats"
          },
          {
            "description": "Gestiona GET /api/admin/health",
            "method": "GET",
            "route": "/api/admin/health"
          },
          {
            "description": "Gestiona GET /api/admin/audit",
            "method": "GET",
            "route": "/api/admin/audit"
          },
          {
            "description": "Gestiona POST /api/admin/orders/{id}/status",
            "method": "POST",
            "route": "/api/admin/orders/{id}/status"
          },
          {
            "description": "Gestiona DELETE /api/admin/catalog/cache",
            "method": "DELETE",
            "route": "/api/admin/catalog/cache"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 9,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'getDashboardStats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/stats\")\\'], \\'line\\': 20, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 20, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getDashboardStats\\'], \\'num_method_calls\\': 2}', 'parent_class': 'AdminController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminController.java', 'description': {'name': '{\\'name\\': \\'getDashboardStats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/stats\")\\'], \\'line\\': 20, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 20, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getDashboardStats\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'get dashboard stats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/stats\")\\'], \\'line\\': 20, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 20, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\' admin controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'get dashboard stats\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'getHealth\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/health\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getSystemHealth\\'], \\'num_method_calls\\': 2}', 'parent_class': 'AdminController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminController.java', 'description': {'name': '{\\'name\\': \\'getHealth\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/health\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getSystemHealth\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'get health\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/health\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 6}, \\'parent_class\\': \\' admin controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'get system health\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'getAuditLog\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/audit\")\\'], \\'line\\': 30, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [\\'@RequestParam(defaultValue = \"50\") int limit\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getAuditLog\\', \\'min\\'], \\'num_method_calls\\': 3}', 'parent_class': 'AdminController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminController.java', 'description': {'name': '{\\'name\\': \\'getAuditLog\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/audit\")\\'], \\'line\\': 30, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Object>\\', \\'parameters\\': [\\'@RequestParam(defaultValue = \"50\") int limit\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'getAuditLog\\', \\'min\\'], \\'num_method_calls\\': 3}', 'summary': 'Este método realiza {\\'name\\': \\'get audit log\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/audit\")\\'], \\'line\\': 30, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< object>\\', \\'parameters\\': [\\'@ request param(default value = \"50\") int limit\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\' admin controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'get audit log\\', \\'min\\'], \\'num_method_calls\\': 3}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'forceOrderStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/orders/{id}/status\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 42, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'forceOrderStatus\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 3}', 'parent_class': 'AdminController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminController.java', 'description': {'name': '{\\'name\\': \\'forceOrderStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/orders/{id}/status\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 42, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'forceOrderStatus\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 3}', 'summary': 'Este método realiza {\\'name\\': \\'force order status\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/orders/{id}/status\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 42, \\'end_column\\': 6}, \\'parent_class\\': \\' admin controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'force order status\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 3}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'clearCatalogCache\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/catalog/cache\")\\'], \\'line\\': 44, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 44, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'noContent\\', \\'build\\'], \\'num_method_calls\\': 2}', 'parent_class': 'AdminController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminController.java', 'description': {'name': '{\\'name\\': \\'clearCatalogCache\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/catalog/cache\")\\'], \\'line\\': 44, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 44, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'noContent\\', \\'build\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'clear catalog cache\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin controller.java\\', \\'annotations\\': [\\' delete mapping\\'], \\'annotations_raw\\': [\\'@ delete mapping(\"/catalog/cache\")\\'], \\'line\\': 44, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 44, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\' admin controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'no content\\', \\'build\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AdminController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
          "line": 9
        },
        "summary": "AdminController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 4,
        "endpoints": [
          {
            "description": "Gestiona POST /api/auth/login",
            "method": "POST",
            "route": "/api/auth/login"
          },
          {
            "description": "Gestiona POST /api/auth/register",
            "method": "POST",
            "route": "/api/auth/register"
          },
          {
            "description": "Gestiona GET /api/auth/me",
            "method": "GET",
            "route": "/api/auth/me"
          },
          {
            "description": "Gestiona PUT /api/auth/password",
            "method": "PUT",
            "route": "/api/auth/password"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 6,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'login\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/login\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AuthResponse>\\', \\'parameters\\': [\\'@RequestBody LoginRequest request\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 19, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'login\\'], \\'num_method_calls\\': 2}', 'parent_class': 'AuthController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthController.java', 'description': {'name': '{\\'name\\': \\'login\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/login\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AuthResponse>\\', \\'parameters\\': [\\'@RequestBody LoginRequest request\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 19, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'login\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'login\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/login\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\' auth controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< auth response>\\', \\'parameters\\': [\\'@ request body  login request request\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 19, \\'end_column\\': 6}, \\'parent_class\\': \\' auth controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'ok\\', \\'login\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'register\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/register\")\\'], \\'line\\': 21, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AuthResponse>\\', \\'parameters\\': [\\'@RequestBody RegisterRequest request\\'], \\'source_span\\': {\\'start_line\\': 21, \\'start_column\\': 5, \\'end_line\\': 24, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'register\\'], \\'num_method_calls\\': 3}', 'parent_class': 'AuthController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthController.java', 'description': {'name': '{\\'name\\': \\'register\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/register\")\\'], \\'line\\': 21, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AuthResponse>\\', \\'parameters\\': [\\'@RequestBody RegisterRequest request\\'], \\'source_span\\': {\\'start_line\\': 21, \\'start_column\\': 5, \\'end_line\\': 24, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'register\\'], \\'num_method_calls\\': 3}', 'summary': 'Este método realiza {\\'name\\': \\'register\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/register\")\\'], \\'line\\': 21, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\' auth controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< auth response>\\', \\'parameters\\': [\\'@ request body  register request request\\'], \\'source_span\\': {\\'start_line\\': 21, \\'start_column\\': 5, \\'end_line\\': 24, \\'end_column\\': 6}, \\'parent_class\\': \\' auth controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'register\\'], \\'num_method_calls\\': 3}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'me\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/me\")\\'], \\'line\\': 26, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AccountDTO>\\', \\'parameters\\': [\\'@RequestHeader(\"Authorization\") String token\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 31, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'validateToken\\', \\'replace\\', \\'map\\', \\'orElse\\', \\'status\\', \\'build\\'], \\'num_method_calls\\': 6}', 'parent_class': 'AuthController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthController.java', 'description': {'name': '{\\'name\\': \\'me\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/me\")\\'], \\'line\\': 26, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<AccountDTO>\\', \\'parameters\\': [\\'@RequestHeader(\"Authorization\") String token\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 31, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'validateToken\\', \\'replace\\', \\'map\\', \\'orElse\\', \\'status\\', \\'build\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'me\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/me\")\\'], \\'line\\': 26, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\' auth controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< account d t o>\\', \\'parameters\\': [\\'@ request header(\" authorization\")  string token\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 31, \\'end_column\\': 6}, \\'parent_class\\': \\' auth controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'validate token\\', \\'replace\\', \\'map\\', \\'or else\\', \\'status\\', \\'build\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'changePassword\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PutMapping\\'], \\'annotations_raw\\': [\\'@PutMapping(\"/password\")\\'], \\'line\\': 33, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [\\'@RequestAttribute Long accountId\\', \\'@RequestBody ChangePasswordRequest request\\'], \\'source_span\\': {\\'start_line\\': 33, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'changePassword\\', \\'getOldPassword\\', \\'getNewPassword\\', \\'noContent\\', \\'build\\'], \\'num_method_calls\\': 5}', 'parent_class': 'AuthController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthController.java', 'description': {'name': '{\\'name\\': \\'changePassword\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthController.java\\', \\'annotations\\': [\\'PutMapping\\'], \\'annotations_raw\\': [\\'@PutMapping(\"/password\")\\'], \\'line\\': 33, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\'AuthController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [\\'@RequestAttribute Long accountId\\', \\'@RequestBody ChangePasswordRequest request\\'], \\'source_span\\': {\\'start_line\\': 33, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\'AuthController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'changePassword\\', \\'getOldPassword\\', \\'getNewPassword\\', \\'noContent\\', \\'build\\'], \\'num_method_calls\\': 5}', 'summary': 'Este método realiza {\\'name\\': \\'change password\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth controller.java\\', \\'annotations\\': [\\' put mapping\\'], \\'annotations_raw\\': [\\'@ put mapping(\"/password\")\\'], \\'line\\': 33, \\'package\\': \\'com.example.full.auth\\', \\'module\\': \\' auth controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< void>\\', \\'parameters\\': [\\'@ request attribute  long account id\\', \\'@ request body  change password request request\\'], \\'source_span\\': {\\'start_line\\': 33, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\' auth controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'change password\\', \\'get old password\\', \\'get new password\\', \\'no content\\', \\'build\\'], \\'num_method_calls\\': 5}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica registros existentes (UPDATE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AuthController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
          "line": 6
        },
        "summary": "AuthController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 4,
        "endpoints": [
          {
            "description": "Gestiona GET /api/cart",
            "method": "GET",
            "route": "/api/cart"
          },
          {
            "description": "Gestiona POST /api/cart/items",
            "method": "POST",
            "route": "/api/cart/items"
          },
          {
            "description": "Gestiona DELETE /api/cart/items/{productId}",
            "method": "DELETE",
            "route": "/api/cart/items/{productId}"
          },
          {
            "description": "Gestiona DELETE /api/cart",
            "method": "DELETE",
            "route": "/api/cart"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 8,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'getCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java', 'annotations': ['GetMapping'], 'annotations_raw': ['@GetMapping'], 'line': 18, 'package': 'com.example.full.cart', 'module': 'CartController', 'visibility': 'public', 'return_type': 'ResponseEntity<CartDTO>', 'parameters': ['@RequestAttribute Long userId'], 'source_span': {'start_line': 18, 'start_column': 5, 'end_line': 21, 'end_column': 6}, 'parent_class': 'CartController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['ok', 'getCart'], 'num_method_calls': 2}\", 'parent_class': 'CartController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartController.java', 'description': {'name': \"{'name': 'getCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java', 'annotations': ['GetMapping'], 'annotations_raw': ['@GetMapping'], 'line': 18, 'package': 'com.example.full.cart', 'module': 'CartController', 'visibility': 'public', 'return_type': 'ResponseEntity<CartDTO>', 'parameters': ['@RequestAttribute Long userId'], 'source_span': {'start_line': 18, 'start_column': 5, 'end_line': 21, 'end_column': 6}, 'parent_class': 'CartController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['ok', 'getCart'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'get cart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart controller.java', 'annotations': [' get mapping'], 'annotations_raw': ['@ get mapping'], 'line': 18, 'package': 'com.example.full.cart', 'module': ' cart controller', 'visibility': 'public', 'return_type': ' response entity< cart d t o>', 'parameters': ['@ request attribute  long user id'], 'source_span': {'start_line': 18, 'start_column': 5, 'end_line': 21, 'end_column': 6}, 'parent_class': ' cart controller', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['ok', 'get cart'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'addItem\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/items\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\'CartController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<CartDTO>\\', \\'parameters\\': [\\'@RequestAttribute Long userId\\', \\'@RequestBody Map<String\\', \\'Object> body\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\'CartController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'valueOf\\', \\'get\\', \\'toString\\', \\'parseInt\\', \\'getOrDefault\\', \\'ok\\', \\'addItem\\'], \\'num_method_calls\\': 7}', 'parent_class': 'CartController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartController.java', 'description': {'name': '{\\'name\\': \\'addItem\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/items\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\'CartController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<CartDTO>\\', \\'parameters\\': [\\'@RequestAttribute Long userId\\', \\'@RequestBody Map<String\\', \\'Object> body\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\'CartController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'valueOf\\', \\'get\\', \\'toString\\', \\'parseInt\\', \\'getOrDefault\\', \\'ok\\', \\'addItem\\'], \\'num_method_calls\\': 7}', 'summary': 'Este método realiza {\\'name\\': \\'add item\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/items\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\' cart controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< cart d t o>\\', \\'parameters\\': [\\'@ request attribute  long user id\\', \\'@ request body  map< string\\', \\' object> body\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\' cart controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'value of\\', \\'get\\', \\'to string\\', \\'parse int\\', \\'get or default\\', \\'ok\\', \\'add item\\'], \\'num_method_calls\\': 7}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'removeItem\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/items/{productId}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\'CartController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<CartDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\'CartController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'removeItem\\', \\'ok\\'], \\'num_method_calls\\': 2}', 'parent_class': 'CartController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartController.java', 'description': {'name': '{\\'name\\': \\'removeItem\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/items/{productId}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\'CartController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<CartDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\'CartController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'removeItem\\', \\'ok\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'remove item\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart controller.java\\', \\'annotations\\': [\\' delete mapping\\'], \\'annotations_raw\\': [\\'@ delete mapping(\"/items/{product id}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.cart\\', \\'module\\': \\' cart controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< cart d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\' cart controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'remove item\\', \\'ok\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'clearCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java', 'annotations': ['DeleteMapping'], 'annotations_raw': ['@DeleteMapping'], 'line': 37, 'package': 'com.example.full.cart', 'module': 'CartController', 'visibility': 'public', 'return_type': 'ResponseEntity<Void>', 'parameters': ['@RequestAttribute Long userId'], 'source_span': {'start_line': 37, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': 'CartController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['clearCart', 'noContent', 'build'], 'num_method_calls': 3}\", 'parent_class': 'CartController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartController.java', 'description': {'name': \"{'name': 'clearCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartController.java', 'annotations': ['DeleteMapping'], 'annotations_raw': ['@DeleteMapping'], 'line': 37, 'package': 'com.example.full.cart', 'module': 'CartController', 'visibility': 'public', 'return_type': 'ResponseEntity<Void>', 'parameters': ['@RequestAttribute Long userId'], 'source_span': {'start_line': 37, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': 'CartController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['clearCart', 'noContent', 'build'], 'num_method_calls': 3}\", 'summary': \"Este método realiza {'name': 'clear cart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart controller.java', 'annotations': [' delete mapping'], 'annotations_raw': ['@ delete mapping'], 'line': 37, 'package': 'com.example.full.cart', 'module': ' cart controller', 'visibility': 'public', 'return_type': ' response entity< void>', 'parameters': ['@ request attribute  long user id'], 'source_span': {'start_line': 37, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': ' cart controller', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['clear cart', 'no content', 'build'], 'num_method_calls': 3}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CartController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
          "line": 8
        },
        "summary": "CartController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 7,
        "endpoints": [
          {
            "description": "Gestiona GET /api/catalog/products",
            "method": "GET",
            "route": "/api/catalog/products"
          },
          {
            "description": "Gestiona GET /api/catalog/products/{id}",
            "method": "GET",
            "route": "/api/catalog/products/{id}"
          },
          {
            "description": "Gestiona GET /api/catalog/products/sku/{sku}",
            "method": "GET",
            "route": "/api/catalog/products/sku/{sku}"
          },
          {
            "description": "Gestiona GET /api/catalog/categories",
            "method": "GET",
            "route": "/api/catalog/categories"
          },
          {
            "description": "Gestiona POST /api/catalog/products",
            "method": "POST",
            "route": "/api/catalog/products"
          },
          {
            "description": "Gestiona PUT /api/catalog/products/{id}",
            "method": "PUT",
            "route": "/api/catalog/products/{id}"
          },
          {
            "description": "Gestiona DELETE /api/catalog/products/{id}",
            "method": "DELETE",
            "route": "/api/catalog/products/{id}"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 7,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'listProducts\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products\")\\'], \\'line\\': 17, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'List<ProductDTO>\\', \\'parameters\\': [\\'@RequestParam(required = false) String q\\', \\'@RequestParam(required = false) Long category\\'], \\'source_span\\': {\\'start_line\\': 17, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'search\\', \\'findByCategory\\', \\'findAll\\'], \\'num_method_calls\\': 3}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'listProducts\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products\")\\'], \\'line\\': 17, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'List<ProductDTO>\\', \\'parameters\\': [\\'@RequestParam(required = false) String q\\', \\'@RequestParam(required = false) Long category\\'], \\'source_span\\': {\\'start_line\\': 17, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'search\\', \\'findByCategory\\', \\'findAll\\'], \\'num_method_calls\\': 3}', 'summary': 'Este método realiza {\\'name\\': \\'list products\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/products\")\\'], \\'line\\': 17, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' list< product d t o>\\', \\'parameters\\': [\\'@ request param(required = false)  string q\\', \\'@ request param(required = false)  long category\\'], \\'source_span\\': {\\'start_line\\': 17, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'search\\', \\'find by category\\', \\'find all\\'], \\'num_method_calls\\': 3}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'getProduct\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products/{id}\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getProduct\\', \\'findById\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'getProduct\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products/{id}\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getProduct\\', \\'findById\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'get product\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/products/{id}\")\\'], \\'line\\': 25, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< product d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 25, \\'start_column\\': 5, \\'end_line\\': 29, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'get product\\', \\'find by id\\', \\'map\\', \\'or else\\', \\'not found\\', \\'build\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'getProductBySku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products/sku/{sku}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getProductBySku\\', \\'findBySku\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'getProductBySku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/products/sku/{sku}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getProductBySku\\', \\'findBySku\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'get product by sku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/products/sku/{sku}\")\\'], \\'line\\': 31, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< product d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 31, \\'start_column\\': 5, \\'end_line\\': 35, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'get product by sku\\', \\'find by sku\\', \\'map\\', \\'or else\\', \\'not found\\', \\'build\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'listCategories\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/categories\")\\'], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'List<CategoryDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'findAllCategories\\'], \\'num_method_calls\\': 1}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'listCategories\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/categories\")\\'], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'List<CategoryDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'findAllCategories\\'], \\'num_method_calls\\': 1}', 'summary': 'Este método realiza {\\'name\\': \\'list categories\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/categories\")\\'], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' list< category d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'find all categories\\'], \\'num_method_calls\\': 1}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'create\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/products\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [\\'@RequestBody ProductDTO dto\\'], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 45, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'create\\'], \\'num_method_calls\\': 3}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'create\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/products\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [\\'@RequestBody ProductDTO dto\\'], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 45, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'create\\'], \\'num_method_calls\\': 3}', 'summary': 'Este método realiza {\\'name\\': \\'create\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/products\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity< product d t o>\\', \\'parameters\\': [\\'@ request body  product d t o dto\\'], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 45, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'status\\', \\'body\\', \\'create\\'], \\'num_method_calls\\': 3}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'update\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'PutMapping\\'], \\'annotations_raw\\': [\\'@PutMapping(\"/products/{id}\")\\'], \\'line\\': 47, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 47, \\'start_column\\': 5, \\'end_line\\': 51, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'update\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 5}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'update\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'PutMapping\\'], \\'annotations_raw\\': [\\'@PutMapping(\"/products/{id}\")\\'], \\'line\\': 47, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<ProductDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 47, \\'start_column\\': 5, \\'end_line\\': 51, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'update\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 5}', 'summary': 'Este método realiza {\\'name\\': \\'update\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' put mapping\\'], \\'annotations_raw\\': [\\'@ put mapping(\"/products/{id}\")\\'], \\'line\\': 47, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< product d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 47, \\'start_column\\': 5, \\'end_line\\': 51, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'update\\', \\'map\\', \\'or else\\', \\'not found\\', \\'build\\'], \\'num_method_calls\\': 5}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica registros existentes (UPDATE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'deactivate\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/products/{id}\")\\'], \\'line\\': 53, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 53, \\'start_column\\': 5, \\'end_line\\': 58, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'deactivate\\', \\'noContent\\', \\'build\\', \\'notFound\\'], \\'num_method_calls\\': 4}', 'parent_class': 'CatalogController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogController.java', 'description': {'name': '{\\'name\\': \\'deactivate\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/products/{id}\")\\'], \\'line\\': 53, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 53, \\'start_column\\': 5, \\'end_line\\': 58, \\'end_column\\': 6}, \\'parent_class\\': \\'CatalogController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'deactivate\\', \\'noContent\\', \\'build\\', \\'notFound\\'], \\'num_method_calls\\': 4}', 'summary': 'Este método realiza {\\'name\\': \\'deactivate\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog controller.java\\', \\'annotations\\': [\\' delete mapping\\'], \\'annotations_raw\\': [\\'@ delete mapping(\"/products/{id}\")\\'], \\'line\\': 53, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< void>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 53, \\'start_column\\': 5, \\'end_line\\': 58, \\'end_column\\': 6}, \\'parent_class\\': \\' catalog controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'deactivate\\', \\'no content\\', \\'build\\', \\'not found\\'], \\'num_method_calls\\': 4}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CatalogController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
          "line": 7
        },
        "summary": "CatalogController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 4,
        "endpoints": [
          {
            "description": "Gestiona GET /api/orders",
            "method": "GET",
            "route": "/api/orders"
          },
          {
            "description": "Gestiona GET /api/orders/{id}",
            "method": "GET",
            "route": "/api/orders/{id}"
          },
          {
            "description": "Gestiona POST /api/orders/checkout",
            "method": "POST",
            "route": "/api/orders/checkout"
          },
          {
            "description": "Gestiona DELETE /api/orders/{id}/cancel",
            "method": "DELETE",
            "route": "/api/orders/{id}/cancel"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 12,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'myOrders', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java', 'annotations': ['GetMapping'], 'annotations_raw': ['@GetMapping'], 'line': 22, 'package': 'com.example.full.orders', 'module': 'CheckoutController', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['@AuthenticationPrincipal UserDetails user'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 26, 'end_column': 6}, 'parent_class': 'CheckoutController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['extractAccountId', 'findByAccount'], 'num_method_calls': 2}\", 'parent_class': 'CheckoutController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\CheckoutController.java', 'description': {'name': \"{'name': 'myOrders', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java', 'annotations': ['GetMapping'], 'annotations_raw': ['@GetMapping'], 'line': 22, 'package': 'com.example.full.orders', 'module': 'CheckoutController', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['@AuthenticationPrincipal UserDetails user'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 26, 'end_column': 6}, 'parent_class': 'CheckoutController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['extractAccountId', 'findByAccount'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'my orders', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ checkout controller.java', 'annotations': [' get mapping'], 'annotations_raw': ['@ get mapping'], 'line': 22, 'package': 'com.example.full.orders', 'module': ' checkout controller', 'visibility': 'public', 'return_type': ' list< order d t o>', 'parameters': ['@ authentication principal  user details user'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 26, 'end_column': 6}, 'parent_class': ' checkout controller', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['extract account id', 'find by account'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'getOrder\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/{id}\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<OrderDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getOrder\\', \\'findById\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'parent_class': 'CheckoutController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\CheckoutController.java', 'description': {'name': '{\\'name\\': \\'getOrder\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/{id}\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<OrderDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getOrder\\', \\'findById\\', \\'map\\', \\'orElse\\', \\'notFound\\', \\'build\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'get order\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ checkout controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/{id}\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' checkout controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< order d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 6}, \\'parent_class\\': \\' checkout controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'get order\\', \\'find by id\\', \\'map\\', \\'or else\\', \\'not found\\', \\'build\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'checkout\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/checkout\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [\\'@RequestBody CheckoutRequest req\\', \\'@AuthenticationPrincipal UserDetails user\\'], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'extractAccountId\\', \\'checkout\\', \\'getUsername\\', \\'status\\', \\'body\\', \\'of\\', \\'getMessage\\', \\'badRequest\\'], \\'num_method_calls\\': 8}', 'parent_class': 'CheckoutController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\CheckoutController.java', 'description': {'name': '{\\'name\\': \\'checkout\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/checkout\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [\\'@RequestBody CheckoutRequest req\\', \\'@AuthenticationPrincipal UserDetails user\\'], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'extractAccountId\\', \\'checkout\\', \\'getUsername\\', \\'status\\', \\'body\\', \\'of\\', \\'getMessage\\', \\'badRequest\\'], \\'num_method_calls\\': 8}', 'summary': 'Este método realiza {\\'name\\': \\'checkout\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ checkout controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/checkout\")\\'], \\'line\\': 36, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' checkout controller\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' response entity<?>\\', \\'parameters\\': [\\'@ request body  checkout request req\\', \\'@ authentication principal  user details user\\'], \\'source_span\\': {\\'start_line\\': 36, \\'start_column\\': 5, \\'end_line\\': 48, \\'end_column\\': 6}, \\'parent_class\\': \\' checkout controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'extract account id\\', \\'checkout\\', \\'get username\\', \\'status\\', \\'body\\', \\'of\\', \\'get message\\', \\'bad request\\'], \\'num_method_calls\\': 8}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'cancelOrder\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/{id}/cancel\")\\'], \\'line\\': 50, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 50, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'cancelOrder\\', \\'extractAccountId\\', \\'cancel\\', \\'map\\', \\'ok\\', \\'orElse\\', \\'notFound\\', \\'build\\', \\'status\\', \\'body\\', \\'of\\', \\'getMessage\\'], \\'num_method_calls\\': 12}', 'parent_class': 'CheckoutController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\CheckoutController.java', 'description': {'name': '{\\'name\\': \\'cancelOrder\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java\\', \\'annotations\\': [\\'DeleteMapping\\'], \\'annotations_raw\\': [\\'@DeleteMapping(\"/{id}/cancel\")\\'], \\'line\\': 50, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'CheckoutController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 50, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\'CheckoutController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'cancelOrder\\', \\'extractAccountId\\', \\'cancel\\', \\'map\\', \\'ok\\', \\'orElse\\', \\'notFound\\', \\'build\\', \\'status\\', \\'body\\', \\'of\\', \\'getMessage\\'], \\'num_method_calls\\': 12}', 'summary': 'Este método realiza {\\'name\\': \\'cancel order\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ checkout controller.java\\', \\'annotations\\': [\\' delete mapping\\'], \\'annotations_raw\\': [\\'@ delete mapping(\"/{id}/cancel\")\\'], \\'line\\': 50, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' checkout controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity<?>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 50, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\' checkout controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 3, \\'cognitive_complexity\\': 2, \\'nesting_depth\\': 1, \\'decision_points\\': 2, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'cancel order\\', \\'extract account id\\', \\'cancel\\', \\'map\\', \\'ok\\', \\'or else\\', \\'not found\\', \\'build\\', \\'status\\', \\'body\\', \\'of\\', \\'get message\\'], \\'num_method_calls\\': 12}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'extractAccountId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': 'CheckoutController', 'visibility': 'private', 'return_type': 'Long', 'parameters': ['UserDetails user'], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 68, 'end_column': 6}, 'parent_class': 'CheckoutController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parseLong', 'getUsername', 'replaceAll'], 'num_method_calls': 3}\", 'parent_class': 'CheckoutController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\CheckoutController.java', 'description': {'name': \"{'name': 'extractAccountId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\CheckoutController.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': 'CheckoutController', 'visibility': 'private', 'return_type': 'Long', 'parameters': ['UserDetails user'], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 68, 'end_column': 6}, 'parent_class': 'CheckoutController', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parseLong', 'getUsername', 'replaceAll'], 'num_method_calls': 3}\", 'summary': \"Este método realiza {'name': 'extract account id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ checkout controller.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': ' checkout controller', 'visibility': 'private', 'return_type': ' long', 'parameters': [' user details user'], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 68, 'end_column': 6}, 'parent_class': ' checkout controller', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parse long', 'get username', 'replace all'], 'num_method_calls': 3}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CheckoutController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
          "line": 12
        },
        "summary": "CheckoutController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "endpoint_count": 3,
        "endpoints": [
          {
            "description": "Gestiona GET /api/payments/{orderId}/status",
            "method": "GET",
            "route": "/api/payments/{orderId}/status"
          },
          {
            "description": "Gestiona POST /api/payments/{orderId}/process",
            "method": "POST",
            "route": "/api/payments/{orderId}/process"
          },
          {
            "description": "Gestiona POST /api/payments/{orderId}/refund",
            "method": "POST",
            "route": "/api/payments/{orderId}/refund"
          }
        ],
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
        "importance_score": null,
        "kind": "controllers",
        "line": 13,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'getStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/{orderId}/status\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<PaymentStatusDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getStatus\\', \\'ok\\'], \\'num_method_calls\\': 2}', 'parent_class': 'PaymentController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentController.java', 'description': {'name': '{\\'name\\': \\'getStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'GetMapping\\'], \\'annotations_raw\\': [\\'@GetMapping(\"/{orderId}/status\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<PaymentStatusDTO>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getStatus\\', \\'ok\\'], \\'num_method_calls\\': 2}', 'summary': 'Este método realiza {\\'name\\': \\'get status\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment controller.java\\', \\'annotations\\': [\\' get mapping\\'], \\'annotations_raw\\': [\\'@ get mapping(\"/{order id}/status\")\\'], \\'line\\': 23, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\' payment controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< payment status d t o>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 6}, \\'parent_class\\': \\' payment controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'get status\\', \\'ok\\'], \\'num_method_calls\\': 2}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'processPayment\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/{orderId}/process\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Map<String, Object>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'processPayment\\', \\'get\\', \\'BigDecimal\\', \\'valueOf\\', \\'getOrDefault\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 7}', 'parent_class': 'PaymentController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentController.java', 'description': {'name': '{\\'name\\': \\'processPayment\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/{orderId}/process\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Map<String, Object>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'processPayment\\', \\'get\\', \\'BigDecimal\\', \\'valueOf\\', \\'getOrDefault\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 7}', 'summary': 'Este método realiza {\\'name\\': \\'process payment\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/{order id}/process\")\\'], \\'line\\': 28, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\' payment controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< map< string,  object>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 40, \\'end_column\\': 6}, \\'parent_class\\': \\' payment controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'process payment\\', \\'get\\', \\' big decimal\\', \\'value of\\', \\'get or default\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 7}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'refund\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/{orderId}/refund\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Map<String, String>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 49, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'refund\\', \\'BigDecimal\\', \\'valueOf\\', \\'getOrDefault\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 6}', 'parent_class': 'PaymentController', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentController.java', 'description': {'name': '{\\'name\\': \\'refund\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentController.java\\', \\'annotations\\': [\\'PostMapping\\'], \\'annotations_raw\\': [\\'@PostMapping(\"/{orderId}/refund\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\'PaymentController\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'ResponseEntity<Map<String, String>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 49, \\'end_column\\': 6}, \\'parent_class\\': \\'PaymentController\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'refund\\', \\'BigDecimal\\', \\'valueOf\\', \\'getOrDefault\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'refund\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment controller.java\\', \\'annotations\\': [\\' post mapping\\'], \\'annotations_raw\\': [\\'@ post mapping(\"/{order id}/refund\")\\'], \\'line\\': 42, \\'package\\': \\'com.example.full.payment\\', \\'module\\': \\' payment controller\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' response entity< map< string,  string>>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 42, \\'start_column\\': 5, \\'end_line\\': 49, \\'end_column\\': 6}, \\'parent_class\\': \\' payment controller\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'refund\\', \\' big decimal\\', \\'value of\\', \\'get or default\\', \\'ok\\', \\'of\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "PaymentController",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
          "line": 13
        },
        "summary": "PaymentController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api."
      }
    ],
    "dtos": [
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 7,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ProductDTO\\', \\'parameters\\': [\\'Product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'ProductDTO\\', \\'getId\\', \\'getSku\\', \\'getName\\', \\'getDescription\\', \\'getPrice\\', \\'getStock\\', \\'isActive\\', \\'getCategory\\', \\'getImages\\', \\'stream\\', \\'map\\', \\'getUrl\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 15}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ProductDTO\\', \\'parameters\\': [\\'Product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'ProductDTO\\', \\'getId\\', \\'getSku\\', \\'getName\\', \\'getDescription\\', \\'getPrice\\', \\'getStock\\', \\'isActive\\', \\'getCategory\\', \\'getImages\\', \\'stream\\', \\'map\\', \\'getUrl\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 15}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' product d t o\\', \\'parameters\\': [\\' product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\' product d t o\\', \\'get id\\', \\'get sku\\', \\'get name\\', \\'get description\\', \\'get price\\', \\'get stock\\', \\'is active\\', \\'get category\\', \\'get images\\', \\'stream\\', \\'map\\', \\'get url\\', \\'collect\\', \\'to list\\'], \\'num_method_calls\\': 15}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getSku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get sku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setSku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setSku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set sku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setName\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setName\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set name\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get description', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setDescription\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setDescription\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set description\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get price', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' big decimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setPrice\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'BigDecimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setPrice\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'BigDecimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set price\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' big decimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getStock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getStock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get stock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setStock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setStock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set stock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'isActive', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'isActive', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'is active', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getCategoryId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getCategoryId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get category id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setCategoryId\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'categoryId\\'\", \\'line\\': 37, \\'target\\': \\'categoryId\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'setCategoryId\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'categoryId\\'\", \\'line\\': 37, \\'target\\': \\'categoryId\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set category id\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'category id\\'\", \\'line\\': 37, \\'target\\': \\'category id\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getImageUrls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'List<String>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getImageUrls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'List<String>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get image urls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' list< string>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "ProductDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "line": 7
        },
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 41,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'CategoryDTO\\', \\'parameters\\': [\\'Category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\'CategoryDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'CategoryDTO\\', \\'getId\\', \\'getName\\', \\'getSlug\\', \\'getDescription\\', \\'getProducts\\', \\'size\\'], \\'num_method_calls\\': 7}', 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'CatalogDTOs\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'CategoryDTO\\', \\'parameters\\': [\\'Category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\'CategoryDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'CategoryDTO\\', \\'getId\\', \\'getName\\', \\'getSlug\\', \\'getDescription\\', \\'getProducts\\', \\'size\\'], \\'num_method_calls\\': 7}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' catalog d t os\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' category d t o\\', \\'parameters\\': [\\' category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\' category d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\' category d t o\\', \\'get id\\', \\'get name\\', \\'get slug\\', \\'get description\\', \\'get products\\', \\'size\\'], \\'num_method_calls\\': 7}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getSlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get slug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get description', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getProductCount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogDTOs.java', 'description': {'name': \"{'name': 'getProductCount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogDTOs.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': 'CatalogDTOs', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get product count', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog d t os.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': ' catalog d t os', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CategoryDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "line": 41
        },
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 7,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ProductDTO\\', \\'parameters\\': [\\'Product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'ProductDTO\\', \\'getId\\', \\'getSku\\', \\'getName\\', \\'getDescription\\', \\'getPrice\\', \\'getStock\\', \\'isActive\\', \\'getCategory\\', \\'getImages\\', \\'stream\\', \\'map\\', \\'getUrl\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 15}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'ProductDTO\\', \\'parameters\\': [\\'Product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'ProductDTO\\', \\'getId\\', \\'getSku\\', \\'getName\\', \\'getDescription\\', \\'getPrice\\', \\'getStock\\', \\'isActive\\', \\'getCategory\\', \\'getImages\\', \\'stream\\', \\'map\\', \\'getUrl\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 15}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' product d t o\\', \\'parameters\\': [\\' product p\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 23, \\'end_column\\': 6}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 1, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 9}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 17, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 18, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 19, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 20, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 21, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\' product d t o\\', \\'get id\\', \\'get sku\\', \\'get name\\', \\'get description\\', \\'get price\\', \\'get stock\\', \\'is active\\', \\'get category\\', \\'get images\\', \\'stream\\', \\'map\\', \\'get url\\', \\'collect\\', \\'to list\\'], \\'num_method_calls\\': 15}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 24, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 24, 'start_column': 5, 'end_line': 24, 'end_column': 39}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getSku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get sku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 25, 'end_column': 43}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setSku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setSku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set sku\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 26, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string s\\'], \\'source_span\\': {\\'start_line\\': 26, \\'start_column\\': 5, \\'end_line\\': 26, \\'end_column\\': 51}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'sku\\'\", \\'line\\': 26, \\'target\\': \\'sku\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 27, 'end_column': 45}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setName\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setName\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set name\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 28, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string n\\'], \\'source_span\\': {\\'start_line\\': 28, \\'start_column\\': 5, \\'end_line\\': 28, \\'end_column\\': 53}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'name\\'\", \\'line\\': 28, \\'target\\': \\'name\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get description', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 29, 'end_column': 59}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setDescription\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setDescription\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'String d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set description\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 30, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' string d\\'], \\'source_span\\': {\\'start_line\\': 30, \\'start_column\\': 5, \\'end_line\\': 30, \\'end_column\\': 67}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'description\\'\", \\'line\\': 30, \\'target\\': \\'description\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get price', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 31, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' big decimal', 'parameters': [], 'source_span': {'start_line': 31, 'start_column': 5, 'end_line': 31, 'end_column': 51}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setPrice\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'BigDecimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setPrice\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'BigDecimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set price\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 32, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' big decimal p\\'], \\'source_span\\': {\\'start_line\\': 32, \\'start_column\\': 5, \\'end_line\\': 32, \\'end_column\\': 59}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'price\\'\", \\'line\\': 32, \\'target\\': \\'price\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getStock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getStock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get stock', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' integer', 'parameters': [], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 33, 'end_column': 48}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setStock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setStock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set stock\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 34, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' integer s\\'], \\'source_span\\': {\\'start_line\\': 34, \\'start_column\\': 5, \\'end_line\\': 34, \\'end_column\\': 56}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'stock\\'\", \\'line\\': 34, \\'target\\': \\'stock\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'isActive', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'isActive', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'is active', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 35, 'end_column': 49}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getCategoryId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getCategoryId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get category id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 36, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 36, 'end_column': 55}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': '{\\'name\\': \\'setCategoryId\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'categoryId\\'\", \\'line\\': 37, \\'target\\': \\'categoryId\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'setCategoryId\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\'Long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\'ProductDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'categoryId\\'\", \\'line\\': 37, \\'target\\': \\'categoryId\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'set category id\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 37, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'void\\', \\'parameters\\': [\\' long c\\'], \\'source_span\\': {\\'start_line\\': 37, \\'start_column\\': 5, \\'end_line\\': 37, \\'end_column\\': 63}, \\'parent_class\\': \\' product d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 1}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'category id\\'\", \\'line\\': 37, \\'target\\': \\'category id\\'}], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getImageUrls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'List<String>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getImageUrls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'List<String>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': 'ProductDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get image urls', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' list< string>', 'parameters': [], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 38, 'end_column': 61}, 'parent_class': ' product d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "ProductDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "line": 7
        },
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 41,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'CategoryDTO\\', \\'parameters\\': [\\'Category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\'CategoryDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'CategoryDTO\\', \\'getId\\', \\'getName\\', \\'getSlug\\', \\'getDescription\\', \\'getProducts\\', \\'size\\'], \\'num_method_calls\\': 7}', 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductDTO\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'CategoryDTO\\', \\'parameters\\': [\\'Category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\'CategoryDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\'CategoryDTO\\', \\'getId\\', \\'getName\\', \\'getSlug\\', \\'getDescription\\', \\'getProducts\\', \\'size\\'], \\'num_method_calls\\': 7}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 46, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product d t o\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' category d t o\\', \\'parameters\\': [\\' category c\\'], \\'source_span\\': {\\'start_line\\': 46, \\'start_column\\': 5, \\'end_line\\': 52, \\'end_column\\': 6}, \\'parent_class\\': \\' category d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 2, \\'cognitive_complexity\\': 1, \\'nesting_depth\\': 0, \\'decision_points\\': 1, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 48, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 49, \\'target\\': \\'d\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'d\\'\", \\'line\\': 50, \\'target\\': \\'d\\'}], \\'method_calls\\': [\\' category d t o\\', \\'get id\\', \\'get name\\', \\'get slug\\', \\'get description\\', \\'get products\\', \\'size\\'], \\'num_method_calls\\': 7}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 53, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 53, 'start_column': 5, 'end_line': 53, 'end_column': 39}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 54, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 54, 'start_column': 5, 'end_line': 54, 'end_column': 45}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getSlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get slug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 55, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 55, 'start_column': 5, 'end_line': 55, 'end_column': 45}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getDescription', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get description', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 56, 'end_column': 59}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getProductCount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductDTO.java', 'description': {'name': \"{'name': 'getProductCount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': 'ProductDTO', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': 'CategoryDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get product count', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 57, 'package': 'com.example.full.catalog', 'module': ' product d t o', 'visibility': 'public', 'return_type': 'int', 'parameters': [], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 57, 'end_column': 58}, 'parent_class': ' category d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CategoryDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "line": 41
        },
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 8,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 23, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'OrderDTO\\', \\'parameters\\': [\\'Order o\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\'OrderDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 13}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 25, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 26, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 27, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 28, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 29, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 30, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 31, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 32, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 33, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 34, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 35, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 36, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 37, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\'OrderDTO\\', \\'getId\\', \\'getAccountId\\', \\'getCustomerEmail\\', \\'getStatus\\', \\'name\\', \\'getSubtotal\\', \\'getTaxAmount\\', \\'getShippingCost\\', \\'getTotal\\', \\'getShippingAddress\\', \\'getTrackingNumber\\', \\'getCreatedAt\\', \\'getPaidAt\\', \\'getLines\\', \\'stream\\', \\'map\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 19}', 'parent_class': 'OrderDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 23, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderDTO\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'OrderDTO\\', \\'parameters\\': [\\'Order o\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\'OrderDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 13}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 25, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 26, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 27, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 28, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 29, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 30, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 31, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 32, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 33, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 34, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 35, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 36, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 37, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\'OrderDTO\\', \\'getId\\', \\'getAccountId\\', \\'getCustomerEmail\\', \\'getStatus\\', \\'name\\', \\'getSubtotal\\', \\'getTaxAmount\\', \\'getShippingCost\\', \\'getTotal\\', \\'getShippingAddress\\', \\'getTrackingNumber\\', \\'getCreatedAt\\', \\'getPaidAt\\', \\'getLines\\', \\'stream\\', \\'map\\', \\'collect\\', \\'toList\\'], \\'num_method_calls\\': 19}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 23, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' order d t o\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' order d t o\\', \\'parameters\\': [\\' order o\\'], \\'source_span\\': {\\'start_line\\': 23, \\'start_column\\': 5, \\'end_line\\': 39, \\'end_column\\': 6}, \\'parent_class\\': \\' order d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 13}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 25, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 26, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 27, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 28, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 29, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 30, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 31, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 32, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 33, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 34, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 35, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 36, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 37, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\' order d t o\\', \\'get id\\', \\'get account id\\', \\'get customer email\\', \\'get status\\', \\'name\\', \\'get subtotal\\', \\'get tax amount\\', \\'get shipping cost\\', \\'get total\\', \\'get shipping address\\', \\'get tracking number\\', \\'get created at\\', \\'get paid at\\', \\'get lines\\', \\'stream\\', \\'map\\', \\'collect\\', \\'to list\\'], \\'num_method_calls\\': 19}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 42, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 42, 'start_column': 5, 'end_line': 42, 'end_column': 39}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 42, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 42, 'start_column': 5, 'end_line': 42, 'end_column': 39}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 42, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 42, 'start_column': 5, 'end_line': 42, 'end_column': 39}, 'parent_class': ' order d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 43, 'end_column': 49}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 43, 'end_column': 49}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 43, 'end_column': 49}, 'parent_class': ' order d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 44, 'end_column': 51}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 44, 'end_column': 51}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get total', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' big decimal', 'parameters': [], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 44, 'end_column': 51}, 'parent_class': ' order d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getLines', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 45, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'List<OrderLineDTO>', 'parameters': [], 'source_span': {'start_line': 45, 'start_column': 5, 'end_line': 45, 'end_column': 59}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getLines', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 45, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'List<OrderLineDTO>', 'parameters': [], 'source_span': {'start_line': 45, 'start_column': 5, 'end_line': 45, 'end_column': 59}, 'parent_class': 'OrderDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get lines', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 45, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' list< order line d t o>', 'parameters': [], 'source_span': {'start_line': 45, 'start_column': 5, 'end_line': 45, 'end_column': 59}, 'parent_class': ' order d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 8
        },
        "summary": "OrderDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 48,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 55, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderDTO\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'OrderLineDTO\\', \\'parameters\\': [\\'OrderLine l\\'], \\'source_span\\': {\\'start_line\\': 55, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\'OrderLineDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 57, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 58, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 59, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 60, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 61, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\'OrderLineDTO\\', \\'getProductId\\', \\'getProductName\\', \\'getQuantity\\', \\'getUnitPrice\\', \\'getLineTotal\\'], \\'num_method_calls\\': 6}', 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': '{\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 55, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderDTO\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'OrderLineDTO\\', \\'parameters\\': [\\'OrderLine l\\'], \\'source_span\\': {\\'start_line\\': 55, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\'OrderLineDTO\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': False, \\'is_read_only\\': False, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 57, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 58, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 59, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 60, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \"Modifica el field \\'dto\\'\", \\'line\\': 61, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\'OrderLineDTO\\', \\'getProductId\\', \\'getProductName\\', \\'getQuantity\\', \\'getUnitPrice\\', \\'getLineTotal\\'], \\'num_method_calls\\': 6}', 'summary': 'Este método realiza {\\'name\\': \\'from\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java\\', \\'annotations\\': [], \\'annotations_raw\\': [], \\'line\\': 55, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' order d t o\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' order line d t o\\', \\'parameters\\': [\\' order line l\\'], \\'source_span\\': {\\'start_line\\': 55, \\'start_column\\': 5, \\'end_line\\': 63, \\'end_column\\': 6}, \\'parent_class\\': \\' order line d t o\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  false, \\'is_read_only\\':  false, \\'purity_level\\': \\'mutating\\', \\'num_side_effects\\': 5}, \\'side_effects\\': [{\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 57, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 58, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 59, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 60, \\'target\\': \\'dto\\'}, {\\'type\\': \\'state_mutation\\', \\'description\\': \" modifica el field \\'dto\\'\", \\'line\\': 61, \\'target\\': \\'dto\\'}], \\'method_calls\\': [\\' order line d t o\\', \\'get product id\\', \\'get product name\\', \\'get quantity\\', \\'get unit price\\', \\'get line total\\'], \\'num_method_calls\\': 6}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getProductId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 65, 'end_column': 53}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getProductId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 65, 'end_column': 53}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get product id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 65, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 65, 'start_column': 5, 'end_line': 65, 'end_column': 53}, 'parent_class': ' order line d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getProductName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 66, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 66, 'start_column': 5, 'end_line': 66, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getProductName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 66, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 66, 'start_column': 5, 'end_line': 66, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get product name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 66, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 66, 'start_column': 5, 'end_line': 66, 'end_column': 59}, 'parent_class': ' order line d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getQuantity', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 67, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 67, 'start_column': 5, 'end_line': 67, 'end_column': 54}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getQuantity', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 67, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'Integer', 'parameters': [], 'source_span': {'start_line': 67, 'start_column': 5, 'end_line': 67, 'end_column': 54}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get quantity', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 67, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' integer', 'parameters': [], 'source_span': {'start_line': 67, 'start_column': 5, 'end_line': 67, 'end_column': 54}, 'parent_class': ' order line d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getUnitPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 68, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 68, 'start_column': 5, 'end_line': 68, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getUnitPrice', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 68, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 68, 'start_column': 5, 'end_line': 68, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get unit price', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 68, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' big decimal', 'parameters': [], 'source_span': {'start_line': 68, 'start_column': 5, 'end_line': 68, 'end_column': 59}, 'parent_class': ' order line d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getLineTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 69, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderLineDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getLineTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'BigDecimal', 'parameters': [], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 69, 'end_column': 59}, 'parent_class': 'OrderLineDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get line total', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': ' big decimal', 'parameters': [], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 69, 'end_column': 59}, 'parent_class': ' order line d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderLineDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 48
        },
        "summary": "OrderLineDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 72,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'getTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 84, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 84, 'start_column': 5, 'end_line': 84, 'end_column': 45}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderStatsDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getTotal', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 84, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 84, 'start_column': 5, 'end_line': 84, 'end_column': 45}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get total', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 84, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 84, 'start_column': 5, 'end_line': 84, 'end_column': 45}, 'parent_class': ' order stats d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getPending', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 85, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 85, 'start_column': 5, 'end_line': 85, 'end_column': 49}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderStatsDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getPending', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 85, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 85, 'start_column': 5, 'end_line': 85, 'end_column': 49}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get pending', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 85, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 85, 'start_column': 5, 'end_line': 85, 'end_column': 49}, 'parent_class': ' order stats d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getPaid', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 86, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 86, 'start_column': 5, 'end_line': 86, 'end_column': 43}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderStatsDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getPaid', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 86, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 86, 'start_column': 5, 'end_line': 86, 'end_column': 43}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get paid', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 86, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 86, 'start_column': 5, 'end_line': 86, 'end_column': 43}, 'parent_class': ' order stats d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getShipped', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 87, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 87, 'start_column': 5, 'end_line': 87, 'end_column': 49}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderStatsDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getShipped', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 87, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 87, 'start_column': 5, 'end_line': 87, 'end_column': 49}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get shipped', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 87, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 87, 'start_column': 5, 'end_line': 87, 'end_column': 49}, 'parent_class': ' order stats d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getDelivered', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 88, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 88, 'start_column': 5, 'end_line': 88, 'end_column': 53}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderStatsDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderDTO.java', 'description': {'name': \"{'name': 'getDelivered', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 88, 'package': 'com.example.full.orders', 'module': 'OrderDTO', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 88, 'start_column': 5, 'end_line': 88, 'end_column': 53}, 'parent_class': 'OrderStatsDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get delivered', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 88, 'package': 'com.example.full.orders', 'module': ' order d t o', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 88, 'start_column': 5, 'end_line': 88, 'end_column': 53}, 'parent_class': ' order stats d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderStatsDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 72
        },
        "summary": "OrderStatsDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
        "importance_score": null,
        "kind": "dtos",
        "line": 3,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'getOrderId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 49}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'PaymentStatusDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentStatusDTO.java', 'description': {'name': \"{'name': 'getOrderId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'Long', 'parameters': [], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 49}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get order id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment status d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.payment', 'module': ' payment status d t o', 'visibility': 'public', 'return_type': ' long', 'parameters': [], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 49}, 'parent_class': ' payment status d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 15, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 15, 'start_column': 5, 'end_line': 15, 'end_column': 49}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'PaymentStatusDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentStatusDTO.java', 'description': {'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 15, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 15, 'start_column': 5, 'end_line': 15, 'end_column': 49}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment status d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 15, 'package': 'com.example.full.payment', 'module': ' payment status d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 15, 'start_column': 5, 'end_line': 15, 'end_column': 49}, 'parent_class': ' payment status d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getErrorMessage', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 16, 'end_column': 61}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'PaymentStatusDTO', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentStatusDTO.java', 'description': {'name': \"{'name': 'getErrorMessage', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentStatusDTO.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.payment', 'module': 'PaymentStatusDTO', 'visibility': 'public', 'return_type': 'String', 'parameters': [], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 16, 'end_column': 61}, 'parent_class': 'PaymentStatusDTO', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'get error message', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment status d t o.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.payment', 'module': ' payment status d t o', 'visibility': 'public', 'return_type': ' string', 'parameters': [], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 16, 'end_column': 61}, 'parent_class': ' payment status d t o', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "PaymentStatusDTO",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
          "line": 3
        },
        "summary": "PaymentStatusDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente."
      }
    ],
    "events": [],
    "repositories": [
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
        "importance_score": null,
        "kind": "repositories",
        "line": 7,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findByEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AccountRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 9, 'package': 'com.example.full.auth', 'module': 'AccountRepository', 'visibility': 'package-private', 'return_type': 'Optional<Account>', 'parameters': ['String email'], 'source_span': {'start_line': 9, 'start_column': 5, 'end_line': 9, 'end_column': 49}, 'parent_class': 'AccountRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'AccountRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AccountRepository.java', 'description': {'name': \"{'name': 'findByEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AccountRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 9, 'package': 'com.example.full.auth', 'module': 'AccountRepository', 'visibility': 'package-private', 'return_type': 'Optional<Account>', 'parameters': ['String email'], 'source_span': {'start_line': 9, 'start_column': 5, 'end_line': 9, 'end_column': 49}, 'parent_class': 'AccountRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by email', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ account repository.java', 'annotations': [], 'annotations_raw': [], 'line': 9, 'package': 'com.example.full.auth', 'module': ' account repository', 'visibility': 'package-private', 'return_type': ' optional< account>', 'parameters': [' string email'], 'source_span': {'start_line': 9, 'start_column': 5, 'end_line': 9, 'end_column': 49}, 'parent_class': ' account repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'existsByEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AccountRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 10, 'package': 'com.example.full.auth', 'module': 'AccountRepository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': ['String email'], 'source_span': {'start_line': 10, 'start_column': 5, 'end_line': 10, 'end_column': 41}, 'parent_class': 'AccountRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'AccountRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AccountRepository.java', 'description': {'name': \"{'name': 'existsByEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AccountRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 10, 'package': 'com.example.full.auth', 'module': 'AccountRepository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': ['String email'], 'source_span': {'start_line': 10, 'start_column': 5, 'end_line': 10, 'end_column': 41}, 'parent_class': 'AccountRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'exists by email', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ account repository.java', 'annotations': [], 'annotations_raw': [], 'line': 10, 'package': 'com.example.full.auth', 'module': ' account repository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': [' string email'], 'source_span': {'start_line': 10, 'start_column': 5, 'end_line': 10, 'end_column': 41}, 'parent_class': ' account repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AccountRepository",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
          "line": 7
        },
        "summary": "AccountRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
        "importance_score": null,
        "kind": "repositories",
        "line": 9,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findBySku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 11, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'Optional<Product>', 'parameters': ['String sku'], 'source_span': {'start_line': 11, 'start_column': 5, 'end_line': 11, 'end_column': 45}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': \"{'name': 'findBySku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 11, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'Optional<Product>', 'parameters': ['String sku'], 'source_span': {'start_line': 11, 'start_column': 5, 'end_line': 11, 'end_column': 45}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by sku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java', 'annotations': [], 'annotations_raw': [], 'line': 11, 'package': 'com.example.full.catalog', 'module': ' product repository', 'visibility': 'package-private', 'return_type': ' optional< product>', 'parameters': [' string sku'], 'source_span': {'start_line': 11, 'start_column': 5, 'end_line': 11, 'end_column': 45}, 'parent_class': ' product repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'findByCategoryIdAndActiveTrue', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'List<Product>', 'parameters': ['Long categoryId'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 66}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': \"{'name': 'findByCategoryIdAndActiveTrue', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'List<Product>', 'parameters': ['Long categoryId'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 66}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by category id and active true', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.catalog', 'module': ' product repository', 'visibility': 'package-private', 'return_type': ' list< product>', 'parameters': [' long category id'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 66}, 'parent_class': ' product repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findByActiveTrueAndStockGreaterThan', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'List<Product>', 'parameters': ['int minStock'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 69}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'ProductRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': \"{'name': 'findByActiveTrueAndStockGreaterThan', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'List<Product>', 'parameters': ['int minStock'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 69}, 'parent_class': 'ProductRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by active true and stock greater than', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.catalog', 'module': ' product repository', 'visibility': 'package-private', 'return_type': ' list< product>', 'parameters': ['int min stock'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 69}, 'parent_class': ' product repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'search\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT(\\\\\\'%\\\\\\',:q,\\\\\\'%\\\\\\')) AND p.active = true\")\\'], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'List<Product>\\', \\'parameters\\': [\\'String q\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 16, \\'end_column\\': 36}, \\'parent_class\\': \\'ProductRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'ProductRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': '{\\'name\\': \\'search\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT(\\\\\\'%\\\\\\',:q,\\\\\\'%\\\\\\')) AND p.active = true\")\\'], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\'ProductRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'List<Product>\\', \\'parameters\\': [\\'String q\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 16, \\'end_column\\': 36}, \\'parent_class\\': \\'ProductRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'search\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java\\', \\'annotations\\': [\\' query\\'], \\'annotations_raw\\': [\\'@ query(\" s e l e c t p  f r o m  product p  w h e r e  l o w e r(p.name)  l i k e  l o w e r( c o n c a t(\\\\\\'%\\\\\\',:q,\\\\\\'%\\\\\\'))  a n d p.active = true\")\\'], \\'line\\': 15, \\'package\\': \\'com.example.full.catalog\\', \\'module\\': \\' product repository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' list< product>\\', \\'parameters\\': [\\' string q\\'], \\'source_span\\': {\\'start_line\\': 15, \\'start_column\\': 5, \\'end_line\\': 16, \\'end_column\\': 36}, \\'parent_class\\': \\' product repository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "ProductRepository",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "line": 9
        },
        "summary": "ProductRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
        "importance_score": null,
        "kind": "repositories",
        "line": 19,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findBySlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'Optional<Category>', 'parameters': ['String slug'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 21, 'end_column': 48}, 'parent_class': 'CategoryRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': \"{'name': 'findBySlug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'Optional<Category>', 'parameters': ['String slug'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 21, 'end_column': 48}, 'parent_class': 'CategoryRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by slug', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': ' product repository', 'visibility': 'package-private', 'return_type': ' optional< category>', 'parameters': [' string slug'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 21, 'end_column': 48}, 'parent_class': ' category repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'existsByName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 22, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': ['String name'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 22, 'end_column': 39}, 'parent_class': 'CategoryRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'CategoryRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\ProductRepository.java', 'description': {'name': \"{'name': 'existsByName', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ProductRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 22, 'package': 'com.example.full.catalog', 'module': 'ProductRepository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': ['String name'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 22, 'end_column': 39}, 'parent_class': 'CategoryRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'exists by name', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ product repository.java', 'annotations': [], 'annotations_raw': [], 'line': 22, 'package': 'com.example.full.catalog', 'module': ' product repository', 'visibility': 'package-private', 'return_type': 'boolean', 'parameters': [' string name'], 'source_span': {'start_line': 22, 'start_column': 5, 'end_line': 22, 'end_column': 39}, 'parent_class': ' category repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CategoryRepository",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "line": 19
        },
        "summary": "CategoryRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
        "importance_score": null,
        "kind": "repositories",
        "line": 10,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findByAccountId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['Long accountId'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 49}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderRepository.java', 'description': {'name': \"{'name': 'findByAccountId', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['Long accountId'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 49}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by account id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order repository.java', 'annotations': [], 'annotations_raw': [], 'line': 12, 'package': 'com.example.full.orders', 'module': ' order repository', 'visibility': 'package-private', 'return_type': ' list< order>', 'parameters': [' long account id'], 'source_span': {'start_line': 12, 'start_column': 5, 'end_line': 12, 'end_column': 49}, 'parent_class': ' order repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findByStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['Order.Status status'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 51}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderRepository.java', 'description': {'name': \"{'name': 'findByStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['Order.Status status'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 51}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order repository.java', 'annotations': [], 'annotations_raw': [], 'line': 13, 'package': 'com.example.full.orders', 'module': ' order repository', 'visibility': 'package-private', 'return_type': ' list< order>', 'parameters': [' order. status status'], 'source_span': {'start_line': 13, 'start_column': 5, 'end_line': 13, 'end_column': 51}, 'parent_class': ' order repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findByCustomerEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['String email'], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 51}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'parent_class': 'OrderRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderRepository.java', 'description': {'name': \"{'name': 'findByCustomerEmail', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.orders', 'module': 'OrderRepository', 'visibility': 'package-private', 'return_type': 'List<Order>', 'parameters': ['String email'], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 51}, 'parent_class': 'OrderRepository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}\", 'summary': \"Este método realiza {'name': 'find by customer email', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order repository.java', 'annotations': [], 'annotations_raw': [], 'line': 14, 'package': 'com.example.full.orders', 'module': ' order repository', 'visibility': 'package-private', 'return_type': ' list< order>', 'parameters': [' string email'], 'source_span': {'start_line': 14, 'start_column': 5, 'end_line': 14, 'end_column': 51}, 'parent_class': ' order repository', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [], 'num_method_calls': 0}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'findByDateRange\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT o FROM Order o WHERE o.createdAt BETWEEN :from AND :to\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'List<Order>\\', \\'parameters\\': [\\'LocalDateTime from\\', \\'LocalDateTime to\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 17, \\'end_column\\': 71}, \\'parent_class\\': \\'OrderRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'OrderRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderRepository.java', 'description': {'name': '{\\'name\\': \\'findByDateRange\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT o FROM Order o WHERE o.createdAt BETWEEN :from AND :to\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'List<Order>\\', \\'parameters\\': [\\'LocalDateTime from\\', \\'LocalDateTime to\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 17, \\'end_column\\': 71}, \\'parent_class\\': \\'OrderRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'find by date range\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order repository.java\\', \\'annotations\\': [\\' query\\'], \\'annotations_raw\\': [\\'@ query(\" s e l e c t o  f r o m  order o  w h e r e o.created at  b e t w e e n :from  a n d :to\")\\'], \\'line\\': 16, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' order repository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\' list< order>\\', \\'parameters\\': [\\' local date time from\\', \\' local date time to\\'], \\'source_span\\': {\\'start_line\\': 16, \\'start_column\\': 5, \\'end_line\\': 17, \\'end_column\\': 71}, \\'parent_class\\': \\' order repository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': '{\\'name\\': \\'countByStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT COUNT(o) FROM Order o WHERE o.status = :status\")\\'], \\'line\\': 19, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'long\\', \\'parameters\\': [\\'Order.Status status\\'], \\'source_span\\': {\\'start_line\\': 19, \\'start_column\\': 5, \\'end_line\\': 20, \\'end_column\\': 45}, \\'parent_class\\': \\'OrderRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'parent_class': 'OrderRepository', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderRepository.java', 'description': {'name': '{\\'name\\': \\'countByStatus\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderRepository.java\\', \\'annotations\\': [\\'Query\\'], \\'annotations_raw\\': [\\'@Query(\"SELECT COUNT(o) FROM Order o WHERE o.status = :status\")\\'], \\'line\\': 19, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\'OrderRepository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'long\\', \\'parameters\\': [\\'Order.Status status\\'], \\'source_span\\': {\\'start_line\\': 19, \\'start_column\\': 5, \\'end_line\\': 20, \\'end_column\\': 45}, \\'parent_class\\': \\'OrderRepository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}', 'summary': 'Este método realiza {\\'name\\': \\'count by status\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order repository.java\\', \\'annotations\\': [\\' query\\'], \\'annotations_raw\\': [\\'@ query(\" s e l e c t  c o u n t(o)  f r o m  order o  w h e r e o.status = :status\")\\'], \\'line\\': 19, \\'package\\': \\'com.example.full.orders\\', \\'module\\': \\' order repository\\', \\'visibility\\': \\'package-private\\', \\'return_type\\': \\'long\\', \\'parameters\\': [\\' order. status status\\'], \\'source_span\\': {\\'start_line\\': 19, \\'start_column\\': 5, \\'end_line\\': 20, \\'end_column\\': 45}, \\'parent_class\\': \\' order repository\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [], \\'num_method_calls\\': 0}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderRepository",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
          "line": 10
        },
        "summary": "OrderRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia."
      }
    ],
    "services": [
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
        "importance_score": null,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': '{\\'name\\': \\'getDashboardStats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java\\', \\'annotations\\': [\\'Cacheable\\'], \\'annotations_raw\\': [\\'@Cacheable(\"admin-stats\")\\'], \\'line\\': 29, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminService\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'Map<String, Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 29, \\'start_column\\': 5, \\'end_line\\': 38, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminService\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getStats\\', \\'getSummary\\', \\'of\\', \\'count\\'], \\'num_method_calls\\': 4}', 'parent_class': 'AdminService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminService.java', 'description': {'name': '{\\'name\\': \\'getDashboardStats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java\\', \\'annotations\\': [\\'Cacheable\\'], \\'annotations_raw\\': [\\'@Cacheable(\"admin-stats\")\\'], \\'line\\': 29, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\'AdminService\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\'Map<String, Object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 29, \\'start_column\\': 5, \\'end_line\\': 38, \\'end_column\\': 6}, \\'parent_class\\': \\'AdminService\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\': False, \\'is_critical\\': False}, \\'purity\\': {\\'is_pure\\': True, \\'is_read_only\\': True, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'getStats\\', \\'getSummary\\', \\'of\\', \\'count\\'], \\'num_method_calls\\': 4}', 'summary': 'Este método realiza {\\'name\\': \\'get dashboard stats\\', \\'file\\': \\'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin service.java\\', \\'annotations\\': [\\' cacheable\\'], \\'annotations_raw\\': [\\'@ cacheable(\"admin-stats\")\\'], \\'line\\': 29, \\'package\\': \\'com.example.full.admin\\', \\'module\\': \\' admin service\\', \\'visibility\\': \\'public\\', \\'return_type\\': \\' map< string,  object>\\', \\'parameters\\': [], \\'source_span\\': {\\'start_line\\': 29, \\'start_column\\': 5, \\'end_line\\': 38, \\'end_column\\': 6}, \\'parent_class\\': \\' admin service\\', \\'complexity\\': {\\'cyclomatic_complexity\\': 1, \\'cognitive_complexity\\': 0, \\'nesting_depth\\': 0, \\'decision_points\\': 0, \\'risk_level\\': \\'low\\', \\'is_complex\\':  false, \\'is_critical\\':  false}, \\'purity\\': {\\'is_pure\\':  true, \\'is_read_only\\':  true, \\'purity_level\\': \\'pure\\', \\'num_side_effects\\': 0}, \\'side_effects\\': [], \\'method_calls\\': [\\'get stats\\', \\'get summary\\', \\'of\\', \\'count\\'], \\'num_method_calls\\': 4}.', 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSystemHealth', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.admin', 'module': 'AdminService', 'visibility': 'public', 'return_type': 'Map<String, Object>', 'parameters': [], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': 'AdminService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['getRuntime', 'totalMemory', 'freeMemory', 'of', 'maxMemory', 'availableProcessors'], 'num_method_calls': 6}\", 'parent_class': 'AdminService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminService.java', 'description': {'name': \"{'name': 'getSystemHealth', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.admin', 'module': 'AdminService', 'visibility': 'public', 'return_type': 'Map<String, Object>', 'parameters': [], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': 'AdminService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['getRuntime', 'totalMemory', 'freeMemory', 'of', 'maxMemory', 'availableProcessors'], 'num_method_calls': 6}\", 'summary': \"Este método realiza {'name': 'get system health', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin service.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.admin', 'module': ' admin service', 'visibility': 'public', 'return_type': ' map< string,  object>', 'parameters': [], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': ' admin service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['get runtime', 'total memory', 'free memory', 'of', 'max memory', 'available processors'], 'num_method_calls': 6}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getAuditLog', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.admin', 'module': 'AdminService', 'visibility': 'public', 'return_type': 'Object', 'parameters': ['int limit'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 53, 'end_column': 6}, 'parent_class': 'AdminService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['getRecent'], 'num_method_calls': 1}\", 'parent_class': 'AdminService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\admin\\\\AdminService.java', 'description': {'name': \"{'name': 'getAuditLog', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\AdminService.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.admin', 'module': 'AdminService', 'visibility': 'public', 'return_type': 'Object', 'parameters': ['int limit'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 53, 'end_column': 6}, 'parent_class': 'AdminService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['getRecent'], 'num_method_calls': 1}\", 'summary': \"Este método realiza {'name': 'get audit log', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\admin\\\\\\\\ admin service.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.admin', 'module': ' admin service', 'visibility': 'public', 'return_type': ' object', 'parameters': ['int limit'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 53, 'end_column': 6}, 'parent_class': ' admin service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['get recent'], 'num_method_calls': 1}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AdminService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
          "line": 15
        },
        "summary": "AdminService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
        "importance_score": null,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'login', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 23, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'AuthResponse', 'parameters': ['LoginRequest request'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 28, 'target': None}], 'method_calls': ['findByEmail', 'getEmail', 'orElseThrow', 'AuthException', 'matches', 'getPassword', 'getPasswordHash', 'setLastLogin', 'now', 'save', 'generate', 'getId', 'getRole', 'AuthResponse'], 'num_method_calls': 14}\", 'parent_class': 'AuthService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthService.java', 'description': {'name': \"{'name': 'login', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 23, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'AuthResponse', 'parameters': ['LoginRequest request'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 28, 'target': None}], 'method_calls': ['findByEmail', 'getEmail', 'orElseThrow', 'AuthException', 'matches', 'getPassword', 'getPasswordHash', 'setLastLogin', 'now', 'save', 'generate', 'getId', 'getRole', 'AuthResponse'], 'num_method_calls': 14}\", 'summary': \"Este método realiza {'name': 'login', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 23, 'package': 'com.example.full.auth', 'module': ' auth service', 'visibility': 'public', 'return_type': ' auth response', 'parameters': [' login request request'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': ' auth service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 28, 'target':  none}], 'method_calls': ['find by email', 'get email', 'or else throw', ' auth exception', 'matches', 'get password', 'get password hash', 'set last login', 'now', 'save', 'generate', 'get id', 'get role', ' auth response'], 'num_method_calls': 14}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'register', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 36, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'AuthResponse', 'parameters': ['RegisterRequest request'], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 39, 'target': None}], 'method_calls': ['existsByEmail', 'getEmail', 'AuthException', 'Account', 'encode', 'getPassword', 'save', 'generate', 'getId', 'getRole', 'AuthResponse'], 'num_method_calls': 11}\", 'parent_class': 'AuthService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthService.java', 'description': {'name': \"{'name': 'register', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 36, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'AuthResponse', 'parameters': ['RegisterRequest request'], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 39, 'target': None}], 'method_calls': ['existsByEmail', 'getEmail', 'AuthException', 'Account', 'encode', 'getPassword', 'save', 'generate', 'getId', 'getRole', 'AuthResponse'], 'num_method_calls': 11}\", 'summary': \"Este método realiza {'name': 'register', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 36, 'package': 'com.example.full.auth', 'module': ' auth service', 'visibility': 'public', 'return_type': ' auth response', 'parameters': [' register request request'], 'source_span': {'start_line': 36, 'start_column': 5, 'end_line': 49, 'end_column': 6}, 'parent_class': ' auth service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 39, 'target':  none}], 'method_calls': ['exists by email', 'get email', ' auth exception', ' account', 'encode', 'get password', 'save', 'generate', 'get id', 'get role', ' auth response'], 'num_method_calls': 11}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'validateToken', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'Optional<AccountDTO>', 'parameters': ['String token'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 55, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['validate', 'flatMap', 'findById', 'parseLong', 'getSubject', 'map'], 'num_method_calls': 6}\", 'parent_class': 'AuthService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthService.java', 'description': {'name': \"{'name': 'validateToken', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'Optional<AccountDTO>', 'parameters': ['String token'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 55, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['validate', 'flatMap', 'findById', 'parseLong', 'getSubject', 'map'], 'num_method_calls': 6}\", 'summary': \"Este método realiza {'name': 'validate token', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth service.java', 'annotations': [], 'annotations_raw': [], 'line': 51, 'package': 'com.example.full.auth', 'module': ' auth service', 'visibility': 'public', 'return_type': ' optional< account d t o>', 'parameters': [' string token'], 'source_span': {'start_line': 51, 'start_column': 5, 'end_line': 55, 'end_column': 6}, 'parent_class': ' auth service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['validate', 'flat map', 'find by id', 'parse long', 'get subject', 'map'], 'num_method_calls': 6}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'changePassword', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 57, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long accountId', 'String oldPassword', 'String newPassword'], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 66, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 62, 'target': None}], 'method_calls': ['findById', 'orElseThrow', 'AuthException', 'matches', 'getPasswordHash', 'setPasswordHash', 'encode', 'save'], 'num_method_calls': 8}\", 'parent_class': 'AuthService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\AuthService.java', 'description': {'name': \"{'name': 'changePassword', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\AuthService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 57, 'package': 'com.example.full.auth', 'module': 'AuthService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long accountId', 'String oldPassword', 'String newPassword'], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 66, 'end_column': 6}, 'parent_class': 'AuthService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 62, 'target': None}], 'method_calls': ['findById', 'orElseThrow', 'AuthException', 'matches', 'getPasswordHash', 'setPasswordHash', 'encode', 'save'], 'num_method_calls': 8}\", 'summary': \"Este método realiza {'name': 'change password', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ auth service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 57, 'package': 'com.example.full.auth', 'module': ' auth service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' long account id', ' string old password', ' string new password'], 'source_span': {'start_line': 57, 'start_column': 5, 'end_line': 66, 'end_column': 6}, 'parent_class': ' auth service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 62, 'target':  none}], 'method_calls': ['find by id', 'or else throw', ' auth exception', 'matches', 'get password hash', 'set password hash', 'encode', 'save'], 'num_method_calls': 8}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Modifica registros existentes (UPDATE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AuthService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
          "line": 10
        },
        "summary": "AuthService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
        "importance_score": null,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'generate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\TokenService.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.auth', 'module': 'TokenService', 'visibility': 'public', 'return_type': 'String', 'parameters': ['Long userId', 'String role'], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': 'TokenService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['builder', 'setSubject', 'valueOf', 'claim', 'setIssuedAt', 'Date', 'setExpiration', 'currentTimeMillis', 'signWith', 'compact'], 'num_method_calls': 10}\", 'parent_class': 'TokenService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\TokenService.java', 'description': {'name': \"{'name': 'generate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\TokenService.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.auth', 'module': 'TokenService', 'visibility': 'public', 'return_type': 'String', 'parameters': ['Long userId', 'String role'], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': 'TokenService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['builder', 'setSubject', 'valueOf', 'claim', 'setIssuedAt', 'Date', 'setExpiration', 'currentTimeMillis', 'signWith', 'compact'], 'num_method_calls': 10}\", 'summary': \"Este método realiza {'name': 'generate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ token service.java', 'annotations': [], 'annotations_raw': [], 'line': 16, 'package': 'com.example.full.auth', 'module': ' token service', 'visibility': 'public', 'return_type': ' string', 'parameters': [' long user id', ' string role'], 'source_span': {'start_line': 16, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': ' token service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['builder', 'set subject', 'value of', 'claim', 'set issued at', ' date', 'set expiration', 'current time millis', 'sign with', 'compact'], 'num_method_calls': 10}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'validate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\TokenService.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.auth', 'module': 'TokenService', 'visibility': 'public', 'return_type': 'Optional<Claims>', 'parameters': ['String token'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 37, 'end_column': 6}, 'parent_class': 'TokenService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parserBuilder', 'setSigningKey', 'build', 'parseClaimsJws', 'getBody', 'of', 'empty'], 'num_method_calls': 7}\", 'parent_class': 'TokenService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\auth\\\\TokenService.java', 'description': {'name': \"{'name': 'validate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\TokenService.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.auth', 'module': 'TokenService', 'visibility': 'public', 'return_type': 'Optional<Claims>', 'parameters': ['String token'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 37, 'end_column': 6}, 'parent_class': 'TokenService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parserBuilder', 'setSigningKey', 'build', 'parseClaimsJws', 'getBody', 'of', 'empty'], 'num_method_calls': 7}\", 'summary': \"Este método realiza {'name': 'validate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\auth\\\\\\\\ token service.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.auth', 'module': ' token service', 'visibility': 'public', 'return_type': ' optional< claims>', 'parameters': [' string token'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 37, 'end_column': 6}, 'parent_class': ' token service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['parser builder', 'set signing key', 'build', 'parse claims jws', 'get body', 'of', 'empty'], 'num_method_calls': 7}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "TokenService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
          "line": 10
        },
        "summary": "TokenService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
        "importance_score": null,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'getCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['opsForList', 'range', 'buildCartDTO', 'emptyList'], 'num_method_calls': 4}\", 'parent_class': 'CartService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartService.java', 'description': {'name': \"{'name': 'getCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['opsForList', 'range', 'buildCartDTO', 'emptyList'], 'num_method_calls': 4}\", 'summary': \"Este método realiza {'name': 'get cart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart service.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.cart', 'module': ' cart service', 'visibility': 'public', 'return_type': ' cart d t o', 'parameters': [' long user id'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': ' cart service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['ops for list', 'range', 'build cart d t o', 'empty list'], 'num_method_calls': 4}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'addItem', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId', 'Long productId', 'int quantity'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 54, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 4, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 3, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'orElseThrow', 'IllegalArgumentException', 'opsForList', 'range', 'stream', 'filter', 'productId', 'equals', 'findFirst', 'isPresent', 'map', 'CartItem', 'name', 'price', 'quantity', 'collect', 'toList', 'add', 'getName', 'getPrice', 'delete', 'rightPushAll', 'expire', 'buildCartDTO'], 'num_method_calls': 25}\", 'parent_class': 'CartService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartService.java', 'description': {'name': \"{'name': 'addItem', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId', 'Long productId', 'int quantity'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 54, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 4, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 3, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'orElseThrow', 'IllegalArgumentException', 'opsForList', 'range', 'stream', 'filter', 'productId', 'equals', 'findFirst', 'isPresent', 'map', 'CartItem', 'name', 'price', 'quantity', 'collect', 'toList', 'add', 'getName', 'getPrice', 'delete', 'rightPushAll', 'expire', 'buildCartDTO'], 'num_method_calls': 25}\", 'summary': \"Este método realiza {'name': 'add item', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart service.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.cart', 'module': ' cart service', 'visibility': 'public', 'return_type': ' cart d t o', 'parameters': [' long user id', ' long product id', 'int quantity'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 54, 'end_column': 6}, 'parent_class': ' cart service', 'complexity': {'cyclomatic_complexity': 4, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 3, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'or else throw', ' illegal argument exception', 'ops for list', 'range', 'stream', 'filter', 'product id', 'equals', 'find first', 'is present', 'map', ' cart item', 'name', 'price', 'quantity', 'collect', 'to list', 'add', 'get name', 'get price', 'delete', 'right push all', 'expire', 'build cart d t o'], 'num_method_calls': 25}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'removeItem', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId', 'Long productId'], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 67, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['opsForList', 'range', 'buildCartDTO', 'emptyList', 'stream', 'filter', 'productId', 'equals', 'collect', 'toList', 'delete', 'isEmpty', 'rightPushAll', 'expire'], 'num_method_calls': 14}\", 'parent_class': 'CartService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartService.java', 'description': {'name': \"{'name': 'removeItem', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'CartDTO', 'parameters': ['Long userId', 'Long productId'], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 67, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['opsForList', 'range', 'buildCartDTO', 'emptyList', 'stream', 'filter', 'productId', 'equals', 'collect', 'toList', 'delete', 'isEmpty', 'rightPushAll', 'expire'], 'num_method_calls': 14}\", 'summary': \"Este método realiza {'name': 'remove item', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart service.java', 'annotations': [], 'annotations_raw': [], 'line': 56, 'package': 'com.example.full.cart', 'module': ' cart service', 'visibility': 'public', 'return_type': ' cart d t o', 'parameters': [' long user id', ' long product id'], 'source_span': {'start_line': 56, 'start_column': 5, 'end_line': 67, 'end_column': 6}, 'parent_class': ' cart service', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['ops for list', 'range', 'build cart d t o', 'empty list', 'stream', 'filter', 'product id', 'equals', 'collect', 'to list', 'delete', 'is empty', 'right push all', 'expire'], 'num_method_calls': 14}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'clearCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long userId'], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 71, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['delete'], 'num_method_calls': 1}\", 'parent_class': 'CartService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartService.java', 'description': {'name': \"{'name': 'clearCart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long userId'], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 71, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['delete'], 'num_method_calls': 1}\", 'summary': \"Este método realiza {'name': 'clear cart', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart service.java', 'annotations': [], 'annotations_raw': [], 'line': 69, 'package': 'com.example.full.cart', 'module': ' cart service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' long user id'], 'source_span': {'start_line': 69, 'start_column': 5, 'end_line': 71, 'end_column': 6}, 'parent_class': ' cart service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['delete'], 'num_method_calls': 1}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Elimina datos de la base de datos (DELETE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'buildCartDTO', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 73, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'private', 'return_type': 'CartDTO', 'parameters': ['List<CartItem> items'], 'source_span': {'start_line': 73, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['stream', 'map', 'price', 'multiply', 'valueOf', 'quantity', 'reduce', 'mapToInt', 'sum', 'CartDTO'], 'num_method_calls': 10}\", 'parent_class': 'CartService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\cart\\\\CartService.java', 'description': {'name': \"{'name': 'buildCartDTO', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\CartService.java', 'annotations': [], 'annotations_raw': [], 'line': 73, 'package': 'com.example.full.cart', 'module': 'CartService', 'visibility': 'private', 'return_type': 'CartDTO', 'parameters': ['List<CartItem> items'], 'source_span': {'start_line': 73, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': 'CartService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['stream', 'map', 'price', 'multiply', 'valueOf', 'quantity', 'reduce', 'mapToInt', 'sum', 'CartDTO'], 'num_method_calls': 10}\", 'summary': \"Este método realiza {'name': 'build cart d t o', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\cart\\\\\\\\ cart service.java', 'annotations': [], 'annotations_raw': [], 'line': 73, 'package': 'com.example.full.cart', 'module': ' cart service', 'visibility': 'private', 'return_type': ' cart d t o', 'parameters': [' list< cart item> items'], 'source_span': {'start_line': 73, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': ' cart service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['stream', 'map', 'price', 'multiply', 'value of', 'quantity', 'reduce', 'map to int', 'sum', ' cart d t o'], 'num_method_calls': 10}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "CartService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
          "line": 15
        },
        "summary": "CartService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
        "importance_score": null,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findAll', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': [], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByActiveTrueAndStockGreaterThan', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'findAll', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': [], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByActiveTrueAndStockGreaterThan', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'find all', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' list< product d t o>', 'parameters': [], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 24, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by active true and stock greater than', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findById', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['Long id'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 28, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map'], 'num_method_calls': 2}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'findById', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['Long id'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 28, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'find by id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 26, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' optional< product d t o>', 'parameters': [' long id'], 'source_span': {'start_line': 26, 'start_column': 5, 'end_line': 28, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'map'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'findBySku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 30, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['String sku'], 'source_span': {'start_line': 30, 'start_column': 5, 'end_line': 32, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findBySku', 'map'], 'num_method_calls': 2}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'findBySku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 30, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['String sku'], 'source_span': {'start_line': 30, 'start_column': 5, 'end_line': 32, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findBySku', 'map'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'find by sku', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 30, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' optional< product d t o>', 'parameters': [' string sku'], 'source_span': {'start_line': 30, 'start_column': 5, 'end_line': 32, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by sku', 'map'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'search', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 34, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': ['String query'], 'source_span': {'start_line': 34, 'start_column': 5, 'end_line': 36, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['search', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'search', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 34, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': ['String query'], 'source_span': {'start_line': 34, 'start_column': 5, 'end_line': 36, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['search', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'search', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 34, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' list< product d t o>', 'parameters': [' string query'], 'source_span': {'start_line': 34, 'start_column': 5, 'end_line': 36, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['search', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'findByCategory', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': ['Long categoryId'], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByCategoryIdAndActiveTrue', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'findByCategory', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<ProductDTO>', 'parameters': ['Long categoryId'], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByCategoryIdAndActiveTrue', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'find by category', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 38, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' list< product d t o>', 'parameters': [' long category id'], 'source_span': {'start_line': 38, 'start_column': 5, 'end_line': 41, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by category id and active true', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findAllCategories', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<CategoryDTO>', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 45, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findAll', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'findAllCategories', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'List<CategoryDTO>', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 45, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findAll', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'find all categories', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 43, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' list< category d t o>', 'parameters': [], 'source_span': {'start_line': 43, 'start_column': 5, 'end_line': 45, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find all', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'create', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 47, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'ProductDTO', 'parameters': ['ProductDTO dto'], 'source_span': {'start_line': 47, 'start_column': 5, 'end_line': 59, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'getCategoryId', 'orElseThrow', 'IllegalArgumentException', 'Product', 'setSku', 'getSku', 'setName', 'getName', 'setDescription', 'getDescription', 'setPrice', 'getPrice', 'setStock', 'getStock', 'setCategory', 'from', 'save'], 'num_method_calls': 18}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'create', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 47, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'ProductDTO', 'parameters': ['ProductDTO dto'], 'source_span': {'start_line': 47, 'start_column': 5, 'end_line': 59, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'getCategoryId', 'orElseThrow', 'IllegalArgumentException', 'Product', 'setSku', 'getSku', 'setName', 'getName', 'setDescription', 'getDescription', 'setPrice', 'getPrice', 'setStock', 'getStock', 'setCategory', 'from', 'save'], 'num_method_calls': 18}\", 'summary': \"Este método realiza {'name': 'create', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 47, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' product d t o', 'parameters': [' product d t o dto'], 'source_span': {'start_line': 47, 'start_column': 5, 'end_line': 59, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 0, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'get category id', 'or else throw', ' illegal argument exception', ' product', 'set sku', 'get sku', 'set name', 'get name', 'set description', 'get description', 'set price', 'get price', 'set stock', 'get stock', 'set category', 'from', 'save'], 'num_method_calls': 18}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'update', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 61, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['Long id', 'ProductDTO dto'], 'source_span': {'start_line': 61, 'start_column': 5, 'end_line': 70, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'getName', 'setName', 'getDescription', 'setDescription', 'getPrice', 'setPrice', 'getStock', 'setStock', 'from', 'save'], 'num_method_calls': 12}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'update', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 61, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'Optional<ProductDTO>', 'parameters': ['Long id', 'ProductDTO dto'], 'source_span': {'start_line': 61, 'start_column': 5, 'end_line': 70, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'getName', 'setName', 'getDescription', 'setDescription', 'getPrice', 'setPrice', 'getStock', 'setStock', 'from', 'save'], 'num_method_calls': 12}\", 'summary': \"Este método realiza {'name': 'update', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 61, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': ' optional< product d t o>', 'parameters': [' long id', ' product d t o dto'], 'source_span': {'start_line': 61, 'start_column': 5, 'end_line': 70, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'map', 'get name', 'set name', 'get description', 'set description', 'get price', 'set price', 'get stock', 'set stock', 'from', 'save'], 'num_method_calls': 12}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Modifica registros existentes (UPDATE)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'deactivate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 72, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'boolean', 'parameters': ['Long id'], 'source_span': {'start_line': 72, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'setActive', 'save', 'orElse'], 'num_method_calls': 5}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'deactivate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 72, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'boolean', 'parameters': ['Long id'], 'source_span': {'start_line': 72, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'setActive', 'save', 'orElse'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'deactivate', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 72, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [' long id'], 'source_span': {'start_line': 72, 'start_column': 5, 'end_line': 79, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'map', 'set active', 'save', 'or else'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getSummary', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 81, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'java.util.Map<String, Object>', 'parameters': [], 'source_span': {'start_line': 81, 'start_column': 5, 'end_line': 86, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['count', 'findByActiveTrueAndStockGreaterThan', 'size', 'of'], 'num_method_calls': 4}\", 'parent_class': 'CatalogService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\catalog\\\\CatalogService.java', 'description': {'name': \"{'name': 'getSummary', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\CatalogService.java', 'annotations': [], 'annotations_raw': [], 'line': 81, 'package': 'com.example.full.catalog', 'module': 'CatalogService', 'visibility': 'public', 'return_type': 'java.util.Map<String, Object>', 'parameters': [], 'source_span': {'start_line': 81, 'start_column': 5, 'end_line': 86, 'end_column': 6}, 'parent_class': 'CatalogService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['count', 'findByActiveTrueAndStockGreaterThan', 'size', 'of'], 'num_method_calls': 4}\", 'summary': \"Este método realiza {'name': 'get summary', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\catalog\\\\\\\\ catalog service.java', 'annotations': [], 'annotations_raw': [], 'line': 81, 'package': 'com.example.full.catalog', 'module': ' catalog service', 'visibility': 'public', 'return_type': 'java.util. map< string,  object>', 'parameters': [], 'source_span': {'start_line': 81, 'start_column': 5, 'end_line': 86, 'end_column': 6}, 'parent_class': ' catalog service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['count', 'find by active true and stock greater than', 'size', 'of'], 'num_method_calls': 4}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "CatalogService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
          "line": 10
        },
        "summary": "CatalogService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
        "importance_score": null,
        "kind": "services",
        "line": 16,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'findByAccount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['Long accountId'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByAccountId', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'findByAccount', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['Long accountId'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByAccountId', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'find by account', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' list< order d t o>', 'parameters': [' long account id'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by account id', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findById', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map'], 'num_method_calls': 2}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'findById', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'find by id', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' optional< order d t o>', 'parameters': [' long id'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'map'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'findByStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['String status'], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 47, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByStatus', 'valueOf', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 6}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'findByStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'List<OrderDTO>', 'parameters': ['String status'], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 47, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findByStatus', 'valueOf', 'stream', 'map', 'collect', 'toList'], 'num_method_calls': 6}\", 'summary': \"Este método realiza {'name': 'find by status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [], 'annotations_raw': [], 'line': 44, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' list< order d t o>', 'parameters': [' string status'], 'source_span': {'start_line': 44, 'start_column': 5, 'end_line': 47, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by status', 'value of', 'stream', 'map', 'collect', 'to list'], 'num_method_calls': 6}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'checkout', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 49, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'OrderDTO', 'parameters': ['CheckoutRequest req', 'Long accountId', 'String email'], 'source_span': {'start_line': 49, 'start_column': 5, 'end_line': 94, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 53, 'target': None}], 'method_calls': ['getCart', 'items', 'isEmpty', 'IllegalStateException', 'Order', 'setAccountId', 'setCustomerEmail', 'setShippingAddress', 'getShippingAddress', 'OrderLine', 'setOrder', 'setProductId', 'productId', 'setProductName', 'name', 'setQuantity', 'quantity', 'setUnitPrice', 'price', 'getLines', 'add', 'getLineTotal', 'multiply', 'valueOf', 'compareTo', 'setSubtotal', 'setTaxAmount', 'setShippingCost', 'setTotal', 'save', 'record', 'getId', 'processPayment', 'getTotal', 'getPaymentToken', 'setStatus', 'setPaidAt', 'now', 'clearCart', 'sendOrderConfirmation', 'from'], 'num_method_calls': 41}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'checkout', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 49, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'OrderDTO', 'parameters': ['CheckoutRequest req', 'Long accountId', 'String email'], 'source_span': {'start_line': 49, 'start_column': 5, 'end_line': 94, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 53, 'target': None}], 'method_calls': ['getCart', 'items', 'isEmpty', 'IllegalStateException', 'Order', 'setAccountId', 'setCustomerEmail', 'setShippingAddress', 'getShippingAddress', 'OrderLine', 'setOrder', 'setProductId', 'productId', 'setProductName', 'name', 'setQuantity', 'quantity', 'setUnitPrice', 'price', 'getLines', 'add', 'getLineTotal', 'multiply', 'valueOf', 'compareTo', 'setSubtotal', 'setTaxAmount', 'setShippingCost', 'setTotal', 'save', 'record', 'getId', 'processPayment', 'getTotal', 'getPaymentToken', 'setStatus', 'setPaidAt', 'now', 'clearCart', 'sendOrderConfirmation', 'from'], 'num_method_calls': 41}\", 'summary': \"Este método realiza {'name': 'checkout', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 49, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' order d t o', 'parameters': [' checkout request req', ' long account id', ' string email'], 'source_span': {'start_line': 49, 'start_column': 5, 'end_line': 94, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 4, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 53, 'target':  none}], 'method_calls': ['get cart', 'items', 'is empty', ' illegal state exception', ' order', 'set account id', 'set customer email', 'set shipping address', 'get shipping address', ' order line', 'set order', 'set product id', 'product id', 'set product name', 'name', 'set quantity', 'quantity', 'set unit price', 'price', 'get lines', 'add', 'get line total', 'multiply', 'value of', 'compare to', 'set subtotal', 'set tax amount', 'set shipping cost', 'set total', 'save', 'record', 'get id', 'process payment', 'get total', 'get payment token', 'set status', 'set paid at', 'now', 'clear cart', 'send order confirmation', 'from'], 'num_method_calls': 41}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'cancel', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 96, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id', 'Long accountId'], 'source_span': {'start_line': 96, 'start_column': 5, 'end_line': 114, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 5, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 2}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 100, 'target': None}, {'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 103, 'target': None}], 'method_calls': ['findById', 'map', 'getAccountId', 'equals', 'SecurityException', 'getStatus', 'IllegalStateException', 'setStatus', 'save', 'refund', 'getId', 'getTotal', 'sendOrderCancellation', 'getCustomerEmail', 'record', 'from'], 'num_method_calls': 16}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'cancel', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 96, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id', 'Long accountId'], 'source_span': {'start_line': 96, 'start_column': 5, 'end_line': 114, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 5, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 2}, 'side_effects': [{'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 100, 'target': None}, {'type': 'exception_throw', 'description': 'Lanza una excepción', 'line': 103, 'target': None}], 'method_calls': ['findById', 'map', 'getAccountId', 'equals', 'SecurityException', 'getStatus', 'IllegalStateException', 'setStatus', 'save', 'refund', 'getId', 'getTotal', 'sendOrderCancellation', 'getCustomerEmail', 'record', 'from'], 'num_method_calls': 16}\", 'summary': \"Este método realiza {'name': 'cancel', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 96, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' optional< order d t o>', 'parameters': [' long id', ' long account id'], 'source_span': {'start_line': 96, 'start_column': 5, 'end_line': 114, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 5, 'cognitive_complexity': 5, 'nesting_depth': 1, 'decision_points': 4, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 2}, 'side_effects': [{'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 100, 'target':  none}, {'type': 'exception_throw', 'description': ' lanza una excepción', 'line': 103, 'target':  none}], 'method_calls': ['find by id', 'map', 'get account id', 'equals', ' security exception', 'get status', ' illegal state exception', 'set status', 'save', 'refund', 'get id', 'get total', 'send order cancellation', 'get customer email', 'record', 'from'], 'num_method_calls': 16}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'updateStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 116, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id', 'String newStatus'], 'source_span': {'start_line': 116, 'start_column': 5, 'end_line': 126, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'setStatus', 'valueOf', 'save', 'name', 'equals', 'sendShipmentNotification', 'getCustomerEmail', 'getId', 'getTrackingNumber', 'from'], 'num_method_calls': 12}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'updateStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': ['Transactional'], 'annotations_raw': ['@Transactional'], 'line': 116, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'Optional<OrderDTO>', 'parameters': ['Long id', 'String newStatus'], 'source_span': {'start_line': 116, 'start_column': 5, 'end_line': 126, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['findById', 'map', 'setStatus', 'valueOf', 'save', 'name', 'equals', 'sendShipmentNotification', 'getCustomerEmail', 'getId', 'getTrackingNumber', 'from'], 'num_method_calls': 12}\", 'summary': \"Este método realiza {'name': 'update status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [' transactional'], 'annotations_raw': ['@ transactional'], 'line': 116, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' optional< order d t o>', 'parameters': [' long id', ' string new status'], 'source_span': {'start_line': 116, 'start_column': 5, 'end_line': 126, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 2, 'cognitive_complexity': 1, 'nesting_depth': 1, 'decision_points': 1, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['find by id', 'map', 'set status', 'value of', 'save', 'name', 'equals', 'send shipment notification', 'get customer email', 'get id', 'get tracking number', 'from'], 'num_method_calls': 12}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Modifica el estado de la base de datos (INSERT)', 'Modifica registros existentes (UPDATE)', 'Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'getStats', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 128, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'OrderStatsDTO', 'parameters': [], 'source_span': {'start_line': 128, 'start_column': 5, 'end_line': 135, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['countByStatus', 'count', 'OrderStatsDTO'], 'num_method_calls': 3}\", 'parent_class': 'OrderService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\orders\\\\OrderService.java', 'description': {'name': \"{'name': 'getStats', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\OrderService.java', 'annotations': [], 'annotations_raw': [], 'line': 128, 'package': 'com.example.full.orders', 'module': 'OrderService', 'visibility': 'public', 'return_type': 'OrderStatsDTO', 'parameters': [], 'source_span': {'start_line': 128, 'start_column': 5, 'end_line': 135, 'end_column': 6}, 'parent_class': 'OrderService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['countByStatus', 'count', 'OrderStatsDTO'], 'num_method_calls': 3}\", 'summary': \"Este método realiza {'name': 'get stats', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\orders\\\\\\\\ order service.java', 'annotations': [], 'annotations_raw': [], 'line': 128, 'package': 'com.example.full.orders', 'module': ' order service', 'visibility': 'public', 'return_type': ' order stats d t o', 'parameters': [], 'source_span': {'start_line': 128, 'start_column': 5, 'end_line': 135, 'end_column': 6}, 'parent_class': ' order service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['count by status', 'count', ' order stats d t o'], 'num_method_calls': 3}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}"
        ],
        "name": "OrderService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
          "line": 16
        },
        "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
        "importance_score": null,
        "kind": "services",
        "line": 13,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'processPayment', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 23, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'boolean', 'parameters': ['Long orderId', 'BigDecimal amount', 'String paymentToken'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['isBlank', 'info', 'format', 'record'], 'num_method_calls': 4}\", 'parent_class': 'PaymentService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentService.java', 'description': {'name': \"{'name': 'processPayment', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 23, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'boolean', 'parameters': ['Long orderId', 'BigDecimal amount', 'String paymentToken'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['isBlank', 'info', 'format', 'record'], 'num_method_calls': 4}\", 'summary': \"Este método realiza {'name': 'process payment', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment service.java', 'annotations': [], 'annotations_raw': [], 'line': 23, 'package': 'com.example.full.payment', 'module': ' payment service', 'visibility': 'public', 'return_type': 'boolean', 'parameters': [' long order id', ' big decimal amount', ' string payment token'], 'source_span': {'start_line': 23, 'start_column': 5, 'end_line': 33, 'end_column': 6}, 'parent_class': ' payment service', 'complexity': {'cyclomatic_complexity': 3, 'cognitive_complexity': 2, 'nesting_depth': 1, 'decision_points': 2, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['is blank', 'info', 'format', 'record'], 'num_method_calls': 4}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'refund', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long orderId', 'BigDecimal amount'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 36, 'target': 'log'}], 'method_calls': ['info', 'format', 'record'], 'num_method_calls': 3}\", 'parent_class': 'PaymentService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentService.java', 'description': {'name': \"{'name': 'refund', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['Long orderId', 'BigDecimal amount'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 36, 'target': 'log'}], 'method_calls': ['info', 'format', 'record'], 'num_method_calls': 3}\", 'summary': \"Este método realiza {'name': 'refund', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment service.java', 'annotations': [], 'annotations_raw': [], 'line': 35, 'package': 'com.example.full.payment', 'module': ' payment service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' long order id', ' big decimal amount'], 'source_span': {'start_line': 35, 'start_column': 5, 'end_line': 38, 'end_column': 6}, 'parent_class': ' payment service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 36, 'target': 'log'}], 'method_calls': ['info', 'format', 'record'], 'num_method_calls': 3}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'PaymentStatusDTO', 'parameters': ['Long orderId'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['PaymentStatusDTO'], 'num_method_calls': 1}\", 'parent_class': 'PaymentService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\payment\\\\PaymentService.java', 'description': {'name': \"{'name': 'getStatus', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\PaymentService.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.payment', 'module': 'PaymentService', 'visibility': 'public', 'return_type': 'PaymentStatusDTO', 'parameters': ['Long orderId'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': 'PaymentService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['PaymentStatusDTO'], 'num_method_calls': 1}\", 'summary': \"Este método realiza {'name': 'get status', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\payment\\\\\\\\ payment service.java', 'annotations': [], 'annotations_raw': [], 'line': 40, 'package': 'com.example.full.payment', 'module': ' payment service', 'visibility': 'public', 'return_type': ' payment status d t o', 'parameters': [' long order id'], 'source_span': {'start_line': 40, 'start_column': 5, 'end_line': 42, 'end_column': 6}, 'parent_class': ' payment service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': [' payment status d t o'], 'num_method_calls': 1}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "PaymentService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
          "line": 13
        },
        "summary": "PaymentService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
        "importance_score": null,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'record', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String event', 'Long actorId', 'String detail'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 25, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 24, 'target': 'log'}], 'method_calls': ['AuditEntry', 'now', 'add', 'info', 'format'], 'num_method_calls': 5}\", 'parent_class': 'AuditService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\AuditService.java', 'description': {'name': \"{'name': 'record', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String event', 'Long actorId', 'String detail'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 25, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 24, 'target': 'log'}], 'method_calls': ['AuditEntry', 'now', 'add', 'info', 'format'], 'num_method_calls': 5}\", 'summary': \"Este método realiza {'name': 'record', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ audit service.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': ' audit service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string event', ' long actor id', ' string detail'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 25, 'end_column': 6}, 'parent_class': ' audit service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 24, 'target': 'log'}], 'method_calls': [' audit entry', 'now', 'add', 'info', 'format'], 'num_method_calls': 5}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'getRecent', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'List<AuditEntry>', 'parameters': ['int limit'], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 30, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['max', 'size', 'subList'], 'num_method_calls': 3}\", 'parent_class': 'AuditService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\AuditService.java', 'description': {'name': \"{'name': 'getRecent', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'List<AuditEntry>', 'parameters': ['int limit'], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 30, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['max', 'size', 'subList'], 'num_method_calls': 3}\", 'summary': \"Este método realiza {'name': 'get recent', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ audit service.java', 'annotations': [], 'annotations_raw': [], 'line': 27, 'package': 'com.example.full.shared', 'module': ' audit service', 'visibility': 'public', 'return_type': ' list< audit entry>', 'parameters': ['int limit'], 'source_span': {'start_line': 27, 'start_column': 5, 'end_line': 30, 'end_column': 6}, 'parent_class': ' audit service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['max', 'size', 'sub list'], 'num_method_calls': 3}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'count', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 32, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 32, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['size'], 'num_method_calls': 1}\", 'parent_class': 'AuditService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\AuditService.java', 'description': {'name': \"{'name': 'count', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\AuditService.java', 'annotations': [], 'annotations_raw': [], 'line': 32, 'package': 'com.example.full.shared', 'module': 'AuditService', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 32, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': 'AuditService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': True, 'is_read_only': True, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['size'], 'num_method_calls': 1}\", 'summary': \"Este método realiza {'name': 'count', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ audit service.java', 'annotations': [], 'annotations_raw': [], 'line': 32, 'package': 'com.example.full.shared', 'module': ' audit service', 'visibility': 'public', 'return_type': 'long', 'parameters': [], 'source_span': {'start_line': 32, 'start_column': 5, 'end_line': 34, 'end_column': 6}, 'parent_class': ' audit service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  true, 'is_read_only':  true, 'purity_level': 'pure', 'num_side_effects': 0}, 'side_effects': [], 'method_calls': ['size'], 'num_method_calls': 1}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Solo lectura - No modifica estado'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "AuditService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
          "line": 15
        },
        "summary": "AuditService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
      },
      {
        "confidence": null,
        "confidence_breakdown": null,
        "confidence_factors": null,
        "confidence_level": null,
        "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
        "importance_score": null,
        "kind": "services",
        "line": 12,
        "method_profiles": [],
        "method_summary": {},
        "methods": [
          "{'name': \"{'name': 'sendOrderConfirmation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 17, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId', 'BigDecimal total'], 'source_span': {'start_line': 17, 'start_column': 5, 'end_line': 19, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 18, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'parent_class': 'EmailService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\EmailService.java', 'description': {'name': \"{'name': 'sendOrderConfirmation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 17, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId', 'BigDecimal total'], 'source_span': {'start_line': 17, 'start_column': 5, 'end_line': 19, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 18, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'send order confirmation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ email service.java', 'annotations': [], 'annotations_raw': [], 'line': 17, 'package': 'com.example.full.shared', 'module': ' email service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string to', ' long order id', ' big decimal total'], 'source_span': {'start_line': 17, 'start_column': 5, 'end_line': 19, 'end_column': 6}, 'parent_class': ' email service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 18, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'sendOrderCancellation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 23, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 22, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'parent_class': 'EmailService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\EmailService.java', 'description': {'name': \"{'name': 'sendOrderCancellation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 23, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 22, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'send order cancellation', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ email service.java', 'annotations': [], 'annotations_raw': [], 'line': 21, 'package': 'com.example.full.shared', 'module': ' email service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string to', ' long order id'], 'source_span': {'start_line': 21, 'start_column': 5, 'end_line': 23, 'end_column': 6}, 'parent_class': ' email service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 22, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Nombre sugiere múltiples responsabilidades']}}",
          "{'name': \"{'name': 'sendShipmentNotification', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId', 'String tracking'], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 27, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'parent_class': 'EmailService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\EmailService.java', 'description': {'name': \"{'name': 'sendShipmentNotification', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'Long orderId', 'String tracking'], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 27, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'send shipment notification', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ email service.java', 'annotations': [], 'annotations_raw': [], 'line': 25, 'package': 'com.example.full.shared', 'module': ' email service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string to', ' long order id', ' string tracking'], 'source_span': {'start_line': 25, 'start_column': 5, 'end_line': 27, 'end_column': 6}, 'parent_class': ' email service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 26, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'sendWelcome', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'String name'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 31, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 30, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'parent_class': 'EmailService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\EmailService.java', 'description': {'name': \"{'name': 'sendWelcome', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'String name'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 31, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 30, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'send welcome', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ email service.java', 'annotations': [], 'annotations_raw': [], 'line': 29, 'package': 'com.example.full.shared', 'module': ' email service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string to', ' string name'], 'source_span': {'start_line': 29, 'start_column': 5, 'end_line': 31, 'end_column': 6}, 'parent_class': ' email service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 30, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}",
          "{'name': \"{'name': 'sendPasswordReset', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'String token'], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 35, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 34, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'parent_class': 'EmailService', 'file': 'examples\\\\spring-rest-full\\\\src\\\\main\\\\java\\\\com\\\\example\\\\full\\\\shared\\\\EmailService.java', 'description': {'name': \"{'name': 'sendPasswordReset', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\EmailService.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.shared', 'module': 'EmailService', 'visibility': 'public', 'return_type': 'void', 'parameters': ['String to', 'String token'], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 35, 'end_column': 6}, 'parent_class': 'EmailService', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex': False, 'is_critical': False}, 'purity': {'is_pure': False, 'is_read_only': True, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': 'Logging: log()', 'line': 34, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}\", 'summary': \"Este método realiza {'name': 'send password reset', 'file': 'examples\\\\\\\\spring-rest-full\\\\\\\\src\\\\\\\\main\\\\\\\\java\\\\\\\\com\\\\\\\\example\\\\\\\\full\\\\\\\\shared\\\\\\\\ email service.java', 'annotations': [], 'annotations_raw': [], 'line': 33, 'package': 'com.example.full.shared', 'module': ' email service', 'visibility': 'public', 'return_type': 'void', 'parameters': [' string to', ' string token'], 'source_span': {'start_line': 33, 'start_column': 5, 'end_line': 35, 'end_column': 6}, 'parent_class': ' email service', 'complexity': {'cyclomatic_complexity': 1, 'cognitive_complexity': 0, 'nesting_depth': 0, 'decision_points': 0, 'risk_level': 'low', 'is_complex':  false, 'is_critical':  false}, 'purity': {'is_pure':  false, 'is_read_only':  true, 'purity_level': 'read_only', 'num_side_effects': 1}, 'side_effects': [{'type': 'logging', 'description': ' logging: log()', 'line': 34, 'target': 'log'}], 'method_calls': ['info', 'format'], 'num_method_calls': 2}.\", 'purpose': 'Ejecutar lógica de negocio específica del dominio', 'dependencies_used': [], 'side_effects': ['Envía notificaciones o mensajes externos'], 'complexity_level': 'Baja - Bien estructurado', 'risks': ['Sin riesgos detectados']}}"
        ],
        "name": "EmailService",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
          "line": 12
        },
        "summary": "EmailService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte."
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
  "heavy_classes": [
    {
      "kind": "dtos",
      "method_count": 16,
      "name": "ProductDTO",
      "role": "Contrato de datos",
      "severity": "crítica",
      "smell": "god_class",
      "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
      "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "dtos",
      "method_count": 16,
      "name": "ProductDTO",
      "role": "Contrato de datos",
      "severity": "crítica",
      "smell": "god_class",
      "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
      "why_it_matters": "Tiene 16 método(s) (god class); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "services",
      "method_count": 10,
      "name": "CatalogService",
      "role": "Capa de orquestación del negocio",
      "severity": "alta",
      "smell": "fat_service",
      "summary": "CatalogService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
      "why_it_matters": "Tiene 10 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "services",
      "method_count": 7,
      "name": "OrderService",
      "role": "Capa de orquestación del negocio",
      "severity": "moderada",
      "smell": "fat_service",
      "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
      "why_it_matters": "Tiene 7 método(s) (fat service); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "controllers",
      "method_count": 7,
      "name": "CatalogController",
      "role": "Punto de entrada HTTP",
      "severity": "moderada",
      "smell": "fat_controller",
      "summary": "CatalogController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
      "why_it_matters": "Tiene 7 método(s) (fat controller); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "dtos",
      "method_count": 6,
      "name": "OrderLineDTO",
      "role": "Contrato de datos",
      "severity": "moderada",
      "smell": "heavy_class",
      "summary": "OrderLineDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
      "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "dtos",
      "method_count": 6,
      "name": "CategoryDTO",
      "role": "Contrato de datos",
      "severity": "moderada",
      "smell": "heavy_class",
      "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
      "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
    },
    {
      "kind": "dtos",
      "method_count": 6,
      "name": "CategoryDTO",
      "role": "Contrato de datos",
      "severity": "moderada",
      "smell": "heavy_class",
      "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
      "why_it_matters": "Tiene 6 método(s) (heavy class); conviene revisar si concentra demasiadas responsabilidades."
    }
  ],
  "next_steps": [
    "Abre primero REPORT.html para obtener la historia visual para humanos.",
    "Usa SUMMARY.json cuando quieras un briefing compacto o cuando otra herramienta necesite un resumen estructurado.",
    "Consulta model.json solo cuando necesites el modelo técnico completo y exhaustivo.",
    "Sigue los archivos y las líneas del inventario de entidades para verificar el comportamiento en el código."
  ],
  "overview": {
    "analysis_duration": "1.50s",
    "analysis_scope": "Análisis estático determinista de una base de código Java/Spring.",
    "build_tool": "Maven",
    "code_lines": 1481,
    "confidence": "94%",
    "frameworks": [
      "Spring Boot",
      "Spring Security"
    ],
    "java_files": 30,
    "language": "Java",
    "project_name": "spring-rest-full",
    "project_path": "examples\\spring-rest-full",
    "summary": "spring-rest-full parece una aplicación Java/Spring por capas con 6 controlador(es), 9 servicio(s), 4 repositorio(s) y 27 endpoint(s).",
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
      "detail": "Se detectaron 8 clase(s) con 6+ métodos; las más destacadas son: ProductDTO, ProductDTO, CatalogService.",
      "topic": "Clases demasiado pesadas"
    },
    {
      "detail": "Se detectaron 1 señal(es) de desalineación de contextos. Ejemplo: Existen varios contextos detectados, pero no se observan relaciones entre ellos; conviene verificar si el split real es correcto. ",
      "topic": "Contextos mal delimitados"
    },
    {
      "detail": "Existen varios contextos detectados, pero no se observan relaciones entre ellos; conviene verificar si el split real es correcto.",
      "topic": "Contextos mal delimitados"
    }
  ],
  "schema_version": "1.0",
  "traceability": {
    "apkg_version": "1.1.0",
    "fidelity": "Cada entidad conserva su archivo fuente y su línea cuando está disponible.",
    "generated_at": "2026-05-27T12:05:36.763326+00:00",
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
