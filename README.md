# Berroa Garden — réplica de la home

Maqueta local editable de [berroagarden.com](https://berroagarden.com/). Usa los recursos de la captura del **23 de noviembre de 2026**, con la home, la navegación y Click & Collect ajustados el **24 de noviembre**.

## Abrir

Necesitas Node.js 18 o posterior. No hay dependencias que instalar.

```sh
npm run dev
```

Abre **http://localhost:5173**. Para usar otro puerto: `PORT=5174 npm run dev`.

La franja superior enlaza las vistas locales.

| Vista | URL |
| --- | --- |
| Propuesta nueva | http://localhost:5173/ |
| Web actual (maqueta anterior) | http://localhost:5173/web-actual.html |
| Cartelería | http://localhost:5173/carteleria/ |

La propuesta nueva conserva su carrito, las rutas `?cc=` y las cuatro tarjetas desplegables. La web actual sale del árbol Git `1a510dcc932aeac6f6fb79efd60394a35f8d5d3d`, anterior al rediseño y con el Click & Collect, el catálogo, las fichas y la temporada de esa maqueta. Sus rutas siguen siendo relativas a la query (`?cc=`) sobre `web-actual.html`. El catálogo de esa vista usa `css/collect-actual.css` y `js/collect-actual.js`; el resto de recursos se comparte.

Cartelería se sirve desde `carteleria/`. Su [guía de despliegue](carteleria/README.md#desplegar-en-vercel) describe cómo publicar el prototipo por separado en Vercel.

## Editar

| Archivo | Contenido |
| --- | --- |
| `index.html` | Home, aviso, cabecera, buscador, navegación, carrito, presentación, categorías, servicios, ubicación, footer y popups. |
| `css/site-refinements.css` | Disposición y estilos de la cabecera, el menú, la home y el pie. |
| `js/site-refinements.js` | Desplegables, menú móvil, carruseles de la home y reproducción del vídeo. |
| `css/collect.css` y `js/collect.js` | Catálogo, fichas, carrito y reserva local. También alterna la home, la tienda y la sección de tests. |
| `css/herbaquizz.css` | Tema Berroa de la sección de tests. Se carga solo en `/?tests=1`, después del CSS de la aplicación. |
| `css/wireframe.css` y `js/main.js` | Buscador, panel del carrito, preferencias, ventanas, formularios y chat de demostración. |
| `frames/banner.html` y `frames/products.html` | Fragmentos de la captura que sirvieron de referencia para integrar las secciones en la home. |
| `assets/images/` | Imágenes e iconos originales descargados, incluidos los tamaños responsive. |
| `assets/fonts/` | Tipografías originales. |
| `assets/css/` | Hojas de estilo originales; se mantienen separadas de tus modificaciones. |
| `reference/CONTENIDO.md` | Inventario de los textos y secciones recopilados. |
| `reference/home-content.json` | Contenido estructurado para reutilizarlo o revisarlo. |
| `reference/*-original.html` | HTML descargado antes de adaptarlo. Referencia documental, no se ejecuta desde la maqueta. |
| `reference/assets.json` | Correspondencia entre cada recurso original y su archivo local. |

La home integra las campañas, inspiración, destacados, consejos y newsletter en el mismo documento. Busca los identificadores `inspiracion`, `destacados`, `consejos`, `newsletter` y `ubicacion` en `index.html` para editar cada bloque.

## Comportamiento

- Banner con avance automático, pausa y flechas. Productos destacados en una fila desplazable con botones y gestos táctiles.
- Menús desplegables con ratón, toque y teclado. Carrito lateral con cierre por botón, fondo y Escape.
- Búsqueda de coincidencias en la home y el catálogo local, con enlace a la búsqueda del sitio original.
- Popups originales del catálogo y del club.
- Cookies y formularios con comportamiento local. Los formularios validan y muestran una confirmación de maqueta; no envían datos. El chat conserva el acceso y una demostración local; no se conecta con el asistente real.
- La home y Click & Collect tienen páginas locales. Los enlaces a otras familias, redes, páginas legales y otros destinos externos conservan sus destinos de referencia.
- Las imágenes, fuentes, CSS y carruseles están guardados en local. Google Maps y los vídeos de YouTube siguen siendo servicios externos; el vídeo solo se carga al pulsar reproducir.
- No se han incluido las llamadas de analítica, píxeles publicitarios, credenciales efímeras ni endpoints de WordPress en el JavaScript de la maqueta.

## Verificación

```sh
npm run check
```

Comprueba la sintaxis, las referencias locales y los datos del catálogo. `reference/VERIFICACION.md` conserva las mediciones de la captura inicial. Las capturas de la revisión están en `reference/screenshots/`.

## Volver a capturar

`tools/capture_home.py` documenta el proceso de exportación. Requiere Python, `beautifulsoup4` y `curl`. Volver a ejecutarlo reemplaza los HTML de la maqueta: guarda antes tus cambios. No modifica `css/wireframe.css` ni `js/main.js`.

## Tests

La propuesta nueva incluye **Tests** en el menú principal, el mismo en escritorio y en el móvil. El enlace es `/?tests=1` y carga la página entera. En esa dirección se ocultan la home (`#cc-home`) y Click & Collect (`#cc-shop`); la cabecera y el pie se mantienen. La sección `#bg-herbaquizz` queda en `<main>`, fuera de esos dos bloques.

Al entrar se piden solo entonces `/herbaquizz/build/app.css`, `/herbaquizz/build/app.js` y, a continuación, `css/herbaquizz.css`. Si el script no llega o la sección sigue vacía, se muestra un aviso con reintento y vuelta a la home. Las rutas `?cc=` y los anclajes de la home siguen igual cuando `tests=1` no está presente. `web-actual.html` no incluye esta entrada.

El catálogo público es `/?tests=1`. La gestión está en `/?tests=1#/admin`. Publicar guarda una copia fija del test (la instantánea publicada). El catálogo muestra esa copia: seguir editando el borrador no cambia lo publicado hasta que se actualice la publicación.

Tests, borradores y favoritos se guardan en el almacenamiento local de ese navegador. No hay cuenta ni sincronización entre dispositivos o navegadores.

Para abrir un test publicado en otro dispositivo de la misma red, sin depender de ese almacenamiento, el servidor local guarda una copia. `POST /api/herbaquizz/shares` recibe JSON `{projectId, config}` y responde `{id, url}`. La `url` es absoluta y abre `/?tests=1#/shared/<id>`. `GET /api/herbaquizz/shares/<id>` responde `{config}`. Solo puede publicar un navegador de este equipo: conexión local real, cabeceras `Origin` y `Host` de localhost en el puerto configurado, y sin cabeceras de proxy. En el arranque normal el enlace usa `http://localhost:PUERTO` y puede mostrarse tal cual.

Los archivos quedan fuera de la carpeta servida (`HERBAQUIZZ_SHARE_DIR`, o `~/.jardinarium/herbaquizz-shares` si no se indica). El servidor sigue escuchando solo en local. Para una vista previa en la Wi‑Fi, hay que indicarlo de forma explícita y no es el valor por defecto:

```sh
HOST=0.0.0.0 HERBAQUIZZ_PUBLIC_ORIGIN=http://192.168.1.20:5173 npm run dev
```

Sustituye la IP por la de este ordenador y conserva el mismo `PORT`. Desde otra IP de la red local solo se entregan la home, sus recursos públicos, Herbaquizz (build y fotos) y la presentación de Cornellà. El enlace del QR usa `HERBAQUIZZ_PUBLIC_ORIGIN`, no la cabecera `Host` de la petición.

Para reconstruir la aplicación desde el código fuente:

```bash
npm --prefix herbaquizz ci
npm --prefix herbaquizz run build
```

## Nuevo flujo Click & Collect

La maqueta incorpora categorías, nueve fichas de planta y ocho complementos, variantes, carrito persistente y reserva local de recogida. Consulta **[PROBAR-CLICK-COLLECT.md](PROBAR-CLICK-COLLECT.md)** para recorrerlo y conocer su alcance. Los archivos nuevos son `js/collect*.js` y `css/collect.css`; editar estos archivos no requiere recompilar.

## Publicación en Vercel

El mismo proyecto sirve Berroa en `/` y Grupo Jardinarium en `/cornella/`. También incluye el catálogo en `/catalogo-assets/` y el prototipo de cartelería en `/carteleria/`.

Al conectar el repositorio en Vercel, usa la raíz del repositorio como **Root Directory**. El archivo `vercel.json` ejecuta `node tools/build-vercel.mjs` y publica `dist/`. La compilación usa los recursos locales y el build incluido de Herbaquizz. La API de enlaces compartidos de Herbaquizz sigue disponible mediante `npm run dev` en la maqueta local.
