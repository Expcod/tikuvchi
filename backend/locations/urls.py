from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RegionViewSet, CityViewSet

router = DefaultRouter()
router.register("regions", RegionViewSet, basename="region")
router.register("cities", CityViewSet, basename="city")

urlpatterns = [
    path("", include(router.urls)),
]
