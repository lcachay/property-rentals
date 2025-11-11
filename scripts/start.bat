@echo off
REM Quick start script for Property Rental Application (Windows)

echo.
echo 🏠 Property Rental Application - Quick Start
echo ==============================================
echo.

REM Check if we're in the right directory
if not exist "README.md" (
    echo ❌ Error: Please run this script from the project root directory
    exit /b 1
)

REM Start PostgreSQL with Docker
echo 📦 Starting PostgreSQL database with Docker...
docker-compose up -d db

REM Wait for database to be ready
echo ⏳ Waiting for database to be ready...
timeout /t 5 /nobreak >nul

REM Backend setup
echo.
echo 🔧 Setting up Django backend...
cd backend

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
pip install -q -r requirements.txt

REM Run migrations
echo Running database migrations...
python manage.py migrate

REM Import sample data if needed
echo Importing sample data...
python manage.py import_sample_data 2>nul || echo Sample data already exists or command not available

REM Start Django server in new window
echo.
echo 🚀 Starting Django backend server...
start "Django Backend" cmd /k "venv\Scripts\activate.bat && python manage.py runserver"

cd ..

REM Frontend setup
echo.
echo 🎨 Setting up Next.js frontend...
cd frontend

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    call npm install
)

REM Start Next.js server in new window
echo.
echo 🚀 Starting Next.js frontend server...
start "Next.js Frontend" cmd /k "npm run dev"

cd ..

echo.
echo ✅ Application is starting!
echo.
echo 📍 Services:
echo    - Backend API:  http://localhost:8000/api/
echo    - Frontend:     http://localhost:3000
echo    - Admin Panel:  http://localhost:8000/admin/
echo.
echo 🛑 To stop the servers, close the terminal windows
echo.
pause
