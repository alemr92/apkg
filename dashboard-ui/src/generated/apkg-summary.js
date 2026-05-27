export const apkgSummary = {
  "architecture": {
    "context_health": {
      "context_count": 7,
      "contexts": [
        {
          "context": "example.full.catalog",
          "dominant_kind": "controllers",
          "entity_count": 8,
          "key": "example.full.catalog",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "summary": "example.full.catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "context": "example.full.orders",
          "dominant_kind": "controllers",
          "entity_count": 6,
          "key": "example.full.orders",
          "kinds": [
            "controllers",
            "dtos",
            "repositories",
            "services"
          ],
          "summary": "example.full.orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
        },
        {
          "context": "example.full.auth",
          "dominant_kind": "controllers",
          "entity_count": 4,
          "key": "example.full.auth",
          "kinds": [
            "controllers",
            "repositories",
            "services"
          ],
          "summary": "example.full.auth agrupa 4 entidad(es) y combina controllers, repositories, services."
        },
        {
          "context": "example.full.payment",
          "dominant_kind": "controllers",
          "entity_count": 3,
          "key": "example.full.payment",
          "kinds": [
            "controllers",
            "dtos",
            "services"
          ],
          "summary": "example.full.payment agrupa 3 entidad(es) y combina controllers, dtos, services."
        },
        {
          "context": "example.full.shared",
          "dominant_kind": "services",
          "entity_count": 2,
          "key": "example.full.shared",
          "kinds": [
            "services"
          ],
          "summary": "example.full.shared agrupa 2 entidad(es) y combina services."
        },
        {
          "context": "example.full.cart",
          "dominant_kind": "controllers",
          "entity_count": 2,
          "key": "example.full.cart",
          "kinds": [
            "controllers",
            "services"
          ],
          "summary": "example.full.cart agrupa 2 entidad(es) y combina controllers, services."
        },
        {
          "context": "example.full.admin",
          "dominant_kind": "controllers",
          "entity_count": 2,
          "key": "example.full.admin",
          "kinds": [
            "controllers",
            "services"
          ],
          "summary": "example.full.admin agrupa 2 entidad(es) y combina controllers, services."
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
        "context": "example.full.catalog",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
            "kind": "controllers",
            "name": "CatalogController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "CategoryRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "ProductRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
            "kind": "services",
            "name": "CatalogService"
          }
        ],
        "entity_count": 8,
        "key": "example.full.catalog",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "summary": "example.full.catalog agrupa 8 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "context": "example.full.orders",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
            "kind": "controllers",
            "name": "CheckoutController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderLineDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderStatsDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
            "kind": "repositories",
            "name": "OrderRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
            "kind": "services",
            "name": "OrderService"
          }
        ],
        "entity_count": 6,
        "key": "example.full.orders",
        "kinds": [
          "controllers",
          "dtos",
          "repositories",
          "services"
        ],
        "summary": "example.full.orders agrupa 6 entidad(es) y combina controllers, dtos, repositories, services."
      },
      {
        "context": "example.full.auth",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
            "kind": "controllers",
            "name": "AuthController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
            "kind": "repositories",
            "name": "AccountRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
            "kind": "services",
            "name": "AuthService"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
            "kind": "services",
            "name": "TokenService"
          }
        ],
        "entity_count": 4,
        "key": "example.full.auth",
        "kinds": [
          "controllers",
          "repositories",
          "services"
        ],
        "summary": "example.full.auth agrupa 4 entidad(es) y combina controllers, repositories, services."
      },
      {
        "context": "example.full.payment",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
            "kind": "controllers",
            "name": "PaymentController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
            "kind": "dtos",
            "name": "PaymentStatusDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
            "kind": "services",
            "name": "PaymentService"
          }
        ],
        "entity_count": 3,
        "key": "example.full.payment",
        "kinds": [
          "controllers",
          "dtos",
          "services"
        ],
        "summary": "example.full.payment agrupa 3 entidad(es) y combina controllers, dtos, services."
      },
      {
        "context": "example.full.shared",
        "dominant_kind": "services",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
            "kind": "services",
            "name": "AuditService"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
            "kind": "services",
            "name": "EmailService"
          }
        ],
        "entity_count": 2,
        "key": "example.full.shared",
        "kinds": [
          "services"
        ],
        "summary": "example.full.shared agrupa 2 entidad(es) y combina services."
      },
      {
        "context": "example.full.cart",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
            "kind": "controllers",
            "name": "CartController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
            "kind": "services",
            "name": "CartService"
          }
        ],
        "entity_count": 2,
        "key": "example.full.cart",
        "kinds": [
          "controllers",
          "services"
        ],
        "summary": "example.full.cart agrupa 2 entidad(es) y combina controllers, services."
      },
      {
        "context": "example.full.admin",
        "dominant_kind": "controllers",
        "entities": [
          {
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
            "kind": "controllers",
            "name": "AdminController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
            "kind": "services",
            "name": "AdminService"
          }
        ],
        "entity_count": 2,
        "key": "example.full.admin",
        "kinds": [
          "controllers",
          "services"
        ],
        "summary": "example.full.admin agrupa 2 entidad(es) y combina controllers, services."
      }
    ],
    "entity_insights": [
      {
        "finding_count": 2,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 9 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          },
          {
            "kind": "hallazgo",
            "message": "Nodo central con 9 conexión(es) (0 entrantes, 9 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "ProductRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 2,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 12 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          },
          {
            "kind": "hallazgo",
            "message": "Nodo central con 12 conexión(es) (0 entrantes, 12 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "OrderService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 2,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 9 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          },
          {
            "kind": "hallazgo",
            "message": "Nodo central con 9 conexión(es) (0 entrantes, 9 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "CategoryRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 6 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "TokenService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 0,
        "name": "TokenService",
        "responsibilities": [
          "reglas de negocio y orquestación"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 5 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "PaymentController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 10 conexión(es) (1 entrantes, 9 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "OrderRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 7 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "CheckoutController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 0,
        "name": "CheckoutController",
        "responsibilities": [
          "entrada HTTP y coordinación de casos de uso"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "hallazgo",
            "message": "Nodo central con 8 conexión(es) (1 entrantes, 7 salientes). Revisa si concentra demasiado y necesita una fachada."
          }
        ],
        "intent": "CartService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 0,
        "name": "CartService",
        "responsibilities": [
          "reglas de negocio y orquestación"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 6 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "AuditService se orienta a reglas de negocio y orquestación.",
        "kind": "services",
        "method_count": 0,
        "name": "AuditService",
        "responsibilities": [
          "reglas de negocio y orquestación"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 5 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "AdminController se orienta a entrada HTTP y coordinación de casos de uso.",
        "kind": "controllers",
        "method_count": 0,
        "name": "AdminController",
        "responsibilities": [
          "entrada HTTP y coordinación de casos de uso"
        ],
        "semantic_confidence": 0.3,
        "semantic_signals": {
          "annotation_count": 0,
          "inferred_from_prefixes": false,
          "matched_methods": 0,
          "reasons": [
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      },
      {
        "finding_count": 1,
        "findings": [
          {
            "kind": "riesgo",
            "message": "Inestabilidad 100%: depende de 7 clase(s) y solo 0 dependen de ella. Introduce una abstracción para reducir el acoplamiento."
          }
        ],
        "intent": "AccountRepository se orienta a persistencia y acceso a datos.",
        "kind": "repositories",
        "method_count": 0,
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
            "sin métodos detectados",
            "sin anotaciones de clase",
            "fallback por rol de capa"
          ],
          "total_methods": 0
        }
      }
    ],
    "graph": {
      "central_nodes": [
        {
          "degree": 12,
          "incoming": 0,
          "name": "OrderService",
          "outgoing": 12
        },
        {
          "degree": 10,
          "incoming": 1,
          "name": "OrderRepository",
          "outgoing": 9
        },
        {
          "degree": 9,
          "incoming": 0,
          "name": "ProductRepository",
          "outgoing": 9
        },
        {
          "degree": 9,
          "incoming": 0,
          "name": "CategoryRepository",
          "outgoing": 9
        },
        {
          "degree": 8,
          "incoming": 1,
          "name": "CartService",
          "outgoing": 7
        }
      ],
      "critical_paths": [],
      "cycle_count": 0,
      "cycles": [],
      "density": 0.1569,
      "edge_total": 209,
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
          "from": "Account",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "Account",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "AccountRepository",
          "kind": "dependency",
          "to": "JpaRepository<Account"
        },
        {
          "from": "AccountRepository",
          "kind": "dependency",
          "to": "Long>"
        },
        {
          "from": "AccountRepository",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "AccountRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.JpaRepository"
        },
        {
          "from": "AccountRepository",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Repository"
        },
        {
          "from": "AdminController",
          "kind": "dependency",
          "to": "java.util.Map"
        },
        {
          "from": "AdminController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "AdminController",
          "kind": "dependency",
          "to": "org.springframework.security.access.prepost.PreAuthorize"
        },
        {
          "from": "AdminController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "com.example.full.catalog.CatalogService"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "com.example.full.orders.OrderService"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "com.example.full.shared.AuditService"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "java.util.Map"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "org.springframework.cache.annotation.Cacheable"
        },
        {
          "from": "AdminService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "java.util.ArrayList"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "java.util.Collections"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "java.util.logging.Logger"
        },
        {
          "from": "AuditService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "AuthController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "AuthController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "AuthException",
          "kind": "dependency",
          "to": "RuntimeException"
        },
        {
          "from": "AuthService",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "AuthService",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "AuthService",
          "kind": "dependency",
          "to": "org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder"
        },
        {
          "from": "AuthService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "AuthService",
          "kind": "dependency",
          "to": "org.springframework.transaction.annotation.Transactional"
        },
        {
          "from": "CartController",
          "kind": "dependency",
          "to": "java.util.Map"
        },
        {
          "from": "CartController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "CartController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "com.example.full.catalog.CatalogService"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "java.util.*"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "java.util.concurrent.TimeUnit"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "org.springframework.data.redis.core.RedisTemplate"
        },
        {
          "from": "CartService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "CatalogController",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CatalogController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "CatalogController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "CatalogService",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CatalogService",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "CatalogService",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "CatalogService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "CatalogService",
          "kind": "dependency",
          "to": "org.springframework.transaction.annotation.Transactional"
        },
        {
          "from": "Category",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "Category",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "Category",
          "kind": "dependency",
          "to": "java.util.ArrayList"
        },
        {
          "from": "Category",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CategoryDTO",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "CategoryDTO",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CategoryDTO",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "JpaRepository<Category"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "Long>"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.JpaRepository"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.Query"
        },
        {
          "from": "CategoryRepository",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Repository"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "java.util.Map"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "org.springframework.http.HttpStatus"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "org.springframework.security.core.annotation.AuthenticationPrincipal"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "org.springframework.security.core.userdetails.UserDetails"
        },
        {
          "from": "CheckoutController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "CheckoutRequest",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "CheckoutRequest",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "CheckoutRequest",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "CheckoutRequest",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "EmailService",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "EmailService",
          "kind": "dependency",
          "to": "java.util.logging.Logger"
        },
        {
          "from": "EmailService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "Order",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "Order",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "Order",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "Order",
          "kind": "dependency",
          "to": "java.util.ArrayList"
        },
        {
          "from": "Order",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderDTO",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "OrderDTO",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "OrderDTO",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderDTO",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "OrderLine",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "OrderLine",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "OrderLineDTO",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "OrderLineDTO",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "OrderLineDTO",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderLineDTO",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "JpaRepository<Order"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "Long>"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.JpaRepository"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.Query"
        },
        {
          "from": "OrderRepository",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Repository"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "com.example.full.cart.CartService"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "com.example.full.payment.PaymentService"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "com.example.full.shared.AuditService"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "com.example.full.shared.EmailService"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "OrderService",
          "kind": "dependency",
          "to": "org.springframework.transaction.annotation.Transactional"
        },
        {
          "from": "OrderStatsDTO",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "OrderStatsDTO",
          "kind": "dependency",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "OrderStatsDTO",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "OrderStatsDTO",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "PaymentController",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "PaymentController",
          "kind": "dependency",
          "to": "java.util.Map"
        },
        {
          "from": "PaymentController",
          "kind": "dependency",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "PaymentController",
          "kind": "dependency",
          "to": "org.springframework.web.bind.annotation.*"
        },
        {
          "from": "PaymentService",
          "kind": "dependency",
          "to": "com.example.full.shared.AuditService"
        },
        {
          "from": "PaymentService",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "PaymentService",
          "kind": "dependency",
          "to": "java.util.logging.Logger"
        },
        {
          "from": "PaymentService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "Product",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "Product",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "Product",
          "kind": "dependency",
          "to": "java.util.ArrayList"
        },
        {
          "from": "Product",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "ProductDTO",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "ProductDTO",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "ProductDTO",
          "kind": "dependency",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "ProductImage",
          "kind": "dependency",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "ProductImage",
          "kind": "dependency",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "ProductImage",
          "kind": "dependency",
          "to": "java.util.ArrayList"
        },
        {
          "from": "ProductImage",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "JpaRepository<Product"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "Long>"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "java.util.List"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.JpaRepository"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "org.springframework.data.jpa.repository.Query"
        },
        {
          "from": "ProductRepository",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Repository"
        },
        {
          "from": "SpringRestFullApplication",
          "kind": "dependency",
          "to": "org.springframework.boot.SpringApplication"
        },
        {
          "from": "SpringRestFullApplication",
          "kind": "dependency",
          "to": "org.springframework.boot.autoconfigure.SpringBootApplication"
        },
        {
          "from": "SpringRestFullApplication",
          "kind": "dependency",
          "to": "org.springframework.cache.annotation.EnableCaching"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "io.jsonwebtoken.*"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "io.jsonwebtoken.security.Keys"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "java.security.Key"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "java.util.Date"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "java.util.Optional"
        },
        {
          "from": "TokenService",
          "kind": "dependency",
          "to": "org.springframework.stereotype.Service"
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
        },
        {
          "from": "com.example.full.cart.CartService",
          "kind": "external",
          "to": "com.example.full.cart.CartService"
        },
        {
          "from": "com.example.full.catalog.CatalogService",
          "kind": "external",
          "to": "com.example.full.catalog.CatalogService"
        },
        {
          "from": "com.example.full.orders.OrderService",
          "kind": "external",
          "to": "com.example.full.orders.OrderService"
        },
        {
          "from": "com.example.full.payment.PaymentService",
          "kind": "external",
          "to": "com.example.full.payment.PaymentService"
        },
        {
          "from": "com.example.full.shared.AuditService",
          "kind": "external",
          "to": "com.example.full.shared.AuditService"
        },
        {
          "from": "com.example.full.shared.EmailService",
          "kind": "external",
          "to": "com.example.full.shared.EmailService"
        },
        {
          "from": "io.jsonwebtoken.*",
          "kind": "external",
          "to": "io.jsonwebtoken.*"
        },
        {
          "from": "io.jsonwebtoken.security.Keys",
          "kind": "external",
          "to": "io.jsonwebtoken.security.Keys"
        },
        {
          "from": "jakarta.persistence.*",
          "kind": "external",
          "to": "jakarta.persistence.*"
        },
        {
          "from": "java.math.BigDecimal",
          "kind": "external",
          "to": "java.math.BigDecimal"
        },
        {
          "from": "java.security.Key",
          "kind": "external",
          "to": "java.security.Key"
        },
        {
          "from": "java.time.LocalDateTime",
          "kind": "external",
          "to": "java.time.LocalDateTime"
        },
        {
          "from": "java.util.*",
          "kind": "external",
          "to": "java.util.*"
        },
        {
          "from": "java.util.ArrayList",
          "kind": "external",
          "to": "java.util.ArrayList"
        },
        {
          "from": "java.util.Collections",
          "kind": "external",
          "to": "java.util.Collections"
        },
        {
          "from": "java.util.Date",
          "kind": "external",
          "to": "java.util.Date"
        },
        {
          "from": "java.util.List",
          "kind": "external",
          "to": "java.util.List"
        },
        {
          "from": "java.util.Map",
          "kind": "external",
          "to": "java.util.Map"
        },
        {
          "from": "java.util.Optional",
          "kind": "external",
          "to": "java.util.Optional"
        },
        {
          "from": "java.util.concurrent.TimeUnit",
          "kind": "external",
          "to": "java.util.concurrent.TimeUnit"
        },
        {
          "from": "java.util.logging.Logger",
          "kind": "external",
          "to": "java.util.logging.Logger"
        },
        {
          "from": "java.util.stream.Collectors",
          "kind": "external",
          "to": "java.util.stream.Collectors"
        },
        {
          "from": "org.springframework.boot.SpringApplication",
          "kind": "external",
          "to": "org.springframework.boot.SpringApplication"
        },
        {
          "from": "org.springframework.boot.autoconfigure.SpringBootApplication",
          "kind": "external",
          "to": "org.springframework.boot.autoconfigure.SpringBootApplication"
        },
        {
          "from": "org.springframework.cache.annotation.Cacheable",
          "kind": "external",
          "to": "org.springframework.cache.annotation.Cacheable"
        },
        {
          "from": "org.springframework.cache.annotation.EnableCaching",
          "kind": "external",
          "to": "org.springframework.cache.annotation.EnableCaching"
        },
        {
          "from": "org.springframework.data.jpa.repository.JpaRepository",
          "kind": "external",
          "to": "org.springframework.data.jpa.repository.JpaRepository"
        },
        {
          "from": "org.springframework.data.jpa.repository.Query",
          "kind": "external",
          "to": "org.springframework.data.jpa.repository.Query"
        },
        {
          "from": "org.springframework.data.redis.core.RedisTemplate",
          "kind": "external",
          "to": "org.springframework.data.redis.core.RedisTemplate"
        },
        {
          "from": "org.springframework.http.HttpStatus",
          "kind": "external",
          "to": "org.springframework.http.HttpStatus"
        },
        {
          "from": "org.springframework.http.ResponseEntity",
          "kind": "external",
          "to": "org.springframework.http.ResponseEntity"
        },
        {
          "from": "org.springframework.security.access.prepost.PreAuthorize",
          "kind": "external",
          "to": "org.springframework.security.access.prepost.PreAuthorize"
        },
        {
          "from": "org.springframework.security.core.annotation.AuthenticationPrincipal",
          "kind": "external",
          "to": "org.springframework.security.core.annotation.AuthenticationPrincipal"
        },
        {
          "from": "org.springframework.security.core.userdetails.UserDetails",
          "kind": "external",
          "to": "org.springframework.security.core.userdetails.UserDetails"
        },
        {
          "from": "org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder",
          "kind": "external",
          "to": "org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder"
        },
        {
          "from": "org.springframework.stereotype.Repository",
          "kind": "external",
          "to": "org.springframework.stereotype.Repository"
        },
        {
          "from": "org.springframework.stereotype.Service",
          "kind": "external",
          "to": "org.springframework.stereotype.Service"
        },
        {
          "from": "org.springframework.transaction.annotation.Transactional",
          "kind": "external",
          "to": "org.springframework.transaction.annotation.Transactional"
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
          "name": "OrderService",
          "why_it_matters": "Tiene 12 conexión(es) y actúa como nodo de paso frecuente."
        },
        {
          "name": "OrderRepository",
          "why_it_matters": "Tiene 10 conexión(es) y actúa como nodo de paso frecuente."
        },
        {
          "name": "ProductRepository",
          "why_it_matters": "Tiene 9 conexión(es) y actúa como nodo de paso frecuente."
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
              "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
              "kind": "controllers",
              "name": "CatalogController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
              "kind": "dtos",
              "name": "CategoryDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
              "kind": "dtos",
              "name": "CategoryDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
              "kind": "dtos",
              "name": "ProductDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
              "kind": "dtos",
              "name": "ProductDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
              "kind": "repositories",
              "name": "CategoryRepository"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
              "kind": "repositories",
              "name": "ProductRepository"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
              "kind": "controllers",
              "name": "CheckoutController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderLineDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
              "kind": "dtos",
              "name": "OrderStatsDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
              "kind": "repositories",
              "name": "OrderRepository"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
              "kind": "controllers",
              "name": "AuthController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
              "kind": "repositories",
              "name": "AccountRepository"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
              "kind": "services",
              "name": "AuthService"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
              "kind": "controllers",
              "name": "PaymentController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
              "kind": "dtos",
              "name": "PaymentStatusDTO"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
              "kind": "services",
              "name": "AuditService"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
              "kind": "controllers",
              "name": "CartController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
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
              "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
              "kind": "controllers",
              "name": "AdminController"
            },
            {
              "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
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
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
          "kind": "class",
          "line": 9,
          "method_count": 5,
          "module": "AdminController",
          "name": "AdminController",
          "package": "com.example.full.admin",
          "visibility": "public"
        },
        {
          "field_count": 3,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
          "kind": "class",
          "line": 15,
          "method_count": 3,
          "module": "AdminService",
          "name": "AdminService",
          "package": "com.example.full.admin",
          "visibility": "public"
        },
        {
          "field_count": 6,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\Account.java",
          "kind": "class",
          "line": 6,
          "method_count": 8,
          "module": "Account",
          "name": "Account",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
          "kind": "interface",
          "line": 7,
          "method_count": 2,
          "module": "AccountRepository",
          "name": "AccountRepository",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
          "kind": "class",
          "line": 6,
          "method_count": 4,
          "module": "AuthController",
          "name": "AuthController",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthDTOs.java",
          "kind": "class",
          "line": 10,
          "method_count": 0,
          "module": "AuthDTOs",
          "name": "AuthException",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 3,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
          "kind": "class",
          "line": 10,
          "method_count": 4,
          "module": "AuthService",
          "name": "AuthService",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 2,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
          "kind": "class",
          "line": 10,
          "method_count": 2,
          "module": "TokenService",
          "name": "TokenService",
          "package": "com.example.full.auth",
          "visibility": "public"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartController.java",
          "kind": "class",
          "line": 8,
          "method_count": 4,
          "module": "CartController",
          "name": "CartController",
          "package": "com.example.full.cart",
          "visibility": "public"
        },
        {
          "field_count": 4,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\cart\\CartService.java",
          "kind": "class",
          "line": 15,
          "method_count": 5,
          "module": "CartService",
          "name": "CartService",
          "package": "com.example.full.cart",
          "visibility": "public"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
          "kind": "class",
          "line": 7,
          "method_count": 7,
          "module": "CatalogController",
          "name": "CatalogController",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 9,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "kind": "class",
          "line": 7,
          "method_count": 16,
          "module": "CatalogDTOs",
          "name": "ProductDTO",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "kind": "class",
          "line": 41,
          "method_count": 6,
          "module": "CatalogDTOs",
          "name": "CategoryDTO",
          "package": "com.example.full.catalog",
          "visibility": "package-private"
        },
        {
          "field_count": 2,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
          "kind": "class",
          "line": 10,
          "method_count": 10,
          "module": "CatalogService",
          "name": "CatalogService",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "class",
          "line": 8,
          "method_count": 5,
          "module": "Category",
          "name": "Category",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 9,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "class",
          "line": 27,
          "method_count": 16,
          "module": "Category",
          "name": "Product",
          "package": "com.example.full.catalog",
          "visibility": "package-private"
        },
        {
          "field_count": 4,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Category.java",
          "kind": "class",
          "line": 58,
          "method_count": 4,
          "module": "Category",
          "name": "ProductImage",
          "package": "com.example.full.catalog",
          "visibility": "package-private"
        },
        {
          "field_count": 10,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\Product.java",
          "kind": "class",
          "line": 8,
          "method_count": 19,
          "module": "Product",
          "name": "Product",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 9,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "kind": "class",
          "line": 7,
          "method_count": 16,
          "module": "ProductDTO",
          "name": "ProductDTO",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "kind": "class",
          "line": 41,
          "method_count": 6,
          "module": "ProductDTO",
          "name": "CategoryDTO",
          "package": "com.example.full.catalog",
          "visibility": "package-private"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "kind": "interface",
          "line": 9,
          "method_count": 4,
          "module": "ProductRepository",
          "name": "ProductRepository",
          "package": "com.example.full.catalog",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "kind": "interface",
          "line": 19,
          "method_count": 2,
          "module": "ProductRepository",
          "name": "CategoryRepository",
          "package": "com.example.full.catalog",
          "visibility": "package-private"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
          "kind": "class",
          "line": 12,
          "method_count": 5,
          "module": "CheckoutController",
          "name": "CheckoutController",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 14,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\Order.java",
          "kind": "class",
          "line": 9,
          "method_count": 23,
          "module": "Order",
          "name": "Order",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 13,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "class",
          "line": 8,
          "method_count": 5,
          "module": "OrderDTO",
          "name": "OrderDTO",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "class",
          "line": 48,
          "method_count": 6,
          "module": "OrderDTO",
          "name": "OrderLineDTO",
          "package": "com.example.full.orders",
          "visibility": "package-private"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "class",
          "line": 72,
          "method_count": 5,
          "module": "OrderDTO",
          "name": "OrderStatsDTO",
          "package": "com.example.full.orders",
          "visibility": "package-private"
        },
        {
          "field_count": 2,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "kind": "class",
          "line": 91,
          "method_count": 4,
          "module": "OrderDTO",
          "name": "CheckoutRequest",
          "package": "com.example.full.orders",
          "visibility": "package-private"
        },
        {
          "field_count": 8,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderLine.java",
          "kind": "class",
          "line": 6,
          "method_count": 16,
          "module": "OrderLine",
          "name": "OrderLine",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
          "kind": "interface",
          "line": 10,
          "method_count": 5,
          "module": "OrderRepository",
          "name": "OrderRepository",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 5,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
          "kind": "class",
          "line": 16,
          "method_count": 7,
          "module": "OrderService",
          "name": "OrderService",
          "package": "com.example.full.orders",
          "visibility": "public"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
          "kind": "class",
          "line": 13,
          "method_count": 3,
          "module": "PaymentController",
          "name": "PaymentController",
          "package": "com.example.full.payment",
          "visibility": "public"
        },
        {
          "field_count": 2,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
          "kind": "class",
          "line": 13,
          "method_count": 3,
          "module": "PaymentService",
          "name": "PaymentService",
          "package": "com.example.full.payment",
          "visibility": "public"
        },
        {
          "field_count": 3,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
          "kind": "class",
          "line": 3,
          "method_count": 3,
          "module": "PaymentStatusDTO",
          "name": "PaymentStatusDTO",
          "package": "com.example.full.payment",
          "visibility": "public"
        },
        {
          "field_count": 2,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
          "kind": "class",
          "line": 15,
          "method_count": 3,
          "module": "AuditService",
          "name": "AuditService",
          "package": "com.example.full.shared",
          "visibility": "public"
        },
        {
          "field_count": 1,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
          "kind": "class",
          "line": 12,
          "method_count": 5,
          "module": "EmailService",
          "name": "EmailService",
          "package": "com.example.full.shared",
          "visibility": "public"
        },
        {
          "field_count": 0,
          "file": "examples\\spring-rest-full\\src\\main\\java\\com\\example\\full\\SpringRestFullApplication.java",
          "kind": "class",
          "line": 7,
          "method_count": 1,
          "module": "SpringRestFullApplication",
          "name": "SpringRestFullApplication",
          "package": "com.example.full",
          "visibility": "public"
        }
      ]
    },
    "heavy_classes": [],
    "hotspots": [
      {
        "name": "OrderService",
        "why_it_matters": "Tiene 12 conexión(es) y actúa como nodo de paso frecuente."
      },
      {
        "name": "OrderRepository",
        "why_it_matters": "Tiene 10 conexión(es) y actúa como nodo de paso frecuente."
      },
      {
        "name": "ProductRepository",
        "why_it_matters": "Tiene 9 conexión(es) y actúa como nodo de paso frecuente."
      }
    ],
    "insight_engine": {
      "antipattern_rules": [
        {
          "estimated_effort": "3-6 horas (interfaz + adaptadores)",
          "fix": "Introducir abstracción/puerto para invertir dependencias y estabilizar",
          "instance": "OrderService (I=100%, efferent=12)",
          "pattern": "unstable_entity",
          "rule": "Entidad con inestabilidad >70% y 4+ dependencias salientes",
          "severity": "alta",
          "why": "Cambios en dependencias externas provocan cascada de cambios aquí"
        },
        {
          "estimated_effort": "3-6 horas (interfaz + adaptadores)",
          "fix": "Introducir abstracción/puerto para invertir dependencias y estabilizar",
          "instance": "ProductRepository (I=100%, efferent=9)",
          "pattern": "unstable_entity",
          "rule": "Entidad con inestabilidad >70% y 4+ dependencias salientes",
          "severity": "alta",
          "why": "Cambios en dependencias externas provocan cascada de cambios aquí"
        }
      ],
      "health": "sólida",
      "overall": 83,
      "recommendation_count": 2,
      "recommendations": [
        {
          "action": "Introducir abstracción para desacoplar 12 dependencia(s) saliente(s).",
          "estimated_effort": "3-6 horas",
          "impact": "alto",
          "order": 3,
          "priority": "alta",
          "subject": "OrderService",
          "topic": "reducir inestabilidad"
        },
        {
          "action": "Reducir dependencias cruzadas y encapsular integraciones entre bounded contexts.",
          "priority": "media",
          "subject": "módulos y contextos",
          "topic": "limitar fronteras de contexto"
        }
      ],
      "rule_count": 2
    },
    "insights": [
      {
        "kind": "hallazgo",
        "message": "OrderService concentra 12 conexión(es) y merece revisión como nodo de paso.",
        "subject": "OrderService"
      },
      {
        "kind": "riesgo",
        "message": "OrderService tiene inestabilidad 100%; depende de 12 clase(s) y puede romperse ante cambios.",
        "subject": "OrderService"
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
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
            "kind": "controllers",
            "name": "CatalogController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "CategoryDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "kind": "dtos",
            "name": "ProductDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "CategoryRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "kind": "repositories",
            "name": "ProductRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
            "kind": "controllers",
            "name": "CheckoutController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderLineDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "kind": "dtos",
            "name": "OrderStatsDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
            "kind": "repositories",
            "name": "OrderRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
            "kind": "controllers",
            "name": "AuthController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
            "kind": "repositories",
            "name": "AccountRepository"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
            "kind": "services",
            "name": "AuthService"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
            "kind": "controllers",
            "name": "PaymentController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
            "kind": "dtos",
            "name": "PaymentStatusDTO"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
            "kind": "services",
            "name": "AuditService"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
            "kind": "controllers",
            "name": "CartController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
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
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
            "kind": "controllers",
            "name": "AdminController"
          },
          {
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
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
      "overall": 83,
      "severity": "moderada",
      "signals": {
        "context_issues": 1,
        "cycles": 0,
        "density": 0.1569,
        "edges": 209,
        "heavy_classes": 0,
        "layer_issues": 0,
        "module_issues": 0,
        "nodes": 37,
        "unstable_entities": 10
      },
      "subscores": {
        "complexity": 100,
        "coupling": 81,
        "instability": 40,
        "layering": 100,
        "modularity": 92
      }
    },
    "smells": {
      "fat_controllers": [],
      "fat_services": [],
      "god_classes": [],
      "other_heavy": [],
      "total": 10,
      "unstable_entities": [
        {
          "afferent": 0,
          "efferent": 12,
          "instability": 1.0,
          "name": "OrderService",
          "why_it_matters": "Depende de 12 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 9,
          "instability": 1.0,
          "name": "ProductRepository",
          "why_it_matters": "Depende de 9 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 9,
          "instability": 1.0,
          "name": "CategoryRepository",
          "why_it_matters": "Depende de 9 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 7,
          "instability": 1.0,
          "name": "CheckoutController",
          "why_it_matters": "Depende de 7 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 7,
          "instability": 1.0,
          "name": "AccountRepository",
          "why_it_matters": "Depende de 7 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 6,
          "instability": 1.0,
          "name": "TokenService",
          "why_it_matters": "Depende de 6 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 6,
          "instability": 1.0,
          "name": "AuditService",
          "why_it_matters": "Depende de 6 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 5,
          "instability": 1.0,
          "name": "PaymentController",
          "why_it_matters": "Depende de 5 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 5,
          "instability": 1.0,
          "name": "Order",
          "why_it_matters": "Depende de 5 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        },
        {
          "afferent": 0,
          "efferent": 5,
          "instability": 1.0,
          "name": "AdminController",
          "why_it_matters": "Depende de 5 clase(s) y solo 0 dependen de ella; cambios en sus dependencias pueden romperla."
        }
      ]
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
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
            "name": "AdminController",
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
        "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 9,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AdminController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\admin\\AdminController.java",
          "line": 9
        },
        "summary": "AdminController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
            "name": "AuthController",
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
        "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 6,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AuthController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\auth\\AuthController.java",
          "line": 6
        },
        "summary": "AuthController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
            "name": "CartController",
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
        "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 8,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CartController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\cart\\CartController.java",
          "line": 8
        },
        "summary": "CartController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
            "name": "CatalogController",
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
        "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 7,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CatalogController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogController.java",
          "line": 7
        },
        "summary": "CatalogController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
            "name": "CheckoutController",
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
        "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 12,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CheckoutController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\CheckoutController.java",
          "line": 12
        },
        "summary": "CheckoutController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
            "name": "PaymentController",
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
        "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
        "importance_score": 0.55,
        "kind": "controllers",
        "line": 13,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "PaymentController",
        "primary_intent": "Desconocido",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentController.java",
          "line": 13
        },
        "summary": "PaymentController es punto de entrada http que recibe peticiones, las enruta al servicio adecuado y define la superficie de la api.",
        "top_methods": []
      }
    ],
    "dtos": [
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "name": "ProductDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 7,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "ProductDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "line": 7
        },
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
            "name": "CategoryDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 41,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CategoryDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogDTOs.java",
          "line": 41
        },
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "name": "ProductDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 7,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "ProductDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "line": 7
        },
        "summary": "ProductDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
            "name": "CategoryDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 41,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CategoryDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductDTO.java",
          "line": 41
        },
        "summary": "CategoryDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "name": "OrderDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 8,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "OrderDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 8
        },
        "summary": "OrderDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "name": "OrderLineDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 48,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "OrderLineDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 48
        },
        "summary": "OrderLineDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
            "name": "OrderStatsDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 72,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "OrderStatsDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\OrderDTO.java",
          "line": 72
        },
        "summary": "OrderStatsDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
            "name": "PaymentStatusDTO",
            "type": "dto"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
        "importance_score": 0.49,
        "kind": "dtos",
        "line": 3,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "PaymentStatusDTO",
        "primary_intent": "Desconocido",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "role": "Contrato de datos",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentStatusDTO.java",
          "line": 3
        },
        "summary": "PaymentStatusDTO es contrato de datos que representa datos de transporte entre capas o expuestos al cliente.",
        "top_methods": []
      }
    ],
    "events": [],
    "repositories": [
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
            "name": "AccountRepository",
            "type": "repository"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
        "importance_score": 0.51,
        "kind": "repositories",
        "line": 7,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AccountRepository",
        "primary_intent": "Desconocido",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\auth\\AccountRepository.java",
          "line": 7
        },
        "summary": "AccountRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "name": "ProductRepository",
            "type": "repository"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
        "importance_score": 0.51,
        "kind": "repositories",
        "line": 9,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "ProductRepository",
        "primary_intent": "Desconocido",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "line": 9
        },
        "summary": "ProductRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
            "name": "CategoryRepository",
            "type": "repository"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
        "importance_score": 0.51,
        "kind": "repositories",
        "line": 19,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CategoryRepository",
        "primary_intent": "Desconocido",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\ProductRepository.java",
          "line": 19
        },
        "summary": "CategoryRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
            "name": "OrderRepository",
            "type": "repository"
          },
          "location": {
            "reason": "location not used in V1 (fallback)",
            "score": 0.5
          },
          "pattern": {
            "reason": "no naming pattern match (fallback)",
            "score": 0.5
          },
          "strategy": "min"
        },
        "confidence_factors": {
          "annotation": 0.5,
          "location": 0.5,
          "pattern": 0.5
        },
        "confidence_level": "baja",
        "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
        "importance_score": 0.51,
        "kind": "repositories",
        "line": 10,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "OrderRepository",
        "primary_intent": "Desconocido",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\OrderRepository.java",
          "line": 10
        },
        "summary": "OrderRepository es borde de persistencia que encapsula el acceso a datos y a la persistencia.",
        "top_methods": []
      }
    ],
    "services": [
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
            "name": "AdminService",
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
        "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AdminService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\admin\\AdminService.java",
          "line": 15
        },
        "summary": "AdminService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
            "name": "AuthService",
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
        "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AuthService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\auth\\AuthService.java",
          "line": 10
        },
        "summary": "AuthService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
            "name": "TokenService",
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
        "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "TokenService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\auth\\TokenService.java",
          "line": 10
        },
        "summary": "TokenService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
            "name": "CartService",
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
        "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CartService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\cart\\CartService.java",
          "line": 15
        },
        "summary": "CartService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
            "name": "CatalogService",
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
        "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 10,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "CatalogService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\catalog\\CatalogService.java",
          "line": 10
        },
        "summary": "CatalogService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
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
        "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 16,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "OrderService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\orders\\OrderService.java",
          "line": 16
        },
        "summary": "OrderService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
            "name": "PaymentService",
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
        "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 13,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "PaymentService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\payment\\PaymentService.java",
          "line": 13
        },
        "summary": "PaymentService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
            "name": "AuditService",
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
        "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 15,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "AuditService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\shared\\AuditService.java",
          "line": 15
        },
        "summary": "AuditService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
      },
      {
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
            "name": "EmailService",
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
        "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
        "importance_score": 0.53,
        "kind": "services",
        "line": 12,
        "method_profiles": [],
        "method_summary": {
          "intent_counts": {},
          "primary_intent": "Desconocido",
          "ranked_methods": [],
          "top_methods": []
        },
        "methods": [],
        "name": "EmailService",
        "primary_intent": "Desconocido",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "source": {
          "file": "src\\main\\java\\com\\example\\full\\shared\\EmailService.java",
          "line": 12
        },
        "summary": "EmailService es capa de orquestación del negocio que coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "top_methods": []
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
    "analysis_duration": "0.59s",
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
    "generated_at": "2026-05-27T09:30:22.731400+00:00",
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
