# Cartelería · prototipo web

## Ver en local

Ejecuta `npm run dev` desde la carpeta de Jardinarium y abre [Cartelería](http://localhost:5173/carteleria/) o su [mapa de decisiones](http://localhost:5173/carteleria/flujo.html).

Para servir solo el prototipo, ejecuta este comando desde `carteleria/` y abre [la app](http://127.0.0.1:4185/).

```sh
python3 -m http.server 4185 --bind 127.0.0.1
```

## Desplegar en Vercel

Desde la carpeta de Jardinarium, ejecuta este comando para crear una vista previa de Cartelería en Vercel.

```sh
npx vercel deploy --cwd carteleria
```

Si importas el repositorio en Vercel, selecciona `carteleria` como **Root Directory**. Su `vercel.json` configura el sitio estático, sin instalación de paquetes ni compilación. La app queda en `/` y el mapa en `/flujo.html`.

Los diseños y las descargas registradas se guardan por navegador y dirección. La vista de Vercel empieza con su propio espacio de trabajo.

La interfaz sigue el fondo cálido, títulos serif, verdes, paneles y logo observados en [Mi Garden](https://garden.greendigital.es/) y [Green Digital](https://greendigital.es/). La guía de producto sigue el plan Cartelería v1.2 de la carpeta de fuentes.

## Recorridos para la revisión

- **Señalética básica:** lugar, tamaño, seleccionar por ejemplo Interior y Macetas, continuar sin desplegar Avanzado, seguir con iconos y estilos por defecto, elegir un pack y descargar el PDF. Las flechas no son requisito.
- **Dirección puntual:** desde Secciones, abrir Avanzado, añadir una flecha, elegir sección y dirección, verla a tamaño grande y añadir. Sale como una pieza independiente.
- **Uso recurrente:** elegir una ficha de planta de ejemplo, ajustar precio y preparar el cartel. Preparar una promoción y duplicarla desde Packs y campañas para cambiar los datos. Taller permite anuncio o inscripción, Reseñas y HerbaQuiz piden enlace. Los QR llevan a la URL confirmada por quien crea el cartel.
- **Promoción en directo:** escribe el título y, si procede, el texto, el precio y las fechas. Prueba «Rellenar con un ejemplo» para ver una promoción de lavanda con ilustración y precio. La vista usa la marca configurada. Las tarjetas muestran proporciones y medidas, con formatos de papel y de pantalla separados.
- **Salida y recuperación:** PDF de las piezas seleccionadas al tamaño indicado, PNG de la pieza visible y correo de presupuesto con el PDF adjunto. Los formatos digitales generan PNG a los píxeles elegidos. Puedes empezar otro cartel desde el diálogo de la app y volver al anterior en Mis diseños. Se conserva la colección de borradores y el historial de descargas en este navegador.

## Código y límites de la prueba

- `data.js` contiene fichas de muestra, secciones, validación de formatos, reglas de propuesta y composición de packs.
- `views.js` define cada pantalla. `app.js` coordina cambios, reglas al avanzar, guardado y exportaciones.
- `poster.js` compone en canvas para que pantalla, PNG y PDF partan del mismo dibujo. `output.js` empaqueta las descargas. El PDF de prototipo usa una imagen por página con un máximo de 3600 píxeles en el lado mayor. El tamaño de página es físico, pero calidad de gran formato, color, marcas de corte y soportes requieren pruebas de imprenta y un exportador de producción.
- `storage.js` usa almacenamiento del navegador. Se guarda la última revisión de cada diseño y se registra su versión en el historial de descargas. Los datos de este prototipo no se comparten entre ordenadores ni con el prototipo anterior.
- `assets` reutiliza el logo local, ilustraciones originales de la demo, tres fotografías generadas de secciones de la v4 y Crimson Text (OFL). `vendor` conserva jsPDF 4.2.1 y el paquete de navegador de node-qrcode 1.5.4, ambos del prototipo anterior, con sus licencias.

Producción requiere integrar permisos, marca y centro de Mi Garden, base de plantas revisada, catálogo, eventos y quiz. Hacen falta historial recuperable por versión, cola de exportación, lote de plantas, imposición y un flujo de imprenta con seguimiento. Los recorridos de taller/quiz usan datos escritos manualmente. El envío del borrador de impresión lo hace quien lo abre en su cliente de correo.

## Orden que propone este prototipo para Pablo

1. Crear la primera pieza desde una planta real, con datos y marca compartidos. Guardar con permisos, revisar precio, descargar y validar en papel.
2. Verificar el recorrido de caja con alguien que no conozca la herramienta. Observar si puede crear, corregir y descargar el cartel sin asistencia. Medir tiempo y dónde se detiene.
3. Pasar señalética a servidor con el camino corto de identificación y las direcciones como rama opcional. Probar dos marcas, distancias y formatos reales. Completar reutilización de promociones, talleres y lotes.
