from django.db.models import Count
from rest_framework import viewsets, generics, permissions, status, parsers
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models.expressions import RawSQL
import os
import shutil
from django.conf import settings
from django.core.files.storage import default_storage

from .models import TailorProfile, PortfolioItem, PortfolioImage
from .serializers import (
    TailorProfileListSerializer,
    TailorProfileDetailSerializer,
    TailorProfileWriteSerializer,
    PortfolioItemListSerializer,
    PortfolioItemCreateSerializer,
    PortfolioImageSerializer,
    TryOnHistorySerializer,
)
from .permissions import IsTailor, IsTailorOwner


class TailorViewSet(viewsets.ReadOnlyModelViewSet):
    """Public endpoints for browsing approved tailors."""
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = (
            TailorProfile.objects
            .filter(is_approved=True)
            .select_related("user", "city__region")
            .annotate(portfolio_count=Count("portfolio_items", filter=models.Q(portfolio_items__is_approved=True)))
        )
        # Filters
        city = self.request.query_params.get("city")
        region = self.request.query_params.get("region")
        category = self.request.query_params.get("category")
        service = self.request.query_params.get("service")

        if city:
            qs = qs.filter(city_id=city)
        if region:
            qs = qs.filter(city__region_id=region)
        if category:
            qs = qs.filter(portfolio_items__category=category).distinct()
        if service:
            # service can be: custom_tailoring, alterations, curtains, accessories
            qs = qs.filter(**{service: True})
        return qs

    def get_serializer_class(self):
        if self.action == "retrieve":
            return TailorProfileDetailSerializer
        return TailorProfileListSerializer

    def get_object(self):
        obj = super().get_object()
        # Attach approved items for detail view
        obj.approved_items = obj.portfolio_items.filter(is_approved=True).prefetch_related("images")
        return obj


# Need this import for Q
from django.db import models


class MyProfileView(generics.RetrieveUpdateAPIView):
    """Tailor manages their own profile."""
    permission_classes = [permissions.IsAuthenticated, IsTailor]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return TailorProfileWriteSerializer
        return TailorProfileDetailSerializer

    def get_object(self):
        profile, _ = TailorProfile.objects.get_or_create(user=self.request.user)
        profile.approved_items = profile.portfolio_items.prefetch_related("images").all()
        return profile


class CreateMyProfileView(generics.CreateAPIView):
    """Tailor creates their profile."""
    serializer_class = TailorProfileWriteSerializer
    permission_classes = [permissions.IsAuthenticated, IsTailor]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NearestTailorsView(generics.ListAPIView):
    """Find tailors within 10km radius sorted by distance."""
    permission_classes = [permissions.AllowAny]
    serializer_class = TailorProfileListSerializer

    def get_queryset(self):
        lat_str = self.request.query_params.get("lat")
        lng_str = self.request.query_params.get("lng")
        radius = float(self.request.query_params.get("radius", 10.0))

        qs = TailorProfile.objects.filter(
            is_approved=True, latitude__isnull=False, longitude__isnull=False
        ).select_related("user", "city__region").annotate(
            portfolio_count=Count("portfolio_items", filter=models.Q(portfolio_items__is_approved=True))
        )
        
        if not lat_str or not lng_str:
            return qs.none()
            
        try:
            user_lat = float(lat_str)
            user_lng = float(lng_str)
        except ValueError:
            return qs.none()

        # Simple Haversine approximation in SQL for PostgreSQL
        distance_sql = '''
            (6371 * acos(
                cos(radians(%s)) * cos(radians(latitude)) * 
                cos(radians(longitude) - radians(%s)) + 
                sin(radians(%s)) * sin(radians(latitude))
            ))
        '''
        qs = qs.annotate(
            distance=RawSQL(distance_sql, (user_lat, user_lng, user_lat))
        ).filter(distance__lte=radius).order_by("distance")
        
        return qs


from .ai_service import generate_try_on_image

class TryOnView(APIView):
    """Handle Virtual Try On requests"""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        serializer = TryOnHistorySerializer(data=request.data)
        if serializer.is_valid():
            portfolio_item = serializer.validated_data['portfolio_item']
            
            try_on_instance = serializer.save(user=request.user)
            
            first_image = portfolio_item.images.first()
            if not first_image:
                return Response({"error": "Garment has no image"}, status=status.HTTP_400_BAD_REQUEST)
                
            human_path = try_on_instance.user_photo.path
            garm_path = first_image.image.path
            
            try:
                result_path = generate_try_on_image(human_path, garm_path)
            except ValueError as e:
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            except Exception as e:
                return Response({"error": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            if not result_path or not os.path.exists(result_path):
                return Response({"error": "AI Generation failed and returned no output"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
                
            # Move from /tmp/gradio to Django Media
            filename = os.path.basename(result_path)
            # Create a unique path in media
            import uuid
            unique_filename = f"tryon_results/{uuid.uuid4().hex}_{filename}"
            media_path = os.path.join(settings.MEDIA_ROOT, unique_filename)
            
            os.makedirs(os.path.dirname(media_path), exist_ok=True)
            shutil.move(result_path, media_path)
            
            # Save relative URL
            result_url = f"{settings.MEDIA_URL}{unique_filename}"
            try_on_instance.result_photo_url = result_url
            try_on_instance.save()
            
            return Response(TryOnHistorySerializer(try_on_instance).data, status=status.HTTP_201_CREATED)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

