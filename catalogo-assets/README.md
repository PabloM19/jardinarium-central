# Catálogo de componentes de Jardinarium y Berroa

Desde la raíz del proyecto, ejecuta `npm run dev` y abre [el catálogo](http://localhost:5173/catalogo-assets/). El catálogo vive en `catalogo-assets/` y usa las páginas y los archivos de este repositorio.

## Qué versión usar

| Versión | Punto de partida | Estilos y lógica |
| --- | --- | --- |
| Grupo Jardinarium · propuesta | `cornella/index.html` y las rutas `cornella/?pagina=…` | `cornella/style.css`, `css/site-refinements.css`, `cornella/app.js`, `cornella/data/site.json` |
| Berroa · propuesta | `index.html` | `css/site-refinements.css`, `css/wireframe.css`, tema local de Elementor, `js/site-refinements.js` y `js/main.js` |
| Berroa · original archivado | `web-actual.html`, `reference/home-original.html`, `frames/` | Tema local de Elementor, `css/wireframe.css` y `js/main.js` |
| Jardinarium Garden · original enlazado | `cornella/?vista=original&pagina=inicio` | La vista de comparación carga el sitio oficial. Requiere conexión. El repositorio conserva el selector y los datos de referencia, y la página oficial sirve sus propias hojas y componentes. |

Los tres primeros modos usan las páginas del proyecto dentro del visor, con sus hojas de estilo, su estructura y sus controles. El ancho del visor afecta a los puntos de corte. **Vista móvil** permite probar hasta 390 px y **Abrir página** permite ver el original a todo el ancho.

## Reutilizar un bloque en otro proyecto

1. Selecciona la versión y el bloque. Abre **Código y dependencias** para encontrar el selector, la función de origen, las hojas, la lógica y los archivos de imagen.
2. **Copiar HTML** toma el DOM que está renderizado en esa ruta. El HTML conserva los nombres de clase y las rutas relativas a la página de origen. Al moverlo a otro directorio, ajusta los enlaces y copia los archivos a los que apuntan `src`, `srcset`, `href` y las hojas CSS.
3. Para comportamiento interactivo, usa la función y los archivos originales. El menú, el carrusel, los filtros, el formulario por pasos y Click & Collect necesitan su lógica además del marcado. En Jardinarium, la mayor parte de los bloques se genera con los datos de `cornella/data/site.json`.
4. Conserva los contenedores de contexto. Por ejemplo, muchos estilos corporativos se aplican dentro de `#proposal`, mientras que los compartidos usan `.bg-home`, `.bg-wrap` y `.bg-header`.
5. Comprueba los recursos y el ancho elegido. La sección de estilos lee los valores CSS del documento visible y mide la tipografía al ancho del visor. Para la tipografía instalada, conserva las reglas `@font-face` y sus archivos.
6. El formulario de recogida aparece cuando el carrito de prueba contiene una planta. El contacto de la propuesta es una demostración local. El HTML copiado excluye los scripts, campos de contraseña y campos de nonce. El visor no permite envíos nativos de formularios.

La lista de bloques está en `componentes.js`. Puedes compartir una selección con la URL que aparece en el navegador. Los archivos de `recursos.json` se sirven desde sus carpetas originales. Para actualizar el inventario, ejecuta `node catalogo-assets/indexar.mjs`.

Para pasar el catálogo a otro agente, comparte esta carpeta junto con el repositorio, o las dependencias enumeradas bajo los bloques que vaya a reutilizar.
