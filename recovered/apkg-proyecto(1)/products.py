"""Product routes blueprint."""
from flask import Blueprint, jsonify, request
from app.services.product_service import ProductService

products_bp = Blueprint("products", __name__)
product_service = ProductService()


@products_bp.get("/")
def list_products():
    """Get all products."""
    products = product_service.get_all_products()
    return jsonify([p.to_dict() for p in products])


@products_bp.get("/<int:product_id>")
def get_product(product_id):
    """Get product by ID."""
    product = product_service.get_product_by_id(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product.to_dict())


@products_bp.post("/")
def create_product():
    """Create a new product."""
    data = request.get_json()
    product = product_service.create_product(data)
    return jsonify(product.to_dict()), 201


@products_bp.put("/<int:product_id>")
def update_product(product_id):
    """Update an existing product."""
    data = request.get_json()
    product = product_service.update_product(product_id, data)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product.to_dict())


@products_bp.delete("/<int:product_id>")
def delete_product(product_id):
    """Delete a product."""
    product = product_service.delete_product(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"message": "Product deleted"})
