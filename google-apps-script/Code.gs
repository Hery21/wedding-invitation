/**
 * Backend for the wedding invitation. Paste this into Extensions > Apps Script
 * in your Google Sheet, then deploy it as a web app (steps in README.md).
 *
 * "RSVP" and "Wishes" tabs are created on first use.
 * To hide a wish from the website, type anything in its "Hidden" column.
 */
var TABS = {
  rsvp: { name: 'RSVP', headers: ['Time', 'Name', 'WhatsApp', 'Address / company', 'Attending', 'Guests'] },
  wish: { name: 'Wishes', headers: ['Time', 'Name', 'City', 'Message', 'Hidden'] }
};

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true }); // hidden field that only bots fill in
    var row;
    if (d.type === 'rsvp') {
      var yes = d.attending === 'Yes';
      if (!yes && d.attending !== 'No') throw new Error('Missing attendance');
      var guests = yes ? Math.min(Math.max(parseInt(d.guests, 10) || 1, 1), 10) : 0;
      row = [new Date(), text_(d.name, 100, true), text_(d.phone, 30, true), text_(d.address, 200), d.attending, guests];
    } else if (d.type === 'wish') {
      row = [new Date(), text_(d.name, 100, true), text_(d.city, 100), text_(d.message, 500, true), ''];
    } else {
      throw new Error('Unknown form');
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try { tab_(d.type).appendRow(row); } finally { lock.releaseLock(); }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

/** Public: returns visible wishes only, newest first. RSVPs and phone numbers are never returned. */
function doGet() {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TABS.wish.name);
    var rows = sheet ? sheet.getDataRange().getValues().slice(1) : [];
    var wishes = rows
      .filter(function (r) { return r[1] !== '' && r[4] === ''; })
      .reverse().slice(0, 200)
      .map(function (r) { return { name: String(r[1]), city: String(r[2]), message: String(r[3]) }; });
    return json_({ ok: true, wishes: wishes });
  } catch (err) {
    return json_({ ok: false, error: 'Could not read wishes' });
  }
}

function tab_(type) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), t = TABS[type];
  var sheet = ss.getSheetByName(t.name);
  if (!sheet) {
    sheet = ss.insertSheet(t.name);
    sheet.appendRow(t.headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** The leading apostrophe stores input as plain text: keeps 08… numbers intact and stops formulas running. */
function text_(v, max, required) {
  v = String(v == null ? '' : v).trim().slice(0, max);
  if (required && !v) throw new Error('Missing field');
  return v ? "'" + v : '';
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
