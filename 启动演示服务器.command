#!/bin/bash

# Ad Management Platform Demo Server
# Double-click this file to start the demo server

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo "===================================================="
echo "  Ad Management Platform - Demo Server"
echo "===================================================="
echo ""
echo "Starting server..."
echo ""
echo "Server will be available at:"
echo "   ${BLUE}http://localhost:8000${NC}"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
echo "===================================================="
echo ""

# Check if out directory exists
if [ ! -d "out" ]; then
    echo -e "${RED}ERROR: out directory not found!${NC}"
    echo "Please run 'npm run build' first."
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi

# Try to start server
cd out

# Function to open URL in browser
open_browser() {
    if command -v open &> /dev/null; then
        # macOS
        open http://localhost:8000
    elif command -v xdg-open &> /dev/null; then
        # Linux
        xdg-open http://localhost:8000
    fi
}

# Try Python 3
if command -v python3 &> /dev/null; then
    echo "Using Python 3..."
    (sleep 2 && open_browser) &
    exec python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "Using Python..."
    (sleep 2 && open_browser) &
    exec python -m http.server 8000
elif command -v npx &> /dev/null; then
    echo "Using Node.js serve..."
    (sleep 2 && open_browser) &
    exec npx serve -p 8000
else
    echo ""
    echo -e "${RED}ERROR: Could not find Python or Node.js on your system.${NC}"
    echo ""
    echo "Please install one of:"
    echo "  - Python 3: https://www.python.org/downloads/"
    echo "  - Node.js: https://nodejs.org/"
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi
