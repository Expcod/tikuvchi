from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import ServiceRequest
from .serializers import ServiceRequestCreateSerializer, ServiceRequestListSerializer


class ServiceRequestViewSet(viewsets.ModelViewSet):
    """
    POST: anyone can create a request (public form).
    GET: tailors see their own requests, admins see all.
    PATCH: tailor/admin can update status.
    """

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return ServiceRequest.objects.select_related("tailor__user", "portfolio_item").all()
        if user.role == "tailor" and hasattr(user, "tailor_profile"):
            return ServiceRequest.objects.filter(
                tailor=user.tailor_profile
            ).select_related("tailor__user", "portfolio_item")
        # Customers see their own requests
        return ServiceRequest.objects.filter(customer=user).select_related("tailor__user", "portfolio_item")

    def get_serializer_class(self):
        if self.action == "create":
            return ServiceRequestCreateSerializer
        return ServiceRequestListSerializer

    def perform_create(self, serializer):
        kwargs = {}
        if self.request.user.is_authenticated:
            kwargs["customer"] = self.request.user
        serializer.save(**kwargs)

    def update(self, request, *args, **kwargs):
        """Only allow status updates."""
        instance = self.get_object()
        new_status = request.data.get("status")
        if new_status and new_status in ("new", "viewed", "closed"):
            instance.status = new_status
            instance.save(update_fields=["status"])
            return Response(ServiceRequestListSerializer(instance).data)
        return Response(
            {"detail": "Only status updates are allowed."},
            status=status.HTTP_400_BAD_REQUEST,
        )
