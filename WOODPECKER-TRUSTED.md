# Configuración de Woodpecker para XmasGames

## Estado actual
- ✅ Pipeline definido en `.woodpecker.yml`
- ✅ Build automático con Docker (pushes a `main`)
- ✅ Deploy a k3s (manual)
- 📋 **Pendiente**: Activar repo como trusted

## Qué es "trusted" en Woodpecker
Woodpecker necesita que los repositorios que ejecutan pipelines de despliegue a producción estén marcados como "trusted". Esto es una medida de seguridad para evitar que cualquier repo pueda hacer deploy.

## Pasos para activar

### 1. Acceder a la UI de Woodpecker
```
https://ci.miasma.dev
```

### 2. Navegar al repo
- Ir a **Settings** del repositorio `Miasma-Dev/XmasGames`
- Buscar la sección **Options**
- Activar **Trusted**

### 3. Verificar el pipeline
- Push a `main` debería disparar el pipeline automáticamente
- Ver logs en https://ci.miasma.dev/owner/Miasma-Dev/repo/XmasGames

## Pipeline definido

| Paso | Trigger | Descripción |
|------|---------|-------------|
| **test** | Manual | `npm test` - 79 tests |
| **build** | Push `main` | Docker → registry.miasma.dev |
| **deploy** | Manual | k3s + rollout status |

## Alternativa: Trigger manual
Si no puedes activar trusted, puedes disparar manualmente:
```bash
wp trigger Miasma-Dev/XmasGames --branch main
```

## Notas de seguridad
- Sólo activar trusted para repositorios confiables
- El pipeline ejecuta kubectl con credenciales de cluster
- No usar trusted para forks o PRs de contribuyentes externos

## Credenciales necesarias
- Docker registry.miasma.dev (token de acceso)
- kubectl config (k3s cluster en 192.168.0.151)

### Acceso al k3s vía Proxmox

```bash
# Desde Proxmox Console o SSH
ssh root@192.168.0.151

# Verificar rutas
ls -la /var/run/docker.sock
ls -la ~/.kube/config

# Crear ConfigMap de volúmenes
kubectl create configmap woodpecker-volumes \
  --from-literal=docker-socket=/var/run/docker.sock \
  --from-literal=kubeconfig=/root/.kube/config \
  -n woodpecker
```