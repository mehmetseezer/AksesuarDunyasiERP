#!/bin/bash

# Configuration
PROJECT_DIR="/root/AksesuarDunyasiERP"
BRANCH="main"

echo "🚀 Starting deployment..."

# Navigate to project directory
cd $PROJECT_DIR || { echo "❌ Project directory not found!"; exit 1; }

# Pull latest changes
echo "📥 Pulling latest changes from $BRANCH..."
git pull origin $BRANCH

# Gerekli klasörleri oluştur ve yetkilendir (Carousel, Ürün görselleri ve Yedekler için)
echo "📁 Preparing upload and backup directories..."
mkdir -p server/uploads/carousel
mkdir -p server/uploads/products
mkdir -p server/backups
chmod -R 777 server/uploads/
chmod -R 777 server/backups/

# Rebuild and restart containers
echo "🏗️ Building and starting containers..."
docker compose up -d --build

# Optional: Clean up old images
echo "🧹 Cleaning up unused Docker images..."
docker image prune -f

echo "✅ Deployment complete!"
