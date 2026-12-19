// Inline SVG art, drawn in code so the site needs no image files.
import { esc } from './md.mjs';

// The studio mark: a moon with a red cut through it.
export const mark = () => `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="currentColor"/><path d="M5 25 27 7" stroke="#ff4a2b" stroke-width="3" stroke-linecap="round"/></svg>`;

// Home poster: a split moon over a drowned city, with film sprockets down one edge.
export function heroArt() {
  const towers = [];
  let x = 0, seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  while (x < 1600) {
    const w = 40 + rnd() * 90, h = 120 + rnd() * 260;
    towers.push({ x, w, h, spire: rnd() > .7 });
    x += w + rnd() * 14;
  }
  const city = towers.map(t => `<rect x="${t.x.toFixed(0)}" y="${(620 - t.h).toFixed(0)}" width="${t.w.toFixed(0)}" height="${t.h.toFixed(0)}"/>${t.spire ? `<path d="M${(t.x + t.w / 2).toFixed(0)} ${(560 - t.h).toFixed(0)} l${(t.w / 4).toFixed(0)} 60 h-${(t.w / 2).toFixed(0)}z"/>` : ''}`).join('');
  const windows = towers.flatMap((t, i) => i % 2 ? [] : Array.from({ length: 4 }, (_, k) => `<rect x="${(t.x + 10 + (k % 2) * 18).toFixed(0)}" y="${(640 - t.h + 30 + k * 34).toFixed(0)}" width="6" height="10"/>`)).join('');
  const sprockets = Array.from({ length: 14 }, (_, i) => `<rect x="14" y="${20 + i * 64}" width="22" height="34" rx="5"/>`).join('');
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img">
  <defs>
    <radialGradient id="glow" cx="62%" cy="34%" r="45%"><stop offset="0" stop-color="#3a3550"/><stop offset="1" stop-color="#0d0c11"/></radialGradient>
    <clipPath id="moonA"><path d="M-10 -200H1444.5L353.6 1000H-10Z"/></clipPath>
    <clipPath id="moonB"><path d="M1444.5 -200H1610V1000H353.6Z"/></clipPath>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16202b"/><stop offset="1" stop-color="#0d0c11"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#glow)"/>
  <g clip-path="url(#moonA)"><circle cx="990" cy="300" r="210" fill="#ece6da"/><circle cx="930" cy="250" r="40" fill="#d6cebe"/><circle cx="905" cy="350" r="22" fill="#d6cebe"/></g>
  <g clip-path="url(#moonB)"><g transform="translate(16 12)"><circle cx="990" cy="300" r="210" fill="#ece6da"/><circle cx="1060" cy="360" r="28" fill="#d6cebe"/><circle cx="1110" cy="230" r="18" fill="#d6cebe"/></g></g>
  <path d="M600 729 1380 -129" stroke="#ff4a2b" stroke-width="5"/>
  <g fill="#0b0a0e">${city}</g>
  <g fill="#ff4a2b" opacity=".75">${windows}</g>
  <rect y="620" width="1600" height="280" fill="url(#sea)"/>
  <g fill="#ece6da" opacity=".16">${Array.from({ length: 22 }, (_, i) => `<rect x="${(860 + Math.sin(i) * 60).toFixed(0)}" y="${640 + i * 11}" width="${(260 - i * 9).toFixed(0)}" height="2"/>`).join('')}</g>
  <g fill="#0b0a0e" opacity=".55" transform="translate(0 1240) scale(1 -1)">${city}</g>
  <g fill="#1c1a23">${sprockets}</g>
</svg>`;
}

// A book cover for a story, made from its three colours and its title.
export function cover(s) {
  const c = s.cover || {};
  const g = c.ground || '#1b1a22', ink = c.ink || '#ece6da', cut = c.cut || '#ff4a2b';
  const words = s.title.split(' ');
  const lines = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + w).length <= 11) lines[lines.length - 1] = last + ' ' + w; else lines.push(w);
  }
  const rules = Array.from({ length: 16 }, (_, i) => `<path d="M24 ${150 + i * 18}H276" stroke="${ink}" stroke-opacity=".12"/>`).join('');
  return `<svg viewBox="0 0 300 450" role="img" aria-label="Cover of ${esc(s.title)}">
  <rect width="300" height="450" fill="${g}"/>
  ${rules}
  <path d="M56 150V440" stroke="${cut}" stroke-opacity=".5"/>
  <circle cx="190" cy="250" r="78" fill="${ink}" fill-opacity=".9"/>
  <circle cx="214" cy="234" r="78" fill="${g}"/>
  <path d="M40 420 270 90" stroke="${cut}" stroke-width="4"/>
  <text x="24" y="52" fill="${ink}" font-family="Inter, sans-serif" font-size="12" letter-spacing="1">CUTLAB STUDIO</text>
  ${lines.map((l, i) => `<text x="24" y="${100 + i * 40}" fill="${ink}" font-family="'Bodoni Moda', Georgia, serif" font-size="38" font-style="italic">${esc(l)}</text>`).join('')}
</svg>`;
}
