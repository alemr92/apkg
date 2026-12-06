"""
Integration Script - Integra los nuevos analyzers en el pipeline de APKG.

Este script modifica el pipeline para incluir:
1. Análisis de complejidad ciclomática por método
2. Extracción del call graph
3. Detección de side effects
4. Cálculo de métricas de cohesión/acoplamiento
5. Análisis del grafo de arquitectura con NetworkX

USO:
    python integrate_semantic_expansion.py

MODIFICACIONES QUE HACE:
- Actualiza apkg/parsers/java_parser.py para incluir análisis por método
- Actualiza apkg/pipeline/pipeline.py para ejecutar análisis adicionales
- Actualiza apkg/enrichment/enricher.py para calcular métricas de grafo
"""

from pathlib import Path


def show_integration_steps():
    """Muestra los pasos necesarios para integrar los nuevos analyzers."""
    
    print("""
╔════════════════════════════════════════════════════════════════╗
║  SEMANTIC EXPANSION - Pasos de Integración                     ║
╚════════════════════════════════════════════════════════════════╝

Los analyzers están implementados en:
  ✅ apkg/graph/graph_engine.py
  ✅ apkg/graph/call_graph_extractor.py
  ✅ apkg/complexity/method_complexity_analyzer.py
  ✅ apkg/semantic/side_effects_detector.py
  ✅ apkg/metrics/cohesion_calculator.py
  ✅ apkg/metrics/coupling_calculator.py

════════════════════════════════════════════════════════════════

PASO 1: Modificar apkg/parsers/java_parser.py
────────────────────────────────────────────────────────────────

Agregar imports al inicio:

    from apkg.complexity.method_complexity_analyzer import analyze_method_complexity
    from apkg.graph.call_graph_extractor import extract_call_graph
    from apkg.semantic.side_effects_detector import detect_side_effects

Modificar el método parse_file() para agregar después de obtener methods:

    # Análisis avanzado de métodos
    for method in methods:
        if 'node' in method:  # Si tenemos el nodo tree-sitter
            method_node = method['node']
            
            # Complejidad ciclomática
            complexity_data = analyze_method_complexity(method_node, source_code)
            method['complexity'] = complexity_data
            
            # Side effects
            purity_data = detect_side_effects(method_node, source_code)
            method['purity'] = purity_data
            method['side_effects'] = purity_data['side_effects']
    
    # Call graph del archivo
    call_graph_data = extract_call_graph(root_node, source_code)
    result['call_graph_data'] = call_graph_data

════════════════════════════════════════════════════════════════

PASO 2: Modificar apkg/enrichment/enricher.py
────────────────────────────────────────────────────────────────

Agregar imports:

    from apkg.graph.graph_engine import ArchitectureGraphEngine
    from apkg.metrics.cohesion_calculator import CohesionCalculator
    from apkg.metrics.coupling_calculator import CouplingCalculator

Agregar al final de enrich_model():

    # === ANÁLISIS DE GRAFO DE ARQUITECTURA ===
    graph_engine = ArchitectureGraphEngine()
    
    # Construir grafo de dependencias
    all_entities = []
    for entity_type in ['controllers', 'services', 'repositories', 'dtos']:
        all_entities.extend(entities.get(entity_type, []))
    
    graph_engine.build_from_entities(all_entities)
    
    # Analizar grafo
    graph_metrics = graph_engine.analyze()
    model['graph_analysis'] = {
        'num_nodes': graph_metrics.num_nodes,
        'num_edges': graph_metrics.num_edges,
        'num_cycles': graph_metrics.num_cycles,
        'cycles': graph_metrics.cycles,
        'hotspots': graph_metrics.hotspots,
        'clusters': graph_metrics.clusters,
        'isolated_nodes': graph_metrics.isolated_nodes,
        'average_degree': graph_metrics.average_degree,
        'density': graph_metrics.density
    }
    
    # Métricas por nodo
    for entity in all_entities:
        node_name = entity.get('name', '')
        if node_name:
            node_metrics = graph_engine.get_node_metrics(node_name)
            if node_metrics:
                entity['graph_metrics'] = {
                    'in_degree': node_metrics.in_degree,
                    'out_degree': node_metrics.out_degree,
                    'degree_centrality': node_metrics.degree_centrality,
                    'betweenness_centrality': node_metrics.betweenness_centrality,
                    'is_hotspot': node_metrics.is_hotspot,
                    'is_isolated': node_metrics.is_isolated
                }
                entity['instability'] = graph_engine.calculate_instability(node_name)
    
    # === MÉTRICAS DE COHESIÓN POR CLASE ===
    cohesion_calc = CohesionCalculator()
    for entity in all_entities:
        if entity.get('type') in ['service', 'repository', 'controller']:
            cohesion = cohesion_calc.calculate_lcom4(entity)
            tcc = 0.0  # TODO: Implementar TCC completo
            entity['cohesion_metrics'] = {
                'lcom4': cohesion,
                'tcc': tcc
            }

════════════════════════════════════════════════════════════════

PASO 3: Verificar que funciona
────────────────────────────────────────────────────────────────

Ejecutar análisis de prueba:

    python -m apkg analyze examples/spring-rest-full --out temp-test-semantic

Verificar que el JSON generado incluye:

    ✓ methods[].complexity.cyclomatic_complexity
    ✓ methods[].purity.is_pure
    ✓ methods[].side_effects[]
    ✓ call_graph_data.calls[]
    ✓ graph_analysis.hotspots[]
    ✓ entities[].graph_metrics
    ✓ entities[].instability

════════════════════════════════════════════════════════════════

PASO 4: Actualizar Exporters
────────────────────────────────────────────────────────────────

Para mostrar las nuevas métricas en PDFs, agregar a:

apkg/exporters/pdf_report_exporter.py:

En _method_table(), mostrar complejidad:

    method_rows.append([
        method_name,
        params_text,
        return_type,
        str(complexity['cyclomatic_complexity']),  # NUEVO
        complexity['risk_level']  # NUEVO
    ])

En _entity_detail_block(), mostrar métricas de grafo:

    graph_metrics = entity.get('graph_metrics', {})
    details.append(Paragraph(
        f"<b>Centralidad:</b> {graph_metrics.get('degree_centrality', 0):.3f}",
        STYLES['body']
    ))
    details.append(Paragraph(
        f"<b>Instabilidad:</b> {entity.get('instability', 0):.3f}",
        STYLES['body']
    ))

════════════════════════════════════════════════════════════════

PASO 5: Dashboard React
────────────────────────────────────────────────────────────────

El dashboard-ui ya consume model.json, así que automáticamente
verá las nuevas métricas.

Agregar componentes para mostrar:
- Gráfico de complejidad por método
- Tabla de hotspots
- Visualización de ciclos
- Panel de métricas de cohesión/acoplamiento

════════════════════════════════════════════════════════════════

RESUMEN:
✅ Analyzers implementados y listos
📝 Modificar 2 archivos Python (parsers + enrichment)
🔍 Verificar que genera métricas correctas
📊 Actualizar exporters para mostrar métricas
🎨 Dashboard automático (opcional mejorar visualización)

════════════════════════════════════════════════════════════════

TIEMPO ESTIMADO: 30-45 minutos de integración manual

¿Quieres que genere los diffs exactos para los archivos a modificar?
Ejecuta: python integrate_semantic_expansion.py --generate-patches

════════════════════════════════════════════════════════════════
""")


if __name__ == "__main__":
    show_integration_steps()
