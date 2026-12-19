// Google Apps Script — paste into Extensions > Apps Script of your SpaceSeller order sheet.
// Deploy > New deployment > Web app > Execute as: Me, Access: Anyone. Copy the URL into Cloudflare (SHEET_WEBHOOK_URL).
const SECRET = 'SET-IN-APPS-SCRIPT-ONLY';   // same value as SHEET_SECRET in Cloudflare
const SHEET_NAME = 'Orders';             // tab name from the SpaceSeller template

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return out({ ok: false });
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = ensureSheet();
    // skip duplicate: same phone + sku in the last 30 minutes
    const last = sh.getLastRow();
    if (last > 1) {
      const n = Math.min(50, last - 1);
      const rows = sh.getRange(last - n + 1, 1, n, 5).getValues();
      const now = new Date();
      if (rows.some(r => String(r[2]) === d.phone && r[4] === d.sku && (now - parseDate(r[0])) < 30 * 60000)) return out({ ok: true, dup: true });
    }
    const date = Utilities.formatDate(new Date(), 'Africa/Casablanca', 'dd/MM/yyyy HH:mm:ss');
    sh.appendRow([date, d.full_name, "'" + d.phone, d.address, d.sku, d.qte, d.price, d.note, d.delivery_note]);
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
function parseDate(v) {
  if (v instanceof Date) return v;
  const m = String(v).match(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+)/);
  return m ? new Date(m[3], m[2] - 1, m[1], m[4], m[5], m[6]) : new Date(0);
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function ensureSheet() {
  const ss = SpreadsheetApp.openById('1IhL8FUP-NlCIcIswOMHdOhz4ZkIV2ULoTLUsaHFQWDk');
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(SHEET_NAME); }
  if (sh.getLastRow() === 0) { sh.appendRow(['date_order','full_name','phone','address','sku','qte','price','note','delivery_note']); sh.setFrozenRows(1); }
  return sh;
}
function setup() { ensureSheet(); }
