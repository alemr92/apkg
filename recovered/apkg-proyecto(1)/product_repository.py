"""Product data access repository."""
from app import db
from app.models.product import Product


class ProductRepository:
    """Data access layer for products."""

    def find_all(self):
        return Product.query.all()

    def find_by_id(self, product_id: int):
        return Product.query.get(product_id)

    def create(self, data: dict):
        product = Product(**data)
        db.session.add(product)
        db.session.commit()
        return product

    def update(self, product_id: int, data: dict):
        product = Product.query.get(product_id)
        if product:
            for key, value in data.items():
                setattr(product, key, value)
            db.session.commit()
        return product

    def delete(self, product_id: int):
        product = Product.query.get(product_id)
        if product:
            db.session.delete(product)
            db.session.commit()
        return product
