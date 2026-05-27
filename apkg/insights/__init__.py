"""Insight generation module."""

from apkg.insights.insight_generator import Insight, InsightGenerator
from apkg.insights.report_generator import (
    ReportGenerator,
    AnalysisReport,
    ExecutiveSummary,
    DimensionReport,
    CriticalIssue,
    generate_analysis_report
)
from apkg.insights.recommendation_engine import (
    RecommendationEngine,
    Recommendation,
    RecommendationRoadmap,
    Priority,
    Effort,
    Impact,
    ActionStep,
    generate_recommendations,
    generate_roadmap
)

__all__ = [
    "Insight",
    "InsightGenerator",
    "ReportGenerator",
    "AnalysisReport",
    "ExecutiveSummary",
    "DimensionReport",
    "CriticalIssue",
    "generate_analysis_report",
    "RecommendationEngine",
    "Recommendation",
    "RecommendationRoadmap",
    "Priority",
    "Effort",
    "Impact",
    "ActionStep",
    "generate_recommendations",
    "generate_roadmap"
]
