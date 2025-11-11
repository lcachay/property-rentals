# Property Rental Application

A full-stack property rental application with Django REST API backend and Next.js TypeScript frontend.

## Features

- 🏠 Property listings with advanced filtering
- 🔍 Search by location, price range, property type, amenities
- 📍 Geolocation-based searches with radius
- 📅 Availability calendar with booking dates
- 💰 Dynamic pricing with seasonal rules
- 🗺️ Interactive map view
- 📱 Responsive design (desktop & mobile)
- 🎨 Modern UI with Material-UI components

## Quick Start

The fastest way to get started:

```bash
# Linux/Mac
./quick-start.sh

# Windows
quick-start.bat
```

This will automatically start all services using Docker.

**Access the application:**

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/
- Admin Panel: http://localhost:8000/admin/

## Manual Setup (Docker)

### Prerequisites

- Docker Desktop installed and running
- Node.js 18+ and npm

### 1. Start Backend (Django API)

```bash
# Build and start PostgreSQL + Django API
docker-compose up -d --build

# Wait for services to start, then run migrations
docker-compose exec web python manage.py migrate

# Create a superuser (optional, for admin access)
docker-compose exec web python manage.py createsuperuser

# Import sample data (optional)
docker-compose exec web python manage.py import_sample_data
```

Backend API available at: **http://localhost:8000/api/**

### 2. Start Frontend (Next.js)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Start development server
npm run dev
```

Frontend available at: **http://localhost:3000**

---

## Development Setup (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up PostgreSQL with PostGIS
createdb property_rental_db
psql property_rental_db -c "CREATE EXTENSION postgis;"

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Import sample data (optional)
python manage.py import_sample_data

# Start server
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

### Working with Docker

```bash
# View logs
docker-compose logs -f web  # Backend
docker-compose logs -f db   # Database

# Run Django commands
docker-compose exec web python manage.py <command>

# Examples:
docker-compose exec web python manage.py makemigrations
docker-compose exec web python manage.py migrate
docker-compose exec web python manage.py shell

# Restart services
docker-compose restart web
docker-compose down  # Stop all
docker-compose up -d # Start all
```

## Key API Endpoints

- `GET /api/properties/` - List properties (with filtering)
- `GET /api/properties/{id}/` - Property details
- `GET /api/properties/nearby/?lat={lat}&lng={lng}&radius={km}` - Find nearby
- `GET /api/properties/{id}/availability_calendar/` - Availability
- `POST /api/properties/{id}/calculate_total/` - Calculate price

Browse the full API at: http://localhost:8000/api/

## Admin Panel

Create a superuser to access the admin panel at http://localhost:8000/admin/:

```bash
docker-compose exec web python manage.py createsuperuser
```

## Project Structure

```
ai-challenge-prompt/
├── backend/              # Django REST API
│   ├── config/          # Django settings
│   ├── properties/      # Main app
│   └── requirements.txt
├── frontend/            # Next.js app
│   ├── src/
│   │   ├── app/        # Pages
│   │   ├── components/ # React components
│   │   └── services/   # API client
│   └── package.json
├── docs/                # Documentation
├── scripts/             # Utility scripts
└── docker-compose.yml
```
