"""User data access repository."""
from app import db
from app.models.user import User


class UserRepository:
    """Data access layer for users."""

    def find_all(self):
        return User.query.all()

    def find_by_id(self, user_id: int):
        return User.query.get(user_id)

    def find_by_email(self, email: str):
        return User.query.filter_by(email=email).first()

    def create(self, data: dict):
        user = User(**data)
        db.session.add(user)
        db.session.commit()
        return user

    def update(self, user_id: int, data: dict):
        user = User.query.get(user_id)
        if user:
            for key, value in data.items():
                setattr(user, key, value)
            db.session.commit()
        return user

    def delete(self, user_id: int):
        user = User.query.get(user_id)
        if user:
            db.session.delete(user)
            db.session.commit()
        return user
