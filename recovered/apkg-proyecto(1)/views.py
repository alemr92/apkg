"""User views using DRF ViewSets."""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from users.models import User
from users.serializers import UserSerializer, UserCreateSerializer
from users.services import UserService


class UserViewSet(viewsets.ModelViewSet):
    """CRUD operations for users."""
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        return UserSerializer

    def create(self, request):
        """Create a new user."""
        serializer = UserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def verify(self, request, pk=None):
        """Verify a user account."""
        service = UserService()
        user = service.verify_user(pk)
        return Response(UserSerializer(user).data)

    @action(detail=False, methods=["get"])
    def me(self, request):
        """Get current user profile."""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
