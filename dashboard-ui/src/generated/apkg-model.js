export const apkgModel = {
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
        "file": "src\\main\\java\\HelloController.java",
        "importance_score": 0.63,
        "line": 4,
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
          "hello"
        ],
        "name": "HelloController",
        "primary_intent": "Lógica de negocio",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "role": "Punto de entrada HTTP",
        "summary": "HelloController actúa como punto de entrada http y su intención dominante es lógica de negocio.",
        "top_methods": [
          "hello"
        ],
        "type": "controller"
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
        "file": "src\\main\\java\\UserService.java",
        "importance_score": 0.61,
        "line": 3,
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
          "getUser"
        ],
        "name": "UserService",
        "primary_intent": "Lectura / consulta",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "role": "Capa de orquestación del negocio",
        "summary": "UserService actúa como capa de orquestación del negocio y su intención dominante es lectura / consulta.",
        "top_methods": [
          "getUser"
        ],
        "type": "service"
      }
    ]
  },
  "metadata": {
    "analysis_duration_seconds": 0.020834599999943748,
    "apkg_version": "1.1.0",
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
      "entities_hash": "aec4faa975889dc77106a04e6210acd9ad1b2473f9549427866fdb17a11b7250",
      "repo_hash": "e33f0102abb3e51921023e8ba6d5aba6293c3a6acbef3a2ff8cf445e3bb4e490"
    },
    "generated_at": "2026-05-26T11:40:23.932368+00:00",
    "generation_time": "0.02s",
    "generation_time_seconds": 0.020834599999943748,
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
        "entities_hash": "aec4faa975889dc77106a04e6210acd9ad1b2473f9549427866fdb17a11b7250",
        "repo_hash": "e33f0102abb3e51921023e8ba6d5aba6293c3a6acbef3a2ff8cf445e3bb4e490"
      },
      "throughput_files_per_second": 95.99,
      "timing": {
        "analyzer": 7.320000440813601e-05,
        "detector": 0.007682299998123199,
        "model": 0.0006466000049840659,
        "parser": 0.009466199990129098,
        "scanner": 0.002788799989502877,
        "total": 0.020834599999943748
      }
    },
    "project_name": "demo",
    "project_path": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo"
  },
  "relations": {
    "calls": [],
    "dependencies": []
  },
  "schema_version": "1.0",
  "universal": {
    "classes": [
      {
        "annotations": [
          "RestController"
        ],
        "annotations_raw": [
          "@RestController"
        ],
        "dependencies": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "implements": [],
        "imports": [
          "org.springframework.web.bind.annotation.RestController",
          "org.springframework.web.bind.annotation.GetMapping"
        ],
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
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
            "line": 6,
            "module": "HelloController",
            "name": "hello",
            "package": "",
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
        "dependencies": [
          "org.springframework.stereotype.Service"
        ],
        "extends": [],
        "fields": [],
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "implements": [],
        "imports": [
          "org.springframework.stereotype.Service"
        ],
        "kind": "class",
        "line": 3,
        "methods": [
          {
            "annotations": [],
            "annotations_raw": [],
            "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
            "line": 5,
            "module": "UserService",
            "name": "getUser",
            "package": "",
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
        "stereotype": "Service",
        "visibility": "public"
      }
    ],
    "contracts": {
      "classes": [
        {
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.web.bind.annotation.RestController",
            "org.springframework.web.bind.annotation.GetMapping"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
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
              "complexity_estimate": 1.2,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
              "line": 6,
              "name": "hello",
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
          "complexity_estimate": 1.5,
          "dependencies": [
            "org.springframework.stereotype.Service"
          ],
          "extends": [],
          "field_count": 0,
          "fields": [],
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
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
              "complexity_estimate": 1.0,
              "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
              "line": 5,
              "name": "getUser",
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
          "complexity_estimate": 1.2,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
          "line": 6,
          "name": "hello",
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
          "complexity_estimate": 1.0,
          "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
          "line": 5,
          "name": "getUser",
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "line": 6,
        "module": "HelloController",
        "name": "hello",
        "package": "",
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
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "line": 5,
        "module": "UserService",
        "name": "getUser",
        "package": "",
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
    "module": "",
    "modules": [
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\HelloController.java",
        "name": "HelloController",
        "package": ""
      },
      {
        "file": "C:\\Users\\amilan\\AppData\\Local\\Temp\\pytest-of-amilan\\pytest-280\\test_compare_command_writes_co0\\demo\\src\\main\\java\\UserService.java",
        "name": "UserService",
        "package": ""
      }
    ],
    "package": "",
    "packages": []
  }
};
