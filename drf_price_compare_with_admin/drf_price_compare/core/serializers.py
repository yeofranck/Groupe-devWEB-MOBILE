from rest_framework import serializers
from .models import Product, Store, Offer, PriceHistory

class StoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Store
        fields = ("id", "name", "city", "lat", "lon")

class PriceHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceHistory
        fields = ("price", "currency", "created_at")

class OfferSerializer(serializers.ModelSerializer):
    store = StoreSerializer()
    class Meta:
        model = Offer
        fields = ("id", "price", "currency", "updated_at", "store")

class ProductWithOffersSerializer(serializers.ModelSerializer):
    offers = OfferSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    class Meta:
        model = Product
        fields = ("id", "name", "brand", "gtin", "image_url", "offers")
    def get_image_url(self, obj):
        request = self.context.get("request")
        if getattr(obj, "image", None):
            try:
                url = obj.image.url
            except Exception:
                return None
            return request.build_absolute_uri(url) if request else url
        return None

class OfferWithHistorySerializer(serializers.ModelSerializer):
    store = StoreSerializer()
    history = PriceHistorySerializer(many=True, read_only=True)
    class Meta:
        model = Offer
        fields = ("id", "price", "currency", "updated_at", "store", "history")
