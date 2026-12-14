# Grupo Jardinarium · prototipo de la central

Desde la raíz del repositorio, sirve los archivos con Python 3:

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

| Vista | URL |
| --- | --- |
| Nueva propuesta | http://localhost:5173/cornella/ |
| Portada original | http://localhost:5173/cornella/?vista=original&pagina=inicio |
| Mapa del sitio | http://localhost:5173/cornella/?pagina=mapa-del-sitio |

En el workspace que incluye Berroa también puedes usar `npm run dev`.

La portada original de Cornellà se sirve desde `cornella/original/inicio.html` con los estilos, las fuentes y las imágenes de la captura en local. El carrusel del banner usa controles locales. Los enlaces a la web original y las subpáginas oficiales siguen apuntando a sus destinos públicos. Los servicios de WordPress de la página original requieren visitar la web oficial.

La propuesta de la central es un prototipo. Su formulario de contacto no envía datos.
