"""Seed Uzbekistan regions and major cities."""
from django.core.management.base import BaseCommand
from locations.models import Region, City

LOCATIONS = {
    "Toshkent shahri": ["Toshkent"],
    "Toshkent viloyati": ["Chirchiq", "Olmaliq", "Angren", "Nurafshon", "Bekobod"],
    "Samarqand": ["Samarqand", "Kattaqo'rg'on", "Urgut", "Bulung'ur"],
    "Buxoro": ["Buxoro", "Kogon", "G'ijduvon"],
    "Farg'ona": ["Farg'ona", "Qo'qon", "Marg'ilon", "Quvasoy", "Rishton"],
    "Andijon": ["Andijon", "Asaka", "Xonobod", "Shahrixon"],
    "Namangan": ["Namangan", "Chortoq", "Pop", "Chust"],
    "Qashqadaryo": ["Qarshi", "Shahrisabz", "Kitob", "G'uzor"],
    "Surxondaryo": ["Termiz", "Denov", "Sherobod", "Boysun"],
    "Xorazm": ["Urganch", "Xiva", "Shovot"],
    "Navoiy": ["Navoiy", "Zarafshon", "Nurota"],
    "Jizzax": ["Jizzax", "Do'stlik", "G'allaorol"],
    "Sirdaryo": ["Guliston", "Sirdaryo", "Yangiyer"],
    "Qoraqalpog'iston Respublikasi": ["Nukus", "Mo'ynoq", "Qo'ng'irot"],
}


class Command(BaseCommand):
    help = "Seed Uzbekistan regions and cities"

    def handle(self, *args, **options):
        created_regions = 0
        created_cities = 0
        for region_name, cities in LOCATIONS.items():
            region, created = Region.objects.get_or_create(name=region_name)
            if created:
                created_regions += 1
            for city_name in cities:
                _, created = City.objects.get_or_create(name=city_name, region=region)
                if created:
                    created_cities += 1
        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {created_regions} regions and {created_cities} cities."
            )
        )
