#!/bin/bash

# Configuration
PROJECT_DIR="/home/ubuntu/Nexus" # Update this to your project path on the server
BRANCH="main"

echo "🚀 Starting deployment..."

# Navigate to project directory
cd $PROJECT_DIR || { echo "❌ Project directory not found!"; exit 1; }

# Pull latest changes
echo "📥 Pulling latest changes from $BRANCH..."
git pull origin $BRANCH

# Rebuild and restart containers
echo "🏗️ Building and starting containers..."
docker compose -f docker-compose.yml up -d --build

# Optional: Clean up old images
echo "🧹 Cleaning up unused Docker images..."
docker image prune -f

echo "✅ Deployment complete!"
