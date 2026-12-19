// Checks that every relative link and asset in a built folder points at a real file.
// Run: node tools/check-links.mjs preview   (or dist)
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.argv[2] || 'dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(dir);
let bad = 0;
for (const f of files) {
  if (f.endsWith('404.html')) continue;
  const html = fs.readFileSync(f, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#|data:)/.test(url)) continue;
    let target = path.resolve(path.dirname(f), url.split('#')[0]);
    if (url.endsWith('/') || url === './' || url === '') target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) { bad++; console.log(`${path.relative(dir, f)} -> ${url}`); }
  }
}
console.log(bad ? `${bad} broken links` : `All links fine in ${files.length} pages`);
process.exit(bad ? 1 : 0);
