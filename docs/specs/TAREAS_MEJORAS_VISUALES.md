# Plan de Tareas - Mejoras Visuales Menores

## Estado actual
**PENDIENTE** - Mejoras estéticas sin impacto funcional crítico

## Objetivo
Mejorar la experiencia visual sin afectar rendimiento ni accesibilidad.

## Tareas

### 1. Animaciones de entrada para juegos
**Prioridad: BAJA**
- [ ] Agregar animación fade-in al cargar
- [ ] Stagger delay entre tarjetas (50ms cada una)
- [ ] Usar CSS transitions (no JS)

### 2. Efectos hover mejorados
**Prioridad: BAJA**
- [ ] Escalar juego card 1.05x en hover
- [ ] Sombra profunda en hover
- [ ] Transición suave 0.2s

### 3. Loading spinner
**Prioridad: MEDIA**
- [ ] Mostrar durante build con `%npm run build --watch`
- [ ] Spinner CSS puro (sin librerías)
- [ ] Mensaje "Generando juegos..."

### 4. Iconos SVG para sensores
**Prioridad: BAJA**
- [ ] Gyroscope: ♻️ o 🌀
- [ ] Microphone: 🎤
- [ ] Camera: 📷
- [ ] Touch: ✋
- [ ] Multi-sensor: 🎮

---

## Código base actual

Los estilos usan variables CSS:
- `--card-bg` - Background de tarjetas
- `--card-border` - Border
- `--ice-blue` - Azul náutico
- `--red-candy` - Rojo dulce
- `--gold-star` - Dorado estelar

## Criterios de aceptación
- [ ] Animaciones completas en <200ms
- [ ] Sin librerías de animación nuevas
- [ ] Consistencia visual con tema dark/light
- [ ] Sin impacto en tiempo de build (>5% increase)