@echo off
echo.
echo 🐳 Starting Property Rental API with Docker...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running!
    echo.
    echo Please start Docker Desktop and try again.
    echo.
    echo You can find Docker Desktop in your Start menu.
    echo.
    pause
    exit /b 1
)

echo ✅ Docker is running
echo.

REM Build and start services
echo 📦 Building and starting services...
docker compose up --build -d

if errorlevel 0 (
    echo.
    echo ⏳ Waiting for database to be ready...
    timeout /t 10 /nobreak >nul
    
    echo.
    echo 🔄 Running migrations...
    docker compose exec web python manage.py migrate
    
    echo.
    echo ✅ Setup complete!
    echo.
    echo 📍 Your API is now running at:
    echo    - API: http://localhost:8000/api/
    echo    - Admin: http://localhost:8000/admin/
    echo.
    echo 📊 View logs with: docker compose logs -f
    echo 🛑 Stop with: docker compose down
    echo.
    echo 👤 To create a superuser, run:
    echo    docker compose exec web python manage.py createsuperuser
    echo.
) else (
    echo.
    echo ❌ Failed to start services
    echo Please check the logs: docker compose logs
)

pause
