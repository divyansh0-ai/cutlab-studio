# 3. Google Analytics and AdSense

Do these after the site is live on cutlabsstudio.com. Each needs only one ID pasted into `site.config.json`, then a push.

## Google Analytics (do this first, it's quick)

1. Go to analytics.google.com and sign in with your Google account.
2. Click **Admin > Create > Property**. Name it "Cutlab Studio", set the time zone to India, and pick INR.
3. Choose **Web** as the platform, enter `https://cutlabsstudio.com`, and name the stream "Website".
4. Copy the **Measurement ID**. It starts with `G-`.
5. Paste it into `site.config.json`:

```json
"googleAnalyticsId": "G-XXXXXXXXXX",
```

6. Commit and push. After the build finishes, open your site in another tab and check **Reports > Realtime** in Analytics. You should see yourself.

## Google AdSense

AdSense reviews a site before it shows ads. Its help pages say it looks for original content, easy navigation, a privacy policy and enough to read. A site with two chapters will likely be turned down as "low value content". The safer path is to apply once you have real chapters of your own up (15 or more is a common target) and the site has been live for a few weeks.

The site already has what reviewers look for: About and contact, Privacy policy, Terms, clear menus, and an `ads.txt` file that appears once you add your ID.

### Apply

1. Go to adsense.google.com and sign up with `cutlabsstudio.com` as your site.
2. AdSense gives you a publisher ID that starts with `ca-pub-`. Paste it into `site.config.json`:

```json
"adsenseClientId": "ca-pub-0000000000000000",
```

3. Push. The build now adds the AdSense code to every page, a `google-adsense-account` meta tag, and `ads.txt`.
4. In AdSense, open **Sites**, click your site, tick that you placed the code, and click **Request review**.
5. Add a real contact email to `contactEmail` in `site.config.json` before you request review. The About, Privacy and Terms pages show it. Your Gmail works. If you'd rather show an `@cutlabsstudio.com` address, an email forwarding service can pass it on to your Gmail.

### After approval

1. In AdSense, go to **Ads > By ad unit > Display ads** and make two units: "Chapter end" and "Story page".
2. Each one shows a `data-ad-slot` number. Paste them in:

```json
"adsenseSlots": { "chapterEnd": "1234567890", "storyPage": "0987654321" }
```

3. Push. Ads appear after each chapter and on the story page. Nothing appears in the middle of the text, which keeps reading comfortable.

### Visitors from Europe

In AdSense, open **Privacy & messaging** and turn on the European regulations message. Google then asks visitors from the EEA, the UK and Switzerland for consent, which AdSense requires. Once that's on, you can set `"cookieNotice": false` if you'd rather not show the small cookie notice as well.

### Payments

AdSense mails a PIN to your home address to confirm it once you earn a small amount, and pays out after you pass its payment threshold. Its payments page shows the current figures for India.
