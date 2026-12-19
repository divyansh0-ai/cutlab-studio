// Cutlab Studio site builder. Run: node build.mjs           -> dist/   (for your domain)
//                                   node build.mjs --preview -> preview/ (works from any folder)
// No packages to install. Node 18+ only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, frontMatter, render, wordCount } from './lib/md.mjs';
import { heroArt, cover, mark } from './lib/art.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.argv.includes('--preview');
const OUT = path.join(root, PREVIEW ? 'preview' : 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const YEAR = new Date().getFullYear();
const origin = cfg.domain ? `https://${cfg.domain}` : '';

// ---------- load content ----------
const storiesDir = path.join(root, 'content', 'stories');
const stories = fs.readdirSync(storiesDir).filter(d => fs.existsSync(path.join(storiesDir, d, 'story.json'))).map(dir => {
  const s = JSON.parse(fs.readFileSync(path.join(storiesDir, dir, 'story.json'), 'utf8'));
  s.slug = s.slug || dir;
  const chDir = path.join(storiesDir, dir, 'chapters');
  const files = fs.existsSync(chDir) ? fs.readdirSync(chDir).filter(f => f.endsWith('.md')).sort() : [];
  s.chapters = files.map((f, i) => {
    const src = fs.readFileSync(path.join(chDir, f), 'utf8');
    const { meta, body } = frontMatter(src);
    const words = wordCount(body);
    return {
      n: i + 1,
      title: meta.title || `Chapter ${i + 1}`,
      date: meta.date || '',
      html: render(body),
      words,
      minutes: Math.max(1, Math.round(words / 230)),
      excerpt: body.replace(/^>.*$/gm, '').replace(/[*#>\-]/g, '').trim().split(/\n\s*\n/)[0].slice(0, 180)
    };
  });
  s.words = s.chapters.reduce((a, c) => a + c.words, 0);
  return s;
});

// ---------- links ----------
// Every link is relative, so the same files work on your domain, in a preview, or opened from disk.
function linker(depth) {
  const up = '../'.repeat(depth);
  return to => {
    if (to === '' || to === '/') return up + (PREVIEW ? 'index.html' : (up ? '' : './'));
    if (to.endsWith('/')) return up + to + (PREVIEW ? 'index.html' : '');
    return up + to;
  };
}

// ---------- shared pieces ----------
const hasAds = !!cfg.adsenseClientId;
const hasGA = !!cfg.googleAnalyticsId;

function head({ title, desc, urlPath, L, type = 'website' }) {
  const full = title ? `${title} · ${cfg.name}` : `${cfg.name} · Web novels`;
  const canonical = origin ? origin + '/' + urlPath : '';
  return `<!DOCTYPE html>
<html lang="${esc(cfg.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="claude:search" content="Cutlab Studio is a dark fantasy web novel site with a home page, story pages and a chapter reader. Readers browse stories, open chapters and adjust the reader's theme and text size. It has an ink-black look with a red cut line and moonlit illustration, like a manga or light novel publisher.">
<meta name="description" content="${esc(desc || cfg.description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc || cfg.description)}">
<meta property="og:type" content="${type}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta name="theme-color" content="#0d0c11">
<link rel="icon" href="${L('assets/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(cfg.name)}" href="${L('feed.xml')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700;1,6..96,500&family=Inter:wght@400;500;600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap">
<link rel="stylesheet" href="${L('assets/style.css')}">
${hasGA ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(cfg.googleAnalyticsId)}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(cfg.googleAnalyticsId)}');</script>` : '<!-- Google Analytics: add your G- ID to site.config.json -->'}
${hasAds ? `<meta name="google-adsense-account" content="${esc(cfg.adsenseClientId)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.adsenseClientId)}" crossorigin="anonymous"></script>` : '<!-- Google AdSense: add your ca-pub- ID to site.config.json -->'}
</head>`;
}

function header(L, current) {
  const nav = [['stories/', 'Stories'], ['write/', 'Write with us'], ['about/', 'About']];
  return `<header class="site">
  <a class="brand" href="${L('')}" aria-label="${esc(cfg.name)} home">${mark()}<span>Cutlab <b>Studio</b></span></a>
  <nav aria-label="Main">${nav.map(([h, t]) => `<a href="${L(h)}"${current === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>`;
}

function footer(L) {
  return `<footer class="site">
  <div class="foot">
    <div><a class="brand" href="${L('')}">${mark()}<span>Cutlab <b>Studio</b></span></a>
      <p>${esc(cfg.tagline)}</p></div>
    <nav aria-label="Footer">
      <a href="${L('stories/')}">Stories</a><a href="${L('write/')}">Write with us</a><a href="${L('about/')}">About and contact</a>
      <a href="${L('privacy/')}">Privacy policy</a><a href="${L('terms/')}">Terms</a><a href="${L('feed.xml')}">RSS</a>
    </nav>
  </div>
  <p class="fine">© ${YEAR} ${esc(cfg.name)}. All stories are original works. Free to read.</p>
</footer>
${(hasAds || hasGA) && cfg.cookieNotice ? `<div class="consent" id="consent" hidden><p>We use cookies for analytics and ads. <a href="${L('privacy/')}">Read the privacy policy</a>.</p><button type="button" id="consent-ok">OK</button></div>` : ''}
${PREVIEW ? '<div class="ribbon">Preview · placeholder content</div>' : ''}
<script src="${L('assets/site.js')}" defer></script>
</body></html>`;
}

function adSlot(slotKey, label) {
  const slot = cfg.adsenseSlots?.[slotKey];
  if (hasAds && slot) {
    return `<div class="ad"><span>Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(cfg.adsenseClientId)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
  }
  return PREVIEW ? `<div class="ad ad-empty"><span>Ad space · ${esc(label)}</span><p>Shows a Google ad once AdSense approves the site.</p></div>` : '';
}

const placeholderNote = s => s.placeholder
  ? `<p class="note">Sample story. These chapters are placeholder text that shows how the site reads. Replace them with your own story before launch.</p>` : '';

// ---------- pages ----------
const pages = [];
const add = (urlPath, html) => pages.push([urlPath, html]);
const depthOf = p => p.split('/').filter(Boolean).length;

function storyCard(s, L, big = false) {
  const first = s.chapters[0];
  return `<article class="card${big ? ' big' : ''}">
  <a class="cover" href="${L(`story/${s.slug}/`)}" aria-label="${esc(s.title)}">${cover(s)}</a>
  <div class="card-body">
    <p class="genres">${s.genres.map(esc).join(' · ')}</p>
    <h3><a href="${L(`story/${s.slug}/`)}">${esc(s.title)}</a></h3>
    <p>${esc(s.blurb)}</p>
    <p class="meta">${s.chapters.length} chapters · ${s.words.toLocaleString('en-US')} words · ${esc(s.status)}</p>
    ${first ? `<a class="btn" href="${L(`story/${s.slug}/1/`)}">Start reading</a>` : ''}
  </div>
</article>`;
}

// Home
{
  const L = linker(0);
  const feat = stories[0];
  const latest = stories.flatMap(s => s.chapters.map(c => ({ s, c }))).reverse().slice(0, 6);
  add('', `${head({ title: '', urlPath: '', L })}
<body class="home">
${header(L, '')}
<main>
<section class="hero">
  <div class="hero-art" aria-hidden="true">${heroArt()}</div>
  <div class="hero-copy">
    <h1>Cutlab Studio</h1>
    <p class="lede">Original web novels about debts, monsters and the people who climb out of the deep. Free to read, a chapter at a time.</p>
    <div class="cta">
      ${feat ? `<a class="btn" href="${L(`story/${feat.slug}/1/`)}">Read ${esc(feat.title)}</a>` : ''}
      <a class="btn ghost" href="${L('stories/')}">All stories</a>
    </div>
    <div id="resume" class="resume" hidden></div>
  </div>
</section>

${feat ? `<section class="band">
  <h2>Now running</h2>
  ${storyCard(feat, L, true)}
  ${placeholderNote(feat)}
</section>` : ''}

<section class="band split">
  <div>
    <h2>Latest chapters</h2>
    <ol class="latest">${latest.map(({ s, c }) => `<li><a href="${L(`story/${s.slug}/${c.n}/`)}"><span class="num">${c.n}</span><span><b>${esc(c.title)}</b><small>${esc(s.title)} · ${c.minutes} min read</small></span></a></li>`).join('')}</ol>
  </div>
  <div>
    <h2>From page to panel</h2>
    <ol class="steps">
      <li class="on"><b>Web novel</b><span>Every story starts here, as weekly chapters you can read free.</span></li>
      <li><b>Manga</b><span>The arcs readers love most get drawn as comics.</span></li>
      <li><b>Animation</b><span>The strongest panels come to life as short animated episodes.</span></li>
    </ol>
  </div>
</section>

<section class="band writers">
  <div>
    <h2>Writers, a shelf is waiting</h2>
    <p>Cutlab Studio will open to other writers of dark fantasy and progression stories. Post your chapters, build your readers, and keep your rights.</p>
  </div>
  <a class="btn" href="${L('write/')}">How it will work</a>
</section>
</main>
${footer(L)}`);
}

// Stories index
{
  const L = linker(1);
  add('stories/', `${head({ title: 'Stories', desc: `Every web novel on ${cfg.name}.`, urlPath: 'stories/', L })}
<body>
${header(L, 'stories/')}
<main class="page">
  <h1>Stories</h1>
  <p class="lede">Every story on Cutlab Studio, newest first.</p>
  <div class="grid">${stories.map(s => storyCard(s, L)).join('')}</div>
</main>
${footer(L)}`);
}

// Story pages and chapters
for (const s of stories) {
  {
    const L = linker(2);
    add(`story/${s.slug}/`, `${head({ title: s.title, desc: s.blurb, urlPath: `story/${s.slug}/`, L, type: 'book' })}
<body>
${header(L, '')}
<main class="page story" data-slug="${esc(s.slug)}">
  <div class="story-top">
    <div class="cover">${cover(s)}</div>
    <div>
      <p class="genres">${s.genres.map(esc).join(' · ')}</p>
      <h1>${esc(s.title)}</h1>
      <p class="by">by ${esc(s.author)}</p>
      <p class="lede">${esc(s.blurb)}</p>
      <dl class="facts"><div><dt>Chapters</dt><dd>${s.chapters.length}</dd></div><div><dt>Words</dt><dd>${s.words.toLocaleString('en-US')}</dd></div><div><dt>Status</dt><dd>${esc(s.status)}</dd></div></dl>
      <div class="cta">${s.chapters.length ? `<a class="btn" href="${L(`story/${s.slug}/1/`)}">Start reading</a>` : ''}<a class="btn ghost" id="story-resume" hidden href="#">Continue</a></div>
    </div>
  </div>
  ${placeholderNote(s)}
  <section>
    <h2>Chapters</h2>
    <ol class="toc">${s.chapters.map(c => `<li><a href="${L(`story/${s.slug}/${c.n}/`)}"><span class="num">${c.n}</span><b>${esc(c.title)}</b><small>${c.minutes} min</small></a></li>`).join('')}</ol>
  </section>
  ${adSlot('storyPage', 'story page')}
  ${s.outline?.length ? `<section><h2>Story plan</h2><ol class="steps plan">${s.outline.map(o => { const [h, ...r] = o.split(':'); return `<li><b>${esc(h)}</b><span>${esc(r.join(':').trim())}</span></li>`; }).join('')}</ol></section>` : ''}
</main>
${footer(L)}`);
  }

  for (const c of s.chapters) {
    const L = linker(3);
    const prev = s.chapters[c.n - 2], next = s.chapters[c.n];
    add(`story/${s.slug}/${c.n}/`, `${head({ title: `${c.title} · ${s.title} ch. ${c.n}`, desc: c.excerpt, urlPath: `story/${s.slug}/${c.n}/`, L, type: 'article' })}
<body class="reading" data-slug="${esc(s.slug)}" data-n="${c.n}" data-title="${esc(c.title)}" data-story="${esc(s.title)}">
<div class="progress" aria-hidden="true"><span id="bar"></span></div>
<header class="reader-bar">
  <a class="back" href="${L(`story/${s.slug}/`)}" aria-label="Back to ${esc(s.title)}">${mark()}<span>${esc(s.title)}</span></a>
  <button type="button" class="tool" id="open-settings" aria-haspopup="dialog" aria-controls="settings">Aa</button>
</header>
<main>
<article class="chapter">
  <p class="kicker">Chapter ${c.n}</p>
  <h1>${esc(c.title)}</h1>
  <p class="meta">${c.minutes} min read · ${c.words.toLocaleString('en-US')} words</p>
  ${placeholderNote(s)}
  <div class="prose">${c.html}</div>
  <p class="end">End of chapter ${c.n}</p>
</article>
${adSlot('chapterEnd', 'end of chapter')}
<nav class="chap-nav" aria-label="Chapters">
  ${prev ? `<a rel="prev" href="${L(`story/${s.slug}/${prev.n}/`)}"><small>Previous</small>${esc(prev.title)}</a>` : '<span></span>'}
  <a class="contents" href="${L(`story/${s.slug}/`)}">Contents</a>
  ${next ? `<a rel="next" href="${L(`story/${s.slug}/${next.n}/`)}"><small>Next</small>${esc(next.title)}</a>` : `<span class="caught"><small>You're caught up</small>New chapters weekly</span>`}
</nav>
</main>
<div class="settings" id="settings" role="dialog" aria-label="Reading settings" hidden>
  <div class="row"><span>Theme</span><div class="seg" data-key="theme"><button type="button" data-v="night">Night</button><button type="button" data-v="paper">Paper</button><button type="button" data-v="day">Day</button></div></div>
  <div class="row"><span>Text size</span><div class="seg"><button type="button" id="size-down" aria-label="Smaller text">A−</button><output id="size-out">19</output><button type="button" id="size-up" aria-label="Larger text">A+</button></div></div>
  <div class="row"><span>Font</span><div class="seg" data-key="font"><button type="button" data-v="serif">Serif</button><button type="button" data-v="sans">Sans</button></div></div>
  <div class="row"><span>Width</span><div class="seg" data-key="width"><button type="button" data-v="narrow">Narrow</button><button type="button" data-v="wide">Wide</button></div></div>
  <button type="button" class="btn ghost" id="close-settings">Done</button>
</div>
${footer(L)}`);
  }
}

// Simple pages
function simple(urlPath, title, desc, inner, current = '') {
  const L = linker(depthOf(urlPath));
  add(urlPath, `${head({ title, desc, urlPath, L })}
<body>
${header(L, current)}
<main class="page text">
${typeof inner === 'function' ? inner(L) : inner}
</main>
${footer(L)}`);
}

const contactLine = cfg.contactEmail
  ? `Write to <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>.`
  : `A contact address is coming soon.`;

simple('about/', 'About', `About ${cfg.name}.`, `
<h1>About Cutlab Studio</h1>
<p class="lede">Cutlab Studio is a small, independent studio for dark fantasy and progression stories.</p>
<p>Every story here starts as a web novel, posted chapter by chapter and free to read. The arcs that readers love most will later be adapted into manga and short animation.</p>
<p>We write the kind of stories we want to read: hard climbs, cruel systems, monsters with reasons, and heroes who pay for every level they gain.</p>
<h2>Contact</h2>
<p>${contactLine}</p>
<p>For a takedown request, a correction or a business enquiry, please use the same address.</p>`, 'about/');

simple('write/', 'Write with us', 'Cutlab Studio will open to writers.', `
<h1>Write with us</h1>
<p class="lede">${cfg.writersOpen ? 'Writer accounts are open.' : 'Writer accounts are not open yet. Here is how it will work when they are.'}</p>
<ol class="steps">
  <li class="on"><b>Make an account</b><span>Sign up with your email and set up an author profile.</span></li>
  <li><b>Start a story</b><span>Add a title, a cover and a blurb, then write or paste chapters in the editor.</span></li>
  <li><b>Submit for review</b><span>A moderator checks each new story against the content rules before it goes live.</span></li>
  <li><b>Publish and grow</b><span>Schedule chapters, see your readers, and reply to comments.</span></li>
</ol>
<h2>What stays yours</h2>
<p>You keep the copyright to everything you write. Posting here gives Cutlab Studio permission to show your story on the site, and nothing more. You can remove it whenever you like.</p>
<h2>What we look for</h2>
<p>Original dark fantasy, progression, system and cultivation stories. No copied, machine-spun or fan-fiction work of other people's characters.</p>
<p>${contactLine}</p>`, 'write/');

const updated = new Date().toISOString().slice(0, 10);
simple('privacy/', 'Privacy policy', `How ${cfg.name} handles your data.`, L => `
<h1>Privacy policy</h1>
<p class="meta">Last updated ${updated}</p>
<p>This policy explains what information ${esc(cfg.name)} (${esc(cfg.domain || 'this site')}) collects when you read here, and how it is used.</p>
<h2>What we collect</h2>
<p>You can read every story without an account. We do not ask for your name or email to read.</p>
<p><b>Reading settings.</b> Your theme, text size and the last chapter you read are saved in your own browser's local storage. They never leave your device, and you can clear them in your browser settings.</p>
<p><b>Analytics.</b> We use Google Analytics to count visits and see which chapters people read. Google Analytics uses cookies and collects information such as pages visited, time on page, browser type and approximate location. It does not tell us who you are. You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites that use its services</a>, and opt out with the <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</a>.</p>
<h2>Advertising</h2>
<p>We show ads through Google AdSense to keep the stories free.</p>
<p>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the Internet.</p>
<p>You can opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads">Google Ads Settings</a>. You can also opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/">aboutads.info</a>.</p>
<p>Visitors in the European Economic Area, the United Kingdom and Switzerland are asked for consent before personalised ads are shown.</p>
<h2>Writer accounts</h2>
<p>When writer accounts open, we will store the email address and profile details you give us to run your account, and the stories you post. We will update this policy before that happens.</p>
<h2>Children</h2>
<p>This site is meant for readers aged 13 and over. Some stories contain violence and dark themes. We do not knowingly collect information from children under 13.</p>
<h2>Your choices</h2>
<p>You can block or delete cookies in your browser at any time. The site still works without them.</p>
<h2>Contact</h2>
<p>Questions about this policy: ${contactLine}</p>
<p>We may update this policy. The date at the top shows when it last changed.</p>`);

simple('terms/', 'Terms of use', `Terms of use for ${cfg.name}.`, `
<h1>Terms of use</h1>
<p class="meta">Last updated ${updated}</p>
<p>By reading or using ${esc(cfg.name)} you agree to these terms.</p>
<h2>The stories</h2>
<p>All stories, art and text on this site are original works owned by ${esc(cfg.name)} or by the writers who posted them. You may read and share links to them. You may not copy, repost, translate or sell them without written permission.</p>
<h2>Writers</h2>
<p>Writers keep the copyright to their work. By posting, a writer allows ${esc(cfg.name)} to display and promote that work on this site and its social channels. A writer may remove their work at any time.</p>
<p>Writers must only post work they wrote themselves. Stories that copy other people's work, or break the content rules, can be removed and the account closed.</p>
<h2>Content rules</h2>
<p>No sexual content involving minors, no hate against people for who they are, no real people's private information, and no content that is illegal in India.</p>
<h2>Takedowns</h2>
<p>If you believe something here copies your work, contact us with a link to the page and to your original. ${contactLine}</p>
<h2>No warranty</h2>
<p>The site is provided as it is. We may change or remove stories and features at any time.</p>`);

// 404
{
  const L = linker(0);
  add('404.html', `${head({ title: 'Page not found', urlPath: '404.html', L: to => '/' + (to === '' ? '' : to) })}
<body>
${header(to => '/' + to, '')}
<main class="page text"><h1>This page was cut</h1><p class="lede">We couldn't find that page. It may have moved.</p><p><a class="btn" href="/">Back to the home page</a></p></main>
${footer(to => '/' + to)}`);
}

// ---------- write files ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const [urlPath, html] of pages) {
  const file = urlPath.endsWith('.html') ? path.join(OUT, urlPath) : path.join(OUT, urlPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/\n\s*\n/g, '\n'));
}
fs.cpSync(path.join(root, 'assets'), path.join(OUT, 'assets'), { recursive: true });

// RSS feed, sitemap, robots, ads.txt, CNAME
const items = stories.flatMap(s => s.chapters.map(c => ({ s, c })));
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(cfg.name)}</title><link>${esc(origin || '')}/</link><description>${esc(cfg.description)}</description>
${items.reverse().map(({ s, c }) => `<item><title>${esc(`${s.title}: Chapter ${c.n}, ${c.title}`)}</title><link>${esc(origin)}/story/${s.slug}/${c.n}/</link><guid>${esc(origin)}/story/${s.slug}/${c.n}/</guid><description>${esc(c.excerpt)}</description></item>`).join('\n')}
</channel></rss>`);
if (origin) {
  const urls = pages.map(([p]) => p).filter(p => p !== '404.html');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${origin}/${u}</loc></url>`).join('\n')}
</urlset>`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  if (!PREVIEW) fs.writeFileSync(path.join(OUT, 'CNAME'), cfg.domain + '\n');
}
if (hasAds) fs.writeFileSync(path.join(OUT, 'ads.txt'), `google.com, ${cfg.adsenseClientId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);

console.log(`Built ${pages.length} pages into ${path.relative(root, OUT)}/ ${PREVIEW ? '(preview)' : ''}`);
