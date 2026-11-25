import L from 'leaflet'

const COLORS = { LOST: '#E5484D', FOUND: '#1F9D61' }
export const PIN_HEIGHT = { normal: 44, selected: 56 }

const cache = new Map()

function pinSvg(color, width, height) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 40" width="${width}" height="${height}"
     style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))">
  <path d="M16 0C7.2 0 0 7.1 0 15.9 0 27 16 40 16 40s16-13 16-24.1C32 7.1 24.8 0 16 0z" fill="${color}"/>
  <circle cx="16" cy="15.5" r="9" fill="#fff"/>
  <g fill="${color}">
    <ellipse cx="16" cy="19" rx="4" ry="3.2"/>
    <circle cx="11.4" cy="14.6" r="1.6"/>
    <circle cx="14.4" cy="11.8" r="1.6"/>
    <circle cx="17.6" cy="11.8" r="1.6"/>
    <circle cx="20.6" cy="14.6" r="1.6"/>
  </g>
</svg>`
}

export function getReportIcon(type, selected) {
  const cacheKey = `${type}-${selected}`
  if (!cache.has(cacheKey)) {
    const height = selected ? PIN_HEIGHT.selected : PIN_HEIGHT.normal
    const width = Math.round(height * 0.8)
    cache.set(
      cacheKey,
      L.divIcon({
        className: 'report-marker',
        html: pinSvg(COLORS[type] ?? '#888', width, height),
        iconSize: [width, height],
        iconAnchor: [width / 2, height], // the tip of the pin sits on the coordinates
      }),
    )
  }
  return cache.get(cacheKey)
}