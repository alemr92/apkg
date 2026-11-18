"""User data access repository."""
from users.models import User


class UserRepository:
    """Data access layer for users."""

    def find_all(self):
        return User.objects.all()

    def find_by_id(self, user_id: int):
        return User.objects.filter(pk=user_id).first()

    def find_active(self):
        return User.objects.filter(is_active=True)

    def find_by_email(self, email: str):
        return User.objects.filter(email=email).first()

    def create(self, data: dict):
        return User.objects.create(**data)

    def delete(self, user_id: int):
        User.objects.filter(pk=user_id).delete()
