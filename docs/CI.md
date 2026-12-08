# CI/CD - XmasGames

## Pipeline de Woodpecker

| Paso | Trigger | Descripción |
|------|---------|-------------|
| **test** | Manual | Ejecuta tests con Node 22 Alpine |
| **build** | Push a `main` | Build Docker, push a `registry.miasma.dev/xmasgames` |
| **deploy** | Manual | Deploy a k3s, rollout status |

## Uso

### 1. Ejecutar tests (recomendado antes de push)

En Woodpecker: `test` → Run → Play

O localmente:
```bash
npm ci
npm test
```

### 2. Build automático

Push a `main`:
```bash
git add .
git commit -m "feat: ..."
git push origin main
```

Pipeline: `test` → `build` → (detenido en deploy)

### 3. Deploy manual

1. Verifica que `build` pasó
2. En Woodpecker: `deploy` → Run → Play

## Imágenes construidas

- `registry.miasma.dev/xmasgames:latest`
- `registry.miasma.dev/xmasgames:<commit-hash>`

## URLs

- **Organizador:** https://xmasgames.miasma.dev/master
- **Jugadores:** https://xmasgames.miasma.dev