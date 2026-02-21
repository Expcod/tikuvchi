from rest_framework import serializers
from .models import TailorProfile, PortfolioItem, PortfolioImage, TryOnHistory
from locations.serializers import CitySerializer


class PortfolioImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortfolioImage
        fields = ("id", "image", "order")
        read_only_fields = ("id",)


class PortfolioItemListSerializer(serializers.ModelSerializer):
    images = PortfolioImageSerializer(many=True, read_only=True)
    tailor_name = serializers.CharField(source="tailor.user.full_name", read_only=True)
    tailor_id = serializers.UUIDField(source="tailor.id", read_only=True)
    tailor_phone = serializers.CharField(source="tailor.phone_display", read_only=True)

    class Meta:
        model = PortfolioItem
        fields = (
            "id", "tailor", "tailor_id", "tailor_name", "tailor_phone", "category", "title",
            "description", "price_service_only", "price_service_and_material",
            "quantity_in_stock", "pickup_address", "is_try_on_enabled",
            "is_made_to_order", "is_ready_to_sell", "images", "created_at",
        )
        read_only_fields = ("id", "tailor", "created_at")


class PortfolioItemCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortfolioItem
        fields = (
            "id", "category", "title", "description",
            "price_service_only", "price_service_and_material",
            "quantity_in_stock", "pickup_address", "is_try_on_enabled",
            "is_made_to_order", "is_ready_to_sell",
        )
        read_only_fields = ("id",)


class TailorProfileListSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    city_info = CitySerializer(source="city", read_only=True)
    portfolio_count = serializers.IntegerField(read_only=True)
    thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = TailorProfile
        fields = (
            "id", "full_name", "phone_display", "city_info", "works_at",
            "custom_tailoring", "alterations", "curtains", "accessories",
            "base_price_min", "base_price_max", "portfolio_count", "thumbnail",
            "latitude", "longitude",
        )

    def get_thumbnail(self, obj):
        """Return first image of first portfolio item if available."""
        first_item = obj.portfolio_items.filter(is_approved=True).first()
        if first_item:
            first_image = first_item.images.first()
            if first_image:
                request = self.context.get("request")
                if request:
                    return request.build_absolute_uri(first_image.image.url)
                return first_image.image.url
        return None


class TailorProfileDetailSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    city_info = CitySerializer(source="city", read_only=True)
    portfolio_items = PortfolioItemListSerializer(many=True, read_only=True, source="approved_items")

    class Meta:
        model = TailorProfile
        fields = (
            "id", "full_name", "phone_display", "address", "city", "city_info",
            "works_at", "working_hours_from", "working_hours_to", "is_24_7",
            "custom_tailoring", "alterations", "curtains", "accessories",
            "base_price_min", "base_price_max", "notes",
            "latitude", "longitude", "portfolio_items", "created_at",
        )


class TailorProfileWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TailorProfile
        fields = (
            "phone_display", "address", "city", "works_at",
            "working_hours_from", "working_hours_to", "is_24_7",
            "custom_tailoring", "alterations", "curtains", "accessories",
            "base_price_min", "base_price_max", "notes",
            "latitude", "longitude",
        )

class TryOnHistorySerializer(serializers.ModelSerializer):
    portfolio_item_title = serializers.CharField(source="portfolio_item.title", read_only=True)
    
    class Meta:
        model = TryOnHistory
        fields = (
            "id", "portfolio_item", "portfolio_item_title", "user_photo", 
            "result_photo_url", "created_at"
        )
        read_only_fields = ("id", "result_photo_url", "created_at")

