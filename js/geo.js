/* ==========================================================================
   geo.js
   Carga de datos geográficos (departamentos, provincias, localidades) y
   utilidades espaciales (intersección polígono de alerta / departamentos).
   ========================================================================== */

const GeoData = {
  departamentos: null,   // FeatureCollection (simplificado)
  provincias: null,      // FeatureCollection (disuelto por provincia)
  localidades: null,     // Array [{nombre, lat, lon, prov}]
  loaded: false
};

async function loadGeoData() {
  const [deptRes, provRes, locRes] = await Promise.all([
    fetch("data/departamentos.min.geojson"),
    fetch("data/provincias.min.geojson"),
    fetch("data/localidades.json")
  ]);
  GeoData.departamentos = await deptRes.json();
  GeoData.provincias = await provRes.json();
  GeoData.localidades = await locRes.json();
  GeoData.loaded = true;
  return GeoData;
}

/**
 * Dado un polígono dibujado (array de [lat,lng] de Leaflet) devuelve la lista
 * de features de departamentos que intersectan dicho polígono, junto con el
 * departamento donde cae el centroide (para "amenaza principal").
 */
function findIntersectingDepartments(latlngs) {
  if (!GeoData.departamentos || !latlngs || latlngs.length < 3) return [];

  // Turf espera [lng, lat]
  const ring = latlngs.map(p => [p.lng, p.lat]);
  // cerrar anillo
  const first = ring[0], last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push(first);

  let warnPoly;
  try {
    warnPoly = turf.polygon([ring]);
  } catch (e) {
    console.warn("Polígono inválido para turf", e);
    return [];
  }

  const results = [];
  for (const feat of GeoData.departamentos.features) {
    try {
      let intersects = false;
      if (feat.geometry.type === "Polygon" || feat.geometry.type === "MultiPolygon") {
        intersects = turf.booleanIntersects(warnPoly, feat);
      }
      if (intersects) {
        results.push(feat);
      }
    } catch (e) {
      // geometrías inválidas: ignorar silenciosamente
    }
  }
  return results;
}

/**
 * Devuelve las localidades (del array GeoData.localidades) cuyo punto cae
 * dentro del polígono de alerta.
 */
function findLocalidadesInPolygon(latlngs) {
  if (!GeoData.localidades || !latlngs || latlngs.length < 3) return [];
  const ring = latlngs.map(p => [p.lng, p.lat]);
  const first = ring[0], last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push(first);

  let warnPoly;
  try {
    warnPoly = turf.polygon([ring]);
  } catch (e) {
    return [];
  }

  return GeoData.localidades.filter(loc => {
    const pt = turf.point([loc.lon, loc.lat]);
    try {
      return turf.booleanPointInPolygon(pt, warnPoly);
    } catch (e) {
      return false;
    }
  });
}

/**
 * Estimación grosera de "población potencialmente expuesta" en base a la
 * cantidad y tipo (categoria) de departamentos afectados. No son datos
 * censales reales -- sirven como valor por defecto editable.
 */
function estimateExposure(deptFeatures) {
  let score = 0;
  for (const f of deptFeatures) {
    const cat = (f.properties.nombre_completo || "").toLowerCase();
    if (cat.includes("comuna")) score += 45000;
    else if (cat.includes("partido")) score += 60000;
    else score += 18000;
  }
  return score;
}
