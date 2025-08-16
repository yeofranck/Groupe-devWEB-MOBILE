from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.admin import AdminSite
from .models import CustomUser, Product, Store, Offer, PriceHistory

class MyAdminSite(AdminSite):
    site_header = "PriceCompare — Administration"
    site_title = "PriceCompare Admin"
    index_title = "Tableau de bord"

admin_site = MyAdminSite(name="pricecompare_admin")

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Infos complémentaires", {"fields": ("phone", "address")}),
    )
    list_display = ("id", "username", "email", "phone", "is_staff", "is_active")
    search_fields = ("username", "email", "phone")

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "brand", "gtin")
    search_fields = ("name", "brand", "gtin")

@admin.register(Store)
class StoreAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "city", "name_normalized", "lat", "lon")
    search_fields = ("name", "city", "name_normalized")

@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "store", "price", "currency", "updated_at")
    list_select_related = ("product", "store")
    search_fields = ("product__name", "store__name")

@admin.register(PriceHistory)
class PriceHistoryAdmin(admin.ModelAdmin):
    list_display = ("id", "offer", "price", "currency", "created_at")
    list_select_related = ("offer",)
