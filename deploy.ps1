# Deploy XmasGames v1.0.0 a ci.miasma.dev
# Ejecutar desde el directorio raíz del proyecto

param(
    [string]$Tag = "v1.0.0",
    [string]$ImageName = "registry.miasma.dev/xmasgames"
)

Write-Host "🚀 Deploying XmasGames $Tag..." -ForegroundColor Cyan

# 1. Build Docker image
Write-Host "📦 Building Docker image..." -ForegroundColor Yellow
docker build -t "$ImageName:$Tag" .
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error building Docker image" -ForegroundColor Red
    exit 1
}

# 2. Push to registry
Write-Host "📤 Pushing to registry..." -ForegroundColor Yellow
docker push "$ImageName:$Tag"
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error pushing to registry" -ForegroundColor Red
    exit 1
}

# 3. Apply Kubernetes manifests
Write-Host "📋 Applying Kubernetes manifests..." -ForegroundColor Yellow
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml

# 4. Wait for rollout
Write-Host "⏳ Waiting for rollout..." -ForegroundColor Yellow
kubectl rollout status deployment/xmasgames

# 5. Show status
Write-Host "✅ Deploy completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Status:" -ForegroundColor Cyan
kubectl get pods -n default
kubectl get svc xmasgames
kubectl get ingress xmasgames

Write-Host ""
Write-Host "🌐 URLs:" -ForegroundColor Cyan
Write-Host "   Organizador: https://xmasgames.miasma.dev/master"
Write-Host "   Jugadores:   https://xmasgames.miasma.dev"