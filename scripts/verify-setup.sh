#!/bin/bash
# Setup Verification Script

echo "========================================="
echo "Property Rental Platform - Setup Check"
echo "========================================="
echo ""

errors=0
warnings=0

# Check Docker
echo "Checking Docker..."
if command -v docker &> /dev/null; then
    echo "✓ Docker installed"
    if docker info &> /dev/null; then
        echo "✓ Docker daemon running"
    else
        echo "✗ Docker daemon not running"
        errors=$((errors+1))
    fi
else
    echo "✗ Docker not installed"
    errors=$((errors+1))
fi

# Check Docker Compose
echo ""
echo "Checking Docker Compose..."
if command -v docker-compose &> /dev/null; then
    echo "✓ Docker Compose installed"
else
    echo "✗ Docker Compose not installed"
    errors=$((errors+1))
fi

# Check Node.js
echo ""
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    node_version=$(node --version)
    echo "✓ Node.js installed ($node_version)"
    
    # Check version >= 18
    major_version=$(echo $node_version | cut -d'.' -f1 | sed 's/v//')
    if [ "$major_version" -ge 18 ]; then
        echo "✓ Node.js version is compatible (>= 18)"
    else
        echo "⚠ Node.js version might be too old (requires >= 18)"
        warnings=$((warnings+1))
    fi
else
    echo "✗ Node.js not installed"
    errors=$((errors+1))
fi

# Check npm
echo ""
echo "Checking npm..."
if command -v npm &> /dev/null; then
    npm_version=$(npm --version)
    echo "✓ npm installed ($npm_version)"
else
    echo "✗ npm not installed"
    errors=$((errors+1))
fi

# Check project structure
echo ""
echo "Checking project structure..."

if [ -d "backend" ]; then
    echo "✓ backend/ directory exists"
    
    if [ -f "backend/manage.py" ]; then
        echo "✓ backend/manage.py exists"
    else
        echo "✗ backend/manage.py not found"
        errors=$((errors+1))
    fi
    
    if [ -f "backend/requirements.txt" ]; then
        echo "✓ backend/requirements.txt exists"
    else
        echo "✗ backend/requirements.txt not found"
        errors=$((errors+1))
    fi
    
    if [ -f "backend/Dockerfile" ]; then
        echo "✓ backend/Dockerfile exists"
    else
        echo "✗ backend/Dockerfile not found"
        errors=$((errors+1))
    fi
else
    echo "✗ backend/ directory not found"
    errors=$((errors+1))
fi

if [ -d "frontend" ]; then
    echo "✓ frontend/ directory exists"
    
    if [ -f "frontend/package.json" ]; then
        echo "✓ frontend/package.json exists"
    else
        echo "✗ frontend/package.json not found"
        errors=$((errors+1))
    fi
    
    if [ -f "frontend/.env.local" ] || [ -f "frontend/.env" ]; then
        echo "✓ frontend environment file exists"
    else
        echo "⚠ frontend/.env.local not found (will use defaults)"
        warnings=$((warnings+1))
    fi
    
    if [ -d "frontend/node_modules" ]; then
        echo "✓ frontend/node_modules exists"
    else
        echo "⚠ frontend dependencies not installed (run: cd frontend && npm install)"
        warnings=$((warnings+1))
    fi
else
    echo "✗ frontend/ directory not found"
    errors=$((errors+1))
fi

if [ -f "docker-compose.yml" ]; then
    echo "✓ docker-compose.yml exists"
else
    echo "✗ docker-compose.yml not found"
    errors=$((errors+1))
fi

# Check if services are running
echo ""
echo "Checking running services..."
if docker ps | grep -q "property_rental_db"; then
    echo "✓ Database container running"
else
    echo "○ Database container not running (start with: docker-compose up -d)"
fi

if docker ps | grep -q "property_rental_api"; then
    echo "✓ API container running"
else
    echo "○ API container not running (start with: docker-compose up -d)"
fi

# Summary
echo ""
echo "========================================="
echo "Summary"
echo "========================================="

if [ $errors -eq 0 ]; then
    echo "✓ All required checks passed!"
    if [ $warnings -gt 0 ]; then
        echo "⚠ $warnings warning(s) found (non-critical)"
    fi
    echo ""
    echo "You're ready to start!"
    echo ""
    echo "Next steps:"
    echo "  1. Start backend: docker-compose up -d"
    echo "  2. Run migrations: docker-compose exec web python manage.py migrate"
    echo "  3. Start frontend: cd frontend && npm run dev"
    echo ""
    echo "Or use: ./quick-start.sh"
else
    echo "✗ $errors error(s) found"
    if [ $warnings -gt 0 ]; then
        echo "⚠ $warnings warning(s) found"
    fi
    echo ""
    echo "Please fix the errors above before continuing."
fi

echo ""
exit $errors
