#!/bin/bash
# Deploy script for XmasGames v1.0.0 to k3s at ci.miasma.dev
# Usage: ./deploy.sh

set -e

echo "=== XmasGames v1.0.0 Deploy ==="
echo "Target: k3s at 192.168.0.151 (ci.miasma.dev)"
echo ""

# Step 1: Login to registry
echo "🔐 Logging in to registry.miasma.dev..."
docker login registry.miasma.dev

# Step 2: Build Docker image
echo "🏗️  Building Docker image..."
docker build -t registry.miasma.dev/xmasgames:v1.0.0 .

# Step 3: Push to registry
echo "📦 Pushing image to registry..."
docker push registry.miasma.dev/xmasgames:v1.0.0
docker push registry.miasma.dev/xmasgames:latest

# Step 4: Deploy to k3s
echo "🚀 Deploying to k3s..."
kubectl config use-context k3s
kubectl apply -f k8s/

# Step 5: Verify rollout
echo "✅ Verifying deployment..."
kubectl rollout status deployment/xmasgames -n default --timeout=120s

echo ""
echo "=== Deploy Complete ==="
echo "URLs:"
echo "  - Organizador: https://xmasgames.miasma.dev/master"
echo "  - Jugadores: https://xmasgames.miasma.dev"
echo ""
echo "Verify:"
echo "  kubectl get pods -n default -l app=xmasgames"
echo "  kubectl logs -f deployment/xmasgames -n default"