export const apkgModel = {
  "endpoints": [
    {
      "controller": "UserController",
      "method": "GET",
      "route": "/api/users"
    },
    {
      "controller": "UserController",
      "method": "GET",
      "route": "/api/users/{id}"
    },
    {
      "controller": "UserController",
      "method": "POST",
      "route": "/api/users"
    },
    {
      "controller": "UserController",
      "method": "PUT",
      "route": "/api/users/{id}"
    },
    {
      "controller": "UserController",
      "method": "DELETE",
      "route": "/api/users/{id}"
    }
  ],
  "entities": {
    "controllers": [
      {
        "annotations": [
          "RestController",
          "RequestMapping"
        ],
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @RestController",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\UserController.java",
            "name": "UserController",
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
        "file": "src\\main\\java\\com\\example\\UserController.java",
        "importance_score": 0.95,
        "line": 16,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "listUsers",
            "score": 0.95
          },
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "getUser",
            "score": 0.95
          },
          {
            "explanation": "Suele crear nuevos datos o materializar un nuevo caso de uso.",
            "intent": "Alta / creación",
            "name": "createUser",
            "score": 0.93
          },
          {
            "explanation": "Suele cambiar datos existentes o actualizar una representación.",
            "intent": "Actualización",
            "name": "updateUser",
            "score": 0.92
          },
          {
            "explanation": "Suele eliminar datos o retirar una relación existente.",
            "intent": "Eliminación",
            "name": "deleteUser",
            "score": 0.92
          }
        ],
        "method_summary": {
          "intent_counts": {
            "Actualización": 1,
            "Alta / creación": 1,
            "Eliminación": 1,
            "Lectura / consulta": 2
          },
          "primary_intent": "Lectura / consulta",
          "ranked_methods": [
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "listUsers",
              "score": 0.95
            },
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "getUser",
              "score": 0.95
            },
            {
              "explanation": "Suele crear nuevos datos o materializar un nuevo caso de uso.",
              "intent": "Alta / creación",
              "name": "createUser",
              "score": 0.93
            },
            {
              "explanation": "Suele cambiar datos existentes o actualizar una representación.",
              "intent": "Actualización",
              "name": "updateUser",
              "score": 0.92
            },
            {
              "explanation": "Suele eliminar datos o retirar una relación existente.",
              "intent": "Eliminación",
              "name": "deleteUser",
              "score": 0.92
            }
          ],
          "top_methods": [
            "listUsers",
            "getUser",
            "createUser"
          ]
        },
        "methods": [
          "listUsers",
          "getUser",
          "createUser",
          "updateUser",
          "deleteUser"
        ],
        "name": "UserController",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "summary": "UserController actúa como punto de entrada http y su intención dominante es lectura / consulta.",
        "top_methods": [
          "listUsers",
          "getUser",
          "createUser"
        ],
        "type": "controller"
      }
    ],
    "dtos": [],
    "events": [],
    "repositories": [
      {
        "annotations": [
          "Repository"
        ],
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "no explicit annotation match (fallback)",
            "score": 0.5
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\UserRepository.java",
            "name": "UserRepository",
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
        "file": "src\\main\\java\\com\\example\\UserRepository.java",
        "importance_score": 0.67,
        "line": 9,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "findByNameContainingIgnoreCase",
            "score": 0.95
          },
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "findByEmail",
            "score": 0.95
          }
        ],
        "method_summary": {
          "intent_counts": {
            "Lectura / consulta": 2
          },
          "primary_intent": "Lectura / consulta",
          "ranked_methods": [
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "findByNameContainingIgnoreCase",
              "score": 0.95
            },
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "findByEmail",
              "score": 0.95
            }
          ],
          "top_methods": [
            "findByNameContainingIgnoreCase",
            "findByEmail"
          ]
        },
        "methods": [
          "findByNameContainingIgnoreCase",
          "findByEmail"
        ],
        "name": "UserRepository",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "role": "Borde de persistencia",
        "summary": "UserRepository actúa como borde de persistencia y su intención dominante es lectura / consulta.",
        "top_methods": [
          "findByNameContainingIgnoreCase",
          "findByEmail"
        ],
        "type": "repository"
      }
    ],
    "services": [
      {
        "annotations": [
          "Service"
        ],
        "confidence": 0.5,
        "confidence_breakdown": {
          "annotation": {
            "reason": "found @Service",
            "score": 0.95
          },
          "entity": {
            "file": "src\\main\\java\\com\\example\\UserService.java",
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
        "file": "src\\main\\java\\com\\example\\UserService.java",
        "importance_score": 0.93,
        "line": 8,
        "method_profiles": [
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "findAll",
            "score": 0.95
          },
          {
            "explanation": "Suele recuperar o consultar información sin modificar el estado.",
            "intent": "Lectura / consulta",
            "name": "findById",
            "score": 0.95
          },
          {
            "explanation": "Suele crear nuevos datos o materializar un nuevo caso de uso.",
            "intent": "Alta / creación",
            "name": "create",
            "score": 0.93
          },
          {
            "explanation": "Suele cambiar datos existentes o actualizar una representación.",
            "intent": "Actualización",
            "name": "update",
            "score": 0.92
          },
          {
            "explanation": "Suele eliminar datos o retirar una relación existente.",
            "intent": "Eliminación",
            "name": "delete",
            "score": 0.92
          }
        ],
        "method_summary": {
          "intent_counts": {
            "Actualización": 1,
            "Alta / creación": 1,
            "Eliminación": 1,
            "Lectura / consulta": 2
          },
          "primary_intent": "Lectura / consulta",
          "ranked_methods": [
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "findById",
              "score": 0.95
            },
            {
              "explanation": "Suele recuperar o consultar información sin modificar el estado.",
              "intent": "Lectura / consulta",
              "name": "findAll",
              "score": 0.95
            },
            {
              "explanation": "Suele crear nuevos datos o materializar un nuevo caso de uso.",
              "intent": "Alta / creación",
              "name": "create",
              "score": 0.93
            },
            {
              "explanation": "Suele cambiar datos existentes o actualizar una representación.",
              "intent": "Actualización",
              "name": "update",
              "score": 0.92
            },
            {
              "explanation": "Suele eliminar datos o retirar una relación existente.",
              "intent": "Eliminación",
              "name": "delete",
              "score": 0.92
            }
          ],
          "top_methods": [
            "findById",
            "findAll",
            "create"
          ]
        },
        "methods": [
          "findAll",
          "findById",
          "create",
          "update",
          "delete"
        ],
        "name": "UserService",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "summary": "UserService actúa como capa de orquestación del negocio y su intención dominante es lectura / consulta.",
        "top_methods": [
          "findById",
          "findAll",
          "create"
        ],
        "type": "service"
      }
    ]
  },
  "metadata": {
    "analysis_duration_seconds": 0.21029520000593038,
    "apkg_version": "1.0.0",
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
          "file_count": 5,
          "name": "Java"
        }
      ]
    },
    "fingerprints": {
      "endpoints_hash": "95e73bce726eb6280e536e5eb2e8f1d5fd9718aff42aed2951a581869892c25f",
      "entities_hash": "4c4adea696c2e1ffb76ecb68bd95ee3d22e93176acebb749cca45cc895c3d080",
      "repo_hash": "c0c437107eb20af77cde7127722b5cdae7f1eb4c02fc2a23ce756caef3b66d9e"
    },
    "generated_at": "2026-05-25T15:29:36.608937+00:00",
    "generation_time": "0.21s",
    "generation_time_seconds": 0.21029520000593038,
    "performance": {
      "architecture": {
        "central_nodes": [
          {
            "degree": 2,
            "incoming": 1,
            "name": "UserService",
            "outgoing": 1
          },
          {
            "degree": 1,
            "incoming": 0,
            "name": "UserController",
            "outgoing": 1
          },
          {
            "degree": 1,
            "incoming": 1,
            "name": "UserRepository",
            "outgoing": 0
          }
        ],
        "cycle_count": 0,
        "cycles": [],
        "density": 0.3333,
        "edge_total": 2,
        "has_cycles": false,
        "node_total": 3
      },
      "counts": {
        "endpoints": 5,
        "entities": 3,
        "files": 5,
        "methods": 12
      },
      "fingerprints": {
        "endpoints_hash": "95e73bce726eb6280e536e5eb2e8f1d5fd9718aff42aed2951a581869892c25f",
        "entities_hash": "4c4adea696c2e1ffb76ecb68bd95ee3d22e93176acebb749cca45cc895c3d080",
        "repo_hash": "c0c437107eb20af77cde7127722b5cdae7f1eb4c02fc2a23ce756caef3b66d9e"
      },
      "throughput_files_per_second": 23.78,
      "timing": {
        "analyzer": 0.0005275000003166497,
        "detector": 0.008247900004789699,
        "model": 0.156400300002133,
        "parser": 0.011493999998492654,
        "scanner": 0.031084500005817972,
        "total": 0.21029520000593038
      }
    },
    "project_name": "spring-basic",
    "project_path": "c:\\dev\\apkg\\examples\\spring-basic"
  },
  "relations": {
    "calls": [
      {
        "from": "UserController",
        "to": "UserService"
      },
      {
        "from": "UserService",
        "to": "UserRepository"
      }
    ],
    "dependencies": []
  },
  "schema_version": "1.0",
  "universal": {
    "classes": [
      {
        "annotations": [
          "SpringBootApplication"
        ],
        "annotations_raw": [
          "@SpringBootApplication"
        ],
        "dependencies": [
          "org.springframework.boot.SpringApplication",
          "org.springframework.boot.autoconfigure.SpringBootApplication"
        ],
        "extends": [],
        "fields": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
        "implements": [],
        "imports": [
          "org.springframework.boot.SpringApplication",
          "org.springframework.boot.autoconfigure.SpringBootApplication"
        ],
        "kind": "class",
        "line": 6,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
            "line": 9,
            "module": "SpringBasicApplication",
            "name": "main",
            "package": "com.example",
            "parameters": [
              "String[] args"
            ],
            "parent_class": "SpringBasicApplication",
            "return_type": "void",
            "source_span": {
              "end_column": 6,
              "end_line": 11,
              "start_column": 5,
              "start_line": 9
            },
            "visibility": "public"
          }
        ],
        "module": "SpringBasicApplication",
        "name": "SpringBasicApplication",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 12,
          "start_column": 1,
          "start_line": 6
        },
        "stereotype": null,
        "visibility": "public"
      },
      {
        "annotations": [
          "Entity"
        ],
        "annotations_raw": [
          "@Entity"
        ],
        "dependencies": [
          "jakarta.persistence.Entity",
          "jakarta.persistence.GeneratedValue",
          "jakarta.persistence.GenerationType",
          "jakarta.persistence.Id"
        ],
        "extends": [],
        "fields": [
          {
            "class_name": "User",
            "end_column": 21,
            "end_line": 13,
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 13,
            "name": "id",
            "start_column": 5,
            "start_line": 11,
            "type": "Long",
            "visibility": "private"
          },
          {
            "class_name": "User",
            "end_column": 25,
            "end_line": 15,
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 15,
            "name": "name",
            "start_column": 5,
            "start_line": 15,
            "type": "String",
            "visibility": "private"
          },
          {
            "class_name": "User",
            "end_column": 26,
            "end_line": 16,
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 16,
            "name": "email",
            "start_column": 5,
            "start_line": 16,
            "type": "String",
            "visibility": "private"
          }
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "implements": [],
        "imports": [
          "jakarta.persistence.Entity",
          "jakarta.persistence.GeneratedValue",
          "jakarta.persistence.GenerationType",
          "jakarta.persistence.Id"
        ],
        "kind": "class",
        "line": 8,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 26,
            "module": "User",
            "name": "getId",
            "package": "com.example",
            "parameters": [],
            "parent_class": "User",
            "return_type": "Long",
            "source_span": {
              "end_column": 6,
              "end_line": 28,
              "start_column": 5,
              "start_line": 26
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 30,
            "module": "User",
            "name": "setId",
            "package": "com.example",
            "parameters": [
              "Long id"
            ],
            "parent_class": "User",
            "return_type": "void",
            "source_span": {
              "end_column": 6,
              "end_line": 32,
              "start_column": 5,
              "start_line": 30
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 34,
            "module": "User",
            "name": "getName",
            "package": "com.example",
            "parameters": [],
            "parent_class": "User",
            "return_type": "String",
            "source_span": {
              "end_column": 6,
              "end_line": 36,
              "start_column": 5,
              "start_line": 34
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 38,
            "module": "User",
            "name": "setName",
            "package": "com.example",
            "parameters": [
              "String name"
            ],
            "parent_class": "User",
            "return_type": "void",
            "source_span": {
              "end_column": 6,
              "end_line": 40,
              "start_column": 5,
              "start_line": 38
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 42,
            "module": "User",
            "name": "getEmail",
            "package": "com.example",
            "parameters": [],
            "parent_class": "User",
            "return_type": "String",
            "source_span": {
              "end_column": 6,
              "end_line": 44,
              "start_column": 5,
              "start_line": 42
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
            "line": 46,
            "module": "User",
            "name": "setEmail",
            "package": "com.example",
            "parameters": [
              "String email"
            ],
            "parent_class": "User",
            "return_type": "void",
            "source_span": {
              "end_column": 6,
              "end_line": 48,
              "start_column": 5,
              "start_line": 46
            },
            "visibility": "public"
          }
        ],
        "module": "User",
        "name": "User",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 49,
          "start_column": 1,
          "start_line": 8
        },
        "stereotype": null,
        "visibility": "public"
      },
      {
        "annotations": [
          "RestController",
          "RequestMapping"
        ],
        "annotations_raw": [
          "@RestController",
          "@RequestMapping(\"/api/users\")"
        ],
        "dependencies": [
          "java.util.List",
          "org.springframework.http.HttpStatus",
          "org.springframework.http.ResponseEntity",
          "org.springframework.web.bind.annotation.DeleteMapping",
          "org.springframework.web.bind.annotation.GetMapping",
          "org.springframework.web.bind.annotation.PathVariable",
          "org.springframework.web.bind.annotation.PostMapping",
          "org.springframework.web.bind.annotation.PutMapping",
          "org.springframework.web.bind.annotation.RequestBody",
          "org.springframework.web.bind.annotation.RequestMapping",
          "org.springframework.web.bind.annotation.RestController"
        ],
        "extends": [],
        "fields": [
          {
            "class_name": "UserController",
            "end_column": 43,
            "end_line": 20,
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 20,
            "name": "userService",
            "start_column": 5,
            "start_line": 20,
            "type": "UserService",
            "visibility": "private"
          }
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "implements": [],
        "imports": [
          "java.util.List",
          "org.springframework.http.HttpStatus",
          "org.springframework.http.ResponseEntity",
          "org.springframework.web.bind.annotation.DeleteMapping",
          "org.springframework.web.bind.annotation.GetMapping",
          "org.springframework.web.bind.annotation.PathVariable",
          "org.springframework.web.bind.annotation.PostMapping",
          "org.springframework.web.bind.annotation.PutMapping",
          "org.springframework.web.bind.annotation.RequestBody",
          "org.springframework.web.bind.annotation.RequestMapping",
          "org.springframework.web.bind.annotation.RestController"
        ],
        "kind": "class",
        "line": 16,
        "methods": [
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping"
            ],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 26,
            "module": "UserController",
            "name": "listUsers",
            "package": "com.example",
            "parameters": [],
            "parent_class": "UserController",
            "return_type": "List<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 29,
              "start_column": 5,
              "start_line": 26
            },
            "visibility": "public"
          },
          {
            "annotations": [
              "GetMapping"
            ],
            "annotations_raw": [
              "@GetMapping(\"/{id}\")"
            ],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 31,
            "module": "UserController",
            "name": "getUser",
            "package": "com.example",
            "parameters": [],
            "parent_class": "UserController",
            "return_type": "ResponseEntity<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 36,
              "start_column": 5,
              "start_line": 31
            },
            "visibility": "package-private"
          },
          {
            "annotations": [
              "PostMapping"
            ],
            "annotations_raw": [
              "@PostMapping"
            ],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 38,
            "module": "UserController",
            "name": "createUser",
            "package": "com.example",
            "parameters": [
              "@RequestBody User user"
            ],
            "parent_class": "UserController",
            "return_type": "ResponseEntity<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 42,
              "start_column": 5,
              "start_line": 38
            },
            "visibility": "public"
          },
          {
            "annotations": [
              "PutMapping"
            ],
            "annotations_raw": [
              "@PutMapping(\"/{id}\")"
            ],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 44,
            "module": "UserController",
            "name": "updateUser",
            "package": "com.example",
            "parameters": [],
            "parent_class": "UserController",
            "return_type": "ResponseEntity<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 49,
              "start_column": 5,
              "start_line": 44
            },
            "visibility": "package-private"
          },
          {
            "annotations": [
              "DeleteMapping"
            ],
            "annotations_raw": [
              "@DeleteMapping(\"/{id}\")"
            ],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
            "line": 51,
            "module": "UserController",
            "name": "deleteUser",
            "package": "com.example",
            "parameters": [],
            "parent_class": "UserController",
            "return_type": "ResponseEntity<Void>",
            "source_span": {
              "end_column": 6,
              "end_line": 57,
              "start_column": 5,
              "start_line": 51
            },
            "visibility": "package-private"
          }
        ],
        "module": "UserController",
        "name": "UserController",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 58,
          "start_column": 1,
          "start_line": 16
        },
        "stereotype": "RestController",
        "visibility": "public"
      },
      {
        "annotations": [
          "Repository"
        ],
        "annotations_raw": [
          "@Repository"
        ],
        "dependencies": [
          "java.util.List",
          "java.util.Optional",
          "org.springframework.data.jpa.repository.JpaRepository",
          "org.springframework.stereotype.Repository",
          "JpaRepository<User",
          "Long>"
        ],
        "extends": [
          "JpaRepository<User",
          "Long>"
        ],
        "fields": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
        "implements": [],
        "imports": [
          "java.util.List",
          "java.util.Optional",
          "org.springframework.data.jpa.repository.JpaRepository",
          "org.springframework.stereotype.Repository"
        ],
        "kind": "interface",
        "line": 9,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
            "line": 12,
            "module": "UserRepository",
            "name": "findByNameContainingIgnoreCase",
            "package": "com.example",
            "parameters": [
              "String name"
            ],
            "parent_class": "UserRepository",
            "return_type": "List<User>",
            "source_span": {
              "end_column": 60,
              "end_line": 12,
              "start_column": 5,
              "start_line": 12
            },
            "visibility": "package-private"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
            "line": 14,
            "module": "UserRepository",
            "name": "findByEmail",
            "package": "com.example",
            "parameters": [
              "String email"
            ],
            "parent_class": "UserRepository",
            "return_type": "Optional<User>",
            "source_span": {
              "end_column": 46,
              "end_line": 14,
              "start_column": 5,
              "start_line": 14
            },
            "visibility": "package-private"
          }
        ],
        "module": "UserRepository",
        "name": "UserRepository",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 15,
          "start_column": 1,
          "start_line": 9
        },
        "stereotype": "Repository",
        "visibility": "public"
      },
      {
        "annotations": [
          "Service"
        ],
        "annotations_raw": [
          "@Service"
        ],
        "dependencies": [
          "java.util.List",
          "java.util.Optional",
          "org.springframework.stereotype.Service"
        ],
        "extends": [],
        "fields": [
          {
            "class_name": "UserService",
            "end_column": 49,
            "end_line": 11,
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 11,
            "name": "userRepository",
            "start_column": 5,
            "start_line": 11,
            "type": "UserRepository",
            "visibility": "private"
          }
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "implements": [],
        "imports": [
          "java.util.List",
          "java.util.Optional",
          "org.springframework.stereotype.Service"
        ],
        "kind": "class",
        "line": 8,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 17,
            "module": "UserService",
            "name": "findAll",
            "package": "com.example",
            "parameters": [],
            "parent_class": "UserService",
            "return_type": "List<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 19,
              "start_column": 5,
              "start_line": 17
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 21,
            "module": "UserService",
            "name": "findById",
            "package": "com.example",
            "parameters": [
              "Long id"
            ],
            "parent_class": "UserService",
            "return_type": "Optional<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 23,
              "start_column": 5,
              "start_line": 21
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 25,
            "module": "UserService",
            "name": "create",
            "package": "com.example",
            "parameters": [
              "User user"
            ],
            "parent_class": "UserService",
            "return_type": "User",
            "source_span": {
              "end_column": 6,
              "end_line": 27,
              "start_column": 5,
              "start_line": 25
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 29,
            "module": "UserService",
            "name": "update",
            "package": "com.example",
            "parameters": [
              "Long id",
              "User updated"
            ],
            "parent_class": "UserService",
            "return_type": "Optional<User>",
            "source_span": {
              "end_column": 6,
              "end_line": 35,
              "start_column": 5,
              "start_line": 29
            },
            "visibility": "public"
          },
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
            "line": 37,
            "module": "UserService",
            "name": "delete",
            "package": "com.example",
            "parameters": [
              "Long id"
            ],
            "parent_class": "UserService",
            "return_type": "boolean",
            "source_span": {
              "end_column": 6,
              "end_line": 43,
              "start_column": 5,
              "start_line": 37
            },
            "visibility": "public"
          }
        ],
        "module": "UserService",
        "name": "UserService",
        "package": "com.example",
        "source_span": {
          "end_column": 2,
          "end_line": 44,
          "start_column": 1,
          "start_line": 8
        },
        "stereotype": "Service",
        "visibility": "public"
      }
    ],
    "contracts": {
      "classes": [
        {
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.boot.SpringApplication",
            "org.springframework.boot.autoconfigure.SpringBootApplication"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
          "implements": [],
          "imports": [
            "org.springframework.boot.SpringApplication",
            "org.springframework.boot.autoconfigure.SpringBootApplication"
          ],
          "kind": "class",
          "line": 6,
          "method_count": 1,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
              "line": 9,
              "name": "main",
              "parameter_count": 1,
              "parameters": [
                "String[] args"
              ],
              "parent_class": "SpringBasicApplication",
              "return_type": "void",
              "source_span": {
                "end_column": 6,
                "end_line": 11,
                "start_column": 5,
                "start_line": 9
              },
              "visibility": "public"
            }
          ],
          "module": "SpringBasicApplication",
          "name": "SpringBasicApplication",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 12,
            "start_column": 1,
            "start_line": 6
          },
          "visibility": "public"
        },
        {
          "complexity_estimate": 5.0,
          "dependencies": [
            "jakarta.persistence.Entity",
            "jakarta.persistence.GeneratedValue",
            "jakarta.persistence.GenerationType",
            "jakarta.persistence.Id"
          ],
          "extends": [],
          "field_count": 3,
          "fields": [
            {
              "class_name": "User",
              "end_column": 21,
              "end_line": 13,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 13,
              "name": "id",
              "start_column": 5,
              "start_line": 11,
              "type": "Long",
              "visibility": "private"
            },
            {
              "class_name": "User",
              "end_column": 25,
              "end_line": 15,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 15,
              "name": "name",
              "start_column": 5,
              "start_line": 15,
              "type": "String",
              "visibility": "private"
            },
            {
              "class_name": "User",
              "end_column": 26,
              "end_line": 16,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 16,
              "name": "email",
              "start_column": 5,
              "start_line": 16,
              "type": "String",
              "visibility": "private"
            }
          ],
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "implements": [],
          "imports": [
            "jakarta.persistence.Entity",
            "jakarta.persistence.GeneratedValue",
            "jakarta.persistence.GenerationType",
            "jakarta.persistence.Id"
          ],
          "kind": "class",
          "line": 8,
          "method_count": 6,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.0,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 26,
              "name": "getId",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "User",
              "return_type": "Long",
              "source_span": {
                "end_column": 6,
                "end_line": 28,
                "start_column": 5,
                "start_line": 26
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 30,
              "name": "setId",
              "parameter_count": 1,
              "parameters": [
                "Long id"
              ],
              "parent_class": "User",
              "return_type": "void",
              "source_span": {
                "end_column": 6,
                "end_line": 32,
                "start_column": 5,
                "start_line": 30
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.0,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 34,
              "name": "getName",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "User",
              "return_type": "String",
              "source_span": {
                "end_column": 6,
                "end_line": 36,
                "start_column": 5,
                "start_line": 34
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 38,
              "name": "setName",
              "parameter_count": 1,
              "parameters": [
                "String name"
              ],
              "parent_class": "User",
              "return_type": "void",
              "source_span": {
                "end_column": 6,
                "end_line": 40,
                "start_column": 5,
                "start_line": 38
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.0,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 42,
              "name": "getEmail",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "User",
              "return_type": "String",
              "source_span": {
                "end_column": 6,
                "end_line": 44,
                "start_column": 5,
                "start_line": 42
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
              "line": 46,
              "name": "setEmail",
              "parameter_count": 1,
              "parameters": [
                "String email"
              ],
              "parent_class": "User",
              "return_type": "void",
              "source_span": {
                "end_column": 6,
                "end_line": 48,
                "start_column": 5,
                "start_line": 46
              },
              "visibility": "public"
            }
          ],
          "module": "User",
          "name": "User",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 49,
            "start_column": 1,
            "start_line": 8
          },
          "visibility": "public"
        },
        {
          "complexity_estimate": 3.9,
          "dependencies": [
            "java.util.List",
            "org.springframework.http.HttpStatus",
            "org.springframework.http.ResponseEntity",
            "org.springframework.web.bind.annotation.DeleteMapping",
            "org.springframework.web.bind.annotation.GetMapping",
            "org.springframework.web.bind.annotation.PathVariable",
            "org.springframework.web.bind.annotation.PostMapping",
            "org.springframework.web.bind.annotation.PutMapping",
            "org.springframework.web.bind.annotation.RequestBody",
            "org.springframework.web.bind.annotation.RequestMapping",
            "org.springframework.web.bind.annotation.RestController"
          ],
          "extends": [],
          "field_count": 1,
          "fields": [
            {
              "class_name": "UserController",
              "end_column": 43,
              "end_line": 20,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 20,
              "name": "userService",
              "start_column": 5,
              "start_line": 20,
              "type": "UserService",
              "visibility": "private"
            }
          ],
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "implements": [],
          "imports": [
            "java.util.List",
            "org.springframework.http.HttpStatus",
            "org.springframework.http.ResponseEntity",
            "org.springframework.web.bind.annotation.DeleteMapping",
            "org.springframework.web.bind.annotation.GetMapping",
            "org.springframework.web.bind.annotation.PathVariable",
            "org.springframework.web.bind.annotation.PostMapping",
            "org.springframework.web.bind.annotation.PutMapping",
            "org.springframework.web.bind.annotation.RequestBody",
            "org.springframework.web.bind.annotation.RequestMapping",
            "org.springframework.web.bind.annotation.RestController"
          ],
          "kind": "class",
          "line": 16,
          "method_count": 5,
          "methods": [
            {
              "annotations": [
                "GetMapping"
              ],
              "annotations_raw": [
                "@GetMapping"
              ],
              "complexity_estimate": 1.2,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 26,
              "name": "listUsers",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserController",
              "return_type": "List<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 29,
                "start_column": 5,
                "start_line": 26
              },
              "visibility": "public"
            },
            {
              "annotations": [
                "GetMapping"
              ],
              "annotations_raw": [
                "@GetMapping(\"/{id}\")"
              ],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 31,
              "name": "getUser",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserController",
              "return_type": "ResponseEntity<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 36,
                "start_column": 5,
                "start_line": 31
              },
              "visibility": "package-private"
            },
            {
              "annotations": [
                "PostMapping"
              ],
              "annotations_raw": [
                "@PostMapping"
              ],
              "complexity_estimate": 1.5,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 38,
              "name": "createUser",
              "parameter_count": 1,
              "parameters": [
                "@RequestBody User user"
              ],
              "parent_class": "UserController",
              "return_type": "ResponseEntity<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 42,
                "start_column": 5,
                "start_line": 38
              },
              "visibility": "public"
            },
            {
              "annotations": [
                "PutMapping"
              ],
              "annotations_raw": [
                "@PutMapping(\"/{id}\")"
              ],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 44,
              "name": "updateUser",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserController",
              "return_type": "ResponseEntity<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 49,
                "start_column": 5,
                "start_line": 44
              },
              "visibility": "package-private"
            },
            {
              "annotations": [
                "DeleteMapping"
              ],
              "annotations_raw": [
                "@DeleteMapping(\"/{id}\")"
              ],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
              "line": 51,
              "name": "deleteUser",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserController",
              "return_type": "ResponseEntity<Void>",
              "source_span": {
                "end_column": 6,
                "end_line": 57,
                "start_column": 5,
                "start_line": 51
              },
              "visibility": "package-private"
            }
          ],
          "module": "UserController",
          "name": "UserController",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 58,
            "start_column": 1,
            "start_line": 16
          },
          "visibility": "public"
        },
        {
          "complexity_estimate": 2.0,
          "dependencies": [
            "java.util.List",
            "java.util.Optional",
            "org.springframework.data.jpa.repository.JpaRepository",
            "org.springframework.stereotype.Repository",
            "JpaRepository<User",
            "Long>"
          ],
          "extends": [
            "JpaRepository<User",
            "Long>"
          ],
          "field_count": 0,
          "fields": [],
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
          "implements": [],
          "imports": [
            "java.util.List",
            "java.util.Optional",
            "org.springframework.data.jpa.repository.JpaRepository",
            "org.springframework.stereotype.Repository"
          ],
          "kind": "interface",
          "line": 9,
          "method_count": 2,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.4,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
              "line": 12,
              "name": "findByNameContainingIgnoreCase",
              "parameter_count": 1,
              "parameters": [
                "String name"
              ],
              "parent_class": "UserRepository",
              "return_type": "List<User>",
              "source_span": {
                "end_column": 60,
                "end_line": 12,
                "start_column": 5,
                "start_line": 12
              },
              "visibility": "package-private"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.4,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
              "line": 14,
              "name": "findByEmail",
              "parameter_count": 1,
              "parameters": [
                "String email"
              ],
              "parent_class": "UserRepository",
              "return_type": "Optional<User>",
              "source_span": {
                "end_column": 46,
                "end_line": 14,
                "start_column": 5,
                "start_line": 14
              },
              "visibility": "package-private"
            }
          ],
          "module": "UserRepository",
          "name": "UserRepository",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 15,
            "start_column": 1,
            "start_line": 9
          },
          "visibility": "public"
        },
        {
          "complexity_estimate": 3.9,
          "dependencies": [
            "java.util.List",
            "java.util.Optional",
            "org.springframework.stereotype.Service"
          ],
          "extends": [],
          "field_count": 1,
          "fields": [
            {
              "class_name": "UserService",
              "end_column": 49,
              "end_line": 11,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 11,
              "name": "userRepository",
              "start_column": 5,
              "start_line": 11,
              "type": "UserRepository",
              "visibility": "private"
            }
          ],
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "implements": [],
          "imports": [
            "java.util.List",
            "java.util.Optional",
            "org.springframework.stereotype.Service"
          ],
          "kind": "class",
          "line": 8,
          "method_count": 5,
          "methods": [
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.0,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 17,
              "name": "findAll",
              "parameter_count": 0,
              "parameters": [],
              "parent_class": "UserService",
              "return_type": "List<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 19,
                "start_column": 5,
                "start_line": 17
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 21,
              "name": "findById",
              "parameter_count": 1,
              "parameters": [
                "Long id"
              ],
              "parent_class": "UserService",
              "return_type": "Optional<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 23,
                "start_column": 5,
                "start_line": 21
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 25,
              "name": "create",
              "parameter_count": 1,
              "parameters": [
                "User user"
              ],
              "parent_class": "UserService",
              "return_type": "User",
              "source_span": {
                "end_column": 6,
                "end_line": 27,
                "start_column": 5,
                "start_line": 25
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.6,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 29,
              "name": "update",
              "parameter_count": 2,
              "parameters": [
                "Long id",
                "User updated"
              ],
              "parent_class": "UserService",
              "return_type": "Optional<User>",
              "source_span": {
                "end_column": 6,
                "end_line": 35,
                "start_column": 5,
                "start_line": 29
              },
              "visibility": "public"
            },
            {
              "annotations": [],
              "annotations_raw": [],
              "complexity_estimate": 1.3,
              "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
              "line": 37,
              "name": "delete",
              "parameter_count": 1,
              "parameters": [
                "Long id"
              ],
              "parent_class": "UserService",
              "return_type": "boolean",
              "source_span": {
                "end_column": 6,
                "end_line": 43,
                "start_column": 5,
                "start_line": 37
              },
              "visibility": "public"
            }
          ],
          "module": "UserService",
          "name": "UserService",
          "package": "com.example",
          "source_span": {
            "end_column": 2,
            "end_line": 44,
            "start_column": 1,
            "start_line": 8
          },
          "visibility": "public"
        }
      ],
      "fields": [
        {
          "class_name": "User",
          "end_column": 21,
          "end_line": 13,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 13,
          "name": "id",
          "start_column": 5,
          "start_line": 11,
          "type": "Long",
          "visibility": "private"
        },
        {
          "class_name": "User",
          "end_column": 25,
          "end_line": 15,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 15,
          "name": "name",
          "start_column": 5,
          "start_line": 15,
          "type": "String",
          "visibility": "private"
        },
        {
          "class_name": "User",
          "end_column": 26,
          "end_line": 16,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 16,
          "name": "email",
          "start_column": 5,
          "start_line": 16,
          "type": "String",
          "visibility": "private"
        },
        {
          "class_name": "UserController",
          "end_column": 43,
          "end_line": 20,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 20,
          "name": "userService",
          "start_column": 5,
          "start_line": 20,
          "type": "UserService",
          "visibility": "private"
        },
        {
          "class_name": "UserService",
          "end_column": 49,
          "end_line": 11,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 11,
          "name": "userRepository",
          "start_column": 5,
          "start_line": 11,
          "type": "UserRepository",
          "visibility": "private"
        }
      ],
      "methods": [
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
          "line": 9,
          "name": "main",
          "parameter_count": 1,
          "parameters": [
            "String[] args"
          ],
          "parent_class": "SpringBasicApplication",
          "return_type": "void",
          "source_span": {
            "end_column": 6,
            "end_line": 11,
            "start_column": 5,
            "start_line": 9
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.0,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 26,
          "name": "getId",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "User",
          "return_type": "Long",
          "source_span": {
            "end_column": 6,
            "end_line": 28,
            "start_column": 5,
            "start_line": 26
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 30,
          "name": "setId",
          "parameter_count": 1,
          "parameters": [
            "Long id"
          ],
          "parent_class": "User",
          "return_type": "void",
          "source_span": {
            "end_column": 6,
            "end_line": 32,
            "start_column": 5,
            "start_line": 30
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.0,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 34,
          "name": "getName",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "User",
          "return_type": "String",
          "source_span": {
            "end_column": 6,
            "end_line": 36,
            "start_column": 5,
            "start_line": 34
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 38,
          "name": "setName",
          "parameter_count": 1,
          "parameters": [
            "String name"
          ],
          "parent_class": "User",
          "return_type": "void",
          "source_span": {
            "end_column": 6,
            "end_line": 40,
            "start_column": 5,
            "start_line": 38
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.0,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 42,
          "name": "getEmail",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "User",
          "return_type": "String",
          "source_span": {
            "end_column": 6,
            "end_line": 44,
            "start_column": 5,
            "start_line": 42
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
          "line": 46,
          "name": "setEmail",
          "parameter_count": 1,
          "parameters": [
            "String email"
          ],
          "parent_class": "User",
          "return_type": "void",
          "source_span": {
            "end_column": 6,
            "end_line": 48,
            "start_column": 5,
            "start_line": 46
          },
          "visibility": "public"
        },
        {
          "annotations": [
            "GetMapping"
          ],
          "annotations_raw": [
            "@GetMapping"
          ],
          "complexity_estimate": 1.2,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 26,
          "name": "listUsers",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserController",
          "return_type": "List<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 29,
            "start_column": 5,
            "start_line": 26
          },
          "visibility": "public"
        },
        {
          "annotations": [
            "GetMapping"
          ],
          "annotations_raw": [
            "@GetMapping(\"/{id}\")"
          ],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 31,
          "name": "getUser",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserController",
          "return_type": "ResponseEntity<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 36,
            "start_column": 5,
            "start_line": 31
          },
          "visibility": "package-private"
        },
        {
          "annotations": [
            "PostMapping"
          ],
          "annotations_raw": [
            "@PostMapping"
          ],
          "complexity_estimate": 1.5,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 38,
          "name": "createUser",
          "parameter_count": 1,
          "parameters": [
            "@RequestBody User user"
          ],
          "parent_class": "UserController",
          "return_type": "ResponseEntity<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 42,
            "start_column": 5,
            "start_line": 38
          },
          "visibility": "public"
        },
        {
          "annotations": [
            "PutMapping"
          ],
          "annotations_raw": [
            "@PutMapping(\"/{id}\")"
          ],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 44,
          "name": "updateUser",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserController",
          "return_type": "ResponseEntity<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 49,
            "start_column": 5,
            "start_line": 44
          },
          "visibility": "package-private"
        },
        {
          "annotations": [
            "DeleteMapping"
          ],
          "annotations_raw": [
            "@DeleteMapping(\"/{id}\")"
          ],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
          "line": 51,
          "name": "deleteUser",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserController",
          "return_type": "ResponseEntity<Void>",
          "source_span": {
            "end_column": 6,
            "end_line": 57,
            "start_column": 5,
            "start_line": 51
          },
          "visibility": "package-private"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.4,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
          "line": 12,
          "name": "findByNameContainingIgnoreCase",
          "parameter_count": 1,
          "parameters": [
            "String name"
          ],
          "parent_class": "UserRepository",
          "return_type": "List<User>",
          "source_span": {
            "end_column": 60,
            "end_line": 12,
            "start_column": 5,
            "start_line": 12
          },
          "visibility": "package-private"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.4,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
          "line": 14,
          "name": "findByEmail",
          "parameter_count": 1,
          "parameters": [
            "String email"
          ],
          "parent_class": "UserRepository",
          "return_type": "Optional<User>",
          "source_span": {
            "end_column": 46,
            "end_line": 14,
            "start_column": 5,
            "start_line": 14
          },
          "visibility": "package-private"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.0,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 17,
          "name": "findAll",
          "parameter_count": 0,
          "parameters": [],
          "parent_class": "UserService",
          "return_type": "List<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 19,
            "start_column": 5,
            "start_line": 17
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 21,
          "name": "findById",
          "parameter_count": 1,
          "parameters": [
            "Long id"
          ],
          "parent_class": "UserService",
          "return_type": "Optional<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 23,
            "start_column": 5,
            "start_line": 21
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 25,
          "name": "create",
          "parameter_count": 1,
          "parameters": [
            "User user"
          ],
          "parent_class": "UserService",
          "return_type": "User",
          "source_span": {
            "end_column": 6,
            "end_line": 27,
            "start_column": 5,
            "start_line": 25
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.6,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 29,
          "name": "update",
          "parameter_count": 2,
          "parameters": [
            "Long id",
            "User updated"
          ],
          "parent_class": "UserService",
          "return_type": "Optional<User>",
          "source_span": {
            "end_column": 6,
            "end_line": 35,
            "start_column": 5,
            "start_line": 29
          },
          "visibility": "public"
        },
        {
          "annotations": [],
          "annotations_raw": [],
          "complexity_estimate": 1.3,
          "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
          "line": 37,
          "name": "delete",
          "parameter_count": 1,
          "parameters": [
            "Long id"
          ],
          "parent_class": "UserService",
          "return_type": "boolean",
          "source_span": {
            "end_column": 6,
            "end_line": 43,
            "start_column": 5,
            "start_line": 37
          },
          "visibility": "public"
        }
      ]
    },
    "dependencies": [
      {
        "from": "SpringBasicApplication",
        "kind": "import",
        "to": "org.springframework.boot.SpringApplication"
      },
      {
        "from": "SpringBasicApplication",
        "kind": "import",
        "to": "org.springframework.boot.autoconfigure.SpringBootApplication"
      },
      {
        "from": "User",
        "kind": "import",
        "to": "jakarta.persistence.Entity"
      },
      {
        "from": "User",
        "kind": "import",
        "to": "jakarta.persistence.GeneratedValue"
      },
      {
        "from": "User",
        "kind": "import",
        "to": "jakarta.persistence.GenerationType"
      },
      {
        "from": "User",
        "kind": "import",
        "to": "jakarta.persistence.Id"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "java.util.List"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.http.HttpStatus"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.http.ResponseEntity"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.DeleteMapping"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.GetMapping"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.PathVariable"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.PostMapping"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.PutMapping"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.RequestBody"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.RequestMapping"
      },
      {
        "from": "UserController",
        "kind": "import",
        "to": "org.springframework.web.bind.annotation.RestController"
      },
      {
        "from": "UserRepository",
        "kind": "import",
        "to": "java.util.List"
      },
      {
        "from": "UserRepository",
        "kind": "import",
        "to": "java.util.Optional"
      },
      {
        "from": "UserRepository",
        "kind": "import",
        "to": "org.springframework.data.jpa.repository.JpaRepository"
      },
      {
        "from": "UserRepository",
        "kind": "import",
        "to": "org.springframework.stereotype.Repository"
      },
      {
        "from": "UserRepository",
        "kind": "inheritance",
        "to": "JpaRepository<User"
      },
      {
        "from": "UserRepository",
        "kind": "inheritance",
        "to": "Long>"
      },
      {
        "from": "UserService",
        "kind": "import",
        "to": "java.util.List"
      },
      {
        "from": "UserService",
        "kind": "import",
        "to": "java.util.Optional"
      },
      {
        "from": "UserService",
        "kind": "import",
        "to": "org.springframework.stereotype.Service"
      }
    ],
    "endpoints": [
      {
        "controller": "UserController",
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 31,
        "method": "GET",
        "route": "/{id}"
      },
      {
        "controller": "UserController",
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 44,
        "method": "PUT",
        "route": "/{id}"
      },
      {
        "controller": "UserController",
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 51,
        "method": "DELETE",
        "route": "/{id}"
      }
    ],
    "fields": [
      {
        "class_name": "User",
        "end_column": 21,
        "end_line": 13,
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 13,
        "name": "id",
        "start_column": 5,
        "start_line": 11,
        "type": "Long",
        "visibility": "private"
      },
      {
        "class_name": "User",
        "end_column": 25,
        "end_line": 15,
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 15,
        "name": "name",
        "start_column": 5,
        "start_line": 15,
        "type": "String",
        "visibility": "private"
      },
      {
        "class_name": "User",
        "end_column": 26,
        "end_line": 16,
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 16,
        "name": "email",
        "start_column": 5,
        "start_line": 16,
        "type": "String",
        "visibility": "private"
      },
      {
        "class_name": "UserController",
        "end_column": 43,
        "end_line": 20,
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 20,
        "name": "userService",
        "start_column": 5,
        "start_line": 20,
        "type": "UserService",
        "visibility": "private"
      },
      {
        "class_name": "UserService",
        "end_column": 49,
        "end_line": 11,
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 11,
        "name": "userRepository",
        "start_column": 5,
        "start_line": 11,
        "type": "UserRepository",
        "visibility": "private"
      }
    ],
    "imports": [],
    "language": "",
    "methods": [
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
        "line": 9,
        "module": "SpringBasicApplication",
        "name": "main",
        "package": "com.example",
        "parameters": [
          "String[] args"
        ],
        "parent_class": "SpringBasicApplication",
        "return_type": "void",
        "source_span": {
          "end_column": 6,
          "end_line": 11,
          "start_column": 5,
          "start_line": 9
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 26,
        "module": "User",
        "name": "getId",
        "package": "com.example",
        "parameters": [],
        "parent_class": "User",
        "return_type": "Long",
        "source_span": {
          "end_column": 6,
          "end_line": 28,
          "start_column": 5,
          "start_line": 26
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 30,
        "module": "User",
        "name": "setId",
        "package": "com.example",
        "parameters": [
          "Long id"
        ],
        "parent_class": "User",
        "return_type": "void",
        "source_span": {
          "end_column": 6,
          "end_line": 32,
          "start_column": 5,
          "start_line": 30
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 34,
        "module": "User",
        "name": "getName",
        "package": "com.example",
        "parameters": [],
        "parent_class": "User",
        "return_type": "String",
        "source_span": {
          "end_column": 6,
          "end_line": 36,
          "start_column": 5,
          "start_line": 34
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 38,
        "module": "User",
        "name": "setName",
        "package": "com.example",
        "parameters": [
          "String name"
        ],
        "parent_class": "User",
        "return_type": "void",
        "source_span": {
          "end_column": 6,
          "end_line": 40,
          "start_column": 5,
          "start_line": 38
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 42,
        "module": "User",
        "name": "getEmail",
        "package": "com.example",
        "parameters": [],
        "parent_class": "User",
        "return_type": "String",
        "source_span": {
          "end_column": 6,
          "end_line": 44,
          "start_column": 5,
          "start_line": 42
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "line": 46,
        "module": "User",
        "name": "setEmail",
        "package": "com.example",
        "parameters": [
          "String email"
        ],
        "parent_class": "User",
        "return_type": "void",
        "source_span": {
          "end_column": 6,
          "end_line": 48,
          "start_column": 5,
          "start_line": 46
        },
        "visibility": "public"
      },
      {
        "annotations": [
          "GetMapping"
        ],
        "annotations_raw": [
          "@GetMapping"
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 26,
        "module": "UserController",
        "name": "listUsers",
        "package": "com.example",
        "parameters": [],
        "parent_class": "UserController",
        "return_type": "List<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 29,
          "start_column": 5,
          "start_line": 26
        },
        "visibility": "public"
      },
      {
        "annotations": [
          "GetMapping"
        ],
        "annotations_raw": [
          "@GetMapping(\"/{id}\")"
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 31,
        "module": "UserController",
        "name": "getUser",
        "package": "com.example",
        "parameters": [],
        "parent_class": "UserController",
        "return_type": "ResponseEntity<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 36,
          "start_column": 5,
          "start_line": 31
        },
        "visibility": "package-private"
      },
      {
        "annotations": [
          "PostMapping"
        ],
        "annotations_raw": [
          "@PostMapping"
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 38,
        "module": "UserController",
        "name": "createUser",
        "package": "com.example",
        "parameters": [
          "@RequestBody User user"
        ],
        "parent_class": "UserController",
        "return_type": "ResponseEntity<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 42,
          "start_column": 5,
          "start_line": 38
        },
        "visibility": "public"
      },
      {
        "annotations": [
          "PutMapping"
        ],
        "annotations_raw": [
          "@PutMapping(\"/{id}\")"
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 44,
        "module": "UserController",
        "name": "updateUser",
        "package": "com.example",
        "parameters": [],
        "parent_class": "UserController",
        "return_type": "ResponseEntity<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 49,
          "start_column": 5,
          "start_line": 44
        },
        "visibility": "package-private"
      },
      {
        "annotations": [
          "DeleteMapping"
        ],
        "annotations_raw": [
          "@DeleteMapping(\"/{id}\")"
        ],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "line": 51,
        "module": "UserController",
        "name": "deleteUser",
        "package": "com.example",
        "parameters": [],
        "parent_class": "UserController",
        "return_type": "ResponseEntity<Void>",
        "source_span": {
          "end_column": 6,
          "end_line": 57,
          "start_column": 5,
          "start_line": 51
        },
        "visibility": "package-private"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
        "line": 12,
        "module": "UserRepository",
        "name": "findByNameContainingIgnoreCase",
        "package": "com.example",
        "parameters": [
          "String name"
        ],
        "parent_class": "UserRepository",
        "return_type": "List<User>",
        "source_span": {
          "end_column": 60,
          "end_line": 12,
          "start_column": 5,
          "start_line": 12
        },
        "visibility": "package-private"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
        "line": 14,
        "module": "UserRepository",
        "name": "findByEmail",
        "package": "com.example",
        "parameters": [
          "String email"
        ],
        "parent_class": "UserRepository",
        "return_type": "Optional<User>",
        "source_span": {
          "end_column": 46,
          "end_line": 14,
          "start_column": 5,
          "start_line": 14
        },
        "visibility": "package-private"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 17,
        "module": "UserService",
        "name": "findAll",
        "package": "com.example",
        "parameters": [],
        "parent_class": "UserService",
        "return_type": "List<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 19,
          "start_column": 5,
          "start_line": 17
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 21,
        "module": "UserService",
        "name": "findById",
        "package": "com.example",
        "parameters": [
          "Long id"
        ],
        "parent_class": "UserService",
        "return_type": "Optional<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 23,
          "start_column": 5,
          "start_line": 21
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 25,
        "module": "UserService",
        "name": "create",
        "package": "com.example",
        "parameters": [
          "User user"
        ],
        "parent_class": "UserService",
        "return_type": "User",
        "source_span": {
          "end_column": 6,
          "end_line": 27,
          "start_column": 5,
          "start_line": 25
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 29,
        "module": "UserService",
        "name": "update",
        "package": "com.example",
        "parameters": [
          "Long id",
          "User updated"
        ],
        "parent_class": "UserService",
        "return_type": "Optional<User>",
        "source_span": {
          "end_column": 6,
          "end_line": 35,
          "start_column": 5,
          "start_line": 29
        },
        "visibility": "public"
      },
      {
        "annotations": [],
        "annotations_raw": [],
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "line": 37,
        "module": "UserService",
        "name": "delete",
        "package": "com.example",
        "parameters": [
          "Long id"
        ],
        "parent_class": "UserService",
        "return_type": "boolean",
        "source_span": {
          "end_column": 6,
          "end_line": 43,
          "start_column": 5,
          "start_line": 37
        },
        "visibility": "public"
      }
    ],
    "module": "",
    "modules": [
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
        "name": "SpringBasicApplication",
        "package": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "name": "User",
        "package": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "name": "UserController",
        "package": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
        "name": "UserRepository",
        "package": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "name": "UserService",
        "package": "com.example"
      }
    ],
    "package": "",
    "packages": [
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\SpringBasicApplication.java",
        "name": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\User.java",
        "name": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserController.java",
        "name": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserRepository.java",
        "name": "com.example"
      },
      {
        "file": "c:\\dev\\apkg\\examples\\spring-basic\\src\\main\\java\\com\\example\\UserService.java",
        "name": "com.example"
      }
    ]
  }
};
