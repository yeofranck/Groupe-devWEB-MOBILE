from django.urls import path
from .views import (
    SearchProductPrices, OffersByProduct,
    PriceHistoryByProduct, RegisterView, AuthTokenView
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("token/", AuthTokenView.as_view(), name="token"),
    path("search/", SearchProductPrices.as_view(), name="search-product-prices"),
    path("offers/", OffersByProduct.as_view(), name="offers-by-product"),
    path("history/", PriceHistoryByProduct.as_view(), name="history-by-product"),
]
