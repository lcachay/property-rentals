# Property Rental API Backend

Django REST API for property rental management with PostGIS support.

## Features

- Property CRUD operations
- Advanced filtering and search
- Geographic location queries (nearby properties)
- Amenities, reviews, and availability management
- Dynamic pricing rules
- Booking system
- RESTful API with browsable interface
- CORS enabled for frontend integration

## Prerequisites

- Python 3.10+
- PostgreSQL with PostGIS extension
- pip

## Installation

```bash
cd backend
pip install -r requirements.txt
```

## Database Setup

### Using PostgreSQL locally:

```bash
# Create database
createdb property_rental_db

# Enable PostGIS extension
psql property_rental_db -c "CREATE EXTENSION postgis;"
```

### Using Docker (recommended):

```bash
# From project root
docker-compose up -d db
```

## Configuration

Create a `.env` file (optional) or use environment variables:

```env
DEBUG=True
SECRET_KEY=your-secret-key-here
DB_NAME=property_rental_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

## Running the Application

```bash
# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

The API will be available at http://localhost:8000/api/

## API Endpoints

### Properties

- `GET /api/properties/` - List all properties
- `GET /api/properties/{id}/` - Get property details
- `POST /api/properties/` - Create property
- `PUT /api/properties/{id}/` - Update property
- `DELETE /api/properties/{id}/` - Delete property

### Custom Property Endpoints

- `GET /api/properties/nearby/?lat=X&lng=Y&radius=Z` - Find nearby properties
- `GET /api/properties/search_by_location/?city=X` - Search by location
- `GET /api/properties/featured/` - Get featured properties
- `GET /api/properties/geo_json/` - Get properties in GeoJSON format

### Other Resources

- `/api/amenities/` - Property amenities
- `/api/reviews/` - Property reviews
- `/api/bookings/` - Bookings/reservations
- `/api/availability/` - Property availability calendar

## Sample Data

Import sample data:

```bash
python manage.py import_sample_data
```

## Project Structure

```
backend/
├── config/              # Django settings
├── properties/          # Main app
│   ├── models.py       # Database models
│   ├── serializers.py  # API serializers
│   ├── views.py        # API views
│   ├── urls.py         # API routes
│   └── filters.py      # Query filters
├── manage.py
└── requirements.txt
```

## Development

```bash
# Make migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic
```

## Admin Panel

Access at http://localhost:8000/admin/ with superuser credentials.
