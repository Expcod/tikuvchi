from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ("phone", "password", "full_name", "role", "email")

    def validate_role(self, value):
        if value not in ("customer", "tailor"):
            raise serializers.ValidationError("Role must be 'customer' or 'tailor'.")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "phone", "full_name", "role", "email", "created_at")
        read_only_fields = ("id", "phone", "role", "created_at")
