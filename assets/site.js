// Cutlab Studio: reader settings, progress, resume reading, cookie notice. No libraries.
{
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cutlab.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('cutlab.' + k, JSON.stringify(v)); } catch {} }
  };
  const $ = id => document.getElementById(id);
  const body = document.body;

  // Cookie notice
  const consent = $('consent');
  if (consent && !store.get('consent', false)) {
    consent.hidden = false;
    $('consent-ok').addEventListener('click', () => { store.set('consent', true); consent.hidden = true; });
  }

  // Reader
  if (body.classList.contains('reading')) {
    const prefs = Object.assign({ theme: 'night', font: 'serif', width: 'narrow', size: 19 }, store.get('prefs', {}));
    const apply = () => {
      body.dataset.theme = prefs.theme; body.dataset.font = prefs.font; body.dataset.width = prefs.width;
      body.style.setProperty('--rsize', prefs.size + 'px');
      $('size-out').textContent = prefs.size;
      document.querySelectorAll('.seg[data-key] button').forEach(b => b.setAttribute('aria-pressed', String(prefs[b.parentElement.dataset.key] === b.dataset.v)));
      store.set('prefs', prefs);
    };
    document.querySelectorAll('.seg[data-key] button').forEach(b => b.addEventListener('click', () => { prefs[b.parentElement.dataset.key] = b.dataset.v; apply(); }));
    $('size-down').addEventListener('click', () => { prefs.size = Math.max(15, prefs.size - 1); apply(); });
    $('size-up').addEventListener('click', () => { prefs.size = Math.min(26, prefs.size + 1); apply(); });
    const panel = $('settings'), opener = $('open-settings');
    const toggle = open => { panel.hidden = !open; opener.setAttribute('aria-expanded', String(open)); if (open) panel.querySelector('button').focus(); else opener.focus(); };
    opener.addEventListener('click', () => toggle(panel.hidden));
    $('close-settings').addEventListener('click', () => toggle(false));
    apply();

    // Progress bar and keyboard arrows
    const bar = $('bar'), art = document.querySelector('.chapter');
    const onScroll = () => {
      const r = art.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.width = (p * 100).toFixed(1) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && !panel.hidden) toggle(false);
      const rel = e.key === 'ArrowRight' ? 'next' : e.key === 'ArrowLeft' ? 'prev' : '';
      const a = rel && document.querySelector(`.chap-nav a[rel=${rel}]`);
      if (a) location.href = a.href;
    });

    // Remember where the reader is
    const { slug, n, title, story } = body.dataset;
    store.set('last', { slug, n: +n, title, story, href: location.href });
    const read = store.get('read.' + slug, []);
    if (!read.includes(+n)) { read.push(+n); store.set('read.' + slug, read); }
  }

  // Continue reading, on the home page and story pages
  const last = store.get('last', null);
  const resume = $('resume');
  if (resume && last?.href) {
    resume.hidden = false;
    const a = document.createElement('a');
    a.href = last.href; a.textContent = `Chapter ${last.n}: ${last.title}`;
    resume.append('Continue where you left off in ' + last.story + ': ', a);
  }
  const storyResume = $('story-resume'), storyEl = document.querySelector('.story[data-slug]');
  if (storyResume && storyEl && last?.slug === storyEl.dataset.slug && last.n > 1) {
    storyResume.hidden = false; storyResume.href = last.href; storyResume.textContent = `Continue chapter ${last.n}`;
  }
  // Mark read chapters in the contents list
  if (storyEl) {
    const read = store.get('read.' + storyEl.dataset.slug, []);
    document.querySelectorAll('.toc li').forEach((li, i) => { if (read.includes(i + 1)) li.querySelector('small').textContent += ' · read'; });
  }
}
