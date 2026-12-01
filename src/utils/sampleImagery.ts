import { DisasterType } from '../types/disaster';

/**
 * Generates crisp procedural SVG data-URLs representing pre-disaster and post-disaster
 * aerial satellite / drone imagery so the Image Analysis & Before/After comparison slider
 * always works reliably without external image URL failures.
 */
export function buildSampleAerialPair(
  disasterType: DisasterType,
  variant: 'before' | 'after',
): string {
  const isAfter = variant === 'after';

  const bgColor = isAfter
    ? disasterType === 'Flood'
      ? '#0b2236'
      : disasterType === 'Cyclone'
        ? '#121d2b'
        : '#181a24'
    : '#122229';

  const roadColor = isAfter && disasterType === 'Flood' ? '#1c4f73' : '#2a394a';
  const waterOverlay =
    isAfter && disasterType === 'Flood'
      ? `<path d="M0 170 Q 190 120 390 190 T 800 160 L 800 460 L 0 460 Z" fill="#0ea5e9" fill-opacity="0.34"/>
         <path d="M90 120 Q 250 180 450 130 T 760 220 L 760 390 L 90 390 Z" fill="#0284c7" fill-opacity="0.28"/>`
      : isAfter && disasterType === 'Cyclone'
        ? `<path d="M0 0 L 280 0 Q 240 240 310 460 L 0 460 Z" fill="#0284c7" fill-opacity="0.32"/>
           <line x1="120" y1="60" x2="680" y2="410" stroke="#94a3b8" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="8 8"/>`
        : '';

  const buildingBlocks = [
    { x: 110, y: 95, w: 95, h: 72, damaged: isAfter && disasterType === 'Cyclone' },
    { x: 230, y: 90, w: 80, h: 65, damaged: false },
    { x: 430, y: 80, w: 120, h: 85, damaged: isAfter && disasterType !== 'Flood' },
    { x: 580, y: 95, w: 90, h: 70, damaged: isAfter && disasterType === 'Cyclone' },
    { x: 140, y: 245, w: 110, h: 80, damaged: isAfter && disasterType === 'Flood' },
    { x: 280, y: 255, w: 95, h: 68, damaged: isAfter && disasterType === 'Earthquake' },
    { x: 455, y: 245, w: 105, h: 85, damaged: isAfter && disasterType === 'Flood' },
    { x: 590, y: 260, w: 85, h: 65, damaged: false },
  ]
    .map((b) => {
      const fill = b.damaged
        ? disasterType === 'Flood'
          ? '#1e3a5f'
          : '#47272d'
        : '#2b3d4f';
      const stroke = b.damaged ? '#ef4444' : '#475569';
      const rubble = b.damaged
        ? `<line x1="${b.x + 8}" y1="${b.y + 8}" x2="${b.x + b.w - 8}" y2="${b.y + b.h - 8}" stroke="#f97316" stroke-width="2" stroke-opacity="0.7"/>
           <line x1="${b.x + b.w - 8}" y1="${b.y + 8}" x2="${b.x + 8}" y2="${b.y + b.h - 8}" stroke="#ef4444" stroke-width="1.5" stroke-opacity="0.6"/>`
        : '';
      return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>${rubble}`;
    })
    .join('');

  const debrisMarkers = isAfter
    ? `<circle cx="385" cy="310" r="14" fill="#f97316" fill-opacity="0.45" stroke="#fb923c" stroke-width="1.5"/>
       <rect x="200" y="340" width="210" height="22" rx="3" fill="#7c2d12" fill-opacity="0.55"/>`
    : `<rect x="200" y="340" width="210" height="22" rx="3" fill="#334155" fill-opacity="0.7"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460">
    <rect width="800" height="460" fill="${bgColor}"/>
    <!-- Terrain grid -->
    <g stroke="#1e293b" stroke-width="1" stroke-opacity="0.6">
      <line x1="0" y1="115" x2="800" y2="115"/>
      <line x1="0" y1="230" x2="800" y2="230"/>
      <line x1="0" y1="345" x2="800" y2="345"/>
      <line x1="200" y1="0" x2="200" y2="460"/>
      <line x1="400" y1="0" x2="400" y2="460"/>
      <line x1="600" y1="0" x2="600" y2="460"/>
    </g>
    <!-- Green parks -->
    <rect x="45" y="40" width="48" height="145" rx="8" fill="${isAfter ? '#163532' : '#1b4332'}" fill-opacity="0.8"/>
    <rect x="695" y="55" width="60" height="160" rx="8" fill="${isAfter ? '#163532' : '#1b4332'}" fill-opacity="0.8"/>
    <!-- Arterial roads -->
    <rect x="0" y="195" width="800" height="32" fill="${roadColor}"/>
    <rect x="365" y="0" width="34" height="460" fill="${roadColor}"/>
    <line x1="0" y1="211" x2="800" y2="211" stroke="#64748b" stroke-dasharray="14 10" stroke-width="1.5" stroke-opacity="0.5"/>
    <line x1="382" y1="0" x2="382" y2="460" stroke="#64748b" stroke-dasharray="14 10" stroke-width="1.5" stroke-opacity="0.5"/>
    <!-- Structures -->
    ${buildingBlocks}
    ${debrisMarkers}
    ${waterOverlay}
    <!-- Telemetry watermark -->
    <text x="18" y="26" fill="#94a3b8" font-family="monospace" font-size="12">RESQ-AI DEMO IMAGERY // ${disasterType.toUpperCase()} // ${isAfter ? 'POST-EVENT' : 'PRE-EVENT BASELINE'}</text>
    <text x="18" y="442" fill="#64748b" font-family="monospace" font-size="11">LAT 13.0827 N · LON 80.2707 E · GSD 0.35m/px · SYNTHETIC DEMO TILE</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
