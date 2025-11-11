# Property Rental/Relocation API

A comprehensive Django REST Framework API for property rental and relocation services with advanced features including geolocation search (PostGIS), calendar availability, dynamic pricing, and property filtering.

## Features

### Core Functionality

- **Property Management**: Full CRUD operations for properties with detailed information
- **Geolocation Search**: PostGIS-powered location-based search and filtering
- **Calendar Availability**: Track property availability with date-based booking management
- **Dynamic Pricing**: Flexible pricing rules based on seasons, events, and date ranges
- **Advanced Filtering**: Search by price, bedrooms, amenities, location, and more
- **Property Reviews**: Guest review system with ratings
- **Booking System**: Complete reservation management
- **Image Management**: Multiple images per property with primary image selection

### Technical Features

- Django REST Framework for robust API development
- PostGIS for geospatial queries and distance-based search
- CORS enabled for web application integration
- Comprehensive filtering with django-filter
- Pagination for efficient data loading
- Admin interface for easy management

## Technology Stack

- **Backend Framework**: Django 4.2+
- **API Framework**: Django REST Framework
- **Database**: PostgreSQL with PostGIS extension
- **Geospatial**: GeoDjango + PostGIS
- **Filtering**: django-filter
- **CORS**: django-cors-headers
- **Image Processing**: Pillow

## Prerequisites

- Python 3.8+
- PostgreSQL 12+ with PostGIS extension
- GDAL library (for GeoDjango)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ai-challenge-prompt
```

### 2. Create a virtual environment

```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Set up PostgreSQL with PostGIS

**Install PostgreSQL and PostGIS:**

For Windows:

- Download and install PostgreSQL from https://www.postgresql.org/download/windows/
- PostGIS is included in the Windows installer (Stack Builder)

For macOS:

```bash
brew install postgresql postgis
```

For Linux (Ubuntu/Debian):

```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib postgis
```

**Create the database:**

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE property_rental_db;

# Connect to the database
\c property_rental_db

# Enable PostGIS extension
CREATE EXTENSION postgis;

# Exit
\q
```

### 5. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and update with your settings:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=property_rental_db
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080
```

### 6. Install GDAL (Windows)

For Windows, you may need to install OSGeo4W:

1. Download from https://trac.osgeo.org/osgeo4w/
2. Install and note the installation path
3. Update settings.py if needed:

```python
GDAL_LIBRARY_PATH = r'C:\OSGeo4W\bin\gdal304.dll'
GEOS_LIBRARY_PATH = r'C:\OSGeo4W\bin\geos_c.dll'
```

### 7. Run migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 8. Create a superuser

```bash
python manage.py createsuperuser
```

### 9. Run the development server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

### Properties

- **List Properties**: `GET /api/properties/`
  - Query params: `?min_price=100&max_price=500&bedrooms=2&city=Miami`
- **Property Detail**: `GET /api/properties/{id}/`

- **Create Property**: `POST /api/properties/`

  ```json
  {
    "title": "Beautiful Beach House",
    "description": "Stunning oceanfront property",
    "property_type": "house",
    "address": "123 Ocean Drive",
    "city": "Miami",
    "state": "Florida",
    "country": "USA",
    "postal_code": "33139",
    "latitude": 25.7907,
    "longitude": -80.13,
    "bedrooms": 3,
    "bathrooms": 2.5,
    "square_feet": 2000,
    "max_guests": 6,
    "base_price_per_night": 250.0,
    "cleaning_fee": 100.0,
    "service_fee_percentage": 10.0,
    "owner_name": "John Doe",
    "owner_email": "john@example.com",
    "owner_phone": "555-0123",
    "amenity_ids": [1, 2, 3]
  }
  ```

- **Nearby Properties**: `GET /api/properties/nearby/?lat=25.7907&lng=-80.1300&radius=10`

- **Search by Location**: `GET /api/properties/search_by_location/?city=Miami`

- **Featured Properties**: `GET /api/properties/featured/`

- **GeoJSON Format**: `GET /api/properties/geo_json/`

- **Availability Calendar**: `GET /api/properties/{id}/availability_calendar/?start_date=2025-01-01&end_date=2025-03-31`

- **Get Pricing**: `GET /api/properties/{id}/pricing/`

- **Calculate Total**: `POST /api/properties/{id}/calculate_total/`
  ```json
  {
    "check_in": "2025-01-15",
    "check_out": "2025-01-20"
  }
  ```

### Amenities

- **List Amenities**: `GET /api/amenities/`
- **Create Amenity**: `POST /api/amenities/`
- **Update Amenity**: `PUT /api/amenities/{id}/`
- **Delete Amenity**: `DELETE /api/amenities/{id}/`

### Reviews

- **List Reviews**: `GET /api/reviews/`
  - Filter by property: `?property_id=1`
- **Create Review**: `POST /api/reviews/`
- **Update Review**: `PUT /api/reviews/{id}/`
- **Delete Review**: `DELETE /api/reviews/{id}/`

### Availability

- **List Availability**: `GET /api/availability/`
  - Filter by property: `?property_id=1`
- **Create Availability**: `POST /api/availability/`
- **Update Availability**: `PUT /api/availability/{id}/`
- **Delete Availability**: `DELETE /api/availability/{id}/`

### Dynamic Pricing

- **List Pricing Rules**: `GET /api/dynamic-pricing/`
  - Filter by property: `?property_id=1`
- **Create Pricing Rule**: `POST /api/dynamic-pricing/`
- **Update Pricing Rule**: `PUT /api/dynamic-pricing/{id}/`
- **Delete Pricing Rule**: `DELETE /api/dynamic-pricing/{id}/`

### Bookings

- **List Bookings**: `GET /api/bookings/`
  - Filter by property: `?property_id=1`
- **Create Booking**: `POST /api/bookings/`
- **Update Booking**: `PUT /api/bookings/{id}/`
- **Delete Booking**: `DELETE /api/bookings/{id}/`

### Property Images

- **List Images**: `GET /api/property-images/`
  - Filter by property: `?property_id=1`
- **Upload Image**: `POST /api/property-images/`
- **Update Image**: `PUT /api/property-images/{id}/`
- **Delete Image**: `DELETE /api/property-images/{id}/`

## Query Parameters for Filtering

### Property Filters

- `min_price` / `max_price`: Filter by price range
- `min_bedrooms` / `max_bedrooms`: Filter by bedroom count
- `min_bathrooms` / `max_bathrooms`: Filter by bathroom count
- `min_square_feet` / `max_square_feet`: Filter by size
- `min_guests`: Minimum guest capacity
- `city` / `state` / `country`: Location filters
- `property_type`: Filter by type (apartment, house, condo, etc.)
- `amenities`: Comma-separated amenity IDs (e.g., `?amenities=1,2,3`)
- `allow_pets`: Boolean filter
- `parking_available`: Boolean filter
- `smoking_allowed`: Boolean filter
- `is_featured`: Boolean filter
- `status`: Property status (available, rented, maintenance, inactive)
- `search`: Text search in title, description, address
- `ordering`: Sort results (e.g., `?ordering=-base_price_per_night`)

### Example Queries

```bash
# Find available properties in Miami with 2+ bedrooms, price under $300/night
GET /api/properties/?city=Miami&min_bedrooms=2&max_price=300&status=available

# Find pet-friendly houses with parking near a location
GET /api/properties/nearby/?lat=25.7907&lng=-80.1300&radius=5&allow_pets=true&parking_available=true&property_type=house

# Search for properties with specific amenities
GET /api/properties/?amenities=1,3,5&min_guests=4

# Get featured properties sorted by price
GET /api/properties/featured/?ordering=base_price_per_night
```

## Admin Interface

Access the Django admin at `http://localhost:8000/admin/` to manage:

- Properties (with map interface for location)
- Images
- Amenities
- Reviews
- Availability
- Dynamic Pricing Rules
- Bookings

## Project Structure

```
ai-challenge-prompt/
├── config/                 # Project configuration
│   ├── __init__.py
│   ├── settings.py        # Django settings with PostGIS config
│   ├── urls.py            # Root URL configuration
│   ├── asgi.py
│   └── wsgi.py
├── properties/            # Main app
│   ├── migrations/
│   ├── __init__.py
│   ├── admin.py          # Admin interface configuration
│   ├── apps.py
│   ├── filters.py        # Custom filter classes
│   ├── models.py         # Database models
│   ├── serializers.py    # DRF serializers
│   ├── urls.py           # App URL patterns
│   └── views.py          # API views and viewsets
├── manage.py
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── .gitignore
└── README.md
```

## Models

### Property

Main property model with geolocation support (PostGIS Point field), pricing, amenities, and detailed information.

### PropertyImage

Multiple images per property with primary image designation and ordering.

### Amenity

Reusable amenities that can be assigned to properties (WiFi, Pool, etc.).

### Review

Guest reviews with ratings (1-5 stars) and comments.

### Availability

Calendar-based availability tracking with minimum/maximum night requirements.

### DynamicPricing

Flexible pricing rules for seasonal adjustments, special events, early bird discounts, etc.

### Booking

Complete booking/reservation system with pricing calculations.

## Development

### Running Tests

```bash
python manage.py test
```

### Making Database Changes

```bash
# After modifying models
python manage.py makemigrations
python manage.py migrate
```

### Creating Sample Data

Use the Django shell to create sample data:

```bash
python manage.py shell
```

```python
from properties.models import Property, Amenity
from django.contrib.gis.geos import Point

# Create amenities
wifi = Amenity.objects.create(name="WiFi", icon="📶")
pool = Amenity.objects.create(name="Pool", icon="🏊")

# Create a property
property = Property.objects.create(
    title="Beach House",
    description="Beautiful oceanfront property",
    property_type="house",
    address="123 Ocean Drive",
    city="Miami",
    state="Florida",
    country="USA",
    postal_code="33139",
    location=Point(-80.1300, 25.7907),  # longitude, latitude
    bedrooms=3,
    bathrooms=2.5,
    square_feet=2000,
    max_guests=6,
    base_price_per_night=250.00,
    owner_name="John Doe",
    owner_email="john@example.com",
    owner_phone="555-0123"
)

property.amenities.add(wifi, pool)
```

## CORS Configuration

CORS is pre-configured to allow requests from web applications. Update `CORS_ALLOWED_ORIGINS` in your `.env` file to match your frontend URL:

```env
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080,https://yourdomain.com
```

For development, you can temporarily allow all origins in `config/settings.py`:

```python
CORS_ALLOW_ALL_ORIGINS = True  # Use only in development
```

## Deployment

### Production Checklist

1. Set `DEBUG=False` in `.env`
2. Update `SECRET_KEY` with a secure random key
3. Configure `ALLOWED_HOSTS` with your domain
4. Set up proper CORS origins
5. Configure static files serving (use WhiteNoise or CDN)
6. Set up media files storage (S3, etc.)
7. Use environment variables for sensitive data
8. Set up PostgreSQL with PostGIS in production
9. Use gunicorn or similar WSGI server
10. Set up SSL/HTTPS

### Environment Variables for Production

```env
DEBUG=False
SECRET_KEY=your-production-secret-key
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgres://user:password@host:port/dbname
CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

## License

MIT License

## Support

For issues or questions, please open an issue on the GitHub repository.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
