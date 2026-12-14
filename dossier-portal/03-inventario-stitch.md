# Auditoría de los wireframes de Stitch

Revisión de la [carpeta original de Stitch](/Users/bleras/Documents/jardinarium/jardinarium_b2b_platform_redesign). La entrega contiene **26 pantallas HTML**, una [propuesta de sistema de diseño](/Users/bleras/Documents/jardinarium/jardinarium_b2b_platform_redesign/jardinarium_sistema_de_dise_o.md) y una captura de referencia aparte. La numeración salta de 15 a 21. El prompt original sí especificaba esas cinco pantallas de pedido, que no vienen en esta entrega. Los comercios, productos, cantidades, precios y estados de los HTML son ejemplos de los borradores.

Lo más aprovechable está en la exploración de catálogos, el pedido rápido por tabla, las fichas de productos y plantas, y la revisión de cambios de la pantalla 24. Los principales huecos son el inicio de la carga documental con la central como operadora, la publicación controlada y la secuencia completa de pedido del socio. Los HTML sirven como referencias de pantalla independientes. La navegación del siguiente wireframe requiere enlazarlas y diseñar los estados que quedan entre ellas.

## 1. Inventario pantalla por pantalla

El número abre la captura de escritorio correspondiente. Los títulos de la primera columna identifican los HTML por su prefijo en la carpeta original.

### Acceso y paneles por rol

| Pantalla | Qué muestra | Qué usar en el siguiente wireframe |
| --- | --- | --- |
| [01] · Portal de acceso | Tres tarjetas para Socios, Proveedores y Central de compras. Ayuda y solicitud de acceso. | Conservar la explicación de accesos. Prototipar un inicio común para socio y equipo interno, con derivación según permisos. La tarjeta Proveedores queda fuera del MVP propuesto. |
| [02] · Inicio de sesión | Formulario, selector de área, mostrar contraseña y un error de ejemplo; enlaces a recuperación y asistencia. | Usar el formulario y los estados básicos. Quitar el selector de proveedor del recorrido inicial y añadir recuperación, error de credenciales, sesión expirada y acceso denegado. |
| [03] · Dashboard del socio | Entrada a Brico/Deco y Planta Viva, buscador, pedidos abiertos, repetir pedido, campaña y novedades. | Usar los accesos comerciales y el resumen de pedidos. Resolver cómo se distinguen Garden/Tarifas, Brico y Disponibles. Conectar las acciones con sus destinos. |
| [04] · Dashboard del proveedor | KPIs de catálogo, pedidos recibidos y accesos para añadir artículo, importar disponible y adherirse a campañas. | Dejar aparcado el panel de proveedor. Trasladar a Central las acciones de importar archivos y mantener catálogos. |
| [05] · Dashboard de central | KPIs, supervisión de pedidos, campañas y tareas por resolver. | Usar el patrón de cola operativa. Dar acceso visible a «Nueva importación» y priorizar trabajos de revisión, incidencias y pedidos pendientes. |

### Catálogos y compra del socio

| Pantalla | Qué muestra | Qué usar en el siguiente wireframe |
| --- | --- | --- |
| [06] · Directorio Brico/Deco | Tarjetas de proveedor con marcas, familias, recuento y acceso al catálogo. Filtro por proveedor, marca o categoría. | Usar el directorio si el socio empieza por proveedor. Adaptar el mismo patrón a distintas áreas de compra si la clasificación real lo permite. |
| [07] · Catálogo individual | Condiciones comerciales, búsqueda interna, categorías, orden y cantidades sobre tarjetas. Selector de cuadrícula/tabla. | Usar una única pantalla de catálogo con dos vistas que conserven filtros y cantidades al alternar. Incorporar vigencia, precios y mínimos según los datos reales. |
| [08] · Catálogo en tabla | Selección de filas, referencia, EAN, formato, precio neto, cantidad, añadir individual y añadir selección. | Base del pedido rápido. Mostrar el coste y las unidades reales del formato, validar cantidades y conservar selección cuando se filtra o pagina. |
| [09] · Búsqueda global | Resultados para una consulta, filtros aplicados, orden y tarjetas con acción de añadir. | Conectar el buscador con resultados por nombre, referencia, EAN y proveedor. Diseñar el estado sin coincidencias y el tratamiento de filtros cuando se mezclan familias. |
| [10] · Ficha de producto | Imágenes, atributos, referencia, proveedor y tarifas de unidad, caja y palé con diferencias de precio. | Usar la ficha y el selector de formato. Hacer visible si el precio es por unidad o por formato, cómo se aplican descuentos y mínimos, y cómo cambia el subtotal. |
| [11] · Catálogo con filtros y paginación | Catálogo transversal Brico/Deco, filtros laterales, chips activos, precio, orden y paginación. | Reutilizar estados de filtro, recuento y borrado. Comparte componentes con 07–09. Añadir variante móvil de los filtros. |

### Disponibles de planta viva

| Pantalla | Qué muestra | Qué usar en el siguiente wireframe |
| --- | --- | --- |
| [12] · Directorio de viveros | Viveros, zona, especialidad, última actualización, acceso al disponible y búsqueda transversal. | Mantener acceso por vivero y búsqueda en todos. Mostrar antigüedad de cada disponible y distinguir fuentes sin datos. |
| [13] · Disponible de un vivero | Tabla con nombre comercial/botánico, maceta, altura, stock, formatos y precio. Cantidad y acciones por línea o en lote. Ejemplo de mínimo y días de carga. | Base del disponible publicado. Explicar unidad de stock y equivalencia de piso/carry por referencia. Definir disponibilidad desconocida y revisión al enviar. |
| [14] · Ficha de planta | Limonero con precio por unidad según formato, mínimos/días de carga y características de cultivo. | Usar como variante de la ficha común, con campos de planta opcionales, procedencia y fecha del stock. Comprobar qué atributos suelen venir en los archivos. |
| [15] · Buscador global de planta viva | Resultados para especie, recuento de viveros, zona, formatos, precio y stock inmediato. Selección y paginación. | Usar la comparación entre viveros. Respetar unidades, frescura del dato y equivalencias al comparar. |

### Borradores concebidos para proveedor

| Pantalla | Qué muestra | Qué usar en el siguiente wireframe |
| --- | --- | --- |
| [21] · Gestión de mis catálogos | Disponible semanal, catálogo general, colección y precampaña. Estado, referencias, actualización, publicar, productos e importar. | Adaptar como área de catálogos de la central, filtrable por proveedor/vivero, vertical y vigencia. Conectar con importaciones y versiones. |
| [22] · Gestión de productos | Tabla de referencias, EAN, formatos, precio base, estado, alta, edición e importación masiva. | Usar el patrón para correcciones internas. Definir permisos para editar precio/estado y guardar motivo e historial de cambios. |
| [23] · Edición de producto | Identificación, catálogo, ficha técnica, formatos y equivalencias, tarifa, disponibilidad, logística, imágenes y publicación. | Adaptar a Central. Reutilizar el formulario para corregir datos de una importación y para mantenimiento ordinario. Añadir origen de campos y aclarar el alcance de guardar/publicar. |
| [24] · Importación y actualización | Flujo conceptual de tres pasos. La pantalla visible se abre con un Excel de muestra ya cargado y presenta totales, comparación, incidencias y confirmación. | Reutilizar la revisión y pasarla a Central. Diseñar bandeja, cajetín inicial, varios archivos por lote, estado de procesamiento, originales vinculados, validación y resultado de publicación. |
| [25] · Pedidos recibidos | Lista y detalle con estado, fecha, formatos, líneas, exportación, albarán, hoja de carga, propuesta de ajuste y confirmación. | Pasar el detalle y las acciones relevantes a la cola de Central. Dejar confirmación por el proveedor en espera de una decisión operativa sobre el canal y el intercambio. |

### Operación de la central

| Pantalla | Qué muestra | Qué usar en el siguiente wireframe |
| --- | --- | --- |
| [26] · Gestión de socios | Centro, zona, contacto, compras recientes, estado, alta y revisión. | Usar el directorio si el MVP requiere alta/gestión interna. Enlazar ficha, usuarios asociados y direcciones según el modelo acordado. |
| [27] · Gestión de proveedores | Directorio comercial, vertical, condiciones, catálogos y homologación. | Mantener proveedor como entidad gestionada por Central. Usarlo como selector de destino en la importación y entrada al historial documental. |
| [28] · Supervisión global de catálogos | Lista de publicados, pendientes y con incidencias. Vigencia, revisión y acciones de inspección/aprobación. | Usar como punto de control de catálogos. Distinguir «versión publicada» de «lote en revisión» y ofrecer el origen y la comparación entre versiones. |
| [29] · Gestión global de pedidos | Cola con filtros, selección de un pedido, detalle lateral, incidencia, líneas, contacto y resolución. | Combinar con 25. Añadir comprobación de pedido recibido, seguimiento, ajustes y registro de acciones, según quién gestione cada estado. |
| [30] · Novedades y campañas | Listado, editor, audiencias y acciones de borrador/publicación. | Reservar para una fase posterior si las campañas pueden esperar. Revisar la opción de audiencia «Todos los proveedores» al definir canales. |
| [31] · Configuración general | Usuarios y roles de la central, permisos y preferencias de plataforma. | Usar como referencia para permisos internos mínimos. Priorizar acceso, responsabilidades y trazabilidad antes del editor completo. |

### Pantallas pedidas en el encargo de Stitch que faltan en la exportación

| Número | Pantalla del prompt original | Base que sí existe |
| --- | --- | --- |
| 16 | Carrito profesional | Cantidades y botón «Añadir» en 07, 08, 10, 13 y 14. Carrito estático en la cabecera del socio. |
| 17 | Revisión y confirmación de pedido | Detalles de líneas e importes en 25 y 29, ambos del lado de gestión. El socio necesita revisar y enviar. |
| 18 | Pedidos abiertos | Tabla resumida en 03 y enlace «Ver todos». |
| 19 | Detalle de pedido | Detalles laterales de 25 y 29, adaptables a la vista del socio. |
| 20 | Histórico de pedidos | Enlaces «Histórico» y «Repetir pedido» en 03, sin vista de destino. |

El prompt original también pedía validar pagos/envío, agrupar por proveedor cuando aplique y mostrar eventos del pedido si existen. Sirve para recuperar el alcance de diseño. Queda por acordar qué acciones corresponden al portal en el flujo real. [Contexto recuperado de «Rediseño aplicación B2B»](01-contexto-y-fuentes.md).

## 2. Qué permite probar la exportación

- Los **292 enlaces HTML** son fragmentos locales y ninguno encuentra un elemento con ese identificador en su pantalla. Las referencias SVG internas para dibujar el sello se contabilizan aparte. Pulsar «Acceder a Socios» en 01 deja al navegador en el mismo HTML con el fragmento #login-socios.
- La 02 incluye la única lógica de interfaz específica localizada, aparte de los scripts de estilos. Las pestañas cambian textos y acentos, el icono muestra/oculta la contraseña y el envío limpia el error precargado si el campo llega a ocho caracteres. Al enviar valores de prueba la página conserva la misma URL. No hay autenticación, permisos ni cambio de pantalla.
- Búsquedas, filtros, selección, cantidades y campos se muestran como elementos nativos cuando corresponde. La exportación carece de lógica para recalcular, buscar, aplicar filtros, seleccionar masivamente, añadir líneas al pedido o guardar cambios en el catálogo. En 24 el nombre, las 324 filas, las tres incidencias y el resultado que se propone aplicar están escritos en el HTML.
- La 24 no contiene un campo de archivo, captura de arrastre ni llamada de subida. «Cambiar» y «Confirmar y aplicar cambios» son botones de maqueta. Los estados de archivo recibido, procesamiento, fallo y publicación deben representarse en el prototipo.
- El botón «Abrir menú» no hizo visible la barra lateral en la muestra móvil 03, 08, 14, 24 y 29. A 390 px, las pantallas 03, 08 y 14 alcanzaron 479 px de ancho de documento, con recorte/desplazamiento horizontal. La 24 y la 29 se mantuvieron en 390 px de ancho exterior, aunque sus tablas densas requieren desplazamiento interno.
- Hay cifras de ejemplo que no cuadran entre sí. En 25, el resumen muestra 140 unidades estimadas y las tres líneas suman 144 (48 + 16 + 80). Conviene que el prototipo navegable use un ejemplo de pedido coherente y derive sus totales de las líneas.
- HTML autónomo por pantalla, con el mismo bloque Tailwind replicado en los 26 archivos. Las tipografías/iconos y parte de las imágenes dependen de recursos externos. El prototipo navegable requiere resolver enlaces y recursos. La guía referencia archivos de componentes en **components/**, carpeta ausente de la entrega.

## 3. Cómo enlazar las pantallas para poder probar el recorrido

| Recorrido | Material existente | Pantallas o estados que faltan |
| --- | --- | --- |
| Socio → compra Garden/Tarifas y Brico | 01–03 para acceso e inicio, 06–11 para directorio, búsqueda, catálogo, ficha y pedido rápido. | Definir la relación entre Garden/Tarifas, Brico/Deco y Planta Viva. Añadir entrada y ejemplos de catálogo Garden/Tarifa que permitan comparar con el material real. |
| Socio → pedido de planta | 12 o 15 → 13 o 14 → acción de añadir. | Confirmar cada formato de compra y el mínimo aplicable. Diseñar stock desconocido, dato antiguo, agotado, cantidad no servible y posibles cambios entre selección y envío. |
| Socio → envío → seguimiento | Carrito en la cabecera y resumen de pedidos abiertos en 03. | Diseñar carrito editable, revisión por proveedor y destino, envío, confirmación, pedidos abiertos, historial, detalle e incidencia/ajuste. Definir si un carrito puede contener varios proveedores y cómo se agrupan los subpedidos. |
| Central → introducir documentos | 05 como inicio, 27 como selector de proveedor y 21 como lista adaptable. | Crear bandeja de importaciones y cajetín con adjuntos múltiples de Excel/CSV, PDF con texto o escaneado, imágenes y anexos. Elegir destino y ver progreso, errores o reintentos. |
| Central → validar y publicar | 24 para revisión y diferencias, 23 para edición, 28 para supervisar. | Mostrar línea/celda/página fuente, producto ya existente, reglas de normalización e incidencias. Separar bloqueos y avisos, confirmar alcance y mostrar versión, usuario, fecha y resultado de la publicación. |
| Central → operar lo pedido | 05 para cola/resumen, 29 para incidencia y detalle, 25 para estados, documentos y acciones. | Acordar recepción, confirmación y ajuste, tratamiento de líneas y comunicación al socio. Dibujar los estados de principio a fin sin depender de un acceso de proveedor. |

La prueba más corta con valor de negocio puede empezar con dos archivos de una misma tarifa, resolver una incidencia en 24 y publicar una versión. Después, el socio abre ese catálogo, añade un artículo en formato comercial, envía el pedido y Central lo encuentra en la cola. Una segunda prueba aplica el mismo circuito a un disponible de planta, con fecha de stock, un formato por piso o carry y una actualización posterior que afecte al pedido.

## 4. Consistencia visual y de contenido

| Aspecto | Observación de la entrega | Ajuste antes de consolidar |
| --- | --- | --- |
| Paleta y tipografía | Los 26 HTML comparten el mismo bloque de tokens. Inter, fondo **#F6F8F5**, texto **#202924**, verde **#245F40** para socio/planta, gris azulado **#465970** para Brico, verde azulado **#347E7B** para proveedor y ocre **#80683F** para Central. | Conservar jerarquías y contrastes comprobados como base de prototipo. Validar color, marca y tipografías con los materiales corporativos. Usar acentos de área con moderación y estado acompañado de texto. |
| Identidad y patrones | Acceso usa sello circular de mayor tamaño y tarjetas de rol. Dentro del portal se repiten rail lateral de 260 px, barra superior de 64 px, tablas y tarjetas. El PNG adjunto muestra una entrada distinta, con tarjetas de color pleno. El HTML 01 las reinterpreta con superficies claras. | Consolidar logo, cabecera, navegación y botones a partir de activos autorizados. Convertir tabla, estado, fila de pedido, selector de cantidad y filtros en patrones comunes. |
| Texto y jerarquía | Los términos alternan entre «Pedido», «Carrito», «Disponible», «Catálogo» y «Tarifas». Hay variantes como «carry» y «carrys» y ejemplos de precios por unidad mostrados en varios formatos. | Acordar vocabulario operativo en el wireframe. Distinguir precio por unidad, precio por formato, cantidad introducida, equivalencia y mínimo. |
| Accesibilidad | La guía declara AA. El borde **#DFE5DF** sobre blanco tiene un contraste calculado de 1,28:1, por lo que su papel visual como única señal del límite de un campo merece comprobación. El login abre con un error de contraseña ya visible. | Probar por teclado y en móvil, comprobar contraste de controles y foco y presentar errores al momento adecuado. |
| Prioridad visual | Los usos más densos son revisión de incidencias (24), pedido rápido (08), disponible (13) y cola de pedidos (29). La guía asigna comportamiento colapsable al rail, que aquí se queda en representación visual. | Prototipar primero estos cuatro patrones con datos largos y estados del flujo. Reducir elementos simultáneos de cabecera en móvil y acordar qué columnas se priorizan. |

## 5. Evidencias visuales

- [Acceso y paneles](evidencias/stitch/01-acceso-y-paneles.jpg), [catálogos y compra](evidencias/stitch/02-catalogos-y-compra.jpg), [planta viva](evidencias/stitch/03-planta-viva.jpg), [operación de proveedor del borrador](evidencias/stitch/04-borradores-de-proveedor.jpg) y [operación de Central](evidencias/stitch/05-operacion-central.jpg).
- [Muestra móvil a 390 px](evidencias/stitch/06-muestra-movil.jpg) y [captura de referencia incluida en el material de partida](evidencias/stitch/referencia-adjunta.jpg).
- Casos con más contenido vertical en [ficha de producto completa](evidencias/stitch/escritorio/10-completa.jpg), [disponible completo](evidencias/stitch/escritorio/13-completa.jpg), [revisión de importación completa](evidencias/stitch/escritorio/24-completa.jpg) y [gestión de pedidos completa](evidencias/stitch/escritorio/29-completa.jpg).

Capturas renderizadas a 1440 × 900 y muestra móvil a 390 × 844. En escritorio cargaron 6 de las 38 imágenes HTML de los borradores. Varias URL de Google devolvieron una redirección al acceso de cuenta. Las imágenes ausentes se conservan tal como se abrió la exportación para evidenciar esa dependencia.

[01]: evidencias/stitch/escritorio/01.jpg
[02]: evidencias/stitch/escritorio/02.jpg
[03]: evidencias/stitch/escritorio/03.jpg
[04]: evidencias/stitch/escritorio/04.jpg
[05]: evidencias/stitch/escritorio/05.jpg
[06]: evidencias/stitch/escritorio/06.jpg
[07]: evidencias/stitch/escritorio/07.jpg
[08]: evidencias/stitch/escritorio/08.jpg
[09]: evidencias/stitch/escritorio/09.jpg
[10]: evidencias/stitch/escritorio/10.jpg
[11]: evidencias/stitch/escritorio/11.jpg
[12]: evidencias/stitch/escritorio/12.jpg
[13]: evidencias/stitch/escritorio/13.jpg
[14]: evidencias/stitch/escritorio/14.jpg
[15]: evidencias/stitch/escritorio/15.jpg
[21]: evidencias/stitch/escritorio/21.jpg
[22]: evidencias/stitch/escritorio/22.jpg
[23]: evidencias/stitch/escritorio/23.jpg
[24]: evidencias/stitch/escritorio/24.jpg
[25]: evidencias/stitch/escritorio/25.jpg
[26]: evidencias/stitch/escritorio/26.jpg
[27]: evidencias/stitch/escritorio/27.jpg
[28]: evidencias/stitch/escritorio/28.jpg
[29]: evidencias/stitch/escritorio/29.jpg
[30]: evidencias/stitch/escritorio/30.jpg
[31]: evidencias/stitch/escritorio/31.jpg
