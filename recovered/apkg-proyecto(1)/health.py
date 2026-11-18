"""Health check routes."""
from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    """Application health check."""
    return jsonify({"status": "healthy", "service": "flask-basic"})
