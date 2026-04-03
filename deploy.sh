#!/bin/bash
set -e

echo "🚀 Deploying NeoLearn LMS to server..."

SERVER_IP="167.235.77.87"
SERVER_USER="root"
APP_DIR="/opt/neolearn"

echo "📦 Building and pushing to server..."

# Create app directory on server
ssh ${SERVER_USER}@${SERVER_IP} "mkdir -p ${APP_DIR}"

# Sync project files
rsync -avz --exclude 'node_modules' --exclude '.next' --exclude '.git' \
  --exclude 'postgres_data' --exclude '.env.local' \
  ./ ${SERVER_USER}@${SERVER_IP}:${APP_DIR}/

echo "🐳 Setting up Docker on server..."

ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
cd /opt/neolearn

# Install Docker if not present
if ! command -v docker &> /dev/null; then
    echo "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

# Install Docker Compose plugin if not present
if ! docker compose version &> /dev/null; then
    echo "Installing Docker Compose..."
    apt-get update && apt-get install -y docker-compose-plugin
fi

# Build and start
echo "Building Docker images..."
docker compose down || true
docker compose build --no-cache
docker compose up -d

# Wait for DB
echo "Waiting for database..."
sleep 10

# Run migrations and seed
echo "Running database migrations..."
docker compose exec -T app npx prisma db push
docker compose exec -T app npx tsx prisma/seed.ts

echo "✅ Deployment complete!"
echo "🌐 App running at https://lms.globalneochain.com"
ENDSSH
