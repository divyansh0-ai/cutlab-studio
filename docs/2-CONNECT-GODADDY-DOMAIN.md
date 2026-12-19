# 2. Connect cutlabsstudio.com (GoDaddy)

Your GoDaddy receipt from 17 August 2026 shows **cutlabsstudio.com**, registered for one year. It auto-renews on 17 August 2027 for ₹1,599 plus tax.

Do step 1 (put it online) first.

## Before you start

- GoDaddy's own notice from October suggests turning on two-step verification on your GoDaddy account. It's worth doing before you change DNS.
- In August you also started a Google Workspace trial on this domain. Google's mails say its billing was suspended on 31 August, so the `admin@cutlabsstudio.com` mailbox probably doesn't work. Leave any **MX** or **TXT** records that mention Google alone for now. They don't affect the website.

## A. Prove to GitHub that the domain is yours (stops anyone else using it)

1. On GitHub, open your profile picture > **Settings > Pages** (your account settings, not the repository's).
2. Click **Add a domain**, type `cutlabsstudio.com`, and click **Add domain**.
3. GitHub shows a **TXT** record with a name like `_github-pages-challenge-divyansh0-ai` and a value. Keep that page open.
4. In GoDaddy, open **My Products > cutlabsstudio.com > DNS**, click **Add New Record**, choose **TXT**, paste the name (only the part before `.cutlabsstudio.com`) and the value, and save.
5. Back on GitHub, click **Verify**. If it fails, wait 10 to 30 minutes and try again.

## B. Point the domain at GitHub Pages

In GoDaddy's DNS page for cutlabsstudio.com:

1. Delete the existing **A** record for `@` (GoDaddy often names it "Parked" or "WebsiteBuilder Site"). Also delete any **CNAME** for `www` that points at GoDaddy.
2. Add four **A** records, each with name `@`:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

3. Add one **CNAME** record:

| Type | Name | Value |
|---|---|---|
| CNAME | www | divyansh0-ai.github.io |

4. Optional, for IPv6: four **AAAA** records for `@` with `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`.

These addresses are from GitHub's own guide to custom domains for Pages.

## C. Tell GitHub to use the domain

1. In the `cutlab-studio` repository, open **Settings > Pages**.
2. Under **Custom domain**, type `cutlabsstudio.com` and click **Save**. Because the site deploys with GitHub Actions, this setting is what counts.
3. Wait for the DNS check to pass. This can take from a few minutes to 24 hours.
4. Tick **Enforce HTTPS** when it becomes clickable. That can also take up to a day.

## D. Check it worked

Open `https://cutlabsstudio.com` and `https://www.cutlabsstudio.com`. Both should show the site with a padlock.

From a terminal you can also run `dig cutlabsstudio.com +short` (on Windows: `Resolve-DnsName cutlabsstudio.com`). It should list the four GitHub addresses.
