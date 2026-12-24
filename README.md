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

## 4. Put it online

Any static host works: GitHub Pages, Netlify or Cloudflare Pages. Upload the whole folder.

Everything in `js/config.js` is public once the site is online, including account numbers, phone number and delivery address.
