#!/bin/bash

# Ad Management Platform - Local Server Startup Script

echo "🚀 Starting Ad Management Platform demo server..."
echo ""
echo "Server will be available at: http://localhost:8000"
echo "Press Ctrl+C to stop the server"
echo ""

# Try Python 3 first
if command -v python3 &> /dev/null; then
    cd "$(dirname "$0")" && python3 -m http.server 8000
# Try Python if python3 is not available
elif command -v python &> /dev/null; then
    cd "$(dirname "$0")" && python -m http.server 8000
# Try Node.js serve package
elif command -v npx &> /dev/null; then
    cd "$(dirname "$0")" && npx serve -p 8000
else
    echo "❌ Error: Could not find Python 3, Python, or npx to start server"
    echo "Please install one of the following:"
    echo "  - Python 3: https://www.python.org/downloads/"
    echo "  - Node.js: https://nodejs.org/"
    exit 1
fi
