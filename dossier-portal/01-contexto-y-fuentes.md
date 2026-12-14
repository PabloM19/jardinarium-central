# Jardinarium · Antecedentes y fuentes

Investigación actualizada el 4 de diciembre de 2026. Horas en Europe/Madrid. Documento de trabajo para preparar y revisar el wireframe del portal de compras.

## El encargo y lo que cambia al mirar el historial

- **El portal conecta compras entre empresas.** Jardinarium es la central de compras. Los mayoristas y viveros suministran información y referencias. Los gardens asociados compran profesionalmente en el portal y luego venden al público en sus propios establecimientos y canales. La central recibe, publica y tramita. El canal de venta de un garden al consumidor es B2C. Su compra dentro de este portal es B2B. [Briefing del 4 de diciembre](#fuentes)
- **La central concentra la operación inicial.** El 30 de noviembre ya se planteaba que Jardinarium cargaría los datos «siempre o casi siempre». El proveedor podía llegar a consultar. El esquema de tres áreas operativas del prompt del 1 de diciembre fue una exploración para Stitch. Para este wireframe, el alcance provisional del 4 de diciembre es Central y Socio. El proveedor sigue apareciendo como origen de catálogos y ofertas. [Investigar IA y normativa](https://chatgpt.com/c/6b0d3a5c-a970-83ed-93cf-44776741e9f7) · [Rediseño aplicación B2B](https://chatgpt.com/c/6b0e9dd5-6e4c-83ed-b199-b63bfe2680f3)
- **Hay varios prototipos.** En el correo del 4 de diciembre, Compras Brico de Jardinarium describe un prototipo interno más completo que la instancia a la que dio acceso. Ofrece mostrarlo la semana siguiente o en una sesión previa. Green Digital responde que su prototipo paralelo recoge ideas de la reunión que pueden adaptarse e incorporarse. El material interno adicional queda pendiente de ver. [Archivos modelo para plataforma](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e)
- **Ya hay una muestra adicional de tarifas.** Ese mismo hilo aporta cuatro archivos. Algunos siguen un formato de Jardinarium y otros llegan tal como los envía el proveedor. En parte de las muestras faltan fotos. Compras Brico ofrece ampliar el conjunto con archivos de Brico y disponibles de planta. La respuesta propone compartirlos por Drive, WeTransfer u otro medio cómodo para recopilar variaciones. [Archivos modelo para plataforma](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e)
- **La decisión técnica sigue abierta.** En el chat del 30 de noviembre se pide evaluar viabilidad, costes y cumplimiento antes de concretar arquitectura. Las entradas son impredecibles y el diseño de carga debe admitir combinaciones. Un documento previo explora OCR, modelos gestionados y autoalojados con escenarios ilustrativos. Señala que, bajo sus supuestos, el tiempo de revisión humana puede pesar más que el coste del modelo. [Investigar IA y normativa](https://chatgpt.com/c/6b0d3a5c-a970-83ed-93cf-44776741e9f7) · [Resumen previo de costes](https://docs.google.com/document/d/1BgdIChCaBQRVhpevFM4euJTCZ37H3_5UWUWOHOwP7r0/edit)

## Cronología de trabajo

| Fecha | Hito documentado | Consecuencia para el wireframe |
|---|---|---|
| 22 oct | Primera visita de Green Digital a Jardinarium. La colaboración busca pilotos en varios frentes digitales para los gardens. [Hilo de la visita](https://mail.google.com/mail/u/0/#all/1a13b0fdc65b805e) | El portal forma parte de una relación con varios frentes de trabajo. |
| 12 nov | Se comparten demos de web, catálogo para garden, quiz y editor web. [Correo posterior a la reunión](https://mail.google.com/mail/u/0/#all/1a1cf35541963189) | Estas demos son antecedentes de la rama retail, utilizables como referencias de presentación y catálogo. |
| 18–23 nov | Jardinarium prioriza un catálogo retail de plantas y brico para Click & Collect, pide una ficha fácil de alimentar, contenido propio y mejoras web. Identifica Paichi Garden, Jardinarium Garden y Berroa Garden como webs nuevas en ese momento, y el Canva de Berroa como base de la demo de recogida. [Hilo JARDINARIUM](https://mail.google.com/mail/u/0/#all/1a1edc8c8d71a510) · [Diseño de Click & Collect](https://mail.google.com/mail/u/0/#all/1a1f355b320dc14d) | Aporta referentes de presentación del grupo y un contexto de cliente final. Las reglas de reserva y recogida pertenecen a esa rama. |
| 26 nov, 09:30 | Reunión Jardinarium × Green Digital para contrastar la base de productos de un asociado y los avances. Zerion #1092 registra la reunión celebrada y deja pendiente el acuerdo escrito. El mapa visual de siete páginas se preparó como material de trabajo. [Convocatoria actualizada](https://mail.google.com/mail/u/0/#all/1a20c7fdce6e032c) · [Mapa visual](https://drive.google.com/file/d/1dCrp_rE_OPOB9KdF_MKshl0vx0rbHDQM/view) | En el mapa, el piloto de 10–15 referencias, la recogida y las fechas propuestas son de la línea retail. La evidencia disponible de la reunión es material preparatorio y seguimiento interno. |
| 30 nov | Se documenta el problema de catálogo y se acota la investigación a formatos variables, opciones de OCR/IA, cumplimiento y costes. [Investigar IA y normativa](https://chatgpt.com/c/6b0d3a5c-a970-83ed-93cf-44776741e9f7) | Diseñar la carga con formatos y combinaciones abiertas. La evaluación técnica puede realizarse con corpus de prueba y criterios medibles. |
| 1 dic | Primera propuesta documentada para Stitch y propuesta comercial GD-JAR-01 V1. [Rediseño aplicación B2B](https://chatgpt.com/c/6b0e9dd5-6e4c-83ed-b199-b63bfe2680f3) · [Propuesta GD-JAR-01 V1](../../../jardinarium/catalogo2b2-contexto.pdf) | La propuesta recoge opciones de demo, importación y piloto de rediseño. Su estado es «Propuesta para revisión». El informe de marca y PDF detalla las condiciones. |
| 3 dic | Se solicitan muestras de entrada. La actualización de Zerion #1092 atribuye a Eloy definir pasos, pilotos, tarifas, costes y objetivos, y a Pablo preparar una presentación acotada de las demos y el prototipo del portal. [Solicitud de archivos](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e) | Se confirma el prototipo como entregable de trabajo. En #1092 queda abierta la fecha de entrega. |
| 4 dic | Llegan las primeras tarifas adicionales. Jardinarium anuncia su prototipo interno y Green Digital confirma el carácter adaptable de sus ideas. [Respuesta de Jardinarium y seguimiento](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e) | Preparar el recorrido de Central y Socio para contrastarlo con el prototipo que mostrará Jardinarium. |
| 10 dic, 14:00–15:00 | Reunión presencial Jardinarium × Green Digital en calendario. [Invitación](https://mail.google.com/mail/u/0/#all/1a23117188137ca4) | Hito de revisión visible. La fecha comprometida y el alcance del piloto quedan pendientes de acuerdo. |

## Qué encargó el prompt original de Stitch

El chat del 1 de diciembre recibió tres capturas del portal. El análisis previo identificó desde la portada los accesos a Socios, Proveedores, Central de compras y Carrito. Los interiores de Proveedores y Central se propusieron a partir del mapa funcional. Los borradores del export local se evalúan en el inventario de Stitch. [Rediseño aplicación B2B](https://chatgpt.com/c/6b0e9dd5-6e4c-83ed-b199-b63bfe2680f3)

| Bloque previsto | Qué pedía |
|---|---|
| 01–05 Accesos | Portal, login y tres paneles por rol. |
| 06–11 Brico/Deco | Directorio, catálogo por proveedor, vista tabla, resultados globales, ficha, filtros y paginación. |
| 12–15 Planta viva | Directorio de viveros, disponible por vivero, ficha de planta y búsqueda global. El prompt pedía dejar las equivalencias de envase y condiciones como datos del proveedor. |
| 16–20 Compra | 16 carrito profesional, 17 revisión y confirmación, 18 pedidos abiertos, 19 detalle de pedido, 20 histórico. El prompt pedía validar pagos y envíos, y agrupar por proveedor cuando procediera. |
| 21–25 Proveedores | Catálogos, productos, edición, importación y pedidos recibidos. Presentado como propuesta administrativa pendiente de validar. |
| 26–31 Central | Socios, proveedores, supervisión de catálogos, pedidos globales, campañas y configuración. |
| QA transversal | Coherencia visual, accesibilidad, estados, escritorio y variantes móviles. |

Las 31 pantallas son el **plan del primer prompt**. La identidad propuesta conservaba el logotipo y sugería Inter o Manrope, una paleta verde de software empresarial y una estructura común de navegación. La procedencia de los colores y las tipografías se puede consultar en el informe de marca.

## Muestras del 4 de diciembre y decisiones de interfaz que permiten probar

La carpeta facilitada para el dossier contiene la propuesta y los borradores. La siguiente evidencia proviene del correo posterior y se conserva como descripción estructural, con los archivos originales en el hilo. [Archivos modelo para plataforma](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e)

| Muestra | Qué se pudo leer | Implicación para el wireframe |
|---|---|---|
| Tarifa de octubre de 2026, PDF | Dos páginas. El extractor de texto del correo devolvió únicamente marcadores de imagen. Lectura visual pendiente. | Prever entrada visual, previsualización por página, OCR e incidencias de lectura. |
| Tarifa de 2027, PDF de proveedor | Once páginas. Vista de extracción parcial con referencias, EAN, descripciones, columna de imagen, mínimos y condiciones de transporte y descuentos. Texto comercial en español, portugués e inglés en los fragmentos. | Separar filas de producto, imágenes y condiciones del catálogo. Conservar referencia de página y tener en cuenta contenido multilingüe. |
| Tarifa de 2027, XLSX | Una hoja de productos. Encabezados de familia, referencia, descripción, origen, comentarios, EAN, peso, unidad mínima, precio y neto de asociados. También aparece una fila auxiliar. | Revisar detección de encabezado, asociación de columnas, filas auxiliares, procedencia de cada campo y significado de precios. Tratar EAN y referencias como identificadores. |
| Tarifa de 2027, XLSM | Presencia y tipo confirmados en el correo. El conector de correo identifica este adjunto como formato sin lectura. | Considerar tratamiento de hoja con macros como entrada de solo datos tras validación del formato. |

**Cobertura actual del corpus.** Las muestras sostienen tres casos del wireframe: hoja con datos comerciales, PDF con tablas y condiciones, y PDF visual. El caso Excel más fotografías o catálogo por separado forma parte del briefing. Quedan por ver su ejecución sobre un par real, las plantillas completas de cada vertical y una muestra representativa de «disponibles» de vivero.

## Líneas cercanas que conviene identificar por su nombre

| Línea | Usuario y objetivo | Fuentes para ubicarla |
|---|---|---|
| Portal B2B de Jardinarium | La central prepara datos y los gardens cursan pedidos profesionales a partir de catálogos de proveedores y disponibles de vivero. | Briefing actual, propuesta GD-JAR-01 V1, export Stitch y [correo de muestras](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e). |
| Click & Collect, ModuPlant y webs de gardens | El visitante encuentra, selecciona y solicita recogida en un centro. El garden confirma y prepara la recogida. Incluye referencias de fichas, filtros, contenidos y presentación. | [Mapa visual](https://drive.google.com/file/d/1dCrp_rE_OPOB9KdF_MKshl0vx0rbHDQM/view), [demos del 12/11](https://mail.google.com/mail/u/0/#all/1a1cf35541963189), [maqueta local de Berroa](../README.md) y [recorrido Click & Collect](../PROBAR-CLICK-COLLECT.md). |
| Brote Studio, HerbaQuiz y Mailjet | Edición y publicación web, asistencia al visitante y plantillas de correo basadas en artículos del blog. | [Mapa visual](https://drive.google.com/file/d/1dCrp_rE_OPOB9KdF_MKshl0vx0rbHDQM/view) y [prioridades del 18/11](https://mail.google.com/mail/u/0/#all/1a1edc8c8d71a510). |
| Stock Eiviplant | Stock de un garden, procedencias, reservas internas y recepción de albaranes. Consta como iniciativa de Eiviplant y sirve como contexto sectorial. | [Recopilar información del proyecto](https://chatgpt.com/c/6b0eb44f-6c14-83ed-b6ae-74f2c781ff26). |

## Fuentes

- **Briefing del 4 de diciembre** · Mensaje del encargo, conversación «Define Jardinarium platform context». Fuente para alcance, perfiles iniciales, verticales, pedido y necesidad de normalización.
- **Chats leídos** · [Investigación de IA del 30/11](https://chatgpt.com/c/6b0d3a5c-a970-83ed-93cf-44776741e9f7), [prompt de Stitch del 01/12](https://chatgpt.com/c/6b0e9dd5-6e4c-83ed-b199-b63bfe2680f3), [contexto de Stock Eiviplant](https://chatgpt.com/c/6b0eb44f-6c14-83ed-b6ae-74f2c781ff26) y chat Codex «Replica la home de Berroa Garden» del proyecto local, ID `01a20a5c-043f-7e63-8843-2895db59b387`.
- **Seguimiento interno** · Zerion «Gestión Comercial», tarea #1092 «Cerrar el siguiente paso con Jardinarium», con actualización del 3/12. Tarea general #1118 «PRIORIDAD · Colaboraciones en marcha: Jardinarium, AFEB y Naturaal». Los enlaces de correo de la cronología permiten contrastar las reuniones desde la cuenta con acceso.
- **Archivos** · [Mapa visual de 26/11](https://drive.google.com/file/d/1dCrp_rE_OPOB9KdF_MKshl0vx0rbHDQM/view), [comparativa interna de costes del 26–30/11](https://docs.google.com/document/d/1BgdIChCaBQRVhpevFM4euJTCZ37H3_5UWUWOHOwP7r0/edit), [PDF de la propuesta del 1/12](../../../jardinarium/catalogo2b2-contexto.pdf) y [exportación local de Stitch](../../../jardinarium/jardinarium_b2b_platform_redesign/). Las tarifas enlazadas requieren acceso al hilo original de Gmail.
