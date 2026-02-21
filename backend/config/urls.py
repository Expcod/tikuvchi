from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/locations/", include("locations.urls")),
    path("api/tailors/", include("tailors.urls")),
    path("api/portfolio/", include("tailors.portfolio_urls")),
    path("api/requests/", include("requests_app.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

admin.site.site_header = "Tikuvchi Admin"
admin.site.site_title = "Tikuvchi"
admin.site.index_title = "Marketplace Management"
