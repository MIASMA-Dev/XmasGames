# Deploy Log — XmasGames v1.0.0 (2026-12-08)

## Resumen

Se revisó XmasGames, se corrigieron discrepancias de estado/docs, se publicó `v1.0.0` y se preparó/desplegó en k3s (ci.miasma.dev).

## Cambios realizados

### 1. Revisión de estado real
- Verificado código, specs y build.
- Tests ejecutados: **79/79 verdes** (`npm test`).
- Build verificado: `npm run build` OK (esbuild genera `dist/main.js`, `dist/index.html`, `dist/games/catalog.json`).

### 2. Correcciones de documentación/estado
- `docs/_estado.md`: actualizado a **COMPLETADA** (v1.0.0).
- `README.md`: estado/tests actualizados (79/79).
- `docs/MEJORAS.md`: marcado cierre de accesibilidad.
- `Dockerfile`: actualizado para runtime real (Node + build estático con esbuild).
- `docs/ALBARAN.md` (workspace): XmasGames marcada como COMPLETADA.

### 3. Ajustes técnicos para despliegue
- `server.js`: sirve archivos estáticos desde `dist/` y mantiene Socket.IO en el mismo puerto (`3001`).
- `k8s/deployment.yaml`: imagen `registry.miasma.dev/xmasgames:v1.0.0`, containerPort `3001`, env `NODE_ENV=production`.
- `k8s/service.yaml`: expone puerto 80 -> 3001.
- `k8s/ingress.yaml`: host `xmasgames.miasma.dev`.

### 4. Release y repositorio
- Commit y push en `MIASMA-Dev/XmasGames` (branch `master`).
- Tag y release creados:
  - `v1.0.0`
  - https://github.com/MIASMA-Dev/XmasGames/releases/tag/v1.0.0

### 5. CI/CD (Woodpecker)
- Pipeline preparada en `.woodpecker.yml`:
  - `test` (manual): `npm ci && npm test`
  - `build` (push a `main`): build/push Docker a `registry.miasma.dev/xmasgames`
  - `deploy` (manual): `kubectl apply -f k8s/` + rollout status
- Docs de CI:
  - `docs/CI.md`
  - `WOODPECKER-TRUSTED.md`
  - `.woodpecker-storage.yml` (referencia de volúmenes)

**Nota:** el pipeline requiere repo marcado como *trusted* en Woodpecker y volúmenes host (`/var/run/docker.sock`, `/root/.kube/config`) disponibles.

### 6. Despliegue k3s (ejecutado)
- Contexto k3s configurado con kubeconfig proporcionado (`https://192.168.0.151:6443`).
- Manifiestos aplicados:
  - `kubectl apply -f k8s/` ✅ (deployment/service/ingress creados)
- Incidencia inicial:
  - Pod en `ImagePullBackOff` porque la imagen `registry.miasma.dev/xmasgames:v1.0.0` no existía en registry.
- Resolución:
  - Build Docker local OK (`registry.miasma.dev/xmasgames:v1.0.0` y `:latest`).
  - Push a `registry.miasma.dev` OK.
  - `kubectl rollout restart` + rollout status OK.
  - Pod en estado **Running (1/1)**.

## Comandos usados (referencia)

```bash
# Tests / build
npm test
npm run build

# k8s
kubectl --kubeconfig <kubeconfig> apply -f k8s/
kubectl --kubeconfig <kubeconfig> get pods -n default -l app=xmasgames -o wide
kubectl --kubeconfig <kubeconfig> rollout status deployment/xmasgames -n default --timeout=120s

# docker (imagen)
docker build -t registry.miasma.dev/xmasgames:v1.0.0 -t registry.miasma.dev/xmasgames:latest .
docker push registry.miasma.dev/xmasgames:v1.0.0
docker push registry.miasma.dev/xmasgames:latest
```

## URLs

- Organizador: https://xmasgames.miasma.dev/master
- Jugadores: https://xmasgames.miasma.dev
- Release: https://github.com/MIASMA-Dev/XmasGames/releases/tag/v1.0.0
