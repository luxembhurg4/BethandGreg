/**
 * Beth & Greg — RSVP sheet writer (Google Apps Script)
 *
 * Paste this into the Google Sheet's Extensions > Apps Script, then deploy it
 * as a Web app (Execute as: Me, Who has access: Anyone). See README.md.
 * Each RSVP writes one row per person: the submitter (Primary) plus one
 * "Additional guest" row for every additional guest name.
 */
const SHEET_NAME = "Responses";
const HEADERS = ["Timestamp", "Name", "Email", "Attending", "Party Size", "Guest Type", "Dietary Notes", "Message"];
const MAX_GUESTS = 20;

// Plain-text cells; a leading apostrophe stops text like "=HYPERLINK(...)" from running as a formula.
function cell(value, maxLength) {
  const text = (value == null ? "" : String(value)).trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function doGet() {
  return ContentService.createTextOutput("RSVP endpoint is live.");
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const data = JSON.parse(e.postData.contents);
    const fullName = cell(data.fullName, 200);
    const email = cell(data.email, 200);
    if (!fullName || !email) throw new Error("Name and email are required.");

    const attending = data.attending === true;
    const guestNames = attending && Array.isArray(data.guestNames)
      ? data.guestNames.map((name) => cell(name, 200)).filter(Boolean).slice(0, MAX_GUESTS)
      : [];
    const partySize = attending ? 1 + guestNames.length : 0;
    const submitted = new Date(data.submittedAt);
    const timestamp = isNaN(submitted.getTime()) ? new Date() : submitted;
    const dietary = cell(data.dietary, 1000);
    const message = cell(data.message, 2000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    const rows = [[timestamp, fullName, email, attending ? "Yes" : "No", partySize, "Primary", dietary, message]];
    guestNames.forEach((name) => {
      rows.push([timestamp, name, email, "Yes", partySize, "Additional guest", dietary, message]);
    });

    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return ContentService.createTextOutput(JSON.stringify({ ok: true, rows: rows.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
