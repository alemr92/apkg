"""
Muestra resumen del análisis arquitectónico enriquecido.
"""
import json
import sys
from pathlib import Path


def print_separator(char="=", length=80):
    print(char * length)


def print_section(title):
    print()
    print_separator()
    print(f"  {title}")
    print_separator()
    print()


def show_architecture_analysis(model_path: str):
    """Muestra un resumen del análisis arquitectónico."""
    
    model_file = Path(model_path)
    if not model_file.exists():
        print(f"❌ No se encontró el archivo: {model_path}")
        return
    
    with open(model_file, 'r', encoding='utf-8') as f:
        model = json.load(f)
    
    analysis = model.get("architecture_analysis")
    if not analysis:
        print("❌ El modelo no contiene análisis arquitectónico enriquecido.")
        return
    
    # Header
    print_section("🏗️  APKG - ANÁLISIS ARQUITECTÓNICO ENRIQUECIDO")
    
    # Score
    score = analysis.get("score", {})
    print("📊 ARQUITECTURA SCORE")
    print(f"   Overall Score: {score.get('overall', 0)}/100")
    print(f"   Grade: {score.get('grade', 'F')}")
    print(f"   Health Status: {score.get('health_status', 'Desconocido')}")
    print()
    
    dimensions = score.get("dimensions", {})
    if dimensions:
        print("   Dimensiones:")
        for dim, value in dimensions.items():
            bars = "█" * int(value / 10)
            print(f"      {dim:20} {value:5.1f}/100  {bars}")
    
    # Graph
    print_section("🕸️  ANÁLISIS DE GRAFOS")
    graph = analysis.get("graph", {})
    print(f"   Nodos: {graph.get('num_nodes', 0)}")
    print(f"   Aristas: {graph.get('num_edges', 0)}")
    print(f"   Grado promedio: {graph.get('average_degree', 0):.2f}")
    print(f"   Densidad: {graph.get('density', 0):.3f}")
    print(f"   Ciclos detectados: {graph.get('num_cycles', 0)}")
    
    hotspots = graph.get("hotspots", [])
    if hotspots:
        print(f"\n   Top {min(5, len(hotspots))} Hotspots:")
        for i, h in enumerate(hotspots[:5], 1):
            print(f"      {i}. {h.get('name', '')} (centralidad: {h.get('degree_centrality', 0):.3f})")
    
    clusters = graph.get("clusters", [])
    if clusters:
        print(f"\n   Clusters detectados: {len(clusters)}")
    
    isolated = graph.get("isolated_nodes", [])
    if isolated:
        print(f"\n   Nodos aislados: {len(isolated)}")
    
    # Smells
    print_section("👃 SMELLS ARQUITECTÓNICOS")
    smells_data = analysis.get("smells", {})
    smell_summary = smells_data.get("summary", {})
    
    total_smells = smell_summary.get("total_smells", 0)
    print(f"   Total smells detectados: {total_smells}")
    
    if total_smells > 0:
        by_severity = smell_summary.get("by_severity", {})
        print(f"\n   Por severidad:")
        for sev in ["critical", "high", "medium", "low"]:
            count = by_severity.get(sev, 0)
            if count > 0:
                icon = "🔴" if sev == "critical" else "🟠" if sev == "high" else "🟡" if sev == "medium" else "🟢"
                print(f"      {icon} {sev:10} {count}")
        
        by_type = smell_summary.get("by_type", {})
        if by_type:
            print(f"\n   Por tipo:")
            for smell_type, count in sorted(by_type.items(), key=lambda x: x[1], reverse=True):
                print(f"      - {smell_type:30} {count}")
        
        # Mostrar algunos smells
        smells = smells_data.get("detected", [])
        if smells:
            print(f"\n   Ejemplos de smells detectados:")
            for smell in smells[:5]:
                print(f"      • [{smell.get('severity', '').upper()}] {smell.get('type', '')}")
                print(f"        {smell.get('entity', '')} - {smell.get('description', '')[:80]}...")
    else:
        print("   ✅ No se detectaron smells arquitectónicos.")
    
    # Insights
    print_section("💡 INSIGHTS Y RECOMENDACIONES")
    insights_data = analysis.get("insights", {})
    insight_summary = insights_data.get("summary", {})
    
    total_insights = insight_summary.get("total_insights", 0)
    print(f"   Total insights generados: {total_insights}")
    
    if total_insights > 0:
        by_type = insight_summary.get("by_type", {})
        print(f"\n   Por tipo:")
        for itype in ["risk", "observation", "recommendation", "strength"]:
            count = by_type.get(itype, 0)
            if count > 0:
                icon = "⚠️" if itype == "risk" else "👁️" if itype == "observation" else "💡" if itype == "recommendation" else "✨"
                print(f"      {icon} {itype:15} {count}")
        
        top_insights = insights_data.get("top_insights", [])
        if top_insights:
            print(f"\n   Top {min(10, len(top_insights))} Insights:")
            for i, insight in enumerate(top_insights[:10], 1):
                priority = insight.get("priority", "").upper()
                icon = "🔴" if priority == "CRITICAL" else "🟠" if priority == "HIGH" else "🟡" if priority == "MEDIUM" else "🟢"
                print(f"\n      {i}. {icon} [{priority}] {insight.get('title', '')}")
                print(f"         {insight.get('description', '')}")
    
    # Recommendations
    recommendations = analysis.get("recommendations", [])
    if recommendations:
        print_section("📋 RECOMENDACIONES")
        for i, rec in enumerate(recommendations, 1):
            print(f"   {i}. {rec}")
    
    print()
    print_separator("=")
    print()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python show_analysis.py <path_to_model.json>")
        print("Ejemplo: python show_analysis.py demo-output-enriched/analysis/model.json")
        sys.exit(1)
    
    show_architecture_analysis(sys.argv[1])
