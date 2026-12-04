/**
 * Backend Plot Alumni CPNS - tempel di Google Sheet: Extensions → Apps Script.
 * Kode akses disimpan di Project Settings → Script properties → KODE (bukan di file ini).
 * Deploy: Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 */
const SHEET = 'Alumni';
const HEAD = ['id', 'nama', 'inst', 'jabatan', 'kual', 'place', 'jalur', 'key', 'updated'];

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(SHEET);
  if (!s) { s = ss.insertSheet(SHEET); s.appendRow(HEAD); s.setFrozenRows(1); }
  return s;
}
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function auth_(k) {
  const kode = PropertiesService.getScriptProperties().getProperty('KODE');
  return !kode || k === kode;
}

function doGet(e) {
  if (!auth_(e.parameter.kode)) return out_({ ok: false, error: 'kode' });
  const v = sheet_().getDataRange().getValues(); v.shift();
  return out_({ ok: true, rows: v.filter(r => r[0]).map(r => Object.fromEntries(HEAD.map((h, i) => [h, String(r[i] == null ? '' : r[i])]))) });
}

function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (!auth_(b.kode)) return out_({ ok: false, error: 'kode' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const s = sheet_(), last = s.getLastRow();
    const ids = s.getRange(1, 1, last, 1).getValues().flat();
    if (b.action === 'delete') {
      const i = ids.indexOf(b.id);
      if (i > 0) s.deleteRow(i + 1);
    } else if (b.action === 'upsert') {
      const now = new Date().toISOString(), add = [];
      (b.rows || []).forEach(r => {
        const line = HEAD.map(h => h === 'updated' ? now : String(r[h] == null ? '' : r[h]));
        const i = ids.indexOf(r.id);
        if (i > 0) s.getRange(i + 1, 1, 1, HEAD.length).setValues([line]); else add.push(line);
      });
      if (add.length) s.getRange(last + 1, 1, add.length, HEAD.length).setValues(add);
    }
    return out_({ ok: true });
  } finally { lock.releaseLock(); }
}
