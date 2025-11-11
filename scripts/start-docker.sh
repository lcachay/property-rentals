#!/bin/bash

echo "🐳 Starting Property Rental API with Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running!"
    echo ""
    echo "Please start Docker Desktop and try again."
    echo ""
    echo "Windows: Open Docker Desktop from the Start menu"
    echo "Mac: Open Docker Desktop from Applications"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Build and start services
echo "📦 Building and starting services..."
docker compose up --build -d

# Check if services started successfully
if [ $? -eq 0 ]; then
    echo ""
    echo "⏳ Waiting for database to be ready..."
    sleep 5
    
    echo ""
    echo "🔄 Running migrations..."
    docker compose exec web python manage.py migrate
    
    echo ""
    echo "✅ Setup complete!"
    echo ""
    echo "📍 Your API is now running at:"
    echo "   - API: http://localhost:8000/api/"
    echo "   - Admin: http://localhost:8000/admin/"
    echo ""
    echo "📊 View logs with: docker compose logs -f"
    echo "🛑 Stop with: docker compose down"
    echo ""
    echo "👤 To create a superuser, run:"
    echo "   docker compose exec web python manage.py createsuperuser"
else
    echo ""
    echo "❌ Failed to start services"
    echo "Please check the logs: docker compose logs"
fi
