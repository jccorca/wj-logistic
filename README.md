# WJ Logistic — Prototipo navegable

Prototipo clickeable de la app de gestión de reparto para **WJ Logistic** (Valle de Aburrá, Antioquia).
Sirve para presentarle la idea al dueño antes de programar la app real.

**Link publicado:** https://jccorca.github.io/wj-logistic/

## Cómo abrirlo

- **En línea:** abre el link de arriba desde el celular o el computador.
- **Local:** doble clic en `index.html` (no necesita internet ni instalar nada; solo los enlaces a Google Maps necesitan conexión).
- O servirlo localmente: `python -m http.server 8765` en esta carpeta y abrir `http://127.0.0.1:8765/index.html`.

Arriba hay dos vistas, **App conductor** (marco de teléfono) y **Panel coordinador**; además el botón **Con señal / Sin señal** (simula la conexión del celular) y **Reiniciar** (vuelve todo al estado inicial). El panel incluye una vista **Optimizar ruta** con mapa para reordenar las paradas pendientes de la Ruta Norte; cada tienda (en el mapa, en la lista y en la app del conductor) abre **Google Maps** con la dirección de destino.

## Guion de demo (20 minutos)

1. **El problema (2 min).** Hoy rutas, caja y flota viven en cuadernos, Excel y WhatsApp: el cuadre se revisa tarde y las fotos quedan regadas.
2. **App del conductor (6 min).** Abrir una parada pendiente → marcar **Entregado** con foto y monto (probar un monto distinto para ver el motivo obligatorio); marcar otra como **No entregado** con motivo. Tocar **Abrir en Google Maps** en la tarjeta de la dirección para mostrar cómo navega el conductor (se abre en otra pestaña). Luego **Cargar combustible** con foto del ticket, galones, odómetro y medio de pago (efectivo de caja, tarjeta empresa o plata propia); si el odómetro o el precio están fuera de rango, la app avisa y la marca para revisión. Por último **Caja** → cerrar ruta con km de llegada y efectivo entregado; probar el botón de faltante para ver el descuadre.
3. **Modo sin conexión (1,5 min).** Activar **Sin señal** y registrar una entrega o carga: queda en el celular con contador de pendientes. Volver a **Con señal** y mostrar cómo se sincroniza.
4. **Optimizar paradas con mapa (3 min).** En el panel, **Optimizar ruta** (o desde **Rutas** → Ruta Norte → **Abrir optimizador**). Mostrar el mapa con las 28 paradas, las 10 entregadas y las 18 pendientes en su orden actual (115,6 km / 4 h 49 min, ida y regreso a bodega). Pulsar **Optimizar paradas**: aparece la propuesta (91,3 km / 3 h 48 min; ahorro de 24,3 km y ~1 h 01 min) con el recorrido actual punteado gris y el propuesto en azul. Pulsar **Aplicar orden a la ruta** y volver a la **App conductor**: la siguiente parada ya es la primera de la propuesta (Tienda Los Amigos). En el mapa o en la lista, hacer clic en cualquier tienda abre Google Maps con esa dirección. **Restaurar orden** devuelve la secuencia original.
5. **Panel del coordinador (4,5 min).** **Tablero** con KPIs y alertas; abrir una ruta para **validar** u **observar** el cierre; en **Combustible**, revisar la carga pendiente con ticket, aprobar u observar, y ver reembolsos de plata propia; en **Novedades**, pasar una novedad a reparación (la van queda en taller); recorrer **Flota**, **Documentos** y **Reportes**; exportar rutas a CSV.
6. **Cierre (3 min).** Qué resuelve el MVP, qué se propone para la primera fase (9–11 semanas, piloto con 1–2 rutas), preguntas para cerrar reglas del cuadre con el dueño. Aclarar que el orden del prototipo es una estimación (distancia en línea recta × 1,32 y 24 km/h promedio) y que en la app real se conecta un motor de ruteo con tráfico; la navegación final la hace Google Maps.

**Preguntas clave para el dueño al final:** ¿el conductor rinde el efectivo el mismo día?, ¿los cobros son siempre al entregar?, ¿cómo se reembolsa la plata propia del combustible?, ¿hay más de una ruta por van al día?, ¿las paradas tienen horarios fijos (ventanas horarias) o solo un orden?, ¿quién arma hoy el orden de la ruta y cuánto tiempo le toma?

## Estructura

- `index.html` + `styles.css` + `js/` — prototipo (HTML/CSS/JS sin dependencias). El optimizador y el mapa SVG están en `js/optimizer.js`; las coordenadas de las paradas, en `js/data.js`.
- Los datos son de ejemplo y viven en `js/data.js`; el botón **Reiniciar** restaura todo.

## Cómo actualizarlo

Hacer cambios en los archivos, commit y push a la rama `main`; GitHub Pages se actualiza solo en ~1 minuto.

```bash
git add .
git commit -m "cambio en el prototipo"
git push
```
