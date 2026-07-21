/* ==========================================================================
   warningTypes.js
   Catálogo de tipos de alerta (estilo SPC/NWS) traducidos al español,
   con colores oficiales (hex NWS), ícono, y contenido por defecto para
   la plantilla (amenazas + exposición).
   ========================================================================== */

const WARNING_TYPES = [
  {
    id: "tornado_warning",
    nombre: "Advertencia de Tornado",
    corto: "TOR",
    color: "#FF0000",
    colorClaro: "#e05a5a",
    icono: "tornado",
    threats: [
      { icon: "tornado", title: "TORNADO", subtitle: "Indicado por radar" },
      { icon: "hail", title: "GRANIZO", subtitle: "Posible tamaño moneda" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" },
      { icon: "school", label: "Escuelas", value: "0" },
      { icon: "hospital", label: "Hospitales", value: "0" }
    ]
  },
  {
    id: "severe_tstorm_warning",
    nombre: "Advertencia de Tormenta Severa",
    corto: "SVR",
    color: "#FFA500",
    colorClaro: "#e0a24f",
    icono: "thunderstorm",
    threats: [
      { icon: "wind", title: "VIENTO DAÑINO", subtitle: "hasta 90 km/h" },
      { icon: "hail", title: "GRANIZO", subtitle: "Posible tamaño moneda" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" },
      { icon: "school", label: "Escuelas", value: "0" }
    ]
  },
  {
    id: "severe_tstorm_watch",
    nombre: "Vigilancia de Tormenta Severa",
    corto: "SVA",
    color: "#DB7093",
    colorClaro: "#c67f96",
    icono: "thunderstorm",
    threats: [
      { icon: "wind", title: "VIENTO DAÑINO", subtitle: "Posible" },
      { icon: "hail", title: "GRANIZO GRANDE", subtitle: "Posible" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "tornado_watch",
    nombre: "Vigilancia de Tornado",
    corto: "TOA",
    color: "#FFFF00",
    colorClaro: "#c9c95a",
    icono: "tornado",
    threats: [
      { icon: "tornado", title: "TORNADOS", subtitle: "Posibles" },
      { icon: "wind", title: "VIENTO DAÑINO", subtitle: "Posible" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "flash_flood_warning",
    nombre: "Advertencia de Crecida Súbita",
    corto: "FFW",
    color: "#8B0000",
    colorClaro: "#a45a5a",
    icono: "flood",
    threats: [
      { icon: "flood", title: "CRECIDA SÚBITA", subtitle: "En curso o inminente" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" },
      { icon: "road", label: "Rutas afectadas", value: "0" }
    ]
  },
  {
    id: "flood_warning",
    nombre: "Advertencia de Inundación",
    corto: "FLW",
    color: "#00FF00",
    colorClaro: "#4fbf4f",
    icono: "flood",
    threats: [
      { icon: "flood", title: "INUNDACIÓN", subtitle: "Zonas bajas" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "winter_storm_warning",
    nombre: "Advertencia de Tormenta Invernal",
    corto: "WSW",
    color: "#FF69B4",
    colorClaro: "#d382ab",
    icono: "snow",
    threats: [
      { icon: "snow", title: "NIEVE INTENSA", subtitle: "Acumulación significativa" },
      { icon: "wind", title: "VIENTO", subtitle: "Reducción de visibilidad" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" },
      { icon: "road", label: "Rutas afectadas", value: "0" }
    ]
  },
  {
    id: "high_wind_warning",
    nombre: "Advertencia de Viento Fuerte",
    corto: "HWW",
    color: "#DAA520",
    colorClaro: "#c2a256",
    icono: "wind",
    threats: [
      { icon: "wind", title: "VIENTO FUERTE", subtitle: "Rachas superiores a 90 km/h" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "dust_storm_warning",
    nombre: "Advertencia de Tormenta de Polvo",
    corto: "DSW",
    color: "#FFE4C4",
    colorClaro: "#d9c9ae",
    icono: "dust",
    threats: [
      { icon: "dust", title: "POLVO EN SUSPENSIÓN", subtitle: "Visibilidad muy reducida" }
    ],
    exposures: [
      { icon: "road", label: "Rutas afectadas", value: "0" }
    ]
  },
  {
    id: "extreme_heat_warning",
    nombre: "Advertencia de Calor Extremo",
    corto: "EHW",
    color: "#C71585",
    colorClaro: "#b5588f",
    icono: "heat",
    threats: [
      { icon: "heat", title: "CALOR EXTREMO", subtitle: "Índice de calor peligroso" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "extreme_cold_warning",
    nombre: "Advertencia de Frío Extremo",
    corto: "ECW",
    color: "#0000FF",
    colorClaro: "#5a5ad1",
    icono: "cold",
    threats: [
      { icon: "cold", title: "FRÍO EXTREMO", subtitle: "Sensación térmica peligrosa" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "fire_weather_watch",
    nombre: "Vigilancia de Clima para Incendios",
    corto: "FWW",
    color: "#FFDEAD",
    colorClaro: "#d9c9a8",
    icono: "fire",
    threats: [
      { icon: "fire", title: "CONDICIONES DE INCENDIO", subtitle: "Riesgo elevado" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  },
  {
    id: "special_weather_statement",
    nombre: "Aviso Especial del Servicio Meteorológico",
    corto: "SPS",
    color: "#FFE4B5",
    colorClaro: "#d9c9a2",
    icono: "info",
    threats: [
      { icon: "info", title: "CONDICIÓN METEOROLÓGICA", subtitle: "A monitorear" }
    ],
    exposures: [
      { icon: "population", label: "Población", value: "0" }
    ]
  }
];

function getWarningTypeById(id) {
  return WARNING_TYPES.find(w => w.id === id) || WARNING_TYPES[0];
}
