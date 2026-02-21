from django.contrib import admin
from .models import TailorProfile, PortfolioItem, PortfolioImage


class PortfolioImageInline(admin.TabularInline):
    model = PortfolioImage
    extra = 0
    fields = ("image", "order")


@admin.register(TailorProfile)
class TailorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "city", "works_at", "is_approved", "created_at")
    list_filter = ("is_approved", "works_at", "city__region", "custom_tailoring", "alterations", "curtains", "accessories")
    search_fields = ("user__full_name", "user__phone", "address")
    readonly_fields = ("created_at", "updated_at")
    actions = ["approve_tailors", "hide_tailors"]

    @admin.action(description="Approve selected tailors")
    def approve_tailors(self, request, queryset):
        queryset.update(is_approved=True)

    @admin.action(description="Hide selected tailors")
    def hide_tailors(self, request, queryset):
        queryset.update(is_approved=False)


@admin.register(PortfolioItem)
class PortfolioItemAdmin(admin.ModelAdmin):
    list_display = ("title", "tailor", "category", "is_approved", "is_ready_to_sell", "quantity_in_stock", "is_try_on_enabled", "created_at")
    list_filter = ("is_approved", "category", "is_ready_to_sell", "is_made_to_order", "is_try_on_enabled")
    search_fields = ("title", "description", "tailor__user__full_name")
    inlines = [PortfolioImageInline]
    actions = ["approve_items", "hide_items"]

    @admin.action(description="Approve selected portfolio items")
    def approve_items(self, request, queryset):
        queryset.update(is_approved=True)

    @admin.action(description="Hide selected portfolio items")
    def hide_items(self, request, queryset):
        queryset.update(is_approved=False)
