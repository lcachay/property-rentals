@echo off
REM Quick start script for Property Rental Platform (Windows)

echo ========================================
echo Property Rental Platform - Quick Start
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo [1/5] Starting backend services with Docker...
docker-compose up -d --build

echo.
echo [2/5] Waiting for services to be healthy...
timeout /t 10 /nobreak >nul

echo.
echo [3/5] Running database migrations...
docker-compose exec -T web python manage.py migrate

echo.
echo [4/5] Setting up frontend...
cd frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed.
)

echo.
echo [5/5] All done!
echo.
echo ========================================
echo Services are ready:
echo ========================================
echo Backend API:  http://localhost:8000/api/
echo Admin Panel:  http://localhost:8000/admin/
echo.
echo To start the frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Frontend will be at: http://localhost:3000
echo.
echo Press any key to start the frontend now...
pause >nul

echo.
echo Starting frontend...
call npm run dev

cd ..
