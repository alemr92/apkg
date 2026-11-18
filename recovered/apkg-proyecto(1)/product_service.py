"""Product business logic service."""
from app.repositories.product_repository import ProductRepository


class ProductService:
    """Handles product business logic."""

    def __init__(self):
        self.repository = ProductRepository()

    def get_all_products(self):
        return self.repository.find_all()

    def get_product_by_id(self, product_id: int):
        return self.repository.find_by_id(product_id)

    def create_product(self, data: dict):
        return self.repository.create(data)

    def update_product(self, product_id: int, data: dict):
        return self.repository.update(product_id, data)

    def delete_product(self, product_id: int):
        return self.repository.delete(product_id)

    def check_stock(self, product_id: int) -> bool:
        product = self.repository.find_by_id(product_id)
        return product is not None and product.stock > 0
