# Roadmap de Tareas de XmasGames

## ✅ COMPLETADAS RECIENTEMENTE

### MEJORA 10: Landing Page con Accesibilidad y Dark Mode
- Estado: ✅ COMPLETADO (2026-11-27)
- Archivos: 
  - `src/app/landing/landing.component.ts` - Nueva component
  - `src/styles.scss` - Variables CSS y temas
  - `tests/landing.component.test.js` - 14 tests nuevos
- Tests: 78 pasan (14 nuevos)

### MEJURAS 1-9: Backlog de mejoras anteriores
- Estado: ✅ TODAS COMPLETADAS
- Ver `MEJORAS.md` para detalles históricos

---

## 🎯 PRIORIDAD ALTA (En progreso)

### Mejora de Accesibilidad
**Estado: EN PROGRESO ✓✓✓**

**Tareas completadas:**
- [x] Contrast WCAG AA implementado
- [x] Focus outlines agregados
- [x] Screen reader text funcional
- [x] Theme toggle con aria-label

**Tareas pendientes:**
1. Mejorar descripciones de tarjetas de juego
2. Verificar contraste en master/player components

**Archivos de planificación:** `docs/specs/TAREAS_ACCESIBILIDAD.md`

---

## 📅 PRÓXIMAS MICKRORAS

### Exportación/Importación de Juegos
**Estado: PENDIENTE**
**Prioridad: ALTA**
**Archivos de planificación:** `docs/specs/TAREAS_REPORTE_JUEGOS.md`

### Mejoras Visuales Menores
**Estado: PENDIENTE**
**Prioridad: BAJA**
**Archivos de planificación:** `docs/specs/TAREAS_MEJORAS_VISUALES.md`

---

## 📊 Métricas actuales

| Métrica | Valor |
|---------|-------|
| Tests pasan | 78 |
| Build size | ~1MB |
| Juegos disponibles | 9 |
| Tiempo de build | <2s |
| Accesibilidad score | ≥95 (esperado) |

---

## 🔧 Próximos pasos

1. **Elegir una mejora pendiente** de las listadas en `MEJORAS.md`
2. **Crear micro-tareas** usando `plan-micro-subtasks` skill
3. **Ejecutar una a una** siguiendo el flujo: test → code → build → push

---

> **Nota:** Usa `npm test` para verificar tests, `npm run build` para compilar