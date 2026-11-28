# Plan de Tareas - Mejora de Accesibilidad

## Estado actual ✓✓✓
- Contrast WCAG AA implementado (4.5:1 mínimo)
- Focus outlines agregados
- Screen reader text (sr-only) funcional

## Tareas pendientes

### 1. Mejorar descripciones de tarjetas de juego
**Prioridad: ALTA**
- [ ] Agregar `aria-describedby` a cada `.game-card`
- [ ] Crear IDs únicos para cada juego con descripción
- [ ] Mover descripción de `<p>` a elemento oculto para screen readers

### 2. Implementar skip links
**Prioridad: MEDIA**
- [ ] Agregar skip-to-content link al inicio del landing
- [ ] Estilizar para que sea invisible pero navegable con teclado
- [ ] Configurar scroll suave a #main-content

### 3. Verificar contraste en componentes existentes
**Prioridad: ALTA**
- [ ] Revisar master.component.ts para contrastes
- [ ] Revisar player.component.ts para contrastes
- [ ] Crear test de contraste para ambos componentes

### 4. Mejorar gestión de foco
**Prioridad: MEDIA**
- [ ] Añadir focus-visible states en todos los botones
- [ ] Implementar roving tabindex para tarjetas de juego
- [ ] Agregar ESC handler para cerrar modales

### 5. Añadir role="status" para feedback
**Prioridad: BAJA**
- [ ] Agregar status regions para mensajes de error
- [ ] Usar aria-live="assertive" para errores críticos
- [ ] Usar aria-live="polite" para actualizaciones suaves

---

## Criterios de aceptación
- [ ] Lighthouse accessibility score ≥ 95
- [ ] Todos los botones tiene aria-label/aria-labelledby
- [ ] Navegación completamente por teclado posible
- [ ] Contraste ≥ 4.5:1 en todos los estados
- [ ] 10 nuevos tests de accesibilidad pasan