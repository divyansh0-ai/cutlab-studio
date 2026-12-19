// A tiny Markdown reader for chapters. No dependencies on purpose.
// Supports: front matter (key: value), paragraphs, # headings, *italic*, **bold**,
// --- scene breaks, and "> " blocks, which render as system/Ledger panels.

export const esc = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function frontMatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: src.slice(m[0].length) };
}

const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>');

export function render(body) {
  const blocks = body.replace(/\r/g, '').split(/\n\s*\n/);
  return blocks.map(b => {
    const t = b.trim();
    if (!t) return '';
    if (/^-{3,}$/.test(t)) return '<hr class="scene">';
    const h = t.match(/^(#{1,3})\s+(.*)$/);
    if (h) return `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
    if (t.startsWith('>')) {
      const lines = t.split('\n').map(l => l.replace(/^>\s?/, ''));
      const html = lines.map(l => l.trim() ? `<p>${inline(l)}</p>` : '<span class="gap"></span>').join('');
      return `<aside class="panel" role="note">${html}</aside>`;
    }
    return `<p>${inline(t.replace(/\n/g, ' '))}</p>`;
  }).join('\n');
}

export const wordCount = body => (body.replace(/[#>*_-]/g, ' ').match(/\S+/g) || []).length;
