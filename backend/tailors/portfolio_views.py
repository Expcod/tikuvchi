from rest_framework import viewsets, permissions, status, parsers
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import PortfolioItem, PortfolioImage
from .serializers import (
    PortfolioItemListSerializer,
    PortfolioItemCreateSerializer,
    PortfolioImageSerializer,
)
from .permissions import IsTailor, IsTailorOwner


class PortfolioItemViewSet(viewsets.ModelViewSet):
    """
    Public: list/retrieve approved portfolio items.
    Tailor: CRUD own items + upload images.
    """

    def get_permissions(self):
        if self.action in ("list", "retrieve", "featured"):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsTailor()]

    def get_queryset(self):
        qs = PortfolioItem.objects.select_related("tailor__user").prefetch_related("images")

        if self.action in ("list", "retrieve", "featured"):
            qs = qs.filter(is_approved=True)
        elif self.request.user.is_authenticated and self.request.user.role == "tailor":
            # Tailor sees own items (approved or not)
            qs = qs.filter(tailor__user=self.request.user)
        else:
            qs = qs.filter(is_approved=True)

        # Filters
        tailor = self.request.query_params.get("tailor")
        category = self.request.query_params.get("category")
        if tailor:
            qs = qs.filter(tailor_id=tailor)
        if category:
            qs = qs.filter(category=category)
        return qs

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return PortfolioItemCreateSerializer
        return PortfolioItemListSerializer

    def perform_create(self, serializer):
        serializer.save(tailor=self.request.user.tailor_profile)

    def check_object_permissions(self, request, obj):
        super().check_object_permissions(request, obj)
        if request.method not in permissions.SAFE_METHODS:
            if obj.tailor.user != request.user:
                self.permission_denied(request)

    @action(detail=False, methods=["get"], url_path="featured")
    def featured(self, request):
        """Return featured/recent approved portfolio items for landing page."""
        qs = (
            PortfolioItem.objects
            .filter(is_approved=True)
            .select_related("tailor__user")
            .prefetch_related("images")
            .order_by("-created_at")[:12]
        )
        serializer = PortfolioItemListSerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)

    @action(
        detail=True,
        methods=["post"],
        url_path="images",
        parser_classes=[parsers.MultiPartParser],
    )
    def upload_images(self, request, pk=None):
        """Upload images to a portfolio item."""
        item = self.get_object()
        if item.tailor.user != request.user:
            return Response(status=status.HTTP_403_FORBIDDEN)

        images = request.FILES.getlist("images")
        if not images:
            return Response(
                {"detail": "No images provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        created = []
        for i, img in enumerate(images):
            pi = PortfolioImage.objects.create(
                portfolio_item=item, image=img, order=i
            )
            created.append(pi)
        return Response(
            PortfolioImageSerializer(created, many=True, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class PortfolioImageDeleteView(viewsets.GenericViewSet):
    """Delete a portfolio image (tailor only)."""
    queryset = PortfolioImage.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsTailor]

    def destroy(self, request, pk=None):
        image = self.get_object()
        if image.portfolio_item.tailor.user != request.user:
            return Response(status=status.HTTP_403_FORBIDDEN)
        image.image.delete()
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
