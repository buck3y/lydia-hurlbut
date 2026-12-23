/**
 * Lydia Hurlbut — free intro session booking endpoint.
 *
 * Deploy: script.google.com > New project > paste this file >
 * Deploy > New deployment > Web app >
 *   Execute as: Me  ·  Who has access: Anyone
 * Copy the /exec URL and paste it into script.js (BOOKING_URL).
 *
 * Each request: creates a 20-minute HOLD event on Lydia's default calendar,
 * appends the requester to a "Lydia — Clients" spreadsheet (created on first
 * run, ID remembered in script properties), and emails the requester.
 */

var CONSULT_MINUTES = 20;
var TZ = 'America/Los_Angeles';

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var name = String(d.name || '').trim();
    var email = String(d.email || '').trim();
    var start = new Date(d.datetime);

    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || isNaN(start.getTime())) {
      return json({ ok: false, error: 'bad payload' });
    }
    if (start.getTime() < Date.now()) {
      return json({ ok: false, error: 'time in the past' });
    }
    var end = new Date(start.getTime() + CONSULT_MINUTES * 60000);

    // 1. Hold the slot on Lydia's calendar
    var cal = CalendarApp.getDefaultCalendar();
    var ev = cal.createEvent(
      '[hold] Intro session — ' + name,
      start,
      end,
      {
        description:
          'Requested from the free card pull.\n' +
          'Cards: ' + (d.cards || '—') + '\n' +
          'Intention: ' + (d.intention || '—') + '\n' +
          'Requester timezone: ' + (d.tz || '—') + '\n' +
          'Reply to confirm by email.',
        guests: [email],
      }
    );

    // 2. Log the client
    var props = PropertiesService.getScriptProperties();
    var ssId = props.getProperty('clientsSheetId');
    var ss = ssId ? SpreadsheetApp.openById(ssId) : SpreadsheetApp.create('Lydia — Clients');
    props.setProperty('clientsSheetId', ss.getId());
    var sh = ss.getSheets()[0];
    sh.setName('Clients');
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Requested (UTC)', 'Name', 'Email', 'Session time (PT)',
                    'Cards drawn', 'Intention', 'Source', 'Status']);
    }
    sh.appendRow([
      start.toISOString(),
      name,
      email,
      Utilities.formatDate(start, TZ, 'EEE d MMM yyyy, h:mm a'),
      d.cards || '',
      d.intention || '',
      'free card pull',
      'HOLD',
    ]);

    // 3. Confirm to the requester
    var local = Utilities.formatDate(start, TZ, 'EEEE, d MMMM yyyy \\a\\t h:mm a z');
    GmailApp.sendEmail(
      email,
      'Your free intro session: request received',
      'Hi ' + name + ',\n\n' +
      'Your request for a free 20-minute intro session is in for ' + local + '.\n' +
      'Lydia will confirm by email shortly; until then the slot is a hold, ' +
      'not a confirmed booking.\n\n' +
      'What came up in your pull:\n' + (d.cards || '') + '\n\n' +
      'If that time no longer works, just reply.\n\n' +
      '— Lydia Space Hurlbut'
    );

    return json({ ok: true, eventId: ev.getId(), pt: Utilities.formatDate(start, TZ, 'EEE d MMM yyyy, h:mm a') });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json({ ok: true, service: 'lydia-consult-booking' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
