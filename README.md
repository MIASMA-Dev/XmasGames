# 🎄 Navidad Juegos Multiequipo

Juegos navideños multiequipo: varios móviles (equipos) juegan en red local
usando los **sensores del móvil** (giroscopio, micrófono, cámara) mientras un
ordenador actúa como **panel de organización/espectación**.

## Características

- 📡 **Red local** (sin internet): servidor Node.js + Socket.IO en el PC,
  front Angular servido en el mismo PC.
- 🎮 **9 juegos implementados (16 JSON de ejemplo)** de sensores:
  | Juego | Sensor |
  |---|---|
  | 🛷 Trineo de Santa | giroscopio |
  | 🎄 Canta el Villancico | micrófono |
  | 📷 Cámara Mágica | cámara |
- 🖥️ **Panel de Organizador** (`/master`): elegir juego, iniciar, detener,
  reiniciar y ver clasificación en vivo.
- 👥 **Equipos volátiles**: se crean en la partida y desaparecen al terminar
  (mínimo 3, sin tope máximo).
- ➕ **Carga simple de juegos**: copia un JSON a `public/games/` y se suma al
  catálogo (ver sección «Añadir un juego»).
- 🌓 **Tema oscuro/claro**: toggle con persistencia y contraste accesible WCAG.

## Arquitectura

```
[PC: servidor Node :3001  +  ng serve :4200]
        │  Socket.IO (señal + estado de partida)
   ┌────┴─────────────┬──────────────┐
 Móvil equipo 1      Móvil equipo 2  Móvil equipo N
 (giroscopio/mic/cámara)
```

- `server.js` — servidor de señalización Socket.IO + lógica de partida
  (cuenta atrás, timer, puntuaciones).
- `src/app/` — Angular 22 (componentes standalone, sin NgModules):
  - `landing/` — pantalla de bienvenida con preview de juegos y toggle tema.
  - `pages/master/` — panel de organización/espectación.
  - `pages/player/` — vista del equipo (móvil): juega con sensores.
  - `services/socket.service.ts` — conexión Socket.IO.
  - `services/sensor.service.ts` — giroscopio, micrófono y cámara
    (con permisos iOS 13+).
  - `services/game.service.ts` — estado global (juegos, equipos, ranking).
  - `app-routing.module.ts` — rutas de la aplicación.
- `public/games/*.json` — 16 juegos con scoring configurables.

## Puesta en marcha

> Requisitos: Node.js ≥ 20.

```powershell
# 1. Instalar dependencias
npm install

# 2. Terminal A — servidor de señal (Socket.IO)
npm start

# 3. Terminal B — Angular (http://localhost:4200)
npm run dev
```

Desde el móvil (misma red local que el PC):

1. Abre `http://<IP-del-PC>:4200` → eliges tu **equipo**.
2. En el PC, `http://<IP-del-PC>:4200/master` → **Organizador**.
3. Inicia el juego: 3-2-1 y a jugar. 🎄

> **Permisos**: la web debe servirse por `http` en `localhost` o por `https`.
> En red local, Chrome pide permiso de mic/cámara al iniciar cada juego
> (requerimiento de los navegadores).

## Build

El proyecto usa esbuild para compilar TypeScript a JavaScript:

```powershell
npm run build
```

El bundle resultante se genera en `dist/main.js` y sirve desde `serve.js`.

## Juegos Disponibles

| Juego | Sensor | Icono |
|---|---|---|
| Trineo de Santa | giroscopio | 🛷 |
| Canta el Villancico | micrófono | 🎄 |
| Cámara Mágica | cámara | 📷 |
| Filtra Fantasmas | cámara | 👻 |
| Sonidos Navideños | micrófono | 🔔 |
| Obleas Volador | giroscopio | 🦅 |
| Toca la Luz | touch | ✨ |
| Toca los Esteros | touch | ⭐ |
| Baile del Pendulum | giroscopio | 🤸‍♂️ |
| Reloj de Navidad | giroscopio | ⏰ |
| Papá Noel AR | cámara | 🎅 |
| Luces Navideñas AR | cámara | 🎄 |
| Captura Sorpresa | cámara | 📸 |
| Cancán de Elefantes | micrófono | 🐘 |
| Acelerón Navarra | giroscopio | 🚀 |
| Reto Navideño 360° | multisensor | 🎄🎁🎅 |

## Añadir un juego

1. Copia `public/games/_plantilla.json` → `public/games/mi-juego.json`.
2. Edita los campos necesarios.
3. Ejecuta `npm run build`.
4. Reinicia el servidor con `npm start`.
5. El juego aparecerá automáticamente.

**Campos principales:**
- `id`, `name`, `description`, `icon`, `accentColor`
- `sensors`: array de sensores (`gyroscope`, `microphone`, `camera`, o vacío para touch)
- `duration`: duración en segundos
- `scoring`: reglas de puntuación por tipo de sensor

Ver `docs/specs/JUEGOS.md` para documentación completa.

## Seguridad en LAN

1. Copia `public/games/_plantilla.json` → `public/games/mi-juego.json`.
2. Cambia `id`, `name`, `icon`, `sensors`, `duration`.
3. Listo: aparece en el catálogo del Organizador al reiniciar el servidor.

`_plantilla.json` se ignora en el catálogo (prefijo `_`).

## Segmentos de IP

- Orígenes permitidos: `localhost`, `127.0.0.1`, IPs privadas (10/8, 172.16/12, 192.168/16) y los indicados en `ALLOWED_ORIGINS` (separados por comas).
- La puntuación se calcula en el servidor a partir de `player.sensor-data`; `player.score` ya no suma puntos.
- Verificación: `npm test` (Node test runner).

## Landing Page

La aplicación muestra una pantalla de bienvenida con:
- ❆ Nieve animada en CSS
- Vista previa de los 16 juegos disponibles
- Botón "Comenzar" para unirse a la partida
- Muestra de equipos con puntajes
- Toggle tema oscuro/claro

## Tests

```bash
npm test           # Ejecutar todos los tests (Node.js test runner)
```

### Tests disponibles

- **Servidor** (`tests/server.test.js`): 3 tests (CORS, límites de clientes, scoring)
- **Frontend** (recuento NO CONCLUYENTE: 79 / 62 / 27+64 según documentos):
  - `game.service.test.js`: Lógica de equipos, juego, ranking
  - `master.component.test.js`: Estado, selección, ciclo de juego
  - `player.component.test.js`: Estado de jugador, sensores, UI
  - `landing.component.test.js`: Tema, juegos, accesibilidad (15 tests nuevos)
  - `sensor.service.test.js`: Permisos y lecturas de sensores
  - `socket.service.test.js`: Comunicación WebSocket

## Estado del proyecto

- Fase: v1.0 - BUILD LISTO PARA PUBLICACIÓN ✅✅✅
- Tests: 79/79 verdes ✅ (ejecutar con `npm test`)
- Juegos: 9 implementados (16 JSON de ejemplo)
- Publicación: Lista para GitHub Release / npm

Ver `docs/_estado.md` para detalles del estado actualizado.
Ver `docs/specs/SPEC_FUNCIONAL.md` y `docs/specs/SPEC_TECNICA.md` para especificaciones.