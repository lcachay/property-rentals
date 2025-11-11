from django.contrib.gis.db import models
from django.core.validators import MinValueValidator


class Property(models.Model):
    """Main property model with PostGIS location support"""
    PROPERTY_TYPES = [
        ('Apartment', 'Apartment'),
        ('House', 'House'),
        ('Villa', 'Villa'),
        ('Cottage', 'Cottage'),
        ('Cabin', 'Cabin'),
        ('Studio', 'Studio'),
        ('Condo', 'Condo'),
        ('Loft', 'Loft'),
        ('Penthouse', 'Penthouse'),
        ('Townhouse', 'Townhouse'),
        ('Bungalow', 'Bungalow'),
    ]
    
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    property_type = models.CharField(max_length=50, choices=PROPERTY_TYPES)
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    location = models.PointField(geography=True)  # PostGIS point field (longitude, latitude)
    bedrooms = models.IntegerField(validators=[MinValueValidator(0)])
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1, validators=[MinValueValidator(0)])
    max_guests = models.IntegerField(validators=[MinValueValidator(1)])
    base_price_per_night = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Properties'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.city}, {self.country}"


class PropertyAmenity(models.Model):
    """Amenities for each property"""
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='amenities')
    amenity = models.CharField(max_length=100)
    
    class Meta:
        verbose_name_plural = 'Property Amenities'
        ordering = ['amenity']
    
    def __str__(self):
        return f"{self.property.name} - {self.amenity}"


class PricingRule(models.Model):
    """Seasonal pricing rules for properties"""
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='pricing_rules')
    start_date = models.DateField()
    end_date = models.DateField()
    price_multiplier = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=1.0,
        validators=[MinValueValidator(0.01)]
    )
    
    class Meta:
        verbose_name_plural = 'Pricing Rules'
        ordering = ['start_date']
    
    def __str__(self):
        return f"{self.property.name} - {self.start_date} to {self.end_date} ({self.price_multiplier}x)"


class Booking(models.Model):
    """Bookings for properties (used to calculate availability)"""
    STATUS_CHOICES = [
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('pending', 'Pending'),
        ('completed', 'Completed'),
    ]
    
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='bookings')
    check_in = models.DateField()
    check_out = models.DateField()
    guest_name = models.CharField(max_length=255, blank=True, null=True)
    guest_email = models.EmailField(blank=True, null=True)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name_plural = 'Bookings'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.property.name} - {self.check_in} to {self.check_out} ({self.status})"


class PropertyImage(models.Model):
    """Images for properties stored as URLs"""
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='images')
    image_url = models.URLField(max_length=500)
    is_primary = models.BooleanField(default=False)
    
    class Meta:
        verbose_name_plural = 'Property Images'
        ordering = ['-is_primary', 'id']
    
    def __str__(self):
        primary = " (Primary)" if self.is_primary else ""
        return f"{self.property.name} - Image {self.id}{primary}"
