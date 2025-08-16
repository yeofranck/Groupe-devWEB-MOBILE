from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Store, Offer, PriceHistory
from .utils import normalize_store_name

@receiver(pre_save, sender=Store)
def fill_normalized_name(sender, instance: Store, **kwargs):
    instance.name_normalized = normalize_store_name(instance.name)

@receiver(pre_save, sender=Offer)
def remember_old_price(sender, instance: Offer, **kwargs):
    if instance.pk:
        try:
            old = Offer.objects.get(pk=instance.pk)
            instance._old_price = old.price
        except Offer.DoesNotExist:
            instance._old_price = None
    else:
        instance._old_price = None

@receiver(post_save, sender=Offer)
def create_price_history(sender, instance: Offer, created, **kwargs):
    if created or (hasattr(instance, "_old_price") and instance._old_price != instance.price):
        PriceHistory.objects.create(offer=instance, price=instance.price, currency=instance.currency)
