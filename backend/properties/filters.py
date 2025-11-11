import django_filters
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D
from django.db.models import Q
from datetime import datetime
from .models import Property, PropertyAmenity


class PropertyFilter(django_filters.FilterSet):
    """Advanced filter for Property model with geolocation and date-based filtering"""
    
    # Property type filter
    property_type = django_filters.MultipleChoiceFilter(
        choices=Property.PROPERTY_TYPES,
        field_name='property_type',
        lookup_expr='in'
    )
    
    # Price range filters
    min_price = django_filters.NumberFilter(
        field_name='base_price_per_night',
        lookup_expr='gte'
    )
    max_price = django_filters.NumberFilter(
        field_name='base_price_per_night',
        lookup_expr='lte'
    )
    
    # Room filters
    bedrooms = django_filters.NumberFilter(
        field_name='bedrooms',
        lookup_expr='exact'
    )
    min_bedrooms = django_filters.NumberFilter(
        field_name='bedrooms',
        lookup_expr='gte'
    )
    max_bedrooms = django_filters.NumberFilter(
        field_name='bedrooms',
        lookup_expr='lte'
    )
    
    bathrooms = django_filters.NumberFilter(
        field_name='bathrooms',
        lookup_expr='exact'
    )
    min_bathrooms = django_filters.NumberFilter(
        field_name='bathrooms',
        lookup_expr='gte'
    )
    max_bathrooms = django_filters.NumberFilter(
        field_name='bathrooms',
        lookup_expr='lte'
    )
    
    # Guest capacity
    min_guests = django_filters.NumberFilter(
        field_name='max_guests',
        lookup_expr='gte'
    )
    
    # Location filters
    city = django_filters.CharFilter(
        field_name='city',
        lookup_expr='icontains'
    )
    country = django_filters.CharFilter(
        field_name='country',
        lookup_expr='icontains'
    )
    
    # Amenities filter (comma-separated list)
    amenities = django_filters.CharFilter(
        method='filter_amenities'
    )
    
    # Date availability filters
    check_in = django_filters.DateFilter(
        method='filter_check_in'
    )
    check_out = django_filters.DateFilter(
        method='filter_check_out'
    )
    
    # Geolocation filters
    latitude = django_filters.NumberFilter(
        method='filter_location'
    )
    longitude = django_filters.NumberFilter(
        method='filter_location'
    )
    radius = django_filters.NumberFilter(
        method='filter_location',
        help_text='Radius in kilometers'
    )
    
    # Search filter
    search = django_filters.CharFilter(
        method='filter_search'
    )
    
    class Meta:
        model = Property
        fields = []
    
    def filter_amenities(self, queryset, name, value):
        """
        Filter properties that have ALL specified amenities.
        Expects comma-separated amenity names.
        Example: ?amenities=WiFi,Pool,Parking
        """
        if not value:
            return queryset
        
        amenity_list = [a.strip() for a in value.split(',')]
        
        for amenity in amenity_list:
            queryset = queryset.filter(
                amenities__amenity__icontains=amenity
            ).distinct()
        
        return queryset
    
    def filter_check_in(self, queryset, name, value):
        """
        This is a placeholder - actual filtering happens in filter_check_out
        to check both dates together
        """
        return queryset
    
    def filter_check_out(self, queryset, name, value):
        """
        Filter properties available for the specified date range.
        Checks for overlapping bookings.
        """
        check_in = self.request.query_params.get('check_in')
        check_out = self.request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return queryset
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            # Exclude properties with overlapping confirmed bookings
            unavailable_properties = Property.objects.filter(
                bookings__status='confirmed',
                bookings__check_in__lt=check_out_date,
                bookings__check_out__gt=check_in_date
            ).values_list('id', flat=True)
            
            return queryset.exclude(id__in=unavailable_properties)
        
        except (ValueError, TypeError):
            return queryset
    
    def filter_location(self, queryset, name, value):
        """
        Filter properties within a radius of a given point.
        Requires latitude, longitude, and radius (in km) parameters.
        Example: ?latitude=51.5074&longitude=-0.1278&radius=10
        """
        latitude = self.request.query_params.get('latitude')
        longitude = self.request.query_params.get('longitude')
        radius = self.request.query_params.get('radius', 10)  # Default 10km
        
        if not latitude or not longitude:
            return queryset
        
        try:
            lat = float(latitude)
            lon = float(longitude)
            radius_km = float(radius)
            
            # Create a Point for the reference location
            reference_point = Point(lon, lat, srid=4326)
            
            # Filter properties within the radius
            # D() is Django's distance object
            queryset = queryset.filter(
                location__distance_lte=(reference_point, D(km=radius_km))
            )
            
            # Annotate with distance for sorting/display
            from django.contrib.gis.db.models.functions import Distance
            queryset = queryset.annotate(
                distance=Distance('location', reference_point)
            ).order_by('distance')
            
            return queryset
        
        except (ValueError, TypeError):
            return queryset
    
    def filter_search(self, queryset, name, value):
        """
        General search across name, description, city, country, and address.
        Example: ?search=berlin
        """
        if not value:
            return queryset
        
        return queryset.filter(
            Q(name__icontains=value) |
            Q(description__icontains=value) |
            Q(city__icontains=value) |
            Q(country__icontains=value) |
            Q(address__icontains=value)
        ).distinct()
