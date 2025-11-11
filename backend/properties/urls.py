from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    PropertyViewSet,
    PropertyAmenityViewSet,
    PricingRuleViewSet,
    BookingViewSet,
    PropertyImageViewSet
)

# Create a router and register viewsets
router = DefaultRouter()
router.register(r'properties', PropertyViewSet, basename='property')
router.register(r'amenities', PropertyAmenityViewSet, basename='amenity')
router.register(r'pricing-rules', PricingRuleViewSet, basename='pricing-rule')
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'images', PropertyImageViewSet, basename='image')

urlpatterns = [
    path('', include(router.urls)),
]
