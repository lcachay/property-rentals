from django.contrib import admin
from django.contrib.gis.admin import GISModelAdmin
from .models import Property, PropertyAmenity, PricingRule, Booking, PropertyImage


class PropertyAmenityInline(admin.TabularInline):
    model = PropertyAmenity
    extra = 1


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


class PricingRuleInline(admin.TabularInline):
    model = PricingRule
    extra = 0


@admin.register(Property)
class PropertyAdmin(GISModelAdmin):
    """Admin interface for Property model with map widget"""
    list_display = ['name', 'property_type', 'city', 'country', 'bedrooms', 'bathrooms', 'base_price_per_night', 'currency']
    list_filter = ['property_type', 'city', 'country', 'bedrooms', 'bathrooms']
    search_fields = ['name', 'description', 'city', 'country', 'address']
    inlines = [PropertyAmenityInline, PropertyImageInline, PricingRuleInline]
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'property_type')
        }),
        ('Location', {
            'fields': ('address', 'city', 'country', 'location')
        }),
        ('Capacity', {
            'fields': ('bedrooms', 'bathrooms', 'max_guests')
        }),
        ('Pricing', {
            'fields': ('base_price_per_night', 'currency')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(PropertyAmenity)
class PropertyAmenityAdmin(admin.ModelAdmin):
    list_display = ['property', 'amenity']
    list_filter = ['amenity']
    search_fields = ['property__name', 'amenity']


@admin.register(PricingRule)
class PricingRuleAdmin(admin.ModelAdmin):
    list_display = ['property', 'start_date', 'end_date', 'price_multiplier']
    list_filter = ['start_date', 'end_date']
    search_fields = ['property__name']
    date_hierarchy = 'start_date'


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['property', 'check_in', 'check_out', 'guest_name', 'status', 'total_price']
    list_filter = ['status', 'check_in', 'check_out']
    search_fields = ['property__name', 'guest_name', 'guest_email']
    date_hierarchy = 'check_in'
    readonly_fields = ['created_at']


@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    list_display = ['property', 'image_url', 'is_primary']
    list_filter = ['is_primary']
    search_fields = ['property__name']
