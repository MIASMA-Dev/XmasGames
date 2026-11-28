# Plan de Tareas - Exportación/Importación de Juegos

## Estado actual
**PENDIENTE** - Necesario para compartir juegos entre usuarios

## Objetivo
Crear funcionalidad para exportar juegos individualmente e importarlos desde archivos JSON.

## Tareas

### 1. Crear script de exportación
**Prioridad: ALTA**
- [ ] Crear `scripts/export-game.js`
- [ ] Aceptar ID de juego como argumento
- [ ] Leer archivo de `public/games/<id>.json`
- [ ] Exportar JSON formateado con metadatos

### 2. Crear script de importación
**Prioridad: ALTA**
- [ ] Crear `scripts/import-game.js`
- [ ] Aceptar archivo JSON como argumento
- [ ] Validar estructura del juego
- [ ] Copiar a `public/games/` con nombre correcto

### 3. Agregar al landing page
**Prioridad: MEDIA**
- [ ] Botón "Compartir juego" en tarjetas de juego
- [ ] Modal de opciones: compartir / descargar / actualizar
- [ ] Feedback visual al exportar/importar

### 4. Documentación
**Prioridad: BAJA**
- [ ] Actualizar JUEGOS.md con sección de exportación
- [ ] Crear ejemplo de juego compartido
- [ ] Agregar tips para crear juegos compatibles

---

## Formato de exportación

El script generará un archivo JSON con:
```json
{
  "id": "nombre-juego",
  "version": "1.0.0",
  "exported": "2026-11-27T12:00:00Z",
  "game": { ... contenido del juego ... }
}
```

## Criterios de aceptación
- [ ] Script export-game genera JSON válido
- [ ] Script import-game acepta archivos compartidos
- [ ] Validación de schema funciona
- [ ] Mensajes de error claros para usuarios
- [ ] Ejemplo documentado en JUEGOS.md