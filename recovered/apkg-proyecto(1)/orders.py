"""Order routes blueprint."""
from flask import Blueprint, jsonify, request
from app.services.order_service import OrderService

orders_bp = Blueprint("orders", __name__)
order_service = OrderService()


@orders_bp.get("/")
def list_orders():
    """Get all orders."""
    orders = order_service.get_all_orders()
    return jsonify([o.to_dict() for o in orders])


@orders_bp.get("/<int:order_id>")
def get_order(order_id):
    """Get order by ID."""
    order = order_service.get_order_by_id(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    return jsonify(order.to_dict())


@orders_bp.post("/")
def create_order():
    """Create a new order."""
    data = request.get_json()
    order = order_service.create_order(data)
    return jsonify(order.to_dict()), 201


@orders_bp.put("/<int:order_id>/cancel")
def cancel_order(order_id):
    """Cancel an order."""
    order = order_service.cancel_order(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    return jsonify(order.to_dict())
