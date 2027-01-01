# WJ Logistic · Diseño de producto (Fase 1)

Mockups de alta fidelidad y sistema de diseño de la app de reparto para **WJ Logistic** (Valle de Aburrá, Antioquia).
HTML, CSS y JavaScript puro: sin dependencias, sin fuentes externas y sin conexión.

**Link publicado:** https://jccorca.github.io/wj-logistic/

## Qué hay publicado

| Ruta | Qué es |
|---|---|
| [`index.html`](index.html) | Portada con los enlaces a todo lo demás |
| [`ui-kit/index.html`](ui-kit/index.html) | **UI kit / sistema de diseño** (01/01/2027): 22 secciones, 27 tokens con contraste, 69 iconos, 13 fragmentos de código y demos interactivas. Para producción se copian `ui-kit/ui-kit.css` y `ui-kit/icons.js`; el resto es documentación |
| [`app-conductor/index.html`](app-conductor/index.html) | Mockup de la **app del conductor** (aprobado 26/12/2026) |
| [`panel-coordinador/index.html`](panel-coordinador/index.html) | Mockup del **panel del coordinador** (aprobado 26/12/2026) |
| [`prototipo/index.html`](prototipo/index.html) | Prototipo navegable anterior (aprobado 25/12/2026); se conserva como referencia |

Los originales editables viven en `OneDrive\Documents\Default Project\diseño\` (`app-conductor`, `panel-coordinador`, `ui-kit`). Este repositorio es la copia publicada.

## Cómo abrirlo

- **En línea:** https://jccorca.github.io/wj-logistic/ desde el celular o el computador.
- **Local:** doble clic en `index.html`, o `python -m http.server 8767` en esta carpeta y abrir `http://127.0.0.1:8767/index.html`.
- Los enlaces entre las carpetas son relativos (`ui-kit/` enlaza a `../app-conductor/index.html` y `../panel-coordinador/index.html`), así que todo funciona igual en local y en GitHub Pages.

## Prototipo anterior (guion de demo)

El prototipo de `prototipo/` es el que se usó para presentar la idea y cerrar las 8 decisiones con el dueño: app del conductor (entregas, evidencias, combustible, caja, modo sin señal), panel del coordinador (tablero, rutas, optimizador con mapa, combustible, novedades, flota, documentos, reportes) y enlaces a Google Maps. Conserva su propio `index.html`, `styles.css` y `js/`.

## Cómo actualizarlo

Hacer cambios en los archivos, commit y push a la rama `main`; GitHub Pages se actualiza solo en ~1 minuto.

```bash
git add .
git commit -m "descripción del cambio"
git push
```
