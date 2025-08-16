from django.contrib.auth import get_user_model
from django.db.models import Prefetch, Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken

from .models import Product, Offer
from .serializers import (
    ProductWithOffersSerializer,
    OfferSerializer,
    OfferWithHistorySerializer,
)

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    def post(self, request):
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "").strip()
        if not username or not password:
            return Response({"detail": "username et password requis."}, status=400)
        if get_user_model().objects.filter(username=username).exists():
            return Response({"detail": "username déjà pris."}, status=400)
        user = get_user_model().objects.create_user(username=username, password=password)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key}, status=201)

class AuthTokenView(ObtainAuthToken):
    permission_classes = [permissions.AllowAny]

class SearchProductPrices(APIView):
    def get(self, request):
        q = request.GET.get("q", "").strip()
        if not q:
            return Response({"detail": "Paramètre 'q' requis (nom du produit)."}, status=status.HTTP_400_BAD_REQUEST)

        products = (
            Product.objects.filter(Q(name__icontains=q) | Q(brand__icontains=q))
            .prefetch_related(
                Prefetch("offers", queryset=Offer.objects.select_related("store").order_by("price"))
            )
            .order_by("name")[:50]
        )

        data = ProductWithOffersSerializer(products, many=True, context={"request": request}).data
        return Response({"query": q, "count": len(data), "results": data})

class OffersByProduct(APIView):
    def get(self, request):
        product_id = request.GET.get("product_id")
        if not product_id:
            return Response({"detail": "Paramètre 'product_id' requis."}, status=status.HTTP_400_BAD_REQUEST)

        qs = Offer.objects.filter(product_id=product_id).select_related("store", "product").order_by("price")
        data = OfferSerializer(qs, many=True).data
        return Response({"product_id": int(product_id), "count": len(data), "offers": data})

class PriceHistoryByProduct(APIView):
    def get(self, request):
        product_id = request.GET.get("product_id")
        if not product_id:
            return Response({"detail": "Paramètre 'product_id' requis."}, status=status.HTTP_400_BAD_REQUEST)
        qs = (
            Offer.objects.filter(product_id=product_id)
            .select_related("store", "product")
            .prefetch_related("history")
            .order_by("store__name")
        )
        data = OfferWithHistorySerializer(qs, many=True).data
        return Response({"product_id": int(product_id), "count": len(data), "offers": data})
