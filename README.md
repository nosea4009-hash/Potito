# Potito — WarnGen AR

Generador de gráficos de alertas meteorológicas (estilo SPC/NWS "WarnGen") adaptado a Argentina, 100% en el navegador (HTML/CSS/JS, sin backend).

## Uso

Al ser una app estática, se puede abrir directamente `index.html` en el navegador, o servirla con cualquier servidor HTTP simple (recomendado, para que `fetch()` de los datos geográficos funcione sin problemas de CORS con `file://`):

```bash
cd Potito
python3 -m http.server 8080
# abrir http://localhost:8080/
```

## Funcionalidad

- **Tipos de alerta**: Advertencia/Vigilancia de Tornado, Tormenta Severa, Crecida Súbita, Inundación, Tormenta Invernal, Viento Fuerte, Calor/Frío extremo, etc. Cada tipo trae su color oficial (paleta NWS), ícono y textos de amenaza/exposición por defecto, todo editable.
- **Mapas base intercambiables**:
  - Cartopy Beige (estilo CARTO Voyager sin etiquetas, con rutas y departamentos superpuestos)
  - Carto Black / Carto White
  - Relieve topográfico (Esri Shaded Relief)
  - OpenStreetMap
- **Capas superpuestas**: límites de departamentos (fuente: `departamentos.geojson`, IGN), límites provinciales, localidades (fuente/tipografía Tahoma, negro con contorno blanco), todas con visibilidad conmutable.
- **Dibujo de polígonos de alerta**: clic para agregar vértices, doble clic o botón "Finalizar" para cerrar el polígono. El polígono se colorea según el tipo de alerta seleccionado.
- **Cálculo automático de departamentos afectados**: al cerrar el polígono, se calcula la intersección con `departamentos.geojson` (vía Turf.js) y se listan en el panel lateral.
- **Plantilla de exportación**: réplica del formato WarnGen (barra de título, panel lateral con "Válido Hasta", "Información de Amenaza", "Exposición Potencial", "Departamentos Afectados", mini-mapa de "vista regional" abajo a la izquierda, y pie con marca de agua + insignias), en español y totalmente editable (textos `contenteditable`).
- **Exportación a PNG**: botón "Exportar PNG" que usa `html2canvas` para generar la imagen final idéntica a la plantilla en pantalla.

## Datos

- `departamentos.geojson`: geometría completa (IGN) de departamentos/partidos/comunas de Argentina.
- `data/departamentos.min.geojson`: versión simplificada (mapshaper, Douglas-Peucker 8%) para uso en el navegador.
- `data/provincias.min.geojson`: límites provinciales disueltos a partir de los departamentos.
- `data/localidades.json`: listado de localidades principales con coordenadas, usado para las etiquetas en el mapa.

## Estructura

```
index.html          Plantilla + estructura de la app
css/style.css        Estilos (toolbar + plantilla exportable)
js/warningTypes.js   Catálogo de tipos de alerta (color, íconos, textos)
js/icons.js          Íconos SVG en línea (pictogramas)
js/geo.js            Carga de datos geográficos + utilidades espaciales (Turf.js)
js/app.js            Lógica principal: mapas, dibujo, exportación
data/                GeoJSON simplificado + localidades
```
