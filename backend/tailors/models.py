import uuid
from django.db import models
from django.conf import settings
from locations.models import City


class TailorProfile(models.Model):
    WORKS_AT_CHOICES = (
        ("home", "Home"),
        ("salon", "Salon"),
        ("both", "Both"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tailor_profile"
    )
    phone_display = models.CharField(max_length=20, blank=True, help_text="Public phone number")
    address = models.TextField(blank=True)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, related_name="tailors")
    works_at = models.CharField(max_length=10, choices=WORKS_AT_CHOICES, default="home")
    working_hours_from = models.TimeField(null=True, blank=True)
    working_hours_to = models.TimeField(null=True, blank=True)
    is_24_7 = models.BooleanField(default=False)

    # Coordinates
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    # Service flags
    custom_tailoring = models.BooleanField(default=False)
    alterations = models.BooleanField(default=False)
    curtains = models.BooleanField(default=False)
    accessories = models.BooleanField(default=False)

    # Pricing
    base_price_min = models.DecimalField(max_digits=12, decimal_places=0, null=True, blank=True)
    base_price_max = models.DecimalField(max_digits=12, decimal_places=0, null=True, blank=True)

    notes = models.TextField(blank=True)
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.full_name} ({self.city})"


class PortfolioItem(models.Model):
    CATEGORY_CHOICES = (
        ("clothes", "Clothes"),
        ("curtains", "Curtains"),
        ("accessories", "Accessories"),
        ("suits", "Suits"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tailor = models.ForeignKey(
        TailorProfile, on_delete=models.CASCADE, related_name="portfolio_items"
    )
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    # Pricing
    price_service_only = models.DecimalField(max_digits=12, decimal_places=0, null=True, blank=True)
    price_service_and_material = models.DecimalField(max_digits=12, decimal_places=0, null=True, blank=True)

    # Availability
    quantity_in_stock = models.IntegerField(default=1)
    pickup_address = models.TextField(blank=True, help_text="Specific pickup address if different from tailor base address")
    is_made_to_order = models.BooleanField(default=True)
    is_ready_to_sell = models.BooleanField(default=False)
    
    # Try On Feature Flag
    is_try_on_enabled = models.BooleanField(default=False)

    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} by {self.tailor.user.full_name}"


class PortfolioImage(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    portfolio_item = models.ForeignKey(
        PortfolioItem, on_delete=models.CASCADE, related_name="images"
    )
    image = models.ImageField(upload_to="portfolio/%Y/%m/")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"Image for {self.portfolio_item.title}"


class TryOnHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="try_ons"
    )
    portfolio_item = models.ForeignKey(
        PortfolioItem, on_delete=models.CASCADE, related_name="try_ons"
    )
    # The image the user uploads for the virtual try-on
    user_photo = models.ImageField(upload_to="try_on/users/%Y/%m/")
    
    # URL to the generated image from Hugging Face / Gradio
    result_photo_url = models.URLField(max_length=500, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"TryOn for {self.user.full_name} - {self.portfolio_item.title}"
