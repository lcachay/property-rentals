#!/bin/bash
# Quick start script for Property Rental Platform (Linux/Mac)

set -e

echo "========================================"
echo "Property Rental Platform - Quick Start"
echo "========================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "[ERROR] Docker is not running!"
    echo "Please start Docker and try again."
    exit 1
fi

echo "[1/5] Starting backend services with Docker..."
docker-compose up -d --build

echo ""
echo "[2/5] Waiting for services to be healthy..."
sleep 10

echo ""
echo "[3/5] Running database migrations..."
docker-compose exec -T web python manage.py migrate

echo ""
echo "[4/5] Setting up frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo "Frontend dependencies already installed."
fi

echo ""
echo "[5/5] All done!"
echo ""
echo "========================================"
echo "Services are ready:"
echo "========================================"
echo "Backend API:  http://localhost:8000/api/"
echo "Admin Panel:  http://localhost:8000/admin/"
echo ""
echo "To start the frontend:"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Frontend will be at: http://localhost:3000"
echo ""
echo "Press Enter to start the frontend now..."
read

echo ""
echo "Starting frontend..."
npm run dev

cd ..
