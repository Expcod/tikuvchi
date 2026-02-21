import uuid
from django.db import models
from django.conf import settings
from tailors.models import TailorProfile, PortfolioItem


class ServiceRequest(models.Model):
    STATUS_CHOICES = (
        ("new", "New"),
        ("viewed", "Viewed"),
        ("closed", "Closed"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name="service_requests",
    )
    tailor = models.ForeignKey(
        TailorProfile, on_delete=models.CASCADE, related_name="requests"
    )
    portfolio_item = models.ForeignKey(
        PortfolioItem, on_delete=models.SET_NULL, null=True, blank=True,
    )
    customer_name = models.CharField(max_length=150)
    customer_phone = models.CharField(max_length=20)
    message = models.TextField()
    desired_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Request from {self.customer_name} to {self.tailor}"
