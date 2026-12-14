# Jardinarium · Alcance y mapa del próximo wireframe

Propuesta de trabajo para contrastar con Jardinarium el 10 de diciembre de 2026. La base es el encargo actual, la V1 del piloto, la instancia que se ha podido recorrer y lo que ya está dibujado en Stitch. Las decisiones operativas pendientes quedan recogidas en el [guion de validación](06-validacion-y-datos.md).

## Qué producto se está dibujando

Jardinarium recibe las tarifas, catálogos y disponibles de sus proveedores. Central prepara la versión que pueden consultar sus socios. Los gardens compran profesionalmente para sus centros y venden después al consumidor final. El portal resuelve el tramo **B2B entre garden asociado, central y proveedor**. El garden busca referencias, prepara cantidades y cursa una solicitud. Central la recibe y tramita según las condiciones acordadas.

El primer wireframe tiene dos entradas autenticadas. **Socio** concentra búsqueda y compra. **Central** concentra la preparación de catálogos y la tramitación de solicitudes. **Proveedor** es una ficha de negocio y el origen de los datos. El acceso autónomo del proveedor existe en la instancia auditada y tuvo pantallas en el primer Stitch. Queda fuera del alcance inicial propuesto en el briefing y la V1. Los nombres de secciones que ya reconoce el equipo son Brico/Deco y Planta Viva. «Tarifa garden» se conserva como término pendiente de mapear a una vertical, categoría o familia de origen. [Auditoría del portal](04-auditoria-del-portal.md) · [Propuesta GD-JAR-01 V1](02-marca-y-pdf.md).

## Recorridos que tienen que conectar

```mermaid
flowchart LR
    A["Central recibe archivos"] --> B["Elige proveedor y carga originales"]
    B --> C["Procesamiento y borrador"]
    C --> D["Revisión contra los originales"]
    D --> E["Publicación del catálogo"]
    E --> F["Socio busca y añade cantidades"]
    F --> G["Mi pedido, agrupado por proveedor"]
    G --> H["Solicitud con número de seguimiento"]
    H --> I["Central revisa y tramita"]
    I --> J["Socio consulta el estado"]
```

### Central · De un envío desordenado a una tarifa publicada

1. **Bandeja de catálogos.** Ver el proveedor, vertical, fecha de recepción, versión vigente, tareas con incidencias y acción «Nueva carga». El selector busca proveedores existentes. Si falta uno, la ficha de proveedor puede prepararse en una ruta breve.
2. **Cajetín.** Elegir proveedor, tipo de actualización y fecha del documento si consta. Adjuntar en una sola entrega el PDF con fotos, la hoja con precios, la foto de papel o los documentos complementarios. Mostrar nombres de archivos, estado y acción de retirada antes de procesar. Permitir identificar el tipo de cada pieza si aporta contexto. El botón inicia procesamiento con esos originales. El lote queda visible si se abandona la pantalla.
3. **Procesamiento.** Mostrar progreso por archivo y estado del lote. La extracción puede leer hojas y texto, aplicar OCR al escaneo y proponer campos normalizados. Una lectura parcial deja a la vista qué salió bien y qué necesita revisión. Un fallo de archivo permite sustituirlo o reintentar sin repetir datos ya incorporados.
4. **Revisión.** Tabla con filtros «Altas», «Cambios» e «Incidencias». Al elegir una fila, se abre el original en su celda, hoja o página y se compara con el valor anterior y el propuesto. Mostrar especialmente referencia, unidad, precio, equivalencias y vínculos de imagen. Una persona corrige, confirma o deja pendiente. Unidades dudosas, descuentos con interpretación incierta y referencias que colisionan requieren decisión explícita.
5. **Publicación.** Resumir altas, modificaciones, filas pendientes y versión resultante. Mostrar el efecto de publicar antes de confirmar. Las referencias pendientes conservan su versión anterior si existe. Dejar visible la decisión pendiente sobre publicación parcial y el tratamiento de bajas. Registrar quién aprobó, cuándo y qué cambió. Tras publicar, abrir la vista que recibirá el socio.

La pantalla **24** ya dibuja revisión, tabla de incidencias y confirmación de cambios. Sirve de punto de partida para los pasos 4 y 5. Hay que dibujar el cajetín y sus estados desde el paso 2, mover el circuito a Central y conectar 28 con la bandeja y el historial de versiones. [Inventario de Stitch](03-inventario-stitch.md).

### Socio · De la búsqueda al seguimiento

1. **Inicio.** Buscar por producto o referencia desde la primera vista, con accesos claros a Brico/Deco, Planta Viva y «Mis solicitudes». Indicar si el buscador está en una sección o en todas las habilitadas. Los directorios siguen disponibles para quien ya sabe con qué proveedor trabaja.
2. **Lista.** Mostrar nombre, referencia, proveedor, precio autorizado, formato y vigencia. Mantener filtros y búsqueda al volver de una ficha. Ofrecer controles de cantidad en una tabla de compra rápida. Brico/Deco puede partir de formatos por unidad, pack o caja. Planta Viva añade presentación y equivalencias que el vivero haya facilitado. 
3. **Detalle.** Foto, SKU, características, fecha del disponible y condiciones que inciden en el pedido. La cantidad muestra el formato seleccionable, la equivalencia y el subtotal. Si el proveedor solo vende una referencia en caja, el selector habla en cajas y muestra las unidades totales. Podrá indicarse un dato de disponibilidad fechado si el origen lo aporta.
4. **Mi pedido.** Una cesta con bloques por proveedor. Mostrar en cada bloque líneas, formato, cantidad, precio que ve el socio, subtotal y condiciones como pedido mínimo o porte conocido. Cuando el porte requiera revisión, mostrar el estado del importe y quién lo confirma.
5. **Revisión y envío.** Ver garden, destino de la solicitud, líneas e importes conocidos. Permitir una nota. El CTA de prueba es «Enviar solicitud a Jardinarium», coherente con la V1. El acuse incluye número de seguimiento y enlace a «Mis solicitudes». Mostrar un error de envío recuperable y una confirmación reconocible aunque se recargue la vista.
6. **Seguimiento.** Ver fecha, referencia de solicitud, proveedor o proveedores y el estado. El detalle conserva cantidades, formatos y precio que se mostró al solicitar. Una actualización de tarifa posterior puede reflejarse en catálogo y el histórico sigue mostrando lo enviado.

La propuesta V1 define **Recibida → En revisión → Tramitada**. Una bandeja de Central abre la solicitud, muestra sus bloques, permite revisar condiciones y registra la tramitación. El wireframe puede mostrar una solicitud con varios bloques, pendiente de decidir si Central recibe un expediente único o uno por proveedor. Las reglas de modificación tras el envío se decidirán con quien opera los pedidos abiertos.

## Qué pantallas mantener, adaptar y dibujar

| Bloque | Base | Trabajo necesario | Prioridad |
| --- | --- | --- | --- |
| Portada e inicio de sesión | 01–02 | Unificar idioma, identidad y destino. Dejar claramente visibles Socio y Central en el recorrido del piloto. | P0 |
| Inicio socio | 03 | Dos accesos de negocio, búsqueda, cesta y seguimiento. Usar la bienvenida real para comprobar los rótulos que reconoce el socio. | P0 |
| Descubrir Brico/Deco | 06, 07, 08, 09, 10, 11 | Unificar listado, búsqueda y filtros aplicados. 08 y 11 pueden ser estados de una tabla común. Mostrar condiciones del proveedor y unidad efectiva. | P0 |
| Descubrir Planta Viva | 12, 13, 14, 15 | Compartir patrones con Brico/Deco y añadir fecha, calibre/presentación y formato logístico cuando proceda. Contrastar la semántica del disponible. | P0 |
| Carrito, revisión y acuse | 16–17 previstos, sin HTML | Dibujar agrupación, avisos por proveedor, revisión, envío y acuse. | P0 |
| Pedidos abiertos, detalle e histórico | 18–20 previstos, sin HTML | Dibujar bandeja y detalle de seguimiento. El histórico puede ser un filtro sobre el mismo listado. Acordar cómo se definen «abierto» y «tramitado». | P0 |
| Inicio de Central | 05 | Dos bandejas accionables con sus tareas, «Catálogos por revisar» y «Solicitudes de compra». | P0 |
| Lote y cajetín de carga | Nueva vista | Selector de proveedor, originales múltiples, archivos adjuntos, progreso y reintento. Estado persistente si el operador vuelve más tarde. | P0 |
| Revisión y publicación de tarifas | 21–24 y 28 | 24 para revisión y resumen, 23 para corregir ficha, 21 y 28 para catálogo/versiones. Mover al circuito de Central y vincular cada campo a su origen. | P0 |
| Tramitación central | 29, partes de 25 | Lista y detalle con garden, líneas agrupadas, condiciones, notas y estado. Enlazar la actualización al detalle del socio. | P0 |
| Socios, proveedores y ajustes | 26, 27, 31 | Reutilizar patrones de directorio. En el recorrido inicial basta con selección de proveedor y gardens de prueba. Profundizar al definir permisos. | P1 |
| Campañas y acceso autónomo de proveedor | 30, 04 y partes de 01, 02 y 25 | Conservar como referencias para fases posteriores. El portal actual ya tiene superficies de ambas. | Posterior al piloto |

**P0** identifica el hilo necesario para probar catálogo y solicitud de extremo a extremo. Se pueden usar estados de una vista para varias filas de la tabla. El objetivo es que cada decisión tenga una interacción verificable.

## Componentes y estados compartidos

- **Navegación.** Cabecera y lateral coherentes por rol. En socio, acceso continuo a Mi pedido e histórico. En móvil, filtros en panel que conserva selección y cantidad utilizable sin que la navegación tape la acción.
- **Tabla comprable.** Cabecera estable, texto legible, cantidades editables, formato visible y total de línea. La tabla de Central añade comparación, origen, decisión por fila y acciones de lote. El detalle del producto complementa la tabla.
- **Estados de lista.** Cargando, sin resultados, sin catálogo vigente, tarifa desactualizada y error recuperable. En una búsqueda sin resultados, conservar término y filtros y permitir limpiarlos.
- **Estados de importe.** Etiquetar si es por unidad, por formato, estimado, sin porte conocido o pendiente de confirmar. Separar visualmente condiciones internas de la vista de socio. Mostrar foto de referencia o un estado neutro cuando falte.
- **Estilo.** Usar Inter como decisión de interfaz para el wireframe y verificar el uso del emblema y del verde corporativo antes del diseño final. Las tarjetas y tablas usan el mismo espaciado, tratamiento de enlaces, bordes y foco. Las diferencias entre secciones se apoyan en su nombre y contenido. [Marca y paletas](02-marca-y-pdf.md).

## Orden de trabajo para convertirlo en un prototipo navegable

1. **Enlazar el recorrido del socio** con 03, una lista de cada vertical y una ficha representativa. Diseñar 16–20 de manera que cesta, envío y estado se puedan recorrer completos.
2. **Enlazar el recorrido de Central** con 05, las dos bandejas, cajetín, procesamiento, revisión adaptada de 24 y publicación. La publicación cambia la referencia que ve el socio. En la otra dirección, su solicitud aparece en la bandeja de Central.
3. **Hacer una pasada con datos de prueba.** Una tarifa ya vigente, una actualización con precios e imágenes en archivos separados y una fila con unidad dudosa. Un pedido con dos proveedores y al menos una línea de planta en cajas. Probar también una lista vacía y un error de carga.
4. **Contrastar con el prototipo interno de Jardinarium.** Revisar lado a lado la misma carga y el mismo pedido. Identificar decisiones que ya resolvió su equipo, qué superficies pueden mantenerse y qué huecos aporta este wireframe.

El recorrido está listo para discusión cuando se puede seguir un artículo desde un original hasta su versión visible, pedirlo en su formato correcto y comprobar cómo Central y el socio ven el mismo estado. [Casos de prueba y decisiones concretas](06-validacion-y-datos.md).
