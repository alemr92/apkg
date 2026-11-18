"""Order data access repository."""
from app import db
from app.models.order import Order


class OrderRepository:
    """Data access layer for orders."""

    def find_all(self):
        return Order.query.all()

    def find_by_id(self, order_id: int):
        return Order.query.get(order_id)

    def find_by_user(self, user_id: int):
        return Order.query.filter_by(user_id=user_id).all()

    def create(self, data: dict):
        order = Order(**data)
        db.session.add(order)
        db.session.commit()
        return order

    def update(self, order_id: int, data: dict):
        order = Order.query.get(order_id)
        if order:
            for key, value in data.items():
                setattr(order, key, value)
            db.session.commit()
        return order
