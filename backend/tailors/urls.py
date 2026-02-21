from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TailorViewSet, MyProfileView, CreateMyProfileView, NearestTailorsView, TryOnView

router = DefaultRouter()
router.register("", TailorViewSet, basename="tailor")

urlpatterns = [
    path("profile/", MyProfileView.as_view(), name="my-profile"),
    path("profile/create/", CreateMyProfileView.as_view(), name="create-profile"),
    path("nearest/", NearestTailorsView.as_view(), name="nearest-tailors"),
    path("try-on/", TryOnView.as_view(), name="try-on"),
    path("", include(router.urls)),
]
