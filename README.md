# Wedding invitation

A single-page wedding invitation in plain HTML, CSS and JavaScript. No build step. RSVPs and wishes are saved to a Google Sheet.

To preview it, open `index.html` in a browser.

## 1. Add your details

Edit **`js/config.js`**: names, date, venues, story, dress code, gift accounts, photos and music. Everything there now is a placeholder.

Also edit the title and description at the top of **`index.html`**. WhatsApp link previews read those, not the config file.

**Photos:** put your files in `assets/photos/` and update the paths in `js/config.js`. Each stand-in shows its name and shape (e.g. `cover · 9:16`). Keep each photo under about 300 KB, around 900px wide.

**Music:** put an MP3 in `assets/music/` and set `music`. It starts when the guest taps "Open invitation".

## 2. Connect Google Sheets

1. Create a new Google Sheet.
2. Open **Extensions > Apps Script**, delete what is there, paste in `google-apps-script/Code.gs` and save.
3. Click **Deploy > New deployment**, choose type **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy** and approve the permissions. Google may warn that the app is unverified, because it is your own script: choose **Advanced**, then continue.
5. Copy the web app URL (it ends in `/exec`) into `sheetsUrl` in `js/config.js`.
6. Send a test RSVP and a test wish. The `RSVP` and `Wishes` tabs appear in the sheet.

To hide a wish from the page, type anything in its **Hidden** column.

If you change the script later, use **Deploy > Manage deployments > Edit > New version**, so the URL stays the same.

## 3. Personal links

Add `?to=` and the guest's name, using `%20` for spaces:

    https://your-site/?to=Budi%20Santoso

The name appears on the cover and is filled in on the forms.

## 4. Put it online with GitHub Pages

Every push runs the tests. When they pass on the default branch, the site is published.

One-time setup, in the repository's **Settings**:

1. **General > Danger Zone > Change visibility:** make the repository public. GitHub Pages needs a paid plan for private repositories.
2. **Pages > Build and deployment > Source:** choose **GitHub Actions**.
3. In the **Actions** tab, open **Test and deploy** and click **Run workflow**.

The site is then at `https://<username>.github.io/wedding-invitation/`.

Everything in `js/config.js` is public once the site is online, including account numbers, phone number and delivery address. In a public repository, old versions stay visible in the history too.

## Development

Needs Node 22 or newer.

    npm install
    npx playwright install chromium
    npm test

| Test file | Covers |
|---|---|
| `test/config.test.js` | Mistakes in `js/config.js`: missing photos, bad dates, wrong Sheets link |
| `test/format.test.js` | Dates, countdown, guest name, map links |
| `test/sheets.test.js` | The Apps Script backend, run against a fake sheet |
| `test/page.test.js` | The page in a real browser, including both forms |

Write the failing test first, then the least code that makes it pass. Commit messages start with `feat:`, `fix:`, `refactor:`, `test:`, `docs:` or `ci:`.
