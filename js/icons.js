/* ==========================================================================
   icons.js
   Íconos SVG en línea (estilo pictograma NWS/SPC), usados tanto para las
   filas de "Amenaza" como para "Exposición Potencial" y el mini-logo.
   Se devuelven como strings de <svg> para poder insertarlos con innerHTML
   (necesario para que html2canvas los capture correctamente).
   ========================================================================== */

const ICONS = {
  tornado: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M6 8h52a3 3 0 010 6l-40 4a2 2 0 000 4l34 3a3 3 0 010 6l-28 3a2 2 0 000 4l22 2a3 3 0 010 6l-16 2a2 2 0 000 4l10 1a3 3 0 010 6l-6 1a2 2 0 000 4l3 1a2 2 0 01-1 4h-3a3 3 0 01-3-3l1-3a2 2 0 00-2-2l-4 1a3 3 0 01-3-4l2-4a2 2 0 00-2-3l-8 1a3 3 0 01-3-4l3-5a2 2 0 00-2-3l-14 1a3 3 0 01-3-5l5-6a2 2 0 00-2-3L6 14a3 3 0 010-6z"/>
  </svg>`,

  hail: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="42" r="9" fill="currentColor"/>
    <circle cx="40" cy="26" r="7" fill="currentColor"/>
    <circle cx="44" cy="46" r="5" fill="currentColor"/>
    <path fill="currentColor" d="M18 32l4-8m-2 26l-4 8m26-30l4-6m-6 26l4 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`,

  wind: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"
      d="M6 22h34a7 7 0 100-14M6 32h44a7 7 0 11-7 10M6 44h30a6 6 0 11-6 8"/>
  </svg>`,

  flood: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"
      d="M4 24c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0 8-4 8-4"/>
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"
      d="M4 40c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0 8-4 8-4"/>
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"
      d="M4 56c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0 8-4 8-4"/>
  </svg>`,

  snow: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
      <path d="M32 6v52M12 16l40 32M52 16L12 48"/>
      <path d="M32 6l-6 6m6-6l6 6M32 58l-6-6m6 6l6-6"/>
      <path d="M12 16l8 1m-8-1l1-8M52 16l-8 1m8-1l-1-8"/>
      <path d="M52 48l-8-1m8 1l-1 8M12 48l8-1m-8 1l1 8"/>
    </g>
  </svg>`,

  dust: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"
      d="M4 20h30M4 30h44M4 40h36M4 50h24"/>
    <circle cx="52" cy="20" r="3" fill="currentColor"/>
    <circle cx="44" cy="40" r="3" fill="currentColor"/>
    <circle cx="28" cy="50" r="3" fill="currentColor"/>
  </svg>`,

  heat: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M28 6h8v30a10 10 0 11-8 0V6z"/>
    <circle cx="32" cy="46" r="10" fill="currentColor"/>
    <rect x="27" y="10" width="10" height="24" fill="#0b1622"/>
  </svg>`,

  cold: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
      <path d="M32 4v56M12 14l40 36M52 14L12 50"/>
    </g>
  </svg>`,

  fire: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M32 4c4 10-6 12-6 20a6 6 0 1012 0c4 2 6 8 6 14a20 20 0 11-24-14C22 16 28 12 32 4z"/>
  </svg>`,

  thunderstorm: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M18 34a12 12 0 019-20 14 14 0 0126 6 10 10 0 01-3 20H20a10 10 0 01-2-6z"/>
    <path fill="#0b1622" d="M34 34l-8 14h6l-4 10 14-16h-6l6-8z"/>
  </svg>`,

  info: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="26" fill="currentColor"/>
    <rect x="28" y="26" width="8" height="22" fill="#0b1622"/>
    <rect x="28" y="14" width="8" height="8" fill="#0b1622"/>
  </svg>`,

  population: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="22" cy="20" r="8" fill="currentColor"/>
    <circle cx="42" cy="20" r="8" fill="currentColor"/>
    <path fill="currentColor" d="M6 52c0-10 8-16 16-16s16 6 16 16zM26 52c1-9 8-14 16-14s15 5 16 14z"/>
  </svg>`,

  school: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M32 6L4 20l28 14 28-14zM12 26v16c0 6 8 12 20 12s20-6 20-12V26L32 34z"/>
  </svg>`,

  hospital: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="14" width="48" height="42" fill="currentColor"/>
    <rect x="27" y="22" width="10" height="26" fill="#0b1622"/>
    <rect x="19" y="30" width="26" height="10" fill="#0b1622"/>
  </svg>`,

  road: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M20 6h8l-6 52h-8zM36 6h8l6 52h-8z"/>
    <rect x="30" y="14" width="4" height="8" fill="currentColor"/>
    <rect x="30" y="30" width="4" height="8" fill="currentColor"/>
    <rect x="30" y="46" width="4" height="8" fill="currentColor"/>
  </svg>`,

  building: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="14" y="10" width="36" height="46" fill="currentColor"/>
    <g fill="#0b1622">
      <rect x="20" y="18" width="6" height="6"/><rect x="30" y="18" width="6" height="6"/><rect x="40" y="18" width="6" height="6"/>
      <rect x="20" y="30" width="6" height="6"/><rect x="30" y="30" width="6" height="6"/><rect x="40" y="30" width="6" height="6"/>
      <rect x="20" y="42" width="6" height="6"/><rect x="40" y="42" width="6" height="6"/>
      <rect x="28" y="42" width="8" height="14"/>
    </g>
  </svg>`
};

function getIconSvg(name) {
  return ICONS[name] || ICONS.info;
}
