# 5. Opening Cutlab Studio to other writers (later)

Today the site is static: plain files on GitHub Pages, free, fast, and hard to break. That's also what AdSense and Google search like best. When you're ready to let other writers post, add a small backend beside it, without throwing the static site away.

## The plan

| Part | Tool | Cost to start |
|---|---|---|
| Reader pages | This static site, on GitHub Pages | Free |
| Writer accounts and sign-in | Supabase Auth (email link or Google sign-in) | Free tier |
| Stories, chapters, comments, reports | Supabase Postgres | Free tier |
| Covers | Supabase Storage | Free tier |
| Writer dashboard and editor | A new `/studio/` page that talks to Supabase from the browser | Free |
| Publishing | A Supabase webhook starts the GitHub Action, which rebuilds the static pages | Free |

Check Supabase's pricing page for the current free-tier limits before you start. Firebase would also work. Supabase fits better here because stories and chapters are naturally tables, and its row-level security lets the database itself enforce who can edit what.

## How a story goes live

1. A writer signs up and gets the role `author`.
2. They write chapters in `/studio/`. Chapters start as `draft`.
3. They press Submit. The chapter becomes `pending`.
4. You (role `moderator`) see a queue, read it, and approve or reject it with a reason.
5. Approval sets it to `published`. A webhook triggers the GitHub Action, which pulls published chapters from Supabase and rebuilds the pages.

Readers never wait on the database: they still get plain, fast pages. Only writers and moderators use the backend.

## Rules to put in place before opening

- Content rules and a takedown process (the Terms page has a first version).
- A "Report" button on chapters, feeding the moderation queue.
- An update to the Privacy policy, since you'd start storing writer emails.
- A cap on chapters per day for new accounts, to slow spam.
- A revenue plan for writers, if you share ad money. Decide this before anyone signs up.

The database design is in `phase2-schema.sql`. It's ready to paste into Supabase's SQL editor when the time comes.
