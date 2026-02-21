"""Management command to create superuser if not exists."""
import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = "Create superuser from env vars if not exists"

    def handle(self, *args, **options):
        phone = os.environ.get("DJANGO_SUPERUSER_USERNAME", "admin")
        email = os.environ.get("DJANGO_SUPERUSER_EMAIL", "admin@tikuvchi.uz")
        password = os.environ.get("DJANGO_SUPERUSER_PASSWORD", "admin")

        if not User.objects.filter(phone=phone).exists():
            User.objects.create_superuser(
                phone=phone,
                password=password,
                email=email,
                full_name="Admin",
            )
            self.stdout.write(self.style.SUCCESS(f"Superuser '{phone}' created."))
        else:
            self.stdout.write(f"Superuser '{phone}' already exists.")
