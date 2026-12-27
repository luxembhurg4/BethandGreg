# Beth & Greg — Save Our Date / RSVP

A single-page wedding RSVP site built in the visual format of https://beth-greg.my.canva.site/: stacked full-screen slides, black background, white script typography, wide-tracked uppercase labels, and the white line-art flower. The cover follows the link's design order: flower → SAVE our DATE → vertical line → Beth & Greg → May 14, 2027 → Bohol, Philippines → italic "Formal Invitation to Follow". Includes our edited "A Special Note" slide (the uploaded link's note text is not copied), with the same floral line art, as on the link, between the formal invitation line and the "A Special Note" heading. The cover scale fills exactly one screen on phones (portrait and landscape) and laptops with no scrolling. The rest of the layout is responsive for laptop and mobile phone screens. No build step required — open `index.html` in a browser or upload the folder to any static host.

## Event details shown

- **Beth & Greg**, Save Our Date
- **May 14, 2027**
- **Location:** Bohol, Philippines
- **RSVP slide:** on or before **January 25, 2027**
- **A Special Note letter:** confirm attendance on or before **January 25, 2027**

No hosts section, and no dress code, schedule, or registry sections added.

## Connect your Google Form and Google Sheet

1. In Google Forms, create your RSVP form (name, email, attendance, guest count, dietary notes, message).
2. In the Form, go to **Responses → Link to Sheets** and select/create your Google Sheet. Responses will be recorded there automatically.
3. In the Form, click **Send → Embed** (`< >`) and copy the form URL (the `https://docs.google.com/forms/d/e/.../viewform` part).
4. Open `script.js` and fill in:

```js
const CONFIG = {
  googleFormUrl: "YOUR GOOGLE FORM URL",
  googleSheetUrl: "YOUR GOOGLE SHEET URL",
  storageKey: "beth-greg-rsvp-responses",
};
```

5. Reload the page. Your Google Form will appear in the bottommost **RSVP** slide, and the temporary built-in form will be hidden.

`googleSheetUrl` is kept in the config for your reference only and is never displayed on the page.

## Before the Google Form is connected

The RSVP slide shows a working fallback form with the standard fields (name, email, attendance, guest count, dietary notes, message). The guest count includes the submitter; when it is set above 1, a required name field appears for each additional guest. Submissions are saved in the visitor's browser (`localStorage`) and show an on-screen confirmation; a small preview note says so. Once `googleFormUrl` is set, both the fallback form and the note disappear automatically.

## Files

- `index.html` — three stacked slides (Save Our Date, A Special Note, RSVP) and form markup
- `styles.css` — Canva-matched black-and-white styling, local fonts, free-scrolling stacked layout, responsive rules for mobile portrait/landscape and laptop screens
- `script.js` — config, Google Form embed, fallback form validation
- `*.woff` — Beautifully Delicious Script, Glacial Indifference, and Arimo fonts (all in the root folder)
- `palm-frame.svg` — white floral line art from the Canva design, used at the top of the cover and at the top of the A Special Note slide (above the heading)

All files are flat in the root directory with no subfolders and no external runtime dependencies; deploy the whole folder as-is.
