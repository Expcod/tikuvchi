from rest_framework import viewsets, permissions
from .models import Region, City
from .serializers import RegionSerializer, RegionListSerializer, CitySerializer


class RegionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Region.objects.prefetch_related("cities").all()
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == "list":
            return RegionListSerializer
        return RegionSerializer


class CityViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CitySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = City.objects.select_related("region").all()
        region = self.request.query_params.get("region")
        if region:
            qs = qs.filter(region_id=region)
        return qs
