# Teams app package

1. Open `manifest.json` and replace every `REPLACE_WITH_WEBSITE_URL` with your deployed app URL
   (e.g. `https://your-app.runable.app`), and `REPLACE_WITH_DOMAIN_ONLY` with just the domain
   (e.g. `your-app.runable.app`).
2. Zip `manifest.json`, `color.png`, and `outline.png` together (the three files at the root of
   the zip, no subfolder).
3. In the Teams admin center (or Teams client → Apps → Manage your apps → Upload a custom app),
   upload the zip to sideload it as a personal tab pointing at your Dashboard and Chat pages.
4. Sign-in inside Teams uses the same Microsoft sign-in as the web app.
