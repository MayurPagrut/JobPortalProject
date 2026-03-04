#!/bin/bash

# Job Portal Backend Setup Script

echo "╔════════════════════════════════════════╗"
echo "║  Job Portal Backend Setup              ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads/resumes
mkdir -p uploads/profiles
mkdir -p uploads/companies

echo "✅ Directories created successfully"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env file with your configuration"
    echo ""
else
    echo "✅ .env file already exists"
    echo ""
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL CLI (psql) not found. Please ensure PostgreSQL is installed."
else
    echo "✅ PostgreSQL is installed"
fi

echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  Setup Complete!                       ║"
echo "╠════════════════════════════════════════╣"
echo "║  Next Steps:                           ║"
echo "║  1. Update .env with your settings     ║"
echo "║  2. Create PostgreSQL database         ║"
echo "║  3. Run: npm run db:init              ║"
echo "║  4. Start server: npm run dev         ║"
echo "╚════════════════════════════════════════╝"
