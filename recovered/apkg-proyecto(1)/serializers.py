"""User serializers."""
from rest_framework import serializers
from users.models import User


class UserSerializer(serializers.ModelSerializer):
    """User serializer for API responses."""

    class Meta:
        model = User
        fields = ["id", "username", "email", "phone", "is_verified", "created_at"]
        read_only_fields = ["id", "created_at"]


class UserCreateSerializer(serializers.ModelSerializer):
    """User creation serializer."""
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "phone"]

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user
