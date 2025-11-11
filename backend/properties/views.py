from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D
from django.contrib.gis.db.models.functions import Distance
from datetime import datetime, timedelta
from decimal import Decimal
from .models import Property, PropertyAmenity, PricingRule, Booking, PropertyImage
from .serializers import (
    PropertyListSerializer,
    PropertyDetailSerializer,
    PropertyGeoSerializer,
    PropertyAmenitySerializer,
    PricingRuleSerializer,
    BookingSerializer,
    PropertyImageSerializer
)
from .filters import PropertyFilter


class PropertyViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for Property model with advanced filtering and custom actions.
    
    Endpoints:
    - GET /api/properties/ - List all properties with filters
    - GET /api/properties/{id}/ - Get property details
    - GET /api/properties/map/ - Get properties as GeoJSON for map display
    - GET /api/properties/{id}/availability/ - Check availability for date range
    - GET /api/properties/{id}/calculate_price/ - Calculate price for date range
    - GET /api/properties/nearby/ - Find properties near a location
    """
    queryset = Property.objects.all().prefetch_related(
        'amenities', 'images', 'pricing_rules', 'bookings'
    )
    filterset_class = PropertyFilter
    search_fields = ['name', 'description', 'city', 'country', 'address']
    ordering_fields = ['base_price_per_night', 'bedrooms', 'bathrooms', 'created_at', 'distance']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'retrieve':
            return PropertyDetailSerializer
        elif self.action == 'map':
            return PropertyGeoSerializer
        return PropertyListSerializer
    
    @action(detail=False, methods=['get'])
    def map(self, request):
        """
        Return properties as GeoJSON for map display.
        Applies all filters and returns GeoJSON FeatureCollection.
        
        Example: GET /api/properties/map/?city=London&min_price=100
        """
        queryset = self.filter_queryset(self.get_queryset())
        serializer = PropertyGeoSerializer(
            queryset,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def availability(self, request, pk=None):
        """
        Check availability for a specific property and date range.
        
        Query params:
        - check_in: YYYY-MM-DD
        - check_out: YYYY-MM-DD
        
        Returns:
        - is_available: boolean
        - unavailable_dates: list of booked date ranges
        - message: availability status message
        
        Example: GET /api/properties/1/availability/?check_in=2025-12-01&check_out=2025-12-10
        """
        property_obj = self.get_object()
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return Response(
                {'error': 'Both check_in and check_out dates are required (YYYY-MM-DD)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            if check_in_date >= check_out_date:
                return Response(
                    {'error': 'check_out must be after check_in'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check for overlapping bookings
            overlapping_bookings = property_obj.bookings.filter(
                status='confirmed',
                check_in__lt=check_out_date,
                check_out__gt=check_in_date
            )
            
            is_available = not overlapping_bookings.exists()
            
            # Get all unavailable dates
            all_bookings = property_obj.bookings.filter(
                status='confirmed'
            ).order_by('check_in')
            
            unavailable_dates = [
                {
                    'check_in': booking.check_in.isoformat(),
                    'check_out': booking.check_out.isoformat()
                }
                for booking in all_bookings
            ]
            
            return Response({
                'property_id': property_obj.id,
                'property_name': property_obj.name,
                'check_in': check_in,
                'check_out': check_out,
                'is_available': is_available,
                'unavailable_dates': unavailable_dates,
                'message': 'Property is available' if is_available else 'Property is not available for selected dates'
            })
        
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['get'])
    def calculate_price(self, request, pk=None):
        """
        Calculate total price for a date range including seasonal pricing.
        
        Query params:
        - check_in: YYYY-MM-DD
        - check_out: YYYY-MM-DD
        
        Returns:
        - total_price: total cost for the stay
        - nights: number of nights
        - daily_breakdown: price for each day
        - base_price: base price per night
        - currency: currency code
        
        Example: GET /api/properties/1/calculate_price/?check_in=2025-12-01&check_out=2025-12-10
        """
        property_obj = self.get_object()
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        
        if not check_in or not check_out:
            return Response(
                {'error': 'Both check_in and check_out dates are required (YYYY-MM-DD)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
            
            if check_in_date >= check_out_date:
                return Response(
                    {'error': 'check_out must be after check_in'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Calculate price for each day
            total_price = Decimal('0')
            current_date = check_in_date
            daily_breakdown = []
            
            while current_date < check_out_date:
                # Find applicable pricing rule for this date
                pricing_rule = property_obj.pricing_rules.filter(
                    start_date__lte=current_date,
                    end_date__gte=current_date
                ).first()
                
                if pricing_rule:
                    multiplier = pricing_rule.price_multiplier
                    daily_price = property_obj.base_price_per_night * multiplier
                    season_name = f"Special rate ({multiplier}x)"
                else:
                    multiplier = Decimal('1.0')
                    daily_price = property_obj.base_price_per_night
                    season_name = "Standard rate"
                
                daily_breakdown.append({
                    'date': current_date.isoformat(),
                    'price': float(daily_price),
                    'multiplier': float(multiplier),
                    'season': season_name
                })
                
                total_price += daily_price
                current_date += timedelta(days=1)
            
            nights = (check_out_date - check_in_date).days
            
            return Response({
                'property_id': property_obj.id,
                'property_name': property_obj.name,
                'check_in': check_in,
                'check_out': check_out,
                'nights': nights,
                'base_price_per_night': float(property_obj.base_price_per_night),
                'total_price': float(total_price),
                'average_price_per_night': float(total_price / nights) if nights > 0 else 0,
                'currency': property_obj.currency,
                'daily_breakdown': daily_breakdown
            })
        
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """
        Find properties near a specific location.
        
        Query params:
        - latitude: decimal latitude
        - longitude: decimal longitude
        - radius: radius in kilometers (default: 10)
        - limit: max number of results (default: 20)
        
        Returns properties sorted by distance with distance field.
        
        Example: GET /api/properties/nearby/?latitude=51.5074&longitude=-0.1278&radius=5
        """
        latitude = request.query_params.get('latitude')
        longitude = request.query_params.get('longitude')
        radius = request.query_params.get('radius', 10)
        limit = request.query_params.get('limit', 20)
        
        if not latitude or not longitude:
            return Response(
                {'error': 'Both latitude and longitude are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            lat = float(latitude)
            lon = float(longitude)
            radius_km = float(radius)
            limit_count = int(limit)
            
            # Create reference point
            reference_point = Point(lon, lat, srid=4326)
            
            # Filter properties within radius and annotate with distance
            queryset = Property.objects.filter(
                location__distance_lte=(reference_point, D(km=radius_km))
            ).annotate(
                distance=Distance('location', reference_point)
            ).order_by('distance')[:limit_count]
            
            serializer = PropertyListSerializer(
                queryset,
                many=True,
                context={'request': request}
            )
            
            return Response({
                'reference_point': {
                    'latitude': lat,
                    'longitude': lon
                },
                'radius_km': radius_km,
                'count': queryset.count(),
                'properties': serializer.data
            })
        
        except ValueError:
            return Response(
                {'error': 'Invalid parameter values'},
                status=status.HTTP_400_BAD_REQUEST
            )


class PropertyAmenityViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for PropertyAmenity model"""
    queryset = PropertyAmenity.objects.all()
    serializer_class = PropertyAmenitySerializer
    
    @action(detail=False, methods=['get'])
    def unique(self, request):
        """
        Get list of unique amenities across all properties.
        Useful for building filter UI.
        
        Example: GET /api/amenities/unique/
        """
        unique_amenities = PropertyAmenity.objects.values_list(
            'amenity', flat=True
        ).distinct().order_by('amenity')
        
        return Response({
            'count': len(unique_amenities),
            'amenities': list(unique_amenities)
        })


class PricingRuleViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for PricingRule model"""
    queryset = PricingRule.objects.all()
    serializer_class = PricingRuleSerializer
    filterset_fields = ['property']


class BookingViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Booking model"""
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    filterset_fields = ['property', 'status']
    ordering_fields = ['check_in', 'check_out', 'created_at']
    ordering = ['-created_at']


class PropertyImageViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for PropertyImage model"""
    queryset = PropertyImage.objects.all()
    serializer_class = PropertyImageSerializer
    filterset_fields = ['property', 'is_primary']
