# Verificación de la réplica

Revisión realizada el 23 de noviembre de 2026 contra la home pública de Berroa Garden.

## Comparación de distribución

Se han medido los contenedores principales en el navegador, con el mismo tamaño de viewport y con el bloque remoto de productos ya cargado en la original.

| Comprobación | Original | Réplica |
| --- | --- | --- |
| Viewport de escritorio | 1440 × 1000 px | 1440 × 1000 px |
| Altura total en escritorio | 8372 px | 8372 px |
| Posición, ancho y altura de los 16 contenedores principales | Referencia | Coinciden |
| Viewport de móvil | 390 × 844 px | 390 × 844 px |
| Altura de la cabecera móvil cerrada | 668,3515625 px | 668,3515625 px |
| Menú móvil abierto: x / y / ancho / alto | 0 / 398,046875 / 390 / 240 px | 0 / 398,046875 / 390 / 240 px |

Las medidas detalladas están en `layout-original-desktop.json` y `layout-replica-desktop.json`. Estas mediciones comprueban la distribución; no constituyen una comparación automática de cada píxel. Los carruseles pueden mostrar diapositivas diferentes según el tiempo transcurrido desde la carga.

## Interacciones revisadas

- Apertura y cierre del carrito vacío en escritorio y móvil; cierre con Escape.
- Apertura de Productos y Servicios en escritorio.
- Apertura y cierre del menú móvil a ancho completo, y expansión de sus categorías.
- Avance del banner mediante su control de teclado; reproducción automática y controles Swiper.
- Puntos de navegación visibles en el carrusel de presentación.
- Búsqueda local de «plantas»: muestra las coincidencias de la home.
- Apertura y cierre del catálogo original mediante su ventana local.
- Aceptación/rechazo local del aviso de cookies.
- Apertura del chat, envío de un mensaje de demostración y cierre del panel.
- Carga de la home, ubicación y footer.

Los formularios reales de WordPress no se envían desde la maqueta. El newsletter de la home está oculto también en la original, por lo que se conserva en ese estado. El chat muestra una respuesta de demostración y no contacta con la API original.

## Archivos y recursos

`npm run check` comprueba la sintaxis de JavaScript y las referencias a archivos de los tres HTML y las hojas de estilo: **1443 referencias locales verificadas**.

Se han guardado 731 recursos en el manifiesto, además de la librería Swiper. Seis rutas mal codificadas de sprites de jQuery UI en los estilos originales se han resuelto reutilizando los mismos sprites incluidos por otro plugin; figuran en `assets.json`, apartado `repaired`.

Google Maps y el reproductor de YouTube conservan su dependencia externa. Los enlaces de páginas distintas de la home llevan a sus destinos originales.

## Capturas

- `screenshots/original-desktop.jpg` y `screenshots/replica-desktop.jpg`.
- `screenshots/original-mobile.jpg` y `screenshots/replica-mobile.jpg`.
- `screenshots/original-menu-mobile.jpg` y `screenshots/replica-menu-mobile.jpg`.
- `screenshots/replica-cart-desktop.jpg` y `screenshots/replica-cart-mobile.jpg`.
- `screenshots/replica-categories-desktop.jpg` y `screenshots/replica-footer-desktop.jpg`.

Las capturas de escritorio y móvil se tomaron con las dimensiones anteriores. El navegador se devolvió después a su tamaño normal.
