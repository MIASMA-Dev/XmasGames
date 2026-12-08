# CI/CD - XmasGames

## Pipeline Woodpecker (`.woodpecker.yml`)

| Paso | Trigger | Descripción |
|------|---------|-------------|
| **test** | Push a `master` / Manual | `npm ci && npm test` (Node 22 Alpine) |
| **build** | Push a `master` (tras test) | Build Docker y push a `registry.miasma.dev/xmasgames` (`latest` + SHA) |
| **deploy** | Manual | `kubectl apply -f k8s/` + rollout status en k3s |

## Requisitos (Woodpecker)

- Repo activado como **Trusted** en Woodpecker (Settings → Options → Trusted).
- Volúmenes host disponibles en el runner:
  - `/var/run/docker.sock:/var/run/docker.sock` (build)
  - `/root/.kube/config:/root/.kube/config:ro` (deploy)

## Uso

### Tests locales
```bash
npm ci
npm test
```

### Build + push (automático)
Push a `master` ejecuta `test` y luego `build`.

### Deploy manual
En Woodpecker, ejecutar el paso `deploy` manualmente tras un build exitoso.

## Imágenes
- `registry.miasma.dev/xmasgames:latest`
- `registry.miasma.dev/xmasgames:<commit-sha>`

## URLs
- Organizador: https://xmasgames.miasma.dev/master
- Jugadores: https://xmasgames.miasma.dev
