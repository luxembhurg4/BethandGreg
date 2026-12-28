# Beth & Greg — Save Our Date / RSVP

A single-page wedding RSVP site built in the visual format of https://beth-greg.my.canva.site/: stacked full-screen slides, black background, white script typography, wide-tracked uppercase labels, and the white line-art flower. The cover follows the link's design order: flower → SAVE our DATE → vertical line → Beth & Greg → May 14, 2027 → Bohol, Philippines → a single-line italic "Formal Invitation to Follow", about 85% the size of the location line and auto-fitted to stay on one line. Includes our edited "A Special Note" slide (the uploaded link's note text is not copied), with the same floral line art, as on the link, between the formal invitation line and the "A Special Note" heading, sized and spaced the same as the cover flower. The cover scale fills exactly one screen on phones (portrait and landscape) and laptops with no scrolling. The rest of the layout is responsive for laptop and mobile phone screens. No build step required — open `index.html` in a browser or upload the folder to any static host.

## Event details shown

- **Beth & Greg**, Save Our Date
- **May 14, 2027**
- **Location:** Bohol, Philippines
- **RSVP slide:** on or before **January 25, 2027**
- **A Special Note letter:** confirm attendance on or before **January 25, 2027**

No hosts section, and no dress code, schedule, or registry sections added.

## Connect the RSVP form to your Google Sheet

The site's own RSVP form posts to a small Google Apps Script Web app that writes the rows into your Google Sheet. No Google Form is needed.

1. Open your Google Sheet (create a blank one if needed) and go to **Extensions → Apps Script**.
2. Delete the default code, paste everything from `apps-script.gs` in this folder, and save.
3. Click **Deploy → New deployment**. Under "Select type" choose **Web app**, then set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**, approve the access prompt, and copy the **Web app URL** (it ends in `/exec`).
5. Paste that URL into `CONFIG.rsvpEndpoint` in `script.js`:

```js
const CONFIG = {
  rsvpEndpoint: "https://script.google.com/macros/s/.../exec",
  storageKey: "beth-greg-rsvp-responses",
};
```

6. Open the `/exec` URL in a browser — it should say `RSVP endpoint is live.`
7. Reload the site, submit a test RSVP, and check the **Responses** tab in the sheet (created automatically on the first submission).

### What the sheet looks like

One row per person, with these columns:

`Timestamp | Name | Email | Attending | Party Size | Guest Type | Dietary Notes | Message`

- An attending RSVP writes the submitter's row (`Guest Type` = `Primary`) and then one new row for **each additional guest** (`Guest Type` = `Additional guest`) — additional guests are never combined into one cell. All rows of the same RSVP share the timestamp, email, party size, dietary notes and message.
- A decline writes one `Primary` row with `Attending` = `No` and `Party Size` = `0`.
- Data goes to a tab named `Responses`; change `SHEET_NAME` at the top of `apps-script.gs` to use another tab name (re-deploy after editing).

Notes:

- The endpoint URL is visible in the public page source, and anyone with it can add a row (that is how a public form works). If spam ever becomes a problem, create a new deployment and update `script.js`.
- The browser cannot read the response from Apps Script, so the page cannot tell whether the sheet received a row. Offline/failed requests show an error and keep the form filled in, but a misconfigured deployment looks like success — that is why step 7 (test RSVP + check the sheet) matters.

## Preview mode (before the endpoint is added)

While `rsvpEndpoint` is empty, the RSVP slide shows the same working form in preview mode: submissions are saved only in the visitor's browser (`localStorage`) and a small note says so. Once `rsvpEndpoint` is set, submissions go to the Google Sheet and the note disappears.

## Files

- `index.html` — three stacked slides (Save Our Date, A Special Note, RSVP) and form markup
- `styles.css` — Canva-matched black-and-white styling, local fonts, free-scrolling stacked layout, responsive rules for mobile portrait/landscape and laptop screens
- `script.js` — config, form validation, submission to the Google Sheet endpoint
- `apps-script.gs` — Google Apps Script to paste into the Google Sheet's Apps Script editor (writes one row per person)
- `*.woff` — Beautifully Delicious Script, Glacial Indifference, and Arimo fonts (all in the root folder)
- `palm-frame.svg` — white floral line art from the Canva design, used at the top of the cover and at the top of the A Special Note slide (same size and spacing in both places)

All files are flat in the root directory with no subfolders and no external runtime dependencies; deploy the whole folder as-is.
