#!/bin/bash

# Lexova Legal Platform - Quick Start Script

echo "🚀 Lexova Legal Platform - Setup"
echo "=================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install it first."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Run setup
echo ""
echo "🔧 Running setup..."
node setup.js

# Create directories
echo ""
echo "📁 Creating directories..."
mkdir -p public/uploads/{documents,avatars}
mkdir -p lib/{models,services,middleware}
mkdir -p app/api/{auth,documents,bookings,lawyers,templates}
mkdir -p app/components/ui
mkdir -p app/{dashboard,admin,lawyer}

echo ""
echo "✓ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your configuration"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Open http://localhost:3000 in your browser"
echo ""
