# Docker Setup Guide

This guide will help you run the Property Rental API using Docker and Docker Compose.

## Prerequisites

- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

## Quick Start

### 1. Build and Start Services

```bash
# Build and start all services (PostgreSQL + Django)
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d --build
```

The API will be available at `http://localhost:8000/api/`

### 2. Create Superuser (First Time Setup)

```bash
# Create a Django superuser for admin access
docker-compose exec web python manage.py createsuperuser
```

### 3. Access the Application

- **API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/
- **Database**: localhost:5432 (from host machine)

## Common Docker Commands

### Starting and Stopping

```bash
# Start services
docker-compose up

# Start in background (detached mode)
docker-compose up -d

# Stop services
docker-compose down

# Stop and remove volumes (deletes database data)
docker-compose down -v
```

### Building

```bash
# Build/rebuild images
docker-compose build

# Force rebuild (no cache)
docker-compose build --no-cache

# Build and start
docker-compose up --build
```

### Viewing Logs

```bash
# View logs from all services
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View logs from specific service
docker-compose logs web
docker-compose logs db

# Follow logs from specific service
docker-compose logs -f web
```

### Managing Containers

```bash
# List running containers
docker-compose ps

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart web

# Stop specific service
docker-compose stop web

# Start specific service
docker-compose start web
```

### Executing Commands in Container

```bash
# Run Django management commands
docker-compose exec web python manage.py <command>

# Examples:
docker-compose exec web python manage.py migrate
docker-compose exec web python manage.py createsuperuser
docker-compose exec web python manage.py shell
docker-compose exec web python manage.py collectstatic

# Access Django shell
docker-compose exec web python manage.py shell

# Access container bash
docker-compose exec web bash

# Access PostgreSQL
docker-compose exec db psql -U postgres -d property_rental_db
```

### Database Management

```bash
# Run migrations
docker-compose exec web python manage.py makemigrations
docker-compose exec web python manage.py migrate

# Access PostgreSQL shell
docker-compose exec db psql -U postgres -d property_rental_db

# Create database backup
docker-compose exec db pg_dump -U postgres property_rental_db > backup.sql

# Restore database from backup
docker-compose exec -T db psql -U postgres property_rental_db < backup.sql

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
docker-compose exec web python manage.py migrate
```

### Cleaning Up

```bash
# Remove stopped containers
docker-compose down

# Remove containers and volumes (deletes data)
docker-compose down -v

# Remove containers, volumes, and images
docker-compose down -v --rmi all

# Clean up Docker system (free space)
docker system prune -a
```

## Development Workflow

### 1. Start Fresh

```bash
# Build and start services
docker-compose up --build -d

# Run migrations
docker-compose exec web python manage.py migrate

# Create superuser
docker-compose exec web python manage.py createsuperuser

# View logs
docker-compose logs -f
```

### 2. Making Code Changes

When you modify Python code, Django's development server will auto-reload (if using `runserver`). For production setup with Gunicorn:

```bash
# Restart web service to apply changes
docker-compose restart web
```

### 3. Database Changes

```bash
# After modifying models
docker-compose exec web python manage.py makemigrations
docker-compose exec web python manage.py migrate
```

### 4. Installing New Python Packages

```bash
# Add package to requirements.txt, then:
docker-compose build web
docker-compose up -d
```

## Environment Variables

The `docker-compose.yml` file includes default development environment variables. For production:

1. Create a `.env` file:

```bash
cp .env.example .env
```

2. Update the `.env` file with production values

3. Modify `docker-compose.yml` to use env_file:

```yaml
services:
  web:
    env_file:
      - .env
```

## Development vs Production

### Development Mode (Current Setup)

```yaml
# In docker-compose.yml
environment:
  - DEBUG=True
command: >
  sh -c "python manage.py migrate &&
         python manage.py runserver 0.0.0.0:8000"
```

### Production Mode

```yaml
# In docker-compose.yml
environment:
  - DEBUG=False
command: >
  sh -c "python manage.py migrate &&
         python manage.py collectstatic --noinput &&
         gunicorn config.wsgi:application --bind 0.0.0.0:8000"
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 8000
# Windows
netstat -ano | findstr :8000

# Linux/Mac
lsof -i :8000

# Change port in docker-compose.yml
ports:
  - "8001:8000"  # Use port 8001 instead
```

### Database Connection Issues

```bash
# Check database is running
docker-compose ps db

# Check database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Migration Issues

```bash
# Reset migrations (WARNING: deletes data)
docker-compose down -v
docker-compose up -d db
docker-compose exec web python manage.py migrate
```

### View Django Errors

```bash
# Follow web service logs
docker-compose logs -f web
```

### Container Won't Start

```bash
# View all logs
docker-compose logs

# Force rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up
```

## Creating Sample Data

```bash
# Access Django shell
docker-compose exec web python manage.py shell
```

Then run Python code to create sample data:

```python
from properties.models import Property, Amenity
from django.contrib.gis.geos import Point

# Create amenities
wifi = Amenity.objects.create(name="WiFi", icon="📶")
pool = Amenity.objects.create(name="Pool", icon="🏊")
gym = Amenity.objects.create(name="Gym", icon="💪")

# Create a property
property = Property.objects.create(
    title="Beach House Miami",
    description="Beautiful oceanfront property",
    property_type="house",
    address="123 Ocean Drive",
    city="Miami",
    state="Florida",
    country="USA",
    postal_code="33139",
    location=Point(-80.1300, 25.7907),
    bedrooms=3,
    bathrooms=2.5,
    square_feet=2000,
    max_guests=6,
    base_price_per_night=250.00,
    cleaning_fee=100.00,
    owner_name="John Doe",
    owner_email="john@example.com",
    owner_phone="555-0123"
)

property.amenities.add(wifi, pool, gym)
print(f"Created property: {property.title}")
```

## Docker Compose Services

### Database (db)

- **Image**: postgis/postgis:15-3.3
- **Port**: 5432
- **User**: postgres
- **Password**: postgres
- **Database**: property_rental_db

### Web (web)

- **Build**: From Dockerfile
- **Port**: 8000
- **Command**: Gunicorn WSGI server
- **Depends on**: Database service

## Volumes

- `postgres_data`: Persistent PostgreSQL data
- `static_volume`: Static files (CSS, JS)
- `media_volume`: Uploaded media files

## Next Steps

1. Access the API: http://localhost:8000/api/properties/
2. Access admin panel: http://localhost:8000/admin/
3. Create sample data using Django shell
4. Test API endpoints using tools like Postman or curl

## Support

For issues with Docker setup, check:

- Docker is running: `docker ps`
- Logs: `docker-compose logs`
- Container status: `docker-compose ps`
