# 1. Put the site online (free, GitHub Pages)

You've hosted on GitHub Pages before, so this uses the same thing. It costs nothing, and a push to GitHub rebuilds the site by itself.

## Steps

1. On GitHub, create a new **public** repository named `cutlab-studio` under `divyansh0-ai`. Leave it empty (no README).
2. On your computer, unzip `cutlab-studio.zip`, open a terminal in that folder, and run:

```
git init
git add .
git commit -m "Cutlab Studio site"
git branch -M main
git remote add origin https://github.com/divyansh0-ai/cutlab-studio.git
git push -u origin main
```

3. In the repository, open **Settings > Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The "Deploy site" run takes about a minute. When it turns green, the site is live at `https://divyansh0-ai.github.io/cutlab-studio/`.

That address is only a stop on the way. The site is built for your own domain, so some links only look right once step 2 (the domain) is done.

## Check it on your computer first (optional)

```
node build.mjs --preview
```

Then open `preview/index.html` in your browser. Node 18 or newer is all you need. There is nothing to install.
