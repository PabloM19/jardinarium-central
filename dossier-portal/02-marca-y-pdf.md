# Jardinarium · Marca y propuesta de Catálogos B2B

Revisión del 4 de diciembre de 2026.

## Identidad de Jardinarium

El verde `#006641` aparece en el logotipo que sirve la web pública del grupo y en el emblema del blog. Se midió el color RGB más frecuente entre los píxeles prácticamente opacos (alfa ≥ 250) de ambos PNG, excluyendo así el fondo transparente. El logotipo de cabecera también contiene blanco `#FFFFFF`. La muestra acredita el uso público de ese verde. Queda por conseguir el manual, el archivo maestro del logotipo y sus variantes para el nuevo portal. [Web pública de Jardinarium](https://www.jardinarium.com/multiweb/) · [PNG de la cabecera](https://www.jardinarium.com/multiweb/images/logo_es.png) · [Emblema del blog](https://jardinarium.com/blog/wp-content/uploads/2023/01/cropped-logo_jardinarium-nobackground.png).

El MultiWeb declara **Merriweather** para `html, body` y **Open Sans** con fuentes de sistema de respaldo en el menú `#main-nav`. Es evidencia de esas páginas públicas. La tipografía del logotipo queda pendiente de identificar con el archivo maestro. El repositorio de Berroa contiene otra aplicación del verde `#006641` en sus PNG `cropped-logo_es2`; su estilo de comercio minorista y las variantes de Cornellà pertenecen a los centros. [Merriweather en el CSS público](https://www.jardinarium.com/multiweb/css/merriweather.css) · [Open Sans en la navegación pública](https://www.jardinarium.com/multiweb/css/styles.css?v=1.0.1) · [Manifiesto local de Berroa](</Users/bleras/Documents/ChatGPT/jardinarium/reference/assets.json>).

[Ver las tres paletas comparadas](evidencias/marca/paletas-por-fuente.png).

| Fuente | Verdes y otros colores identificados | Tipografías y uso |
| --- | --- | --- |
| Jardinarium público | `#006641` verde y `#FFFFFF` blanco en el logotipo de cabecera. `#006641` en el emblema del blog. | Open Sans en navegación y Merriweather en base de la web histórica. |
| Borrador de Stitch | `#245F40` primario, Socio y Planta Viva, `#173C2B` oscuro, `#E7F1E9` suave, `#F6F8F5` fondo, `#FFFFFF` superficie, `#202924` texto, `#5C6960` secundario, `#DFE5DF` borde. `#465970` Brico/Deco, `#347E7B` Proveedor, `#80683F` Central. | Inter en los 26 HTML. Material Symbols Outlined para iconos. Son decisiones de la maqueta. |
| PDF de Green Digital | `#2E3514` en titulares, `#5C5855` en texto, `#7E4F35` en etiquetas, `#F7F3EC` en fondos de ficha, `#E1D8CA` en líneas y `#EEF0E3` en el fondo destacado de p. 9. | Newsreader 36 pt Regular en titulares e Instrument Sans Regular en el cuerpo y rótulos, identificadas por las fuentes incrustadas. Es la línea editorial del proveedor que firma la propuesta. |

### Base visual para el siguiente wireframe

- Usar el logotipo de Jardinarium tomado de la fuente del grupo como referencia y solicitar la variante vectorial para la versión final. `#006641` está medido en el logo público. `#245F40` es el verde de interfaz que propone Stitch. La elección del color de botón queda abierta a validación de marca.
- Reutilizar Inter, fondo `#F6F8F5`, superficie blanca y texto `#202924` como base de prototipo. Mantener la misma cabecera, navegación, tabla, controles de cantidad y formato monetario en Garden, Brico/Deco y Planta Viva. Variar etiquetas y acentos de sección sobre una estructura común. Para el piloto hay dos contextos autenticados, Garden y Central. El estilo verde azulado asignado al proveedor puede quedar como material para una fase posterior.
- El sistema Stitch propone un lateral de 260 px, cabecera de 64 px, espaciado base de 8 px, esquinas de 8–16 px, español de España, euros, fechas `DD/MM/AAAA` y cifras tabulares. Los 26 HTML comparten Inter y las declaraciones centrales de color. La auditoría de pantallas detalla dónde cambian estructura y componentes. [Sistema exportado de Stitch](</Users/bleras/Documents/jardinarium/jardinarium_b2b_platform_redesign/jardinarium_sistema_de_dise_o.md>).
- En el contraste medido, blanco sobre `#006641` da 7,05:1 y sobre `#245F40`, 7,54:1. El texto secundario `#5C6960` sobre `#F6F8F5` da 5,40:1. Los bordes `#DFE5DF` y `#C5CDC5` sobre blanco dan 1,28:1 y 1,63:1. Pueden separar filas. Si el contorno hace falta para identificar un control o estado, elegir una señal con contraste suficiente y verificarla en la pantalla. [Contraste de texto, W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Contraste no textual, W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Qué es el PDF de entrada

[Green Digital · Jardinarium · Catálogos B2B](</Users/bleras/Documents/jardinarium/catalogo2b2-contexto.pdf>) es una **propuesta de proyecto**, versión **GD-JAR-01 · V1**, emitida el **1 de diciembre de 2026**. Tiene **16 páginas**, figura como **«Propuesta para revisión»** en la portada y los campos de aceptación de p. 16 están vacíos. Los metadatos la atribuyen a Zerion y Canva. Describe un piloto de catálogo y solicitudes. Las tarifas, fotografías, celdas, unidades y plantillas de proveedores se citan como insumos por recabar. Su estructura de fichero sirve como contexto de proyecto. La validación de un importador requiere catálogos y tarifas reales.

[Vistas de pp. 1–8](evidencias/marca/propuesta-paginas-01-a-08.jpg) · [Vistas de pp. 9–16](evidencias/marca/propuesta-paginas-09-a-16.jpg). Cada miniatura conserva la numeración del original.

### Lectura por páginas

| Páginas | Contenido | Implicación para el wireframe |
| --- | --- | --- |
| 1–2 | Reducir tiempo frente a carga manual, facilitar búsqueda y cantidades, y dar seguimiento a las solicitudes de compra. Piloto de tres proveedores y dos gardens. Muestra prevista de un XLSX, un PDF y un PNG con Brico/Deco y planta viva. | Los recorridos necesitan un punto de inicio y un resultado comprobable para cada rol. Usar artículos de muestra claramente identificados mientras se valida el corpus real. |
| 3 | Central selecciona proveedor y carga. Se extraen celdas y texto, se aplica OCR a escaneos e imágenes y se proponen campos con IA. Borrador mapeado a plantilla con dato original. Central compara altas, cambios e incidencias, corrige y aprueba. Actualización por proveedor y referencia. Las filas dudosas quedan pendientes y sigue accesible la versión vigente. | Carga con proveedor, estado de procesamiento, comparación con el origen, edición por fila, confirmación de publicación, historial y catálogo vigente. |
| 4 | Búsqueda por producto, referencia y proveedor. Tabla con proveedor, precio común autorizado, formato de compra y fecha del disponible. Añadir cantidades desde tabla. Tarifas internas y rappels para Central. Carrito agrupado por proveedor, resumen, registro del garden, referencias, cantidades y precio mostrado. Número de seguimiento y estados `Recibida`, `En revisión`, `Tramitada`. | Tabla de compra rápida, carrito de solicitud, confirmación con número y seguimiento. Central puede confirmar o ajustar antes de ejecutar la compra. |
| 5 | Dos bandejas para Central, **Catálogos por revisar** y **Solicitudes de compra**. El proveedor entrega por el canal habitual del piloto. Formación, dudas, tiempos, correcciones y solicitudes completadas. | Dar acceso directo a ambas bandejas. Modelar las acciones según la tarea de quien prepara catálogos y quien tramita solicitudes. |
| 6–7 | Validación técnica antes de cotizar en firme, preparación, piloto tras aprobar catálogos y revisión de uso. Hay responsables de proyecto, integración y validación técnica del cliente. Jardinarium designa operaciones de Central y gardens participantes. | El wireframe puede ilustrar roles de prueba y criterios de aceptación. Los hitos dependen del entorno, permisos, muestras y capacidad. |
| 8 | Búsqueda al entrar, tabla para operar en bloque y detalle bajo demanda. Central compara con el original. Para archivos grandes, medir tamaños, filas y páginas, mostrar progreso y recuperar errores sin duplicar registros. | Incluir estados de progreso, error recuperable y versión previa vigente. Decidir límites con muestras representativas. |
| 9 | La V1 indica 0 € para demo con datos ficticios o anonimizados, 1.330 € para importación en el portal existente, 2.650 € para piloto B2B con rediseño. Fiscalidad y límites por confirmar. Consumo de IA, alojamiento y revisión humana estimados aparte. | La demo, la integración y el piloto completo son opciones de la V1. La elección queda por confirmar con Jardinarium. |
| 10–11 | Pide muestras autorizadas, plantilla, claves por proveedor, formato de compra, precio visible, entorno de pruebas y cuentas separadas. Fuera del piloto quedan campañas, pagos, existencias en tiempo real, carga directa por proveedores y apertura general. Se pide confirmar derechos sobre fotos y tarifas, revisar condiciones de la API de IA y evitar enviar datos personales ajenos al catálogo. | Distinguir acceso de Central, datos visibles para el garden y cuenta de prueba. Describir disponibilidad como dato fechado de proveedor. |
| 12 | Validar tres formatos, una corrección y una actualización sin duplicados. Comprobar referencia, precio y unidad frente al original, aislamiento entre gardens, revisión de incidencias, acuse, cambio de estado y comparación frente a tiempos manuales. | Preparar casos de prueba para revisión guiada y trazas de cada caso. |
| 13–16 | Presentación de Green Digital, preguntas frecuentes, elección de opción, preparación de muestra, revisión de coste y firma por formalizar. La FAQ añade CSV a los formatos. La fecha del 2 de diciembre de p. 15 era un hito propuesto de revisión. | Confirmar soporte de CSV y versión comercial vigente antes de tratarlos como compromisos del piloto. |

### Datos que la propuesta exige o implica

| Entidad | Campo o relación | Origen de la exigencia |
| --- | --- | --- |
| Entrega de catálogo | Proveedor elegido, archivo original y vínculo de la fila/campo a su dato de origen. | Pp. 3, 8 y 10. Presentar procedencia por celda/hoja o por página/región como decisión de interfaz. |
| Referencia publicada | Proveedor + referencia como identidad de actualización. Producto consultable por nombre, referencia o proveedor. Formato y unidad de compra. | Pp. 3–4, 10 y 12. Los campos obligatorios precisos dependen de la plantilla de Jardinarium. |
| Condiciones comerciales | Precio común autorizado visible al garden. Tarifa interna y rappels restringidos a Central. | Pp. 4 y 10–12. Definir moneda, impuestos, descuentos visibles, vigencia y cálculo con el cliente. |
| Disponible | Fecha del dato visible y formato de compra. La cantidad aproximada es parte del briefing. | Pp. 4 y 10. Falta precisar origen, unidad, antigüedad y qué enseñar si no hay disponible actualizado. |
| Revisión y versión | Altas, cambios, incidencias, borrador corregido, decisión de publicación, versión vigente y registro de cambios. | Pp. 3, 5 y 12. Falta concretar si se publica por fila, por lote o por catálogo, y cómo se resuelven bajas y referencias ausentes. |
| Solicitud | Garden, proveedor por línea, referencia, cantidad, precio que se mostró, número de seguimiento y estado. | Pp. 4 y 12. Falta acordar multiplicidad de solicitudes por proveedor, permisos de ajuste y significado exacto de `Tramitada`. |

### Diferencias que hay que resolver al cerrar el piloto

- **Garden, Brico/Deco y Planta Viva.** El briefing distingue tarifas de garden y bricolaje, con disponibles de planta. La V1 pide ejemplos de Brico/Deco y planta viva. La equivalencia entre estas etiquetas, departamentos y categorías del portal se debe contrastar con el equipo técnico y con muestras de cada tipo. Es posible maquetar ambos recorridos mientras se recupera el corpus.
- **Formatos reales.** La muestra formal se define con XLSX, PDF y PNG en pp. 2–3 y 10. La FAQ de p. 14 también cita CSV. El briefing menciona que pueden llegar varias piezas de un mismo catálogo, fotografías de papel o precios y fotos por separado. Modelar la relación entre ficheros como caso a validar. Confirmar reglas de asociación, idealmente con referencias compartidas entre archivos.
- **Precio y stock.** La propuesta define un precio visible autorizado y fecha del disponible. El briefing añade descuentos, fotografías, características y stock aproximado. Mostrar claramente origen y antigüedad del disponible, y decidir cuándo una cantidad desactualizada permite enviar una solicitud, cuándo advierte y cuándo pide revisión.
- **Tramitación.** En p. 4 el usuario envía la solicitud a Central. P. 14 indica que Central aún puede revisarla y tramitarla. El acuse del wireframe debe nombrar la solicitud, su estado y su número. Hay que validar cómo se trasladará al sistema actual y cuándo procede avisar al socio.
- **Publicación.** La IA propone y Central aprueba. Deben verse los datos leídos, el cambio de precio o unidad, los errores y la versión en vigor. Para medir el piloto se necesita al menos una actualización comparable al original y un caso de corrección.

## Método

Se extrajo el texto y las propiedades de caracteres de las 16 páginas con `pdfplumber`. Se renderizaron las páginas con Poppler y se revisaron las dos hojas de miniaturas para contrastar orden, portada, importes y campos vacíos de firma. La paleta editorial se calculó desde los colores vectoriales del PDF; la paleta de Stitch procede del Markdown y de la configuración de los 26 HTML. Los usos públicos se comprobaron en los recursos de la web del grupo y en el manifiesto local de referencia de Berroa.
