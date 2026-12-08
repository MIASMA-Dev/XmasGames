# Deploy script for XmasGames v1.0.0 to k3s at ci.miasma.dev
# Usage: .\deploy.ps1

$ErrorActionPreference = "Stop"

Write-Host "=== XmasGames v1.0.0 Deploy ===" -ForegroundColor Green
Write-Host "Target: k3s at 192.168.0.151 (ci.miasma.dev)" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login to registry
Write-Host "🔐 Logging in to registry.miasma.dev..." -ForegroundColor Yellow
docker login registry.miasma.dev

# Step 2: Build Docker image
Write-Host "🏗️  Building Docker image..." -ForegroundColor Yellow
docker build -t registry.miasma.dev/xmasgames:v1.0.0 .

# Step 3: Push to registry
Write-Host "📦 Pushing image to registry..." -ForegroundColor Yellow
docker push registry.miasma.dev/xmasgames:v1.0.0
docker push registry.miasma.dev/xmasgames:latest

# Step 4: Deploy to k3s
Write-Host "🚀 Deploying to k3s..." -ForegroundColor Yellow
kubectl config use-context k3s
kubectl apply -f k8s/

# Step 5: Verify rollout
Write-Host "✅ Verifying deployment..." -ForegroundColor Yellow
kubectl rollout status deployment/xmasgames -n default --timeout=120s

Write-Host ""
Write-Host "=== Deploy Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "URLs:" -ForegroundColor Cyan
Write-Host "  - Organizador: https://xmasgames.miasma.dev/master"
Write-Host "  - Jugadores: https://xmasgames.miasma.dev"
Write-Host ""
Write-Host "Verify:" -ForegroundColor Cyan
Write-Host "  kubectl get pods -n default -l app=xmasgames"
Write-Host "  kubectl logs -f deployment/xmasgames -n default"