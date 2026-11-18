"""Order business logic service."""
from app.repositories.order_repository import OrderRepository


class OrderService:
    """Handles order business logic."""

    def __init__(self):
        self.repository = OrderRepository()

    def get_all_orders(self):
        return self.repository.find_all()

    def get_order_by_id(self, order_id: int):
        return self.repository.find_by_id(order_id)

    def get_orders_by_user(self, user_id: int):
        return self.repository.find_by_user(user_id)

    def create_order(self, data: dict):
        return self.repository.create(data)

    def cancel_order(self, order_id: int):
        return self.repository.update(order_id, {"status": "cancelled"})
