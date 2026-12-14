# Jardinarium · Datos, casos de prueba y decisiones de validación

Guion de trabajo para reproducir los recorridos del [próximo wireframe](05-proximo-wireframe.md). Identifica los datos que la interfaz necesita mostrar, las decisiones que cambian el recorrido y la evidencia que permitiría cerrarlas.

## Qué información debe viajar entre pantallas

El diseño parte de una entrega de proveedor que puede contener varios ficheros. Sus resultados son propuestas de datos revisables. Una versión publicada alimenta el catálogo y un registro de solicitud conserva lo que vio el socio al enviarla.

| Bloque | Datos a representar | Regla por confirmar |
| --- | --- | --- |
| Proveedor y entrega | Proveedor elegido, vertical o tipo de tarifa, originales asociados, fecha del documento si consta, fecha de recepción, operador y estado del lote. | Cómo se identifica una actualización frente a un primer catálogo. Qué datos son obligatorios al recibir un envío incompleto. |
| Fuente y normalización | Archivo, hoja/fila/celda o página/región. Valor original, valor propuesto, dato vigente y decisión del operador. | Qué campos pueden inferirse y dónde el sistema pide decisión expresa. Cómo se asocian imágenes de PDFs y archivos separados. |
| Identidad de referencia | Proveedor + referencia como punto de partida de la V1. Guardar EAN como identificador, nombre, marca y familia cuando consten. | Referencias reutilizadas, variantes, formato del identificador y discrepancias entre referencia y EAN. |
| Contenido de producto | Denominación comercial, descripción, fotos y características. En planta, nombre común o científico, diámetro, calibre o presentación cuando estén informados. | Campos mínimos publicables por vertical y qué atributos merecen filtro frente a detalle. |
| Tarifa | Precio visible autorizado y unidad de precio. Vigencia, moneda, impuestos, descuentos, precio interno y rappels si forman parte del origen. | Si el PVP se muestra, qué descuento puede ver el garden y cómo se obtienen neto, portes y precio efectivo. |
| Condición de compra | Unidad, caja, pack, piso o carro. Equivalencia, mínimo, incremento, pedido mínimo por proveedor y porte conocido o pendiente. | Reglas por proveedor, conversiones y redondeos. Qué condiciones impiden enviar y cuáles generan un aviso. |
| Disponible de planta | Vivero, referencia, fecha de la fuente y presentación. Cantidad aproximada y unidad solo cuando exista una fuente que las sostenga. | Qué significa «disponible», cuánto dura el dato y cómo se muestra si falta, caduca o se expresa en cajas. |
| Versión de catálogo | Referencia, cambios aprobados, filas pendientes, quién revisó, fecha de publicación y versión vigente. | Aprobación por lote o fila, publicación parcial, bajas, correcciones posteriores y reversión. |
| Solicitud de compra | Garden, identificador, fecha, bloques por proveedor, referencia y formato en cada línea, cantidad, precio mostrado, notas y estado. | Si hay un número único o uno por proveedor, reglas de edición y qué se confirma al tramitar. |

Las tarifas reales aportan referencias, EAN, descripciones, familias, imágenes, mínimos, precio, neto y condiciones de transporte. La evidencia disponible incluye un XLSX leído, un PDF de tabla parcialmente extraído, un PDF visual identificado por su extracción vacía y un XLSM que sigue pendiente de lectura. El esquema queda abierto a una muestra real con imágenes y tarifas partidas, y a un disponible de vivero. [Análisis de muestras](01-contexto-y-fuentes.md#muestras-del-4-de-diciembre-y-decisiones-de-interfaz-que-permiten-probar) · [Propuesta y campos de la V1](02-marca-y-pdf.md).

## Casos que debe poder recorrer el prototipo

Preparar ejemplos identificados como ficticios o autorizados. Para el piloto, la V1 propone tres proveedores, dos gardens y un XLSX, un PDF y un PNG. La prueba de prototipo puede apoyarse en dos referencias y escalar tras acordar la muestra final.

| Caso | Acción | Qué se debe poder comprobar |
| --- | --- | --- |
| Carga combinada | Central elige un proveedor y adjunta un XLSX de precios y un PDF de fotos. | Ambos originales quedan en el mismo lote. Se ve el estado de cada uno y qué artículo tiene una imagen asociada o pendiente. |
| PDF visual | Una página cuesta leer o tiene un precio o formato ambiguo. | Central puede localizar la región original, resolver la fila o dejarla pendiente, y ver el motivo. El socio sigue viendo la versión vigente. |
| Actualización repetida | Hay una tarifa publicada y llega otra con un alta, un cambio de precio y una referencia repetida. Se vuelve a intentar el lote tras un fallo. | Alta y cambio siguen diferenciados. Se ve la referencia duplicada y su resolución. Reintentar deja el conjunto recuperable sin volver a crear referencias. |
| Publicación | Central aprueba y confirma catálogo de ejemplo. | En el socio cambia la versión visible y se reconoce su fecha. Central puede ver quién lo publicó y qué filas quedaron pendientes. |
| No hay resultados | Un socio busca con una consulta sin coincidencias o entra en un catálogo sin versión publicada. | La pantalla explica el estado y permite retomar la búsqueda o retirar filtros. |
| Venta en múltiplos | Una planta viene en cajas de 12, 4 cajas por piso y 7 pisos por carro. La configuración de prueba solo acepta cajas. | Se pueden pedir 1 o 2 cajas y ver 12 o 24 unidades. Piso y carro aparecen como equivalencias si no son formatos comprables. La cifra de stock queda independiente. |
| Dos proveedores | El garden añade un artículo de Brico/Deco y uno de planta, con condiciones diferentes. | Se ven los bloques, subtotales y el porte conocido o pendiente. Hay un camino para revisar, modificar cantidades o volver a catálogo. |
| Solicitud y seguimiento | El garden envía una solicitud. Central la abre y la mueve de Recibida a En revisión y Tramitada. | El garden obtiene número y ve los cambios de estado. Un segundo garden no puede ver el pedido del primero. |
| Precio cambiante | Tras enviar, entra una actualización de tarifa. | El catálogo enseña el nuevo precio y el pedido anterior conserva el precio mostrado al enviarse. |

En un prototipo, cada comprobación puede representarse con una transición y un estado demostrado. En un piloto conectado, comparar también tiempo total por entrega, tiempo de revisión, filas corregidas por campo, altas o cambios aceptados y solicitudes completadas. Registrar el tiempo manual de la misma muestra para poder interpretar la mejora. La V1 prevé acordar medidas con el equipo.

## Decisiones para la sesión con Jardinarium

La reunión figura el **jueves 10 de diciembre de 2026, 14:00–15:00, hora de Madrid**. Si se muestra el prototipo interno anunciado en el correo, conviene recorrer el mismo ejemplo en ambos y registrar las diferencias con las pantallas delante. [Invitación](https://mail.google.com/mail/u/0/#all/1a23117188137ca4) · [Hilo de muestras y prototipo](https://mail.google.com/mail/u/0/#all/1a23b0753389a00e).

| Decisión | Evidencia que resuelve la duda | Afecta a |
| --- | --- | --- |
| ¿Quién carga cada tipo de catálogo y quién lo publica? | Ver una carga real con la persona de Central y precisar si algún proveedor necesita consulta o acceso en piloto. | Portada, roles, bandeja y aprobación. |
| ¿Qué significa «tarifa garden» en la estructura de negocio? | Ver un archivo de cada familia y el menú o clasificación que usa el equipo. | Arquitectura de información y filtros. |
| ¿A quién se dirige el pedido, cómo se reparten las líneas y quién confirma? | Abrir una solicitud de ejemplo, seguirla hasta el proveedor y ver qué confirmación recibe el garden. | Texto de CTA, numeración, bandejas, estados e histórico. |
| ¿Cómo operan «Pedidos abiertos» y sus portes? | Recorrer Brico/Deco y Planta Viva con una cuenta socio. Ver cuándo se edita una línea y cómo se aplican mínimos y portes. | Cesta, revisión y detalle. |
| ¿Qué precio se puede mostrar y qué descuentos aplican? | Comparar factura/tarifa de ejemplo con un precio que el garden ya pueda ver. Confirmar PVP, precio neto, impuestos y rappels. | Tabla, ficha, confianza de revisión y visibilidad por rol. |
| ¿Qué cantidad de planta puede presentarse como disponible? | Un fichero reciente con fecha y columna de cantidades si existe. Explicar cómo el vivero marca presentación y capacidad. | Fecha, unidad, texto de disponibilidad y avisos. |
| ¿Qué se publica cuando faltan datos? | Decidir un caso concreto de referencia nueva con precio dudoso y una antigua ausente de un lote. | Revisión, publicación parcial, bajas y versiones vigentes. |
| ¿Qué muestra y entorno servirán para el piloto? | Acordar ficheros autorizados, archivos combinados, PNG o foto real, aceptación de CSV/XLSM, cuentas de prueba de Central y de dos gardens y opción de la V1. | Casos que se prueban y decisión posterior de integración. |

### Orden sugerido para el recorrido conjunto

1. Ver cómo se prepara y publica hoy un disponible o tarifa en el prototipo interno.
2. Recorrer catálogo, cesta y pedido abierto con perfil socio, y revisar el mismo pedido con Central.
3. Contrastar el cajetín y la publicación propuesta contra los ficheros originales y resolver qué información es visible a cada perfil.
4. Cerrar qué pantallas entran en la primera demo, qué ejemplos se usarán y quién valida cada decisión.

La decisión técnica queda para después de ver la carga interna y comparar muestras. GD-JAR-01 V1 ofrece demo, importación en el portal existente o piloto con rediseño. Para escoger una vía hacen falta el flujo operativo, los permisos, la correspondencia con los datos WordPress y cuánto trabajo deja la revisión de cada fichero. [Alcance de la propuesta](02-marca-y-pdf.md#qué-es-el-pdf-de-entrada) · [Evidencia de la instancia](04-auditoria-del-portal.md).
