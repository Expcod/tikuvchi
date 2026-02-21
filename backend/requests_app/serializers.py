from rest_framework import serializers
from .models import ServiceRequest


class ServiceRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceRequest
        fields = (
            "id", "tailor", "portfolio_item",
            "customer_name", "customer_phone", "message", "desired_date",
        )
        read_only_fields = ("id",)


class ServiceRequestListSerializer(serializers.ModelSerializer):
    tailor_name = serializers.CharField(source="tailor.user.full_name", read_only=True)
    portfolio_item_title = serializers.CharField(
        source="portfolio_item.title", read_only=True, default=None
    )

    class Meta:
        model = ServiceRequest
        fields = (
            "id", "customer_name", "customer_phone", "message",
            "desired_date", "status", "tailor", "tailor_name",
            "portfolio_item", "portfolio_item_title", "created_at",
        )
        read_only_fields = ("id", "created_at")
