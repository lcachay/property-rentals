#!/bin/bash

# Quick start script for Property Rental Application

echo "🏠 Property Rental Application - Quick Start"
echo "=============================================="
echo ""

# Check if we're in the right directory
if [ ! -f "README.md" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Start PostgreSQL with Docker
echo "📦 Starting PostgreSQL database with Docker..."
docker-compose up -d db

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Backend setup
echo ""
echo "🔧 Setting up Django backend..."
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -q -r requirements.txt

# Run migrations
echo "Running database migrations..."
python manage.py migrate

# Import sample data if needed
echo "Importing sample data..."
python manage.py import_sample_data || echo "Sample data already exists or command not available"

# Start Django server in background
echo ""
echo "🚀 Starting Django backend server..."
python manage.py runserver &
DJANGO_PID=$!

cd ..

# Frontend setup
echo ""
echo "🎨 Setting up Next.js frontend..."
cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

# Start Next.js server
echo ""
echo "🚀 Starting Next.js frontend server..."
npm run dev &
NEXTJS_PID=$!

cd ..

echo ""
echo "✅ Application is starting!"
echo ""
echo "📍 Services:"
echo "   - Backend API:  http://localhost:8000/api/"
echo "   - Frontend:     http://localhost:3000"
echo "   - Admin Panel:  http://localhost:8000/admin/"
echo ""
echo "🛑 To stop the servers, press Ctrl+C"
echo ""

# Wait for user interrupt
trap "kill $DJANGO_PID $NEXTJS_PID 2>/dev/null; docker-compose down; exit" INT
wait
