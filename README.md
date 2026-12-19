# Cutlab Studio

The web novel site for Cutlab Studio, built to go live at **cutlabsstudio.com**.

## Why it's built this way

- **Static pages on GitHub Pages.** Free hosting, free HTTPS, nothing to keep running, and fast pages, which matter for Google search and AdSense.
- **No packages.** `build.mjs` turns the chapter files into pages with plain Node. Nothing to install, nothing to break when a library changes.
- **Room to grow.** Stories live in plain files today. When other writers join, a Supabase backend adds accounts and a review queue, and the static pages stay as they are. See `docs/5-OPENING-TO-WRITERS.md`.

## What's in the site

- Home page with the moonlit poster art, the running story, latest chapters and the studio plan (web novel, then manga, then animation).
- Story pages with cover, facts, chapter list and story plan.
- A chapter reader with Night, Paper and Day themes, text size, serif or sans, narrow or wide lines, a reading progress bar, arrow-key navigation, and "continue where you left off".
- About and contact, Write with us, Privacy policy, Terms, a 404 page, RSS feed, sitemap and robots.txt.
- Slots for Google Analytics and AdSense that switch on when you paste your IDs into `site.config.json`.

## Do it in this order

1. `docs/1-PUT-IT-ONLINE.md` (public repo, GitHub Pages) or `docs/1b-HOST-WITH-A-PRIVATE-REPO.md` (private repo, Netlify or Cloudflare Pages).
2. `docs/2-CONNECT-GODADDY-DOMAIN.md`: DNS records for cutlabsstudio.com.
3. `docs/3-ANALYTICS-AND-ADSENSE.md`: Analytics now, AdSense once you have real chapters up.
4. `docs/4-HOW-TO-POST-CHAPTERS.md`: add chapters and stories.
5. `docs/5-OPENING-TO-WRITERS.md`: the plan for other writers, with `docs/phase2-schema.sql`.

## Commands

```
node build.mjs              # builds dist/ for your domain
node build.mjs --preview    # builds preview/, open preview/index.html in a browser
node tools/check-links.mjs dist
```

The sample story, *The Hollow Ledger*, is placeholder text written to show the reader. Replace it with your own before launch.
