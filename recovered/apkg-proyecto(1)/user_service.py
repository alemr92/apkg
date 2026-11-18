"""User business logic service."""
from app.repositories.user_repository import UserRepository


class UserService:
    """Handles user business logic."""

    def __init__(self):
        self.repository = UserRepository()

    def get_all_users(self):
        return self.repository.find_all()

    def get_user_by_id(self, user_id: int):
        return self.repository.find_by_id(user_id)

    def create_user(self, data: dict):
        return self.repository.create(data)

    def update_user(self, user_id: int, data: dict):
        return self.repository.update(user_id, data)

    def delete_user(self, user_id: int):
        return self.repository.delete(user_id)
