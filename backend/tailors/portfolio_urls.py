from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .portfolio_views import PortfolioItemViewSet, PortfolioImageDeleteView

router = DefaultRouter()
router.register("", PortfolioItemViewSet, basename="portfolio")

urlpatterns = [
    path("images/<uuid:pk>/", PortfolioImageDeleteView.as_view({"delete": "destroy"}), name="delete-image"),
    path("", include(router.urls)),
]
