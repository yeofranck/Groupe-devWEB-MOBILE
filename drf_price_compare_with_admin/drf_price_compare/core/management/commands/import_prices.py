import csv
from decimal import Decimal
from django.core.management.base import BaseCommand, CommandError
from core.models import Product, Store, Offer
from core.utils import normalize_store_name

class Command(BaseCommand):
    help = "Importe des prix depuis un CSV (colonnes: product,brand,gtin,store,city,price,currency)"

    def add_arguments(self, parser):
        parser.add_argument("csv_path", type=str)

    def handle(self, *args, **opts):
        path = opts["csv_path"]
        count = 0
        try:
            with open(path, newline="", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    name = (row.get("product") or "").strip()
                    brand = (row.get("brand") or "").strip()
                    gtin = (row.get("gtin") or "").strip() or None
                    store_name = (row.get("store") or "").strip()
                    city = (row.get("city") or "").strip()
                    price = Decimal((row.get("price") or "0").replace(",", "."))
                    currency = (row.get("currency") or "XOF").strip() or "XOF"

                    if not name or not store_name or price <= 0:
                        self.stdout.write(self.style.WARNING(f"Ligne ignorée (données incomplètes): {row}"))
                        continue

                    product, _ = (Product.objects.get_or_create(gtin=gtin, defaults={"name": name, "brand": brand})
                                  if gtin else Product.objects.get_or_create(name=name, brand=brand))

                    store, _ = Store.objects.get_or_create(
                        name=store_name, city=city,
                        defaults={"name_normalized": normalize_store_name(store_name)}
                    )

                    offer, _ = Offer.objects.get_or_create(product=product, store=store, defaults={"price": price, "currency": currency})
                    if offer.price != price or offer.currency != currency:
                        offer.price = price
                        offer.currency = currency
                        offer.save()

                    count += 1
        except FileNotFoundError:
            raise CommandError(f"Fichier introuvable: {path}")

        self.stdout.write(self.style.SUCCESS(f"Import terminé. Lignes traitées: {count}"))
