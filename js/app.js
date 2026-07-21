/* ==========================================================================
   app.js — WarnGen AR
   Lógica principal: mapas base, capas (departamentos/provincias/localidades),
   herramienta de dibujo de polígonos de alerta, panel lateral editable,
   mini-mapa de "vista regional" y exportación a PNG.
   ========================================================================== */

/* --------------------------------------------------------------------- */
/* Constantes                                                             */
/* --------------------------------------------------------------------- */

const ARG_CENTER = [-38.4, -63.6];
const ARG_ZOOM = 4;

const PROV_ABBR = {
  "Buenos Aires": "BA", "Ciudad Autónoma de Buenos Aires": "CABA",
  "Catamarca": "CAT", "Chaco": "CHA", "Chubut": "CHU", "Córdoba": "CBA",
  "Corrientes": "CTES", "Entre Ríos": "ER", "Formosa": "FSA",
  "Jujuy": "JUY", "La Pampa": "LP", "La Rioja": "LR", "Mendoza": "MZA",
  "Misiones": "MNES", "Neuquén": "NQN", "Río Negro": "RN", "Salta": "SAL",
  "San Juan": "SJ", "San Luis": "SL", "Santa Cruz": "SC", "Santa Fe": "SF",
  "Santiago del Estero": "SDE", "Tucumán": "TUC",
  "Tierra del Fuego, Antártida e Islas del Atlántico Sur": "TDF"
};

const BASEMAPS = {
  beige: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap, &copy; CARTO",
    maxZoom: 19,
    cssClass: "basemap-beige"
  },
  black: {
    url: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap, &copy; CARTO",
    maxZoom: 19,
    cssClass: "basemap-black"
  },
  white: {
    url: "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap, &copy; CARTO",
    maxZoom: 19,
    cssClass: "basemap-white"
  },
  relief: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri, USGS, NOAA",
    maxZoom: 13,
    cssClass: "basemap-relief"
  },
  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
    cssClass: "basemap-osm"
  }
};

/* --------------------------------------------------------------------- */
/* Estado global                                                          */
/* --------------------------------------------------------------------- */

const State = {
  map: null,
  miniMap: null,
  baseLayer: null,
  deptLayer: null,
  provLayer: null,
  provLayerMini: null,
  locLayerGroup: null,
  currentBaseKey: "beige",
  currentWarningType: getWarningTypeById("tornado_warning"),
  drawing: false,
  drawVertices: [],      // L.LatLng[]
  drawMarkers: [],       // L.CircleMarker[]
  drawPreviewLine: null, // L.Polyline
  warningPolygon: null,  // L.Polygon final
  warningPolygonMini: null,
  affectedDepartments: [],
};

/* --------------------------------------------------------------------- */
/* Inicialización                                                         */
/* --------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", async () => {
  buildWarningTypeSelect();
  initMainMap();
  initMiniMap();
  bindUI();
  setDefaultValidUntil();
  populateSidebarForType(State.currentWarningType, true);

  try {
    await loadGeoData();
    renderDepartamentos();
    renderProvincias();
    renderProvinciasMini();
    renderLocalidades();
  } catch (e) {
    console.error("Error cargando datos geográficos", e);
  }
});

/* --------------------------------------------------------------------- */
/* Selección de tipo de alerta                                            */
/* --------------------------------------------------------------------- */

function buildWarningTypeSelect() {
  const sel = document.getElementById("warningType");
  sel.innerHTML = "";
  WARNING_TYPES.forEach(w => {
    const opt = document.createElement("option");
    opt.value = w.id;
    opt.textContent = w.nombre;
    sel.appendChild(opt);
  });
  sel.value = State.currentWarningType.id;
}

function onWarningTypeChange() {
  const sel = document.getElementById("warningType");
  const type = getWarningTypeById(sel.value);
  State.currentWarningType = type;

  document.getElementById("tplTitle").textContent = type.nombre;
  populateSidebarForType(type, true);
  recolorWarningPolygon();
}

/* --------------------------------------------------------------------- */
/* Panel lateral: amenazas / exposición                                   */
/* --------------------------------------------------------------------- */

function populateSidebarForType(type, resetAll) {
  const threatList = document.getElementById("threatList");
  const exposureList = document.getElementById("exposureList");

  if (resetAll) {
    threatList.innerHTML = "";
    exposureList.innerHTML = "";
    type.threats.forEach(t => addThreatRow(t.icon, t.title, t.subtitle));
    type.exposures.forEach(e => addExposureRow(e.icon, e.label, e.value));
  }
}

function addThreatRow(icon, title, subtitle) {
  const tpl = document.getElementById("threatRowTpl");
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.dataset.icon = icon;
  node.querySelector(".threat-icon").innerHTML = getIconSvg(icon);
  node.querySelector(".threat-title").textContent = title;
  node.querySelector(".threat-subtitle").textContent = subtitle;
  node.querySelector(".row-remove").addEventListener("click", () => node.remove());
  document.getElementById("threatList").appendChild(node);
}

function addExposureRow(icon, label, value) {
  const tpl = document.getElementById("exposureRowTpl");
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.dataset.icon = icon;
  node.querySelector(".exposure-icon").innerHTML = getIconSvg(icon);
  node.querySelector(".exposure-label").textContent = label;
  node.querySelector(".exposure-value").textContent = value;
  node.querySelector(".row-remove").addEventListener("click", () => node.remove());
  document.getElementById("exposureList").appendChild(node);
}

function setDefaultValidUntil() {
  const now = new Date();
  const later = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  document.getElementById("validUntilText").textContent = formatValidUntil(later);
}

function formatValidUntil(d) {
  const dias = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const hh = String(d.getHours()).padStart(2,"0");
  const mm = String(d.getMinutes()).padStart(2,"0");
  return `${hh}:${mm} hs. — ${dias[d.getDay()]} ${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`;
}

/* --------------------------------------------------------------------- */
/* Mapa principal                                                         */
/* --------------------------------------------------------------------- */

function initMainMap() {
  State.map = L.map("map", {
    center: ARG_CENTER,
    zoom: ARG_ZOOM,
    zoomControl: true,
    doubleClickZoom: false,
    attributionControl: true,
    worldCopyJump: false,
    minZoom: 3,
    maxZoom: 19,
    // Fuerza el renderer Canvas (en vez de SVG) para todas las capas vectoriales.
    // html2canvas no captura correctamente el SVG que Leaflet posiciona con
    // "transform: translate3d(...)"; con Canvas la exportación PNG sí incluye
    // los polígonos, límites de departamentos/provincias, etc.
    preferCanvas: true
  });

  setBaseLayer("beige");

  State.deptLayer = L.layerGroup().addTo(State.map);
  State.provLayer = L.layerGroup().addTo(State.map);
  State.locLayerGroup = L.layerGroup().addTo(State.map);

  State.map.on("click", onMapClickForDrawing);
  State.map.on("dblclick", onMapDoubleClickFinish);
}

function setBaseLayer(key) {
  const cfg = BASEMAPS[key];
  if (!cfg) return;

  if (State.baseLayer) {
    State.map.removeLayer(State.baseLayer);
  }
  State.baseLayer = L.tileLayer(cfg.url, {
    attribution: cfg.attribution,
    maxZoom: cfg.maxZoom,
    crossOrigin: true,
    subdomains: ["a", "b", "c", "d"]
  });
  State.baseLayer.addTo(State.map);
  State.baseLayer.bringToBack();

  const template = document.getElementById("template");
  Object.values(BASEMAPS).forEach(b => template.classList.remove(b.cssClass));
  template.classList.add(cfg.cssClass);

  State.currentBaseKey = key;
}

/* --------------------------------------------------------------------- */
/* Departamentos / Provincias / Localidades                              */
/* --------------------------------------------------------------------- */

function renderDepartamentos() {
  State.deptLayer.clearLayers();
  const layer = L.geoJSON(GeoData.departamentos, {
    style: () => ({
      color: "#8a7a52",
      weight: 1,
      opacity: 0.85,
      fillOpacity: 0
    })
  });
  layer.addTo(State.deptLayer);
}

function renderProvincias() {
  State.provLayer.clearLayers();
  const layer = L.geoJSON(GeoData.provincias, {
    style: () => ({
      color: "#3a3a3a",
      weight: 2,
      dashArray: "6,4",
      opacity: 0.8,
      fillOpacity: 0
    })
  });
  layer.addTo(State.provLayer);
}

function renderProvinciasMini() {
  if (!State.provLayerMini) {
    State.provLayerMini = L.layerGroup().addTo(State.miniMap);
  }
  State.provLayerMini.clearLayers();
  const layer = L.geoJSON(GeoData.provincias, {
    style: () => ({
      color: "#334",
      weight: 1,
      fillColor: "#dfe9f0",
      fillOpacity: 1
    })
  });
  layer.addTo(State.provLayerMini);
}

function renderLocalidades() {
  State.locLayerGroup.clearLayers();
  GeoData.localidades.forEach(loc => {
    const marker = L.marker([loc.lat, loc.lon], {
      icon: L.divIcon({
        className: "",
        html: `<div class="loc-dot"></div>`,
        iconSize: [5, 5],
        iconAnchor: [2, 2]
      }),
      interactive: false
    });
    const label = L.marker([loc.lat, loc.lon], {
      icon: L.divIcon({
        className: "",
        html: `<div class="loc-label" style="transform:translate(6px,-8px);">${loc.nombre}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      }),
      interactive: false
    });
    marker.addTo(State.locLayerGroup);
    label.addTo(State.locLayerGroup);
  });
}

/* --------------------------------------------------------------------- */
/* Mini-mapa (vista regional)                                             */
/* --------------------------------------------------------------------- */

function initMiniMap() {
  State.miniMap = L.map("miniMap", {
    zoomControl: false,
    attributionControl: false,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    touchZoom: false,
    fadeAnimation: false,
    preferCanvas: true
  });
  State.miniMap.setView(ARG_CENTER, 3);
}

function updateMiniMapView(centerLatLng) {
  // Ventana regional fija (similar a los templates NWS): ancho ~9° de longitud, alto ~7° de latitud
  const dLon = 4.5, dLat = 3.5;
  const bounds = L.latLngBounds(
    [centerLatLng.lat - dLat, centerLatLng.lng - dLon],
    [centerLatLng.lat + dLat, centerLatLng.lng + dLon]
  );
  State.miniMap.fitBounds(bounds, { animate: false });
  refreshMiniMapProvinceLabels(bounds);
}

let miniMapLabelLayer = null;
function refreshMiniMapProvinceLabels(bounds) {
  if (miniMapLabelLayer) {
    State.miniMap.removeLayer(miniMapLabelLayer);
  }
  miniMapLabelLayer = L.layerGroup().addTo(State.miniMap);

  if (!GeoData.provincias) return;

  GeoData.provincias.features.forEach(f => {
    try {
      const centroid = turf.centerOfMass(f).geometry.coordinates; // [lon, lat]
      const ll = L.latLng(centroid[1], centroid[0]);
      if (bounds.contains(ll)) {
        const name = f.properties.provincia_nombre || f.properties.nombre || "";
        const abbr = PROV_ABBR[name] || name.slice(0, 3).toUpperCase();
        const marker = L.marker(ll, {
          icon: L.divIcon({
            className: "",
            html: `<div class="loc-label" style="font-size:11px;">${abbr}</div>`,
            iconSize: [0, 0]
          }),
          interactive: false
        });
        marker.addTo(miniMapLabelLayer);
      }
    } catch (e) { /* geometría no soportada por turf, ignorar */ }
  });
}

/* --------------------------------------------------------------------- */
/* Herramienta de dibujo de polígonos                                     */
/* --------------------------------------------------------------------- */

function bindUI() {
  document.getElementById("warningType").addEventListener("change", onWarningTypeChange);
  document.getElementById("baseMapSelect").addEventListener("change", (e) => setBaseLayer(e.target.value));

  document.getElementById("toggleDepartamentos").addEventListener("change", (e) => {
    toggleLayerGroup(State.deptLayer, e.target.checked);
  });
  document.getElementById("toggleLocalidades").addEventListener("change", (e) => {
    toggleLayerGroup(State.locLayerGroup, e.target.checked);
  });
  document.getElementById("toggleProvincias").addEventListener("change", (e) => {
    toggleLayerGroup(State.provLayer, e.target.checked);
  });

  document.getElementById("btnDraw").addEventListener("click", startDrawing);
  document.getElementById("btnFinish").addEventListener("click", finishDrawing);
  document.getElementById("btnUndo").addEventListener("click", undoLastVertex);
  document.getElementById("btnClear").addEventListener("click", clearDrawing);

  document.getElementById("btnAddThreat").addEventListener("click", () => addThreatRow("info", "AMENAZA", "Descripción"));
  document.getElementById("btnAddExposure").addEventListener("click", () => addExposureRow("population", "Categoría", "0"));

  document.getElementById("btnExport").addEventListener("click", exportToPNG);
}

function toggleLayerGroup(group, visible) {
  if (!group) return;
  if (visible) {
    if (!State.map.hasLayer(group)) State.map.addLayer(group);
  } else {
    if (State.map.hasLayer(group)) State.map.removeLayer(group);
  }
}

function startDrawing() {
  clearDrawing();
  State.drawing = true;
  document.getElementById("map").parentElement.classList.add("map-drawing");
  document.getElementById("btnDraw").disabled = true;
  document.getElementById("btnFinish").disabled = false;
  document.getElementById("btnUndo").disabled = false;
  document.getElementById("btnClear").disabled = false;
}

function onMapClickForDrawing(e) {
  if (!State.drawing) return;
  addVertex(e.latlng);
}

function onMapDoubleClickFinish() {
  if (!State.drawing) return;
  finishDrawing();
}

function addVertex(latlng) {
  State.drawVertices.push(latlng);
  const marker = L.circleMarker(latlng, {
    radius: 5,
    className: "warning-poly-vertex",
    color: "#000",
    weight: 2,
    fillColor: "#fff",
    fillOpacity: 1
  }).addTo(State.map);
  State.drawMarkers.push(marker);
  updatePreviewLine();
}

function updatePreviewLine() {
  if (State.drawPreviewLine) {
    State.map.removeLayer(State.drawPreviewLine);
    State.drawPreviewLine = null;
  }
  if (State.drawVertices.length > 1) {
    State.drawPreviewLine = L.polyline(State.drawVertices, {
      color: State.currentWarningType.color,
      weight: 2,
      dashArray: "4,4"
    }).addTo(State.map);
  }
}

function undoLastVertex() {
  if (State.drawVertices.length === 0) return;
  State.drawVertices.pop();
  const m = State.drawMarkers.pop();
  if (m) State.map.removeLayer(m);
  updatePreviewLine();
}

function clearDrawing() {
  State.drawing = false;
  document.getElementById("map").parentElement.classList.remove("map-drawing");
  document.getElementById("btnDraw").disabled = false;
  document.getElementById("btnFinish").disabled = true;
  document.getElementById("btnUndo").disabled = true;
  document.getElementById("btnClear").disabled = true;

  State.drawVertices = [];
  State.drawMarkers.forEach(m => State.map.removeLayer(m));
  State.drawMarkers = [];
  if (State.drawPreviewLine) { State.map.removeLayer(State.drawPreviewLine); State.drawPreviewLine = null; }

  if (State.warningPolygon) { State.map.removeLayer(State.warningPolygon); State.warningPolygon = null; }
  if (State.warningPolygonMini) { State.miniMap.removeLayer(State.warningPolygonMini); State.warningPolygonMini = null; }

  State.affectedDepartments = [];
  document.getElementById("affectedText").textContent = "— dibuje un polígono —";
}

function finishDrawing() {
  if (State.drawVertices.length < 3) {
    alert("Se necesitan al menos 3 puntos para cerrar el polígono.");
    return;
  }

  const latlngs = State.drawVertices.slice();

  State.drawing = false;
  document.getElementById("map").parentElement.classList.remove("map-drawing");
  document.getElementById("btnDraw").disabled = false;
  document.getElementById("btnFinish").disabled = true;
  document.getElementById("btnUndo").disabled = true;

  State.drawMarkers.forEach(m => State.map.removeLayer(m));
  State.drawMarkers = [];
  if (State.drawPreviewLine) { State.map.removeLayer(State.drawPreviewLine); State.drawPreviewLine = null; }

  if (State.warningPolygon) State.map.removeLayer(State.warningPolygon);

  State.warningPolygon = L.polygon(latlngs, buildPolygonStyle()).addTo(State.map);
  State.drawVertices = latlngs;

  // Mini mapa
  if (State.warningPolygonMini) State.miniMap.removeLayer(State.warningPolygonMini);
  State.warningPolygonMini = L.polygon(latlngs, buildPolygonStyle(true)).addTo(State.miniMap);

  const center = State.warningPolygon.getBounds().getCenter();
  updateMiniMapView(center);

  updateAffectedInfo(latlngs);
}

function buildPolygonStyle(mini) {
  const c = State.currentWarningType.color;
  return {
    color: "#111111",
    weight: mini ? 1 : 3,
    fillColor: c,
    fillOpacity: mini ? 0.85 : 0.35,
    opacity: 1
  };
}

function recolorWarningPolygon() {
  if (State.warningPolygon) {
    State.warningPolygon.setStyle(buildPolygonStyle());
  }
  if (State.warningPolygonMini) {
    State.warningPolygonMini.setStyle(buildPolygonStyle(true));
  }
  if (State.drawPreviewLine) {
    State.drawPreviewLine.setStyle({ color: State.currentWarningType.color });
  }
}

/* --------------------------------------------------------------------- */
/* Información de departamentos afectados                                */
/* --------------------------------------------------------------------- */

function updateAffectedInfo(latlngs) {
  if (!GeoData.loaded) {
    document.getElementById("affectedText").textContent = "Cargando datos geográficos…";
    return;
  }
  const depts = findIntersectingDepartments(latlngs);
  State.affectedDepartments = depts;

  if (depts.length === 0) {
    document.getElementById("affectedText").textContent = "Sin departamentos identificados en el área.";
  } else {
    const names = depts.map(f => `${f.properties.nombre} (${f.properties.provincia.nombre})`);
    document.getElementById("affectedText").textContent = names.join(" · ");
  }

  // Actualiza automáticamente el primer campo de exposición "Población" si existe
  const est = estimateExposure(depts);
  const firstPopRow = document.querySelector('#exposureList .exposure-row[data-icon="population"] .exposure-value');
  if (firstPopRow) {
    firstPopRow.textContent = est.toLocaleString("es-AR");
  }
}

/* --------------------------------------------------------------------- */
/* Exportación a PNG                                                      */
/* --------------------------------------------------------------------- */

async function exportToPNG() {
  const btn = document.getElementById("btnExport");
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Generando…";

  try {
    // Esperar a que los tiles terminen de cargar
    await waitTilesIdle(State.map);
    await waitTilesIdle(State.miniMap);
    await new Promise(r => setTimeout(r, 250));

    const node = document.getElementById("template");
    const canvas = await html2canvas(node, {
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#1c2733",
      scale: 2,
      logging: false
    });

    const link = document.createElement("a");
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    link.download = `warngen_${State.currentWarningType.corto}_${ts}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error(err);
    alert("Ocurrió un error al exportar la imagen. Revise la consola para más detalles.");
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

function waitTilesIdle(map) {
  return new Promise(resolve => {
    let pending = 0;
    let settled = false;

    const layers = [];
    map.eachLayer(l => { if (l instanceof L.TileLayer) layers.push(l); });

    if (layers.length === 0) { resolve(); return; }

    const timeout = setTimeout(() => { if (!settled) { settled = true; resolve(); } }, 4000);

    layers.forEach(layer => {
      if (layer._loading) {
        pending++;
        layer.once("load", () => {
          pending--;
          if (pending <= 0 && !settled) { settled = true; clearTimeout(timeout); resolve(); }
        });
      }
    });

    if (pending === 0) { settled = true; clearTimeout(timeout); resolve(); }
  });
}

/* --------------------------------------------------------------------- */
/* Exposición para depuración / testing (no afecta la funcionalidad)      */
/* --------------------------------------------------------------------- */
window.State = State;
window.startDrawing = startDrawing;
window.addVertex = addVertex;
window.finishDrawing = finishDrawing;
window.waitTilesIdle = waitTilesIdle;
