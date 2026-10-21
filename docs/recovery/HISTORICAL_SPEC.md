# ESPECIFICACIÓN MAESTRA HISTÓRICA CONSOLIDADA DE APKG (FASE 3)

**Versión del documento**: 2.6-consolidated  
**Fecha de consolidación**: 2026-10-21  
**Autoría de consolidación**: Antigravity (Auditor Técnico y Arquitecto Sénior)  
**Fuentes primarias**: `documento.docx` (25 capítulos), `documento.pdf` (40 ADRs), historial del chat de desarrollo (Mayo–Junio 2026), `apkg-project` y repositorio local.

---

## 1. Visión del Producto y Objetivos

**APKG (AI Project Knowledge Generator)** es una plataforma industrial de inteligencia arquitectónica de software diseñada para transformar código fuente (comenzando por el ecosistema Java / Spring Boot y expandiéndose a TypeScript y Python) en un **Knowledge Model** determinista, unificado, navegable y enriquecido semánticamente.

### Principios Fundamentales:
1. **Determinismo primero, IA después**: El 100% de la información estructural, sintáctica y de dependencias se extrae de forma rigurosa y matemática sin invenciones estocásticas. Los modelos de IA se reservan exclusivamente para enriquecimiento semántico, resúmenes contextuales y sugerencias de refactorización.
2. **Knowledge Model como núcleo universal**: Toda vista (CLI, informes PDF, dashboards interactivos, diagramas Mermaid, OpenAPI) es una proyección desacoplada del mismo metamodelo canónico.
3. **Cero ejecución arbitraria**: El código analizado jamás se compila ni ejecuta dentro del motor de análisis; la inspección es 100% estática basada en árboles sintácticos (AST) y análisis léxico.
4. **Gobierno y evolución transparente**: Soporte para versionado semántico, reglas de arquitectura (Architecture Rules Engine), métricas de cohesión/acoplamiento y registro de decisiones (ADRs).

---

## 2. Problema que Resuelve y Audiencia Objetivo

### Problema:
- Pérdida de conocimiento en proyectos legados y microservicios complejos.
- Desconexión entre la arquitectura implementada y la arquitectura documentada.
- Dificultad para detectar dependencias circulares, cuellos de botella ("God Classes", "Fat Controllers"), acoplamiento excesivo y deuda técnica antes de que provoquen incidentes.
- Ausencia de diagramas arquitectónicos y documentación viva siempre sincronizada con el código fuente.

### Audiencia Objetivo:
- **Líderes Técnicos y Arquitectos**: Para auditar la salud del sistema, aplicar reglas de gobernanza, identificar cuellos de botella y evaluar riesgos.
- **Desarrolladores Nuevos (Onboarding)**: Para comprender de inmediato el mapa de componentes, endpoints, servicios y entidades del proyecto.
- **Desarrolladores Senior**: Para planificar refactorizaciones de impacto controlado analizando grafos de llamadas y efectos secundarios.

---

## 3. Alcance Funcional y Roadmap

### 3.1. Funcionalidades Incluidas (Alcance V1.0 → V2.6):
- **Escaneo y Detección de Stack**: Detección automática de Java, Spring Boot, Maven, Gradle, empaquetados e infraestructura.
- **Parsing AST Híbrido**: Tree-sitter para análisis gramatical profundo, asistido por analizadores regex deterministas para resiliencia ante errores de sintaxis.
- **Extracción de Entidades Arquitectónicas**: Controladores REST, Servicios, Repositorios, Entidades JPA, DTOs, Configuraciones y Modelos de Dominio.
- **Metamodelo Unificado (Knowledge Model)**: Generación determinista de `model.json` y `SUMMARY.json`.
- **Análisis de Complejidad y Calidad**:
  - Complejidad ciclomática y cognitiva por método.
  - Métricas de cohesión: LCOM4, TCC, LCC.
  - Métricas de acoplamiento: Fan-In, Fan-Out, Inestabilidad de Martin, Distancia a la Secuencia Principal.
  - Detección de pureza funcional y clasificación de efectos secundarios (DB, I/O, Red, Modificación de estado).
- **Análisis de Grafo y Flujo**:
  - Grafo de llamadas entre métodos (Call Graph).
  - Trazado de flujo de peticiones (Request Tracer) y generación de diagramas de secuencia Mermaid.
  - Detección de ciclos, comunidades (Louvain/NetworkX) y componentes críticos (Hotspots).
- **Vistas Arquitectónicas C4**: Modelos C4 Context, Container, Component y Dependency.
- **Workspace Intelligence & Persistencia**: Base de datos SQLite para almacenar snapshots, comparar análisis entre commits y rastrear la evolución temporal.
- **Git Intelligence**: Análisis de churn, frecuencias de commit y detección de zonas de alta fricción en Git.
- **Exportadores Múltiples**:
  - Informes PDF segmentados: `AUDIT_REPORT.pdf`, `ONBOARDING.pdf`, `TECHNICAL_REPORT.pdf`.
  - Documentación Markdown interactiva y especificación OpenAPI.
- **Dashboard Web Moderno (React + Tailwind + Vite)**: Interfaz rica con navegación tipo Tabler, tarjetas KPI, explorador de dependencias, grafos Cytoscape y temas oscuros.
- **Asistente de IA para Refactorización**: Sugerencias de solución guiadas para mitigar code smells y descomponer clases complejas.

### 3.2. Funcionalidades Excluidas / Descartadas:
- **Streamlit**: Descartado por limitaciones en escalabilidad, diseño rígido y colisiones con el flujo SPA.
- **Ejecución dinámica de código / Bytecode injection**: Prohibido por diseño de seguridad.
- **Auto-commit no supervisado a ramas productivas**: Requiere confirmación y supervisión humana explícita.

---

## 4. Arquitectura Lógica y Tecnológica

```
┌────────────────────────────────────────────────────────┐
│               Presentación & Usuario                   │
│   Dashboard React (Vite / Tabler / Cytoscape) / CLI    │
└───────────────▲────────────────────────▲───────────────┘
                │                        │
       REST / WebSocket            CLI Commands
                │                        │
┌───────────────▼────────────────────────▼───────────────┐
│              Servidor / Orquestador                    │
│          FastAPI / Pipeline Orchestrator               │
└───────────────▲────────────────────────▲───────────────┘
                │                        │
┌───────────────▼────────────────────────▼───────────────┐
│               Motor Central APKG                       │
│  ┌──────────────┐   ┌──────────────┐  ┌──────────────┐ │
│  │   Scanner    │──▶│ Parsers AST  │─▶│   Analyzer   │ │
│  └──────────────┘   └──────────────┘  └──────┬───────┘ │
│                                              ▼         │
│  ┌──────────────┐   ┌──────────────┐  ┌──────────────┐ │
│  │  Workspace   │◀──│Model Builder │◀─│  Enrichment  │ │
│  │   (SQLite)   │   │  (Metamodel) │  │  (Metrics &  │ │
│  └──────────────┘   └──────┬───────┘  │   Semantics) │ │
│                            │          └──────────────┘ │
│                            ▼                           │
│                     ┌──────────────┐                   │
│                     │  Exporters   │                   │
│                     │ (PDF/MD/JSON)│                   │
│                     └──────────────┘                   │
└────────────────────────────────────────────────────────┘
```

### Tecnologías Clave:
- **Backend**: Python 3.10+ (validado en 3.12).
- **Parsing**: Tree-sitter + Regex robusto.
- **Análisis de Grafos**: NetworkX.
- **Servidor API**: FastAPI, Uvicorn, WebSockets.
- **Persistencia**: SQLite3 con soporte opcional para PostgreSQL.
- **Generación de Documentos**: ReportLab (PDFs industriales), Jinja2 (HTML/Markdown).
- **Frontend**: React 18, Vite, TailwindCSS, Cytoscape.js, Recharts, Lucide Icons, Zustand.

---

## 5. Modelo de Datos Canónico (Knowledge Model)

El modelo de datos generado por APKG (`model.json`) sigue un esquema declarativo estricto:

```json
{
  "project_info": {
    "name": "example-service",
    "version": "1.0.0",
    "language": "java",
    "framework": "spring-boot",
    "fingerprint": "sha256:..."
  },
  "entities": [
    {
      "name": "OrderController",
      "type": "controller",
      "package": "com.example.orders",
      "file_path": "src/main/java/.../OrderController.java",
      "methods": [
        {
          "name": "createOrder",
          "visibility": "public",
          "return_type": "ResponseEntity<Order>",
          "complexity": {
            "cyclomatic_complexity": 5,
            "cognitive_complexity": 3,
            "risk_level": "low"
          },
          "purity": {
            "is_pure": false,
            "purity_level": "mutating",
            "num_side_effects": 2
          },
          "side_effects": [
            { "type": "database_write", "target": "orderRepository.save" }
          ]
        }
      ],
      "graph_metrics": {
        "degree_centrality": 0.35,
        "betweenness_centrality": 0.12,
        "is_hotspot": false
      },
      "cohesion_metrics": {
        "lcom4": 1,
        "interpretation": "high"
      },
      "coupling_metrics": {
        "fan_in": 2,
        "fan_out": 4,
        "instability": 0.667
      }
    }
  ],
  "relationships": [
    {
      "source": "OrderController",
      "target": "OrderService",
      "type": "depends_on"
    }
  ],
  "architecture_analysis": {
    "score": {
      "overall": 82,
      "grade": "B",
      "health_status": "Good"
    },
    "smells": [],
    "cycles": []
  }
}
```

---

## 6. Seguridad y Gobernanza

1. **Aislamiento de Código**: Lectura pasiva de ficheros; no se ejecutan compiladores de terceros ni scripts embebidos en el repositorio analizado.
2. **Protección de Secretos**: Exclusión explícita de ficheros `.env`, credenciales `.key`, `.pem`, tokens de acceso y contraseñas.
3. **Determinismo**: El mismo código de entrada analizado con la misma configuración genera idéntico Knowledge Model y huella criptográfica SHA-256.

---

## 7. Definition of Done (DoD)

Una funcionalidad se considera terminada si y solo si:
- Código fuente integrado en el árbol canónico de APKG.
- Pruebas unitarias y de integración pasando sin errores.
- Contrato de datos verificado con el frontend y exportadores.
- Libre de dependencias huérfanas o temporales.
- Documentación y justificación técnica registrada en los entregables de recuperación.
