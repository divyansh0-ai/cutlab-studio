# 1b. Host the site while the repo stays private

GitHub Pages is only free for public repos. These two hosts build straight from a **private** GitHub repo on their free plans, so nobody can browse your source files or story drafts on GitHub.

One thing no host can change: once a page is live, any visitor can see that page's text and design in their browser. Keeping the repo private hides your source, unpublished chapters and plans. Copyright (see `LICENSE`) is what protects the published stories.

If you use either host, delete `.github/workflows/deploy.yml` (the GitHub Pages deploy), because it will fail on every push while the repo is private.

## Option A: Netlify (DNS stays at GoDaddy)

1. Sign up at netlify.com with your GitHub account.
2. **Add new site > Import an existing project > GitHub**, and give Netlify access to `cutlab-studio` only.
3. Netlify reads `netlify.toml` from the repo, so the build settings fill in by themselves: build command `node build.mjs`, publish folder `dist`. Click **Deploy**.
4. Your site is live at an address like `something.netlify.app`.
5. **Domain management > Add a domain**, type `cutlabsstudio.com`, and confirm.
6. In GoDaddy's DNS page for cutlabsstudio.com:
   - delete the existing **A** record for `@` (often named "Parked"),
   - add an **A** record: name `@`, value `75.2.60.5`,
   - add a **CNAME** record: name `www`, value your `something.netlify.app` address.
7. Back in Netlify, wait for the domain check to pass, then turn on HTTPS (Netlify gets a free certificate). DNS can take up to a day.

These records are from Netlify's guide to external DNS. Check Netlify's pricing page for the free plan's current limits.

## Option B: Cloudflare Pages (DNS moves to Cloudflare)

Cloudflare only serves the main `cutlabsstudio.com` address if Cloudflare runs the domain's DNS. The domain stays registered and paid at GoDaddy; only the nameservers change.

1. Sign up at dash.cloudflare.com.
2. **Add a domain**, type `cutlabsstudio.com`, pick the Free plan. Cloudflare copies your current DNS records. Check that any Google (MX, TXT) records came across.
3. Cloudflare shows two nameservers. In GoDaddy, open the domain, **Nameservers > Change**, choose "I'll use my own nameservers", and paste Cloudflare's two.
4. In Cloudflare, **Workers & Pages > Create > Pages > Connect to Git**, pick `cutlab-studio`, and set build command `node build.mjs`, output folder `dist`. Deploy.
5. In the Pages project, **Custom domains > Set up a domain**, add `cutlabsstudio.com`, then `www.cutlabsstudio.com`. Cloudflare creates the records itself.

Nameserver changes can take up to a day. These steps are from Cloudflare's guide to Pages custom domains.

## Which one

Netlify is fewer steps, because your DNS stays where it is. Cloudflare is a good pick if you want its free security and caching for the whole domain.
