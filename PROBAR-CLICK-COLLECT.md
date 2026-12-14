# Probar Click & Collect

Desde `/Users/bleras/Documents/ChatGPT/jardinarium`:

```sh
npm run dev
```

Abre http://localhost:5173. No necesitas instalar dependencias.

## Recorrido de la maqueta

1. Abre **Productos y Servicios**.
2. Selecciona **PLANTAS EXTERIOR**. Al pasar por esta opción también aparecen las subcategorías.
3. Abre **De temporada** en el listado de categorías.
4. Entra en **Alegría (Impatiens walleriana)** pulsando su imagen o nombre.
5. Prueba la galería, los colores y las macetas de **13 / 18 cm**. Abre **Información** y **Recogida en tienda gratis**.
6. Selecciona **18 cm**, **Blanco** y **2** unidades. Pulsa **Añadir al carrito**.
7. Comprueba el carrito lateral: la variante debe ser 18 cm / Blanco y el subtotal **15,00 €**.
8. Puedes cambiar cantidades, eliminar líneas, abrir **Ver carrito** o continuar con **Click & Collect**.
9. Rellena la reserva con datos de prueba, elige una fecha laborable válida y una franja. Confirma la reserva de prueba.
10. Aparece una referencia `BG-DEMO-…` y el resumen. El carrito se vacía.

El carrito se conserva al recargar. Dos variantes distintas crean líneas diferentes. El navegador admite atrás/adelante entre las pantallas del catálogo.

## Accesos directos

- Categorías: http://localhost:5173/?cc=exterior
- Temporada: http://localhost:5173/?cc=temporada
- Alegría: http://localhost:5173/?cc=producto&producto=alegria
- Nandina: http://localhost:5173/?cc=producto&producto=nandina
- Geranio rebajado: http://localhost:5173/?cc=producto&producto=geranio
- Begonia agotada: http://localhost:5173/?cc=producto&producto=begonia
- Carrito: http://localhost:5173/?cc=carrito

## Casos adicionales

- **Begonia**: «Agotado temporalmente»; no se puede añadir.
- **Geranio**: precio anterior 9,54 €, rebaja indicada −30 %, precio de maqueta 6,67 €.
- **Nandina**: formatos 3L / 5L / 10L.
- **Gitanilla**: precio 4,99 €, contrastado en Canva.
- Añade complementos desde una ficha y comprueba el total conjunto.
- Intenta confirmar sin datos obligatorios, con correo inválido o con fecha en fin de semana: el formulario debe bloquearlo.
- Prueba en móvil: menú, ficha en una columna y formulario de recogida.

## Alcance y referencias

Se ha usado el PDF local y se han revisado las 14 pantallas del enlace de Canva. Las fichas 6 a 14 se han extraído a `reference/click-collect/canva-records.json`. Los textos largos se conservan en `js/collect-context.js`.

Incluye 9 plantas: Alegría, Nandina, Tagete, Geranio Zonal, Begonia, Gitanilla, Azalea japonica, Verbena colgante y Azalea indica; además de 8 complementos. Se conservan las imágenes del PDF y las imágenes principales adicionales de Canva.

Las categorías del menú son las del diseño. Las categorías sin productos suministrados muestran un estado vacío: no se ha inventado un catálogo comercial completo. Las imágenes de Coníferas y Rosales son marcadores reutilizados de las categorías suministradas.

El PDF muestra el recorrido hasta la ficha y su información de recogida. Las pantallas de carrito completo, formulario y confirmación son una continuación funcional con la misma identidad visual; no aparecen diseñadas completas en las referencias. No se afirma una comparación automática píxel a píxel.

**Todo el cierre de reserva es local.** No hay pagos ni pedidos enviados a Berroa Garden. No se envían correos. La confirmación se conserva en esta sesión del navegador. El plazo usa días laborables de lunes a viernes; no calcula festivos locales. Los precios y las existencias son datos de prueba tomados del diseño.

## Archivos de implementación

- `js/collect.js`: rutas, navegación, ficha, variantes, carrito y reserva.
- `js/collect-data.js`: catálogo de prueba, variantes, importes e imágenes.
- `js/collect-context.js`: descripciones completas y plazos extraídos de Canva.
- `css/collect.css`: diseño de las nuevas pantallas y adaptación móvil.
- `assets/collect/`: imágenes y pictogramas de referencia.

La home anterior se conserva. El módulo añade el nuevo recorrido sobre su cabecera y footer.

## Verificación realizada

- `npm run check`: sintaxis, 1445 referencias estáticas y catálogo de prueba.
- Recorrido desde el menú a Plantas Exterior y temporada, con 9 fichas.
- Alegría: selección 18 cm / blanco / 2 unidades → 15,00 €.
- Reserva completada con datos ficticios → confirmación de 15,00 € y carrito vacío.
- Producto agotado bloqueado.
- Ficha revisada en escritorio (1440 px) y móvil (390 px); imágenes de la ficha cargadas sin errores.

Capturas de listado, ficha y confirmación en `reference/click-collect/`.
