/**
 * Backend Plot Alumni CPNS - tempel di Google Sheet: Extensions → Apps Script.
 * Kode akses disimpan di Project Settings → Script properties → KODE (bukan di file ini).
 * Deploy: Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 *
 * Hapus di web = dipindah (bukan dibuang) ke sheet "dihapus sementara"; sheet itu tidak pernah dikirim ke web.
 * Pulihkan lewat menu "Alumni" di Google Sheet (lihat onOpen di bawah). Jika Code.gs diubah:
 * Deploy → Manage deployments → Edit → Version: New version (alamat /exec tetap sama).
 */
const SHEET = 'Alumni';
const HEAD = ['id', 'nama', 'inst', 'jabatan', 'kual', 'place', 'jalur', 'key', 'updated'];
const TRASH = 'dihapus sementara';
const TRASH_HEAD = HEAD.concat(['dihapus']);
const SIMPAN_HARI = 30;   // menu "Kosongkan sampah lama" membuang yang lebih tua dari ini

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(SHEET);
  if (!s) { s = ss.insertSheet(SHEET); s.appendRow(HEAD); s.setFrozenRows(1); }
  return s;
}
function trash_() {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(TRASH);
  if (!s) { s = ss.insertSheet(TRASH); s.appendRow(TRASH_HEAD); s.setFrozenRows(1); }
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
      if (i > 0) {   // salin dulu ke sheet sampah; jika gagal, baris asli tidak dihapus
        const row = s.getRange(i + 1, 1, 1, HEAD.length).getValues()[0];
        trash_().appendRow(row.concat([Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')]));
        s.deleteRow(i + 1);
      }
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

/* ---------- menu di Google Sheet: pulihkan / kosongkan sampah (hanya muncul di Sheet, bukan di web) ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Alumni')
    .addItem('Pulihkan baris terpilih (dari "dihapus sementara")', 'pulihkan')
    .addItem('Kosongkan sampah yang lebih dari ' + SIMPAN_HARI + ' hari', 'kosongkanSampah')
    .addToUi();
}

function pulihkan() {
  const ss = SpreadsheetApp.getActive(), ui = SpreadsheetApp.getUi();
  if (ss.getActiveSheet().getName() !== TRASH) return ui.alert('Buka sheet "' + TRASH + '", blok baris yang mau dipulihkan, lalu jalankan menu ini lagi.');
  const sel = ss.getActiveRange(), r0 = Math.max(sel.getRow(), 2), r1 = sel.getLastRow();
  if (r1 < r0) return ui.alert('Blok dulu baris yang mau dipulihkan (bukan baris judul).');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const t = ss.getActiveSheet(), main = sheet_();
    const ada = new Set(main.getRange(1, 1, main.getLastRow(), 1).getValues().flat());
    const vals = t.getRange(r0, 1, r1 - r0 + 1, HEAD.length).getValues().filter(r => r[0]);
    const add = vals.filter(r => !ada.has(r[0]));
    const iu = HEAD.indexOf('updated'), now = new Date().toISOString();
    add.forEach(r => { r[iu] = now; });   // supaya browser lain mengenalinya sebagai baris baru
    if (add.length) main.getRange(main.getLastRow() + 1, 1, add.length, HEAD.length).setValues(add);
    t.deleteRows(r0, r1 - r0 + 1);
    ui.alert(add.length + ' baris dipulihkan ke sheet "' + SHEET + '".' + (vals.length > add.length ? '\n' + (vals.length - add.length) + ' baris dilewati karena id-nya sudah ada di sheet "' + SHEET + '" (mis. sudah diurungkan di web).' : ''));
  } finally { lock.releaseLock(); }
}

function kosongkanSampah() {
  const ss = SpreadsheetApp.getActive(), ui = SpreadsheetApp.getUi(), t = ss.getSheetByName(TRASH);
  if (!t || t.getLastRow() < 2) return ui.alert('Sampah kosong.');
  if (ui.alert('Hapus permanen baris di "' + TRASH + '" yang lebih dari ' + SIMPAN_HARI + ' hari?', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  const batas = Date.now() - SIMPAN_HARI * 864e5, v = t.getRange(2, TRASH_HEAD.length, t.getLastRow() - 1, 1).getValues().flat();
  let n = 0;
  for (let i = v.length - 1; i >= 0; i--) { const d = v[i] instanceof Date ? v[i].getTime() : Date.parse(v[i]); if (d && d < batas) { t.deleteRow(i + 2); n++; } }
  ui.alert(n + ' baris dibuang permanen.');
}
