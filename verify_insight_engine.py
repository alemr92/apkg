#!/usr/bin/env python3
"""Verificar estado de Insight Engine."""

import json
from pathlib import Path

json_path = Path(r'c:\dev\apkg\output-final\analysis\model.json')
data = json.load(open(json_path, encoding='utf-8'))

print("=" * 70)
print("🟢 PRIORIDAD 5: INSIGHT ENGINE - Verificación")
print("=" * 70)

# Verificar descripciones automáticas
classes = data['universal']['classes']
c = classes[0] if classes else {}

print(f"\n📝 DESCRIPCIONES AUTOMÁTICAS:")
print(f"  Clase ejemplo: {c.get('name', 'N/A')}")
print(f"  Tiene auto_description: {'auto_description' in c}")
print(f"  Tiene auto_responsibilities: {'auto_responsibilities' in c}")

if 'auto_description' in c:
    desc = c['auto_description']
    print(f"  Description: {desc[:150]}...")

if 'auto_responsibilities' in c:
    resp = c['auto_responsibilities']
    print(f"  Responsibilities: {resp[:3]}")

# Architecture Analysis
arch = data.get('architecture_analysis', {})

print(f"\n🔍 ARCHITECTURE ANALYSIS:")
print(f"  Presente: {arch is not None}")

if arch:
    # Smells
    smells = arch.get('smells', {})
    detected = smells.get('detected', [])
    summary = smells.get('summary', {})
    
    print(f"\n🔴 SMELLS DETECTION:")
    print(f"  Total smells detectados: {len(detected)}")
    print(f"  Summary total: {summary.get('total_smells', 0)}")
    
    by_severity = summary.get('by_severity', {})
    print(f"  Por severidad:")
    print(f"    - Critical: {by_severity.get('critical', 0)}")
    print(f"    - High: {by_severity.get('high', 0)}")
    print(f"    - Medium: {by_severity.get('medium', 0)}")
    print(f"    - Low: {by_severity.get('low', 0)}")
    
    by_type = summary.get('by_type', {})
    print(f"  Por tipo:")
    for smell_type, count in list(by_type.items())[:5]:
        print(f"    - {smell_type}: {count}")
    
    # Mostrar algunos ejemplos
    print(f"\n  Ejemplos de smells detectados:")
    for smell in detected[:3]:
        print(f"    • {smell.get('type', 'N/A')} ({smell.get('severity', 'N/A')}): {smell.get('entity', 'N/A')}")
        print(f"      {smell.get('description', '')[:100]}...")
    
    # Score
    score = arch.get('score', {})
    print(f"\n📊 ARCHITECTURE SCORING:")
    print(f"  Overall score: {score.get('overall_score', 'N/A')}")
    print(f"  Grade: {score.get('overall_grade', 'N/A')}")
    
    dimensions = score.get('dimensions', {})
    print(f"  Dimensiones:")
    for dim_name, dim_data in dimensions.items():
        if isinstance(dim_data, dict):
            print(f"    - {dim_name}: {dim_data.get('score', 'N/A')} ({dim_data.get('grade', 'N/A')})")
        else:
            print(f"    - {dim_name}: {dim_data}")
    
    # Insights
    insights = arch.get('insights', {})
    all_insights = insights.get('all', [])
    top_insights = insights.get('top_insights', [])
    
    print(f"\n💡 INSIGHTS GENERATION:")
    print(f"  Total insights: {len(all_insights)}")
    print(f"  Top insights: {len(top_insights)}")
    
    if top_insights:
        print(f"\n  Top 3 insights:")
        for insight in top_insights[:3]:
            print(f"    • [{insight.get('priority', 'N/A')}] {insight.get('title', 'N/A')}")
            print(f"      {insight.get('description', '')[:120]}...")
    
    # Recommendations
    recommendations = arch.get('recommendations', [])
    print(f"\n📋 RECOMMENDATIONS:")
    print(f"  Total recomendaciones: {len(recommendations)}")
    
    if recommendations:
        print(f"\n  Ejemplos:")
        for rec in recommendations[:3]:
            print(f"    • {rec}")

print("\n" + "=" * 70)
print("✅ VERIFICACIÓN COMPLETA")
print("=" * 70)
