"""User routes blueprint."""
from flask import Blueprint, jsonify, request
from app.services.user_service import UserService

users_bp = Blueprint("users", __name__)
user_service = UserService()


@users_bp.get("/")
def list_users():
    """Get all users."""
    users = user_service.get_all_users()
    return jsonify([u.to_dict() for u in users])


@users_bp.get("/<int:user_id>")
def get_user(user_id):
    """Get user by ID."""
    user = user_service.get_user_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user.to_dict())


@users_bp.post("/")
def create_user():
    """Create a new user."""
    data = request.get_json()
    user = user_service.create_user(data)
    return jsonify(user.to_dict()), 201


@users_bp.put("/<int:user_id>")
def update_user(user_id):
    """Update an existing user."""
    data = request.get_json()
    user = user_service.update_user(user_id, data)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user.to_dict())


@users_bp.delete("/<int:user_id>")
def delete_user(user_id):
    """Delete a user."""
    user = user_service.delete_user(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"message": "User deleted"})
