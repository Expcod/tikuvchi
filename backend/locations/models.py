from django.db import models


class Region(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class City(models.Model):
    name = models.CharField(max_length=100)
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="cities")

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Cities"
        unique_together = ("name", "region")

    def __str__(self):
        return f"{self.name}, {self.region.name}"
