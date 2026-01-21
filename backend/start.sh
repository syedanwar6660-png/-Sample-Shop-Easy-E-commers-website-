#!/bin/bash

# ShopEasy Backend Quick Start Script

echo "╔════════════════════════════════════════════════════╗"
echo "║       ShopEasy Backend - Quick Start Setup         ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Please download from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js is installed: $(node -v)"
echo "✓ NPM is installed: $(npm -v)"
echo ""

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✓ .env file created!"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env file and add your SendGrid API key"
    echo "   1. Get API key from: https://sendgrid.com/docs/for-developers/sending-email/api/"
    echo "   2. Replace 'SENDGRID_API_KEY' in .env"
    echo "   3. Then run this script again"
    echo ""
    exit 0
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✓ Dependencies installed!"
    echo ""
fi

# Check if .env has API key
if grep -q "your_sendgrid_api_key_here" .env; then
    echo "❌ SendGrid API key not configured"
    echo "   Please edit .env and add your SendGrid API key"
    exit 1
fi

echo "🚀 Starting ShopEasy Backend..."
npm run dev
