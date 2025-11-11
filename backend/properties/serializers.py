from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D
from decimal import Decimal
from datetime import datetime, timedelta
from .models import Property, PropertyAmenity, PricingRule, Booking, PropertyImage


class PropertyImageSerializer(serializers.ModelSerializer):
    """Serializer for property images"""
    class Meta:
        model = PropertyImage
        fields = ['id', 'image_url', 'is_primary']


class PropertyAmenitySerializer(serializers.ModelSerializer):
    """Serializer for property amenities"""
    class Meta:
        model = PropertyAmenity
        fields = ['id', 'amenity']


class PricingRuleSerializer(serializers.ModelSerializer):
    """Serializer for pricing rules"""
    class Meta:
        model = PricingRule
        fields = ['id', 'start_date', 'end_date', 'price_multiplier']


class BookingSerializer(serializers.ModelSerializer):
    """Serializer for bookings"""
    class Meta:
        model = Booking
        fields = ['id', 'check_in', 'check_out', 'guest_name', 'guest_email', 
                  'total_price', 'status', 'created_at']
        read_only_fields = ['created_at']


class PropertyListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for property listings"""
    amenities = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()
    image_count = serializers.SerializerMethodField()
    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()
    distance = serializers.SerializerMethodField()
    calculated_price = serializers.SerializerMethodField()
    is_available = serializers.SerializerMethodField()
    
    class Meta:
        model = Property
        fields = [
            'id', 'name', 'description', 'property_type', 'address', 'city', 
            'country', 'latitude', 'longitude', 'bedrooms', 'bathrooms', 
            'max_guests', 'base_price_per_night', 'currency', 'amenities',
            'primary_image', 'image_count', 'distance', 'calculated_price',
            'is_available', 'created_at', 'updated_at'
        ]
    
    def get_amenities(self, obj):
        """Get list of amenity names"""
        return [amenity.amenity for amenity in obj.amenities.all()[:5]]  # Limit to 5 for list view
    
    def get_primary_image(self, obj):
        """Get primary image URL"""
        primary = obj.images.filter(is_primary=True).first()
        if primary:
            return primary.image_url
        first_image = obj.images.first()
        return first_image.image_url if first_image else None
    
    def get_image_count(self, obj):
        """Get total number of images"""
        return obj.images.count()
    
    def get_latitude(self, obj):
        """Extract latitude from Point"""
        return obj.location.y if obj.location else None
    
    def get_longitude(self, obj):
        """Extract longitude from Point"""
        return obj.location.x if obj.location else None
    
    def get_distance(self, obj):
        """Get distance from reference point (if provided in context)"""
        if hasattr(obj, 'distance') and obj.distance:
            return round(obj.distance.km, 2)  # Distance in kilometers
        return None
    
    def get_calculated_price(self, obj):
        """Calculate price for date range (if provided in context)"""
        request = self.context.get('request')
        if not request:
            return float(obj.base_price_per_night)
        
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return float(obj.base_price_per_night)
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            total_price = Decimal('0')
            current_date = check_in_date
            
            while current_date < check_out_date:
                # Find applicable pricing rule
                pricing_rule = obj.pricing_rules.filter(
                    start_date__lte=current_date,
                    end_date__gte=current_date
                ).first()
                
                if pricing_rule:
                    daily_price = obj.base_price_per_night * pricing_rule.price_multiplier
                else:
                    daily_price = obj.base_price_per_night
                
                total_price += daily_price
                current_date += timedelta(days=1)
            
            return float(total_price)
        except (ValueError, TypeError):
            return float(obj.base_price_per_night)
    
    def get_is_available(self, obj):
        """Check if property is available for date range"""
        request = self.context.get('request')
        if not request:
            return None
        
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return None
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            # Check for overlapping bookings
            overlapping = obj.bookings.filter(
                status='confirmed',
                check_in__lt=check_out_date,
                check_out__gt=check_in_date
            ).exists()
            
            return not overlapping
        except (ValueError, TypeError):
            return None


class PropertyDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single property view"""
    amenities = PropertyAmenitySerializer(many=True, read_only=True)
    images = PropertyImageSerializer(many=True, read_only=True)
    pricing_rules = PricingRuleSerializer(many=True, read_only=True)
    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()
    unavailable_dates = serializers.SerializerMethodField()
    
    class Meta:
        model = Property
        fields = [
            'id', 'name', 'description', 'property_type', 'address', 'city', 
            'country', 'latitude', 'longitude', 'bedrooms', 'bathrooms', 
            'max_guests', 'base_price_per_night', 'currency', 'amenities',
            'images', 'pricing_rules', 'unavailable_dates', 'created_at', 
            'updated_at'
        ]
    
    def get_latitude(self, obj):
        """Extract latitude from Point"""
        return obj.location.y if obj.location else None
    
    def get_longitude(self, obj):
        """Extract longitude from Point"""
        return obj.location.x if obj.location else None
    
    def get_unavailable_dates(self, obj):
        """Get list of unavailable date ranges"""
        bookings = obj.bookings.filter(status='confirmed').order_by('check_in')
        return [
            {
                'check_in': booking.check_in.isoformat(),
                'check_out': booking.check_out.isoformat()
            }
            for booking in bookings
        ]


class PropertyGeoSerializer(GeoFeatureModelSerializer):
    """GeoJSON serializer for map display"""
    amenities = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()
    calculated_price = serializers.SerializerMethodField()
    
    class Meta:
        model = Property
        geo_field = 'location'
        fields = [
            'id', 'name', 'property_type', 'city', 'country', 'bedrooms', 
            'bathrooms', 'max_guests', 'base_price_per_night', 'currency',
            'primary_image', 'amenities', 'calculated_price'
        ]
    
    def get_amenities(self, obj):
        """Get list of amenity names"""
        return [amenity.amenity for amenity in obj.amenities.all()[:3]]
    
    def get_primary_image(self, obj):
        """Get primary image URL"""
        primary = obj.images.filter(is_primary=True).first()
        if primary:
            return primary.image_url
        first_image = obj.images.first()
        return first_image.image_url if first_image else None
    
    def get_calculated_price(self, obj):
        """Calculate price for date range"""
        request = self.context.get('request')
        if not request:
            return float(obj.base_price_per_night)
        
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return float(obj.base_price_per_night)
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            total_price = Decimal('0')
            current_date = check_in_date
            
            while current_date < check_out_date:
                pricing_rule = obj.pricing_rules.filter(
                    start_date__lte=current_date,
                    end_date__gte=current_date
                ).first()
                
                if pricing_rule:
                    daily_price = obj.base_price_per_night * pricing_rule.price_multiplier
                else:
                    daily_price = obj.base_price_per_night
                
                total_price += daily_price
                current_date += timedelta(days=1)
            
            return float(total_price)
        except (ValueError, TypeError):
            return float(obj.base_price_per_night)
