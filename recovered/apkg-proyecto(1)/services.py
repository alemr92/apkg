"""User business logic service."""
from users.models import User
from users.repositories import UserRepository


class UserService:
    """Handles user business logic."""

    def __init__(self):
        self.repository = UserRepository()

    def get_active_users(self):
        return self.repository.find_active()

    def verify_user(self, user_id: int):
        user = self.repository.find_by_id(user_id)
        if user:
            user.is_verified = True
            user.save()
        return user

    def deactivate_user(self, user_id: int):
        user = self.repository.find_by_id(user_id)
        if user:
            user.is_active = False
            user.save()
        return user
