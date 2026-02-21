from django.contrib import admin
from .models import ServiceRequest


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ("customer_name", "customer_phone", "tailor", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("customer_name", "customer_phone", "message")
    readonly_fields = ("created_at",)
    actions = ["mark_viewed", "mark_closed"]

    @admin.action(description="Mark as viewed")
    def mark_viewed(self, request, queryset):
        queryset.update(status="viewed")

    @admin.action(description="Mark as closed")
    def mark_closed(self, request, queryset):
        queryset.update(status="closed")
