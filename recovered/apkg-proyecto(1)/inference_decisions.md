# Inference Decisions

APKG is intentionally heuristic-driven. This page documents the main decisions that shape how the analyzer infers structure from Java and Spring Boot projects so the output stays auditable and predictable.

## Why heuristics exist

APKG targets deterministic static analysis without LLM-assisted guessing. That means it prefers stable project signals over speculative inference:

- file and path structure
- Java annotations
- Spring naming conventions
- module and package grouping
- explicit HTTP route declarations

When a signal is missing, APKG usually falls back to a conservative value instead of inventing structure.

## Current inference rules

### Project stack detection

- Java is detected when `*.java` files exist under the repository root.
- Maven is detected from `pom.xml`.
- Gradle is detected from `build.gradle` or `build.gradle.kts`.
- Spring Boot is detected from Spring Boot coordinates or starter dependencies in build metadata.

These decisions are documented in [architecture.md](architecture.md) and implemented in the detector layer.

### Entity classification

The analyzer classifies entities primarily from annotations and naming patterns:

- `@RestController` and `@Controller` map to controllers.
- `@Service` maps to services.
- `@Repository` maps to repositories.
- `DTO` and `Dto` suffixes map to DTOs.

If a class does not match a stereotype, APKG keeps the entity explicit but avoids forcing a stronger architectural role.

### Relationship inference

APKG infers simple call-style relationships from Spring naming conventions:

- `FooController` can point to `FooService`.
- `FooService` can point to `FooRepository`.

This is a bounded heuristic, not a full call graph. It is used to expose likely architectural flow, not to prove runtime execution paths.

### Endpoint inference

Endpoints are emitted only when APKG sees explicit route annotations such as `@RequestMapping`, `@GetMapping`, or `@PostMapping`.

APKG combines class-level and method-level paths when both are present. If a controller method does not declare a route, it is not treated as an endpoint.

### Confidence scoring

Confidence is computed from the available evidence and uses a conservative minimum-style aggregation.

Typical signals:

- annotation-based signals are strongest
- naming-pattern signals are moderate
- location/package heuristics are fallback signals

The score is intentionally transparent so the UI and exports can explain why a classification was chosen.

### Module and context grouping

Module maps, module dependencies, and context maps are derived from file paths and package boundaries. These views are meant to summarize the repository structure, not to redefine the source model.

When boundaries are unclear, APKG keeps the grouping approximate and records the uncertainty in the exported summary data.

### Layer health and risk flags

Layer health is a diagnostic view. It highlights structural warnings such as:

- controllers depending on lower-level details in ways that look inverted
- modules that are too central
- classes that are too heavy
- boundaries that appear crossed too often

These flags are descriptive, not prescriptive. They are used to help a reviewer focus on likely design hotspots.

### Comparison and audit trail

Comparison exports record:

- current output path
- baseline output path
- generated report path
- changed metrics and fingerprints

This makes repeated reviews traceable and allows the dashboard to show where the comparison came from.

## What APKG does not infer in V1

- full interprocedural call graphs
- bytecode-level behavior
- runtime dependency injection flows
- non-Spring framework conventions beyond the documented heuristics
- semantic intent beyond what can be grounded in source structure

## Practical reading rule

Treat APKG output as a structured, conservative review aid. If a result is derived from a heuristic, the safest assumption is that it is useful for triage, but not final proof.

For the implementation-level details behind these rules, see [specification.md](specification.md) and [architecture.md](architecture.md).
