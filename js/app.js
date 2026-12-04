/* Plot Alumni CPNS — logika utama. Data instansi didaftarkan lewat CPNS.register() dari js/instansi/*.js */
const CPNS = { data: [], register(d) { this.data.push(d); } };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const nf = n => n.toLocaleString('id-ID');
const JALUR = { umum: 'Umum', cumlaude: 'Cum Laude', disabilitas: 'Disabilitas', papua: 'Putra/Putri Papua' };
const JREV = Object.fromEntries(Object.entries(JALUR).map(([k, v]) => [v, k]));
const JENJANG = ['SMA', 'MADRASAH ALIYAH', 'SMK', 'D-III', 'D-IV', 'S-1', 'S-2', 'S-3', 'PROFESI', 'SPESIALIS', 'SUBSPESIALIS'];
const COLS = ['inst', 'jabatan', 'kual', 'place', 'jalur'];
const KEY = 'cpns-alumni-v2';
let S = { rows: [] }, ALL = [], BY = {}, F = { q: '', inst: '', jenis: '', jenjang: '', jalur: '', limit: 50 };
try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch (e) {}
if (!Array.isArray(S.rows)) S = { rows: [] };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const pn = r => norm(r.nama);                                    // kunci alumni = nama
const grp = r => S.rows.filter(x => pn(x) === pn(r));              // semua pilihan formasi milik 1 alumni
const dn = rs => new Set(rs.map(pn)).size;                         // jumlah alumni unik (bukan jumlah baris)
const cnt = (key, jal) => dn(S.rows.filter(x => x.key === key && x.jalur === jal));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- muat data instansi ---------- */
function load(i = 0) {
  if (i >= INSTANSI_FILES.length) return init();
  const s = document.createElement('script');
  s.src = `js/instansi/${INSTANSI_FILES[i]}.js`;
  s.onload = () => load(i + 1);
  s.onerror = () => { console.warn('Gagal memuat', INSTANSI_FILES[i]); load(i + 1); };
  document.head.append(s);
}
function init() {
  CPNS.data.forEach(d => {
    const QC = new Map();   // daftar kualifikasi yang sama dihitung sekali (instansi besar memakai kualSets + kq)
    d.formasi.forEach(f => {
      if (f.kq !== undefined) f.kualifikasi = d.kualSets[f.kq];
      f.key = d.meta.id + ':' + f.id; f.inst = d.meta;
      f.total = Object.values(f.kuota).reduce((a, b) => a + b, 0);
      f.place = [f.satker, f.unit].filter(Boolean).join(' › ') + (f.provinsi ? ` (${f.provinsi})` : '');
      let c = QC.get(f.kualifikasi);
      if (!c) { const qs = new Set(f.kualifikasi.map(q => q.p)); c = { qs, txt: norm([...qs].join(' ')) }; QC.set(f.kualifikasi, c); }
      f.qs = c.qs;
      f.hay = norm([f.jabatan, f.place].join(' ')) + ' ' + c.txt;
      ALL.push(f); BY[f.key] = f;
    });
  });
  const opt = (id, arr) => $(id).insertAdjacentHTML('beforeend', arr.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''));
  opt('#finst', CPNS.data.map(d => [d.meta.id, d.meta.singkatan]));
  opt('#fjenis', [...new Set(ALL.map(f => f.jenis))].map(j => [j, j]));
  opt('#fjenjang', JENJANG.map(j => [j, j]));
  opt('#fjalur', Object.entries(JALUR));
  opt('#ainst', CPNS.data.map(d => [d.meta.singkatan, d.meta.singkatan]));
  S.rows.forEach(r => { fixInst(r); if (r.key && !BY[r.key]) r.key = ''; });
  renderLogos();
  renderAll();
  pull(true); if (API) setInterval(pull, 15000);
}

// Logo semua instansi (1 baris, rata tengah). File logo: img/logo/<id>.png (atau .svg); jika belum ada, tampil singkatan.
function renderLogos() {
  const box = $('#logos'); if (!box) return;
  box.innerHTML = CPNS.data.map(d => `<button type=\"button\" class=\"lg\" data-inst=\"${esc(d.meta.id)}\" title=\"Lihat formasi ${esc(d.meta.nama)}\" aria-label=\"Lihat formasi ${esc(d.meta.singkatan)}\"><img src=\"img/logo/${esc(d.meta.id)}.png\" alt=\"${esc(d.meta.singkatan)}\" data-s=\"${esc(d.meta.singkatan)}\"></button>`).join('');
  $$('#logos img').forEach(im => im.addEventListener('error', () => {
    if (!im.dataset.svg) { im.dataset.svg = 1; im.src = im.src.replace(/\.png$/, '.svg'); }
    else im.replaceWith(Object.assign(document.createElement('b'), { textContent: im.dataset.s }));
  }));
  initLogoNav(box);
}

// Tombol < > di kiri/kanan logo: muncul hanya bila logo melebihi lebar layar; geser juga bisa dengan swipe.
function initLogoNav(box) {
  const prev = $('#lgPrev'), next = $('#lgNext'); if (!prev || !next) return;
  const step = () => Math.max(120, box.clientWidth * 0.7);
  const upd = () => {
    const over = box.scrollWidth > box.clientWidth + 2;
    prev.hidden = next.hidden = !over;
    prev.disabled = box.scrollLeft <= 1;
    next.disabled = box.scrollLeft + box.clientWidth >= box.scrollWidth - 1;
  };
  if (!box.dataset.nav) {
    box.dataset.nav = 1;
    prev.addEventListener('click', () => box.scrollBy({ left: -step() }));
    next.addEventListener('click', () => box.scrollBy({ left: step() }));
    box.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
  }
  box.querySelectorAll('img').forEach(im => im.addEventListener('load', upd));
  upd();
}

// Samakan nama instansi pada data lama (mis. 'Kemenag') dengan singkatan terkini ('KEMENAG').
function fixInst(r) {
  if (!r.inst) return;
  const d = CPNS.data.find(d => d.meta.singkatan.toUpperCase() === String(r.inst).toUpperCase());
  if (d) r.inst = d.meta.singkatan;
}

/* ---------- pilihan bertingkat (cascading) ---------- */
// Kandidat formasi yang cocok dengan semua kolom terisi, kecuali kolom `skip`.
function cands(r, skip) {
  return ALL.filter(f => (skip === 'inst' || !r.inst || f.inst.singkatan === r.inst) &&
    (skip === 'jabatan' || !r.jabatan || f.jabatan === r.jabatan) &&
    (skip === 'kual' || !r.kual || f.qs.has(r.kual)) &&
    (skip === 'place' || !r.place || f.place === r.place) &&
    (skip === 'jalur' || !r.jalur || f.kuota[JREV[r.jalur]] > 0));
}
function opts(r, col) {
  const s = new Set();
  for (const f of cands(r, col)) {
    if (col === 'inst') s.add(f.inst.singkatan);
    else if (col === 'jabatan') s.add(f.jabatan);
    else if (col === 'place') s.add(f.place);
    else if (col === 'kual') f.qs.forEach(x => s.add(x));
    else Object.keys(f.kuota).forEach(j => s.add(JALUR[j]));
  }
  return [...s].sort();
}
// Isi otomatis kolom yang hanya punya satu pilihan, lalu tentukan formasi final.
function fill(r) {
  for (let i = 0; i < 3; i++) for (const c of COLS) if (!r[c]) { const o = opts(r, c); if (o.length === 1) r[c] = o[0]; }
  const c = cands(r, ''), need = COLS.filter(k => k !== 'kual' || c.some(f => f.qs.size));
  r.n = c.length; r.key = need.every(k => r[k]) && c.length ? c[0].key : '';
}
function status(r) {
  const f = BY[r.key];
  if (!f) return `<span class="muted">${r.n === undefined ? 'Pilih instansi / jabatan / prodi…' : nf(r.n) + ' formasi tersisa — lanjutkan memilih'}</span>`;
  const k = f.kuota[JREV[r.jalur]] || 0, c = cnt(r.key, r.jalur), dup = grp(r).some(x => x !== r && x.key === r.key);
  const q = f.kualifikasi.find(q => q.p === r.kual);
  return `<span class="${c > k ? 'bad' : 'ok'}">${c > k ? '⚠️ Melebihi kuota' : '✓ Terplot'} (kuota ${k}, alumni ${c})</span><br><span class="muted">No. ${f.id}${f.hal ? ' · hal. ' + f.hal : ''}${q && q.s ? ' · syarat: ' + esc(q.s) : ''}</span>${dup ? '<br><span class="bad">⚠️ Formasi ini sudah dipilih alumni yang sama</span>' : ''}`;
}

/* ---------- tabel alumni (beranda) ---------- */
const BADIDS = new Set(), ISSUE = new Set();   // id baris yang konflik (merah) / konflik+peringatan (untuk filter); diisi oleh renderWarn()
const rowHtml = (r, i = 0, n = 1) => { const cl = [n > 1 && 'multi', n > 1 && !i && 'first', BADIDS.has(r.id) && 'conf'].filter(Boolean).join(' '); return `<tr data-id="${r.id}"${cl ? ` class="${cl}"` : ''}><td>` +
  (i ? `<span class="pil">↳ Pilihan ${i + 1}</span>` : `<input data-c="nama" value="${esc(r.nama)}">${n > 1 ? `<span class="pil">${n} pilihan formasi</span>` : ''}`) + `</td>` +
  COLS.map(c => `<td><input data-c="${c}" autocomplete="off"${MOB() ? ' readonly' : ''} placeholder="${MOB() ? 'ketuk untuk memilih' : 'ketik / pilih'}" value="${esc(r[c] || '')}" title="${esc(r[c] || '')}"></td>`).join('') +
  `<td class="st">${status(r)}</td><td class="act"><button data-act="add" title="Tambah pilihan formasi lain untuk alumni ini">＋</button> <button data-act="del" class="danger" title="Hapus">✕</button></td></tr>`; };
/* ---------- pencarian & filter Daftar Alumni (per alumni; pilihan formasi lain ikut tampil) ---------- */
const FA = { q: '', inst: '', st: '' };
const rowOver = r => { const f = BY[r.key]; return !!f && cnt(r.key, r.jalur) > (f.kuota[JREV[r.jalur]] || 0); };
const stateOk = (r, st) => st === 'belum' ? !BY[r.key] : st === 'ok' ? !!BY[r.key] && !rowOver(r) : st === 'over' ? rowOver(r) : st === 'masalah' ? ISSUE.has(r.id) : true;
function gMatch(g) {
  if (FA.inst && !g.some(r => r.inst === FA.inst)) return false;
  if (FA.st && !g.some(r => stateOk(r, FA.st))) return false;
  if (FA.q) { const hay = norm(g.map(r => [r.nama, r.inst, r.jabatan, r.kual, r.place, r.jalur].join(' ')).join(' ')); if (!norm(FA.q).split(' ').every(w => hay.includes(w))) return false; }
  return true;
}
const filtOn = () => !!(FA.q || FA.inst || FA.st);
function syncFilterUI() { $('#aq').value = FA.q; $('#ainst').value = FA.inst; $('#ast').value = FA.st; }
function renderTable() {
  const all = alumniGroups(), vis = all.filter(gMatch), on = filtOn();
  $('#tb').innerHTML = vis.map(g => g.map((r, i) => rowHtml(r, i, g.length)).join('')).join('') ||
    `<tr><td colspan="8" class="empty">${all.length ? 'Tidak ada alumni yang cocok dengan pencarian / filter.' : 'Belum ada alumni. Ketik nama di atas lalu Enter.'}</td></tr>`;
  $('#acount').textContent = all.length ? (on ? `Menampilkan ${vis.length} dari ${all.length} alumni` : `${all.length} alumni`) : '';
  $('#areset').hidden = !on;
}
/* ---------- urutan (Daftar Alumni & Rekap Plot): kriteria + arah naik/turun, diingat di browser ---------- */
const SORT = { alumni: { k: '', d: 'asc' }, rekap: { k: '', d: 'asc' } };
try { const x = JSON.parse(localStorage.getItem('cpns-sort') || '{}'); ['alumni', 'rekap'].forEach(t => { if (x[t]) SORT[t] = { k: x[t].k || '', d: x[t].d === 'desc' ? 'desc' : 'asc' }; }); } catch (e) {}
const cmpV = (a, b, d) => {   // nilai kosong selalu di akhir, apa pun arahnya
  const e = v => v === '' || v == null;
  if (e(a) && e(b)) return 0; if (e(a)) return 1; if (e(b)) return -1;
  const c = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'id', { numeric: true, sensitivity: 'base' });
  return d === 'desc' ? -c : c;
};
const sortBy = (arr, t, val) => { const { k, d } = SORT[t]; return k ? arr.map((x, i) => [x, i]).sort((A, B) => cmpV(val(A[0], k), val(B[0], k), d) || A[1] - B[1]).map(x => x[0]) : arr; };
// Alumni diurutkan per orang (nilai diambil dari pilihan formasi pertamanya); pilihan lain tetap di bawah namanya.
function alumniGroups() {
  const order = [], by = {};
  S.rows.forEach(r => { const k = pn(r); (by[k] = by[k] || (order.push(k), [])).push(r); });
  const V = (g, k) => { const r = g[0]; return k === 'nama' ? r.nama : k === 'status' ? (BY[r.key] ? 1 : 0) : r[k]; };
  return sortBy(order.map(k => by[k]), 'alumni', V);
}
const alumniRows = () => alumniGroups().flat();
function rekapEntries() {
  const g = {};
  S.rows.filter(r => BY[r.key]).forEach(r => (g[r.key] = g[r.key] || []).push(r));
  const over = ([k, rs]) => Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (BY[k].kuota[j] || 0));
  const V = (e, k) => { const f = BY[e[0]]; return k === 'jabatan' ? f.jabatan : k === 'inst' ? f.inst.singkatan : k === 'place' ? f.place : k === 'alumni' ? dn(e[1]) : k === 'kuota' ? f.total : k === 'status' ? (over(e) ? 1 : 0) : ''; };
  return sortBy(Object.entries(g), 'rekap', V);
}
function sortBar(t, opts) {
  return `<div class="sortbar"><label>Urutkan <select data-sort="${t}" data-f="k"><option value="">Urutan input</option>${opts.map(([v, l]) => `<option value="${v}"${SORT[t].k === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>Arah <select data-sort="${t}" data-f="d"><option value="asc"${SORT[t].d === 'asc' ? ' selected' : ''}>Naik (A → Z, kecil → besar)</option><option value="desc"${SORT[t].d === 'desc' ? ' selected' : ''}>Turun (Z → A, besar → kecil)</option></select></label></div>`;
}
// kontrol urutan dibuat sekali (tidak ikut digambar ulang oleh sinkronisasi, supaya dropdown yang terbuka tidak tertutup)
$('#sortA').innerHTML = sortBar('alumni', [['nama', 'Nama'], ['inst', 'Instansi'], ['jabatan', 'Jabatan'], ['kual', 'Kualifikasi (prodi)'], ['place', 'Penempatan'], ['jalur', 'Jalur'], ['status', 'Status (terplot)']]);
$('#sortR').innerHTML = sortBar('rekap', [['jabatan', 'Jabatan'], ['inst', 'Instansi'], ['place', 'Penempatan'], ['alumni', 'Jumlah alumni'], ['kuota', 'Total kuota'], ['status', 'Status (melebihi kuota)']]);
document.addEventListener('change', e => {
  const el = e.target.closest('select[data-sort]'); if (!el) return;
  SORT[el.dataset.sort][el.dataset.f] = el.value;
  try { localStorage.setItem('cpns-sort', JSON.stringify(SORT)); } catch (x) {}
  el.dataset.sort === 'alumni' ? renderTable() : renderRekap();
});
const rowOf = el => S.rows.find(x => x.id === el.closest('tr').dataset.id);
function syncAll() {
  $$('#tb tr[data-id]').forEach(tr => {
    const r = S.rows.find(x => x.id === tr.dataset.id); if (!r) return;
    tr.querySelectorAll('input[data-c]').forEach(i => { if (i !== document.activeElement) i.value = r[i.dataset.c] || ''; i.title = i.value; });
    tr.querySelector('.st').innerHTML = status(r);
  });
  stats(); renderRekap(); renderList();
  $$('#tb tr[data-id]').forEach(tr => tr.classList.toggle('conf', BADIDS.has(tr.dataset.id)));
}
/* ---------- menu pilihan buatan (pengganti <datalist>) ----------
   PC   : popup di bawah kolom, bisa diketik, panah atas/bawah + Enter.
   HP   : panel layar penuh dengan kotak cari (tidak tertutup keyboard). */
const MOB = () => matchMedia('(max-width:700px), (pointer:coarse)').matches;
const COLNAME = { inst: 'Instansi / Kementerian', jabatan: 'Jabatan', kual: 'Kualifikasi (prodi)', place: 'Penempatan', jalur: 'Jalur' };
const ALLOPT = {};
const allOpts = c => ALLOPT[c] || (ALLOPT[c] = opts({ nama: '' }, c));
const dd = document.createElement('div');
dd.id = 'dd'; dd.hidden = true;
dd.innerHTML = '<div class="dd-h"><b id="dd-t"></b><button type="button" id="dd-x" aria-label="Tutup">✕</button></div><input id="dd-q" type="search" placeholder="Cari…" autocomplete="off"><ul id="dd-l" role="listbox"></ul>';
document.body.append(dd);
const D = { inp: null, items: [], act: -1, sheet: false };
// Info kuota per pilihan di menu: jumlah formasi, kuota, dan yang sudah terisi alumni LAIN (alumni ini tidak dihitung).
// Bila kolom Jalur sudah dipilih, kuota dihitung untuk jalur itu saja; bila belum, semua jalur.
function usedMap(excl) {
  const m = new Map();
  S.rows.forEach(x => { if (!BY[x.key] || pn(x) === excl) return; const id = x.key + '|' + JREV[x.jalur]; let st = m.get(id); if (!st) m.set(id, st = new Set()); st.add(pn(x)); });
  return m;
}
function optInfo(r, col) {
  const U = usedMap(pn(r)), jk0 = JREV[r.jalur] || '', M = new Map(), us = (f, j) => (U.get(f.key + '|' + j) || { size: 0 }).size;
  const add = (o, f, jk) => {
    let q = 0, u = 0;
    if (jk) { q = f.kuota[jk] || 0; u = us(f, jk); } else for (const j in f.kuota) { q += f.kuota[j]; u += us(f, j); }
    let e = M.get(o); if (!e) M.set(o, e = { n: 0, q: 0, u: 0 });
    e.n++; e.q += q; e.u += u;
  };
  for (const f of cands(r, col)) {
    if (col === 'inst') add(f.inst.singkatan, f, jk0);
    else if (col === 'jabatan') add(f.jabatan, f, jk0);
    else if (col === 'place') add(f.place, f, jk0);
    else if (col === 'kual') f.qs.forEach(x => add(x, f, jk0));
    else for (const j in f.kuota) add(JALUR[j], f, j);
  }
  return M;
}
const qtag = e => { const s = e.q - e.u; return `<span class="qt ${s <= 0 ? 'q-full' : 'q-ok'}" title="Kuota ${e.q}, sudah terisi alumni lain ${e.u}">${e.n > 1 ? nf(e.n) + ' formasi · ' : ''}${s <= 0 ? 'penuh' : 'sisa'} ${Math.max(s, 0)}/${nf(e.q)}</span>`; };
function ddItems(q) {
  const r = rowOf(D.inp), c = D.inp.dataset.c, t = norm(q).split(' ').filter(Boolean);
  const m = o => { const n = norm(o); return t.every(w => n.includes(w)); };
  D.info = optInfo(r, c);
  const ok = [...D.info.keys()].sort().filter(m), okSet = new Set(ok);
  const rest = allOpts(c).filter(o => !okSet.has(o) && m(o));
  return { ok, rest };
}
function ddRender() {
  const q = D.sheet ? $('#dd-q').value : D.q, { ok, rest } = ddItems(q), LIM = 150;
  const cur = rowOf(D.inp)[D.inp.dataset.c] || '';   // nilai tersimpan (bukan teks yang sedang diketik)
  D.items = [];
  let h = '';
  if (cur) { D.items.push(''); h += '<li class="clr" data-i="0">✕ Kosongkan kolom ini</li>'; }
  const add = (arr, other) => arr.slice(0, Math.max(0, LIM - D.items.length)).forEach(o => { D.items.push(o); h += `<li data-i="${D.items.length - 1}"${other ? ' class="other"' : ''}${o === cur ? ' aria-selected="true"' : ''}>${!other && D.info.has(o) ? qtag(D.info.get(o)) : ''}${esc(o)}</li>`; });
  add(ok, false);
  if (rest.length && D.items.length < LIM) { h += '<li class="sep">Pilihan lain — memilihnya mengosongkan kolom yang tidak cocok</li>'; add(rest, true); }
  const n = ok.length + rest.length;
  if (!D.items.length || (D.items.length === 1 && cur)) h += '<li class="sep">Tidak ada pilihan yang cocok</li>';
  else if (n > LIM) h += `<li class="sep">Menampilkan ${LIM} dari ${nf(n)} — ketik untuk menyaring</li>`;
  $('#dd-l').innerHTML = h;
  D.act = -1;
}
function ddPlace() {
  if (D.sheet) {
    const v = window.visualViewport;
    dd.style.cssText = `top:${v ? v.offsetTop : 0}px;left:0;right:0;height:${v ? v.height : innerHeight}px`;
    return;
  }
  const r = D.inp.getBoundingClientRect(), w = Math.min(Math.max(r.width, 420), innerWidth - 16);
  const below = innerHeight - r.bottom - 8, above = r.top - 8, up = below < 220 && above > below, mh = Math.max(140, Math.min(340, up ? above : below));
  dd.style.cssText = `left:${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px;width:${w}px;max-height:${mh}px;` + (up ? `bottom:${innerHeight - r.top + 2}px` : `top:${r.bottom + 2}px`);
}
function ddOpen(inp) {
  if (!dd.hidden && D.inp === inp) return;
  D.inp = inp; D.q = ''; D.sheet = MOB(); D.rid = inp.closest('tr').dataset.id; D.col = inp.dataset.c;
  dd.className = D.sheet ? 'sheet' : 'pop';
  $('#dd-t').textContent = COLNAME[inp.dataset.c];
  $('#dd-q').value = '';
  dd.hidden = false; ddRender(); ddPlace();
  if (D.sheet) { document.body.classList.add('dd-open'); $('#dd-q').focus(); } else inp.select();
}
function ddClose() { dd.hidden = true; document.body.classList.remove('dd-open'); D.inp = null; }
function ddPick(v) {
  let i = D.inp; if (!i) return;
  if (!i.isConnected) i = $(`#tb tr[data-id="${D.rid}"] input[data-c="${D.col}"]`);   // tabel sempat digambar ulang saat menu terbuka
  if (!i) return ddClose();
  ddClose();
  i.value = v;
  i.dispatchEvent(new Event('change', { bubbles: true }));
}
const ddEls = () => [...$('#dd-l').querySelectorAll('li[data-i]:not(.clr)')];   // navigasi papan ketik melewati "Kosongkan"
const ddMove = d => {
  const els = ddEls(); if (!els.length) return;
  D.act = (D.act + d + els.length) % els.length;
  els.forEach((e, k) => e.classList.toggle('act', k === D.act));
  els[D.act].scrollIntoView({ block: 'nearest' });
};
dd.addEventListener('mousedown', e => { if (e.target.id !== 'dd-q') e.preventDefault(); });   // jangan ambil fokus dari kolom (PC)
$('#dd-l').addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) ddPick(D.items[+li.dataset.i]); });
$('#dd-x').onclick = ddClose;
$('#dd-q').addEventListener('input', ddRender);
const ddEnter = () => {   // Enter: pilih baris yang disorot, atau pilihan pertama
  const els = ddEls(), li = D.act >= 0 ? els[D.act] : els[0];
  if (li) ddPick(D.items[+li.dataset.i]);
};
$('#dd-q').addEventListener('keydown', e => { if (e.key === 'Escape') ddClose(); else if (e.key === 'Enter') { e.preventDefault(); ddEnter(); } else if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(-1); } });
const isSel = e => { const i = e.target.closest && e.target.closest('input[data-c]'); return i && i.dataset.c !== 'nama' ? i : null; };
document.addEventListener('focusin', e => { const i = isSel(e); if (i && !MOB()) ddOpen(i); });
document.addEventListener('click', e => {
  const i = isSel(e);
  if (i) return ddOpen(i);
  if (!dd.hidden && !D.sheet && !dd.contains(e.target)) ddClose();
});
document.addEventListener('input', e => { const i = isSel(e); if (i && !D.sheet) { if (dd.hidden) ddOpen(i); D.q = i.value; ddRender(); ddPlace(); } });
document.addEventListener('keydown', e => {
  const i = isSel(e); if (!i || D.sheet || dd.hidden) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(-1); }
  else if (e.key === 'Enter' && D.act >= 0) { e.preventDefault(); ddEnter(); }
  else if (e.key === 'Escape' || e.key === 'Tab') ddClose();
});
document.addEventListener('focusout', e => { if (isSel(e) && !D.sheet) setTimeout(() => { if (!D.sheet && !(document.activeElement && isSel({ target: document.activeElement }))) ddClose(); }, 0); });
addEventListener('scroll', e => {   // tabel bisa bergulir sendiri saat kolom difokuskan: ikuti posisi kolom, jangan tutup
  if (dd.hidden || D.sheet || dd.contains(e.target)) return;
  const r = D.inp.getBoundingClientRect();
  if (!D.inp.isConnected || r.bottom < 0 || r.top > innerHeight) ddClose(); else ddPlace();
}, true);
addEventListener('resize', () => { if (!dd.hidden) ddPlace(); });
if (window.visualViewport) ['resize', 'scroll'].forEach(ev => visualViewport.addEventListener(ev, () => { if (!dd.hidden && D.sheet) ddPlace(); }));
function stats() {
  const q = ALL.reduce((s, f) => s + f.total, 0);
  $('#stat').textContent = `${CPNS.data.length} instansi · ${nf(ALL.length)} formasi · ${nf(q)} kuota · ${dn(S.rows)} alumni (${dn(S.rows.filter(r => r.key))} terplot)${S.rows.length > dn(S.rows) ? ` · ${S.rows.length} pilihan formasi` : ''}`;
  renderWarn();
}

/* ---------- peringatan duplikat & konflik ---------- */
const lev = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
};
function similarName(a, b) {   // a, b sudah dinormalkan dan berbeda
  const ta = a.split(' '), tb = b.split(' '), [sh, lo] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  if (sh.length >= 2 && sh.every(w => lo.includes(w))) return true;   // "Budi Santoso" ~ "Budi Santoso Putra"
  const m = Math.min(a.length, b.length);
  return m >= 5 && lev(a, b) <= (m >= 12 ? 2 : 1);                    // salah ketik
}
function warnings() {
  const W = [], byKey = {}, byNama = {};
  S.rows.forEach(r => { (byNama[pn(r)] = byNama[pn(r)] || []).push(r); if (BY[r.key]) (byKey[r.key] = byKey[r.key] || []).push(r); });
  // 1. melebihi kuota (per jalur)
  for (const [k, rs] of Object.entries(byKey)) {
    const f = BY[k];
    for (const j of Object.keys(JALUR)) {
      const m = rs.filter(r => r.jalur === JALUR[j]), c = dn(m), q = f.kuota[j] || 0;
      if (c > q) W.push({ lvl: 'bad', ids: m.map(r => r.id), t: `<b>${esc(f.jabatan)}</b> · ${esc(f.inst.singkatan)} No. ${f.id} <span class="muted">(${esc(f.place)})</span> — jalur ${JALUR[j]}: ${c} alumni untuk kuota ${q} (${esc([...new Set(m.map(r => r.nama))].join(', '))})` });
    }
  }
  // 2. alumni yang sama memilih formasi yang sama lebih dari sekali
  for (const rs of Object.values(byNama)) {
    const seen = {}; rs.forEach(r => { if (BY[r.key]) (seen[r.key] = seen[r.key] || []).push(r); });
    for (const [k, m] of Object.entries(seen)) if (m.length > 1) { const f = BY[k]; W.push({ lvl: 'bad', ids: m.map(r => r.id), t: `<b>${esc(m[0].nama)}</b> memilih formasi yang sama ${m.length}×: ${esc(f.jabatan)} · ${esc(f.inst.singkatan)} No. ${f.id}` }); }
  }
  // 3. nama mirip (kemungkinan alumni yang sama ditulis dua kali)
  const names = Object.keys(byNama);
  if (names.length <= 600) for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (similarName(names[i], names[j]))
    W.push({ lvl: 'warn', ids: [byNama[names[i]][0].id], t: `Nama mirip: “${esc(byNama[names[i]][0].nama)}” dan “${esc(byNama[names[j]][0].nama)}” — jika orang yang sama, samakan penulisannya agar tidak terhitung dua alumni` });
  // 4. satu alumni terplot di beberapa formasi berbeda
  for (const rs of Object.values(byNama)) {
    const ks = [...new Set(rs.filter(r => BY[r.key]).map(r => r.key))];
    if (ks.length > 1) W.push({ lvl: 'info', ids: [rs[0].id], t: `<b>${esc(rs[0].nama)}</b> terplot di ${ks.length} formasi berbeda — dihitung terisi di masing-masing formasi (pilihan cadangan?)` });
  }
  return W;
}
let WOPEN = null;   // null = otomatis (terbuka jika ada konflik); true/false = pilihan pengguna
document.addEventListener('click', e => { const sm = e.target.closest('details.warn > summary'); if (sm) WOPEN = !sm.parentElement.open; });
function renderWarn() {
  const W = warnings(), by = l => W.filter(w => w.lvl === l);
  BADIDS.clear(); ISSUE.clear();
  W.forEach(w => { if (w.lvl !== 'info') w.ids.forEach(i => ISSUE.add(i)); if (w.lvl === 'bad') w.ids.forEach(i => BADIDS.add(i)); });
  const nb = by('bad').length, nw = by('warn').length, ni = by('info').length;
  let h = '';
  if (W.length) {
    const sum = [nb && `<span class="t-bad">⚠️ ${nb} konflik</span>`, nw && `<span class="t-wr">${nw} peringatan</span>`, ni && `<span class="muted">${ni} info</span>`].filter(Boolean).join(' · ');
    const tg = { bad: ['t-bad', 'Konflik'], warn: ['t-wr', 'Cek'], info: ['t-in', 'Info'] };
    const li = [...by('bad'), ...by('warn'), ...by('info')].map(w => `<li><span class="tg ${tg[w.lvl][0]}">${tg[w.lvl][1]}</span><span>${w.t} <button type="button" class="lk" data-go="${esc(w.ids[0])}">lihat baris</button></span></li>`).join('');
    h = `<details class="warn ${nb ? 'w-bad' : nw ? 'w-mid' : ''}"${(WOPEN === null ? nb > 0 : WOPEN) ? ' open' : ''}><summary>${sum}</summary><ul>${li}</ul></details>`;
  } else if (S.rows.length) h = '<p class="muted">✓ Tidak ada konflik kuota, duplikat, atau nama mirip.</p>';
  ['#warnA', '#warnR'].forEach(id => { const el = $(id); if (el && el.innerHTML !== h) el.innerHTML = h; });
}
function gotoRow(id) {
  tab('alumni');
  let tr = $(`#tb tr[data-id="${id}"]`);
  if (!tr) { FA.q = FA.inst = FA.st = ''; syncFilterUI(); renderTable(); tr = $(`#tb tr[data-id="${id}"]`); }
  if (!tr) return;
  tr.scrollIntoView({ block: 'center', behavior: 'smooth' });
  tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash');
}

/* ---------- rekap ---------- */
function renderRekap() {
  const rows = rekapEntries().map(([k, rs]) => {
    const f = BY[k];
    const bad = Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0));
    return `<tr><td><b>${esc(f.jabatan)}</b><br><span class="muted">${esc(f.inst.singkatan)} · No. ${f.id}</span></td><td>${esc(f.place)}</td>
    <td>${rs.map(r => `${esc(r.nama)} <span class="muted">(${esc(r.jalur)}${r.kual ? ', ' + esc(r.kual) : ''})</span>`).join('<br>')}</td>
    <td>${Object.entries(f.kuota).map(([j, n]) => `${JALUR[j]}: ${n}`).join('<br>')}</td>
    <td class="${bad ? 'bad' : 'ok'}">${bad ? '⚠️ Melebihi kuota' : '✓ Dalam kuota'}</td></tr>`;
  });
  const un = S.rows.filter(r => !BY[r.key]);
  $('#rkp').innerHTML = (rows.length ? `<div class="tw"><table><tr><th>Formasi</th><th>Penempatan</th><th>Alumni</th><th>Kuota</th><th>Status</th></tr>${rows.join('')}</table></div>` : '<p class="empty">Belum ada alumni yang terplot.</p>') +
    (un.length ? `<p><b>Belum lengkap (${un.length}):</b> ${un.map(r => esc(r.nama)).join(', ')}</p>` : '');
}

/* ---------- jelajah formasi ---------- */
function filtered() {
  const t = norm(F.q).split(' ').filter(Boolean);
  return ALL.filter(f => (!F.inst || f.inst.id === F.inst) && (!F.jenis || f.jenis === F.jenis) && (!F.jalur || f.kuota[F.jalur] > 0) &&
    (!F.jenjang || [...f.qs].some(p => /^[ \-\/]/.test(p.toUpperCase().slice(F.jenjang.length)) && p.toUpperCase().startsWith(F.jenjang))) && t.every(w => f.hay.includes(w)));
}
const OPEN = new Set();   // kartu yang kualifikasinya sedang dibuka; dipertahankan saat daftar dirender ulang (sinkron 15 dtk)
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-k]')) d.open ? OPEN.add(d.dataset.k) : OPEN.delete(d.dataset.k); }, true);
function card(f) {
  const P = S.rows.filter(r => r.key === f.key);
  const chips = Object.entries(f.kuota).map(([j, n]) => { const c = dn(P.filter(r => r.jalur === JALUR[j])); return `<span class="chip${c > n ? ' over' : c ? ' used' : ''}">${JALUR[j]} ${c}/${n}</span>`; }).join('');
  const kq = f.kualifikasi.length
    ? `<details data-k="${esc(f.key)}"${OPEN.has(f.key) ? ' open' : ''}><summary>Kualifikasi (${f.kualifikasi.length})</summary><ul>${f.kualifikasi.map(q => `<li>${esc(q.p)}${q.s ? ` <em>— ${esc(q.s)}</em>` : ''}</li>`).join('')}</ul></details>`
    : '<p class="muted">Kualifikasi tidak dirinci di lampiran.</p>';
  return `<article class="card"><div class="top"><b>${esc(f.jabatan)}</b><span class="badge">${esc(f.jenis)}</span></div>
  <p class="sub">${esc(f.place)}</p><p class="sub">${esc(f.inst.singkatan)} · No. ${f.id}${f.kode ? ` · kode ${esc(f.kode)}` : ''} ${f.hal ? ` · hal. ${f.hal}` : ''}</p>
  <div class="chips">${chips}</div>${kq}${P.length ? `<p class="muted">👥 ${P.map(r => esc(r.nama)).join(', ')}</p>` : ''}</article>`;
}
function renderList() {
  const r = filtered();
  $('#count').textContent = `${nf(r.length)} formasi · ${nf(r.reduce((s, f) => s + f.total, 0))} kuota`;
  const html = r.slice(0, F.limit).map(card).join('') || '<p class="empty">Tidak ada formasi yang cocok.</p>';
  if (html !== renderList.last) { $('#list').innerHTML = html; renderList.last = html; }   // lewati bila tidak berubah agar scroll/state tidak terganggu
  $('#more').hidden = r.length <= F.limit;
}
function renderAll() { stats(); renderTable(); renderRekap(); renderList(); }
// Klik logo instansi -> buka tab Jelajah Formasi dengan filter instansi terpilih.
function gotoInstansi(id) {
  F = { q: '', inst: id, jenis: '', jenjang: '', jalur: '', limit: 50 };   // filter lain direset: jenis jabatan dsb. berbeda tiap instansi
  $('#fq').value = ''; ['#fjenis', '#fjenjang', '#fjalur'].forEach(i => $(i).value = '');
  $('#finst').value = id;
  tab('formasi'); renderList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function tab(n) {
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  ['alumni', 'rekap', 'formasi'].forEach(t => $('#' + t).hidden = t !== n);
  CUR = n; zoomUI();
}

/* ---------- zoom tabel (Daftar Alumni & Rekap Plot): tombol − / slider / + menempel di pojok kanan bawah kotak tabel, diingat per tab ---------- */
let CUR = 'alumni';
const ZOOM = { alumni: 100, rekap: 100 }, ZSEL = { alumni: '#alumni .tw', rekap: '#rkp' };
try { const z = JSON.parse(localStorage.getItem('cpns-zoom') || '{}'); ['alumni', 'rekap'].forEach(t => { if (z[t] >= 50 && z[t] <= 150) ZOOM[t] = z[t]; }); } catch (e) {}
const zc = document.createElement('div');
zc.id = 'zoom'; zc.hidden = true;
zc.innerHTML = '<button type="button" data-z="-10" aria-label="Perkecil" title="Perkecil">−</button><input type="range" id="zr" min="50" max="150" step="5" aria-label="Zoom tabel"><button type="button" data-z="10" aria-label="Perbesar" title="Perbesar">+</button><button type="button" id="zv" title="Kembalikan ke 100%"></button>';
document.body.append(zc);
function zoomUI() {
  const show = CUR === 'alumni' || CUR === 'rekap';
  zc.hidden = !show; if (!show) return;
  // tidak melayang: tempel tepat di bawah kotak tabel (kanan), di atas tombol Download/Import/Export
  const anchor = CUR === 'alumni' ? $('#alumni .tw') : $('#rkp');
  if (anchor.nextElementSibling !== zc) anchor.after(zc);
  $('#zr').value = ZOOM[CUR]; $('#zv').textContent = ZOOM[CUR] + '%';
  $$(ZSEL[CUR]).forEach(el => el.style.zoom = ZOOM[CUR] === 100 ? '' : ZOOM[CUR] / 100);
}
function setZoom(v) {
  ZOOM[CUR] = Math.max(50, Math.min(150, Math.round(v / 5) * 5));
  try { localStorage.setItem('cpns-zoom', JSON.stringify(ZOOM)); } catch (e) {}
  zoomUI();
}
zc.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setZoom(b.id === 'zv' ? 100 : ZOOM[CUR] + +b.dataset.z); });
$('#zr').addEventListener('input', e => setZoom(+e.target.value));

/* ---------- ekspor / impor ---------- */
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
}
function csv() {
  const L = [['Nama', 'Pilihan ke-', 'Instansi', 'Jabatan', 'Kualifikasi', 'Penempatan', 'Jalur', 'Kuota jalur', 'Alumni di formasi ini', 'No. formasi']];
  alumniRows().forEach(r => {
    const f = BY[r.key];
    L.push([r.nama, grp(r).indexOf(r) + 1, r.inst, r.jabatan, r.kual, r.place, r.jalur, f ? f.kuota[JREV[r.jalur]] || 0 : '', f ? cnt(r.key, r.jalur) : '', f ? f.id : '']);
  });
  download('rekap-plot-alumni.csv', L.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
}

/* Excel (.xlsx) dibuat di browser dengan SheetJS, dimuat dari cdnjs saat tombol diklik */
function loadXLSX() {
  return window.XLSX ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload = ok; s.onerror = no; document.head.append(s);
  });
}
async function excel() {
  try { await loadXLSX(); } catch (e) { return alert('Library Excel gagal dimuat (perlu internet). Gunakan Download CSV.'); }
  const A = [['No', 'Nama', 'Pilihan ke-', 'Instansi', 'Jabatan', 'Kualifikasi', 'Penempatan', 'Jalur', 'Kuota jalur', 'Alumni di formasi ini', 'No. formasi', 'Halaman PDF', 'Status']];
  alumniRows().forEach((r, i) => {
    const f = BY[r.key], k = f ? f.kuota[JREV[r.jalur]] || 0 : '', c = f ? cnt(r.key, r.jalur) : '';
    A.push([i + 1, r.nama, grp(r).indexOf(r) + 1, r.inst, r.jabatan, r.kual, r.place, r.jalur, k, c, f ? f.id : '', f ? (f.hal || '') : '', !f ? 'Belum lengkap' : c > k ? 'Melebihi kuota' : 'Dalam kuota']);
  });
  const B = [['Instansi', 'No. formasi', 'Jabatan', 'Penempatan', 'Kuota', 'Alumni terplot', 'Status']];
  rekapEntries().forEach(([k, rs]) => {
    const f = BY[k], bad = Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0));
    B.push([f.inst.singkatan, f.id, f.jabatan, f.place, Object.entries(f.kuota).map(([j, n]) => `${JALUR[j]}: ${n}`).join('; '), rs.map(r => `${r.nama} (${r.jalur})`).join('; '), bad ? 'Melebihi kuota' : 'Dalam kuota']);
  });
  const wb = XLSX.utils.book_new();
  [['Alumni', A, [5, 24, 10, 16, 36, 34, 44, 16, 10, 12, 12, 10, 16]], ['Rekap Formasi', B, [16, 12, 36, 44, 28, 40, 16]]].forEach(([n, d, w]) => {
    const ws = XLSX.utils.aoa_to_sheet(d); ws['!cols'] = w.map(x => ({ wch: x })); XLSX.utils.book_append_sheet(wb, ws, n);
  });
  XLSX.writeFile(wb, 'rekap-plot-alumni.xlsx');
}

/* ---------- sinkronisasi Google Sheet (opsional: aktif jika API_URL di config.js diisi) ---------- */
const API = typeof API_URL !== 'undefined' ? API_URL : '';
let kode = localStorage.getItem('cpns-kode') || '', chain = Promise.resolve();
const dirty = new Set();
let denied = false;
const setSync = t => { $('#sync').textContent = API ? t : '💾 Mode lokal (data hanya di browser ini)'; };
const slim = r => ({ id: r.id, nama: r.nama, inst: r.inst || '', jabatan: r.jabatan || '', kual: r.kual || '', place: r.place || '', jalur: r.jalur || '', key: r.key || '' });
function send(body, ids) {
  if (!API) return;
  ids.forEach(i => dirty.add(i)); setSync('⏳ Menyimpan…');
  chain = chain.then(async () => {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, kode }) });
    const j = await r.json();
    if (!j.ok) { if (j.error === 'kode') { kode = ''; localStorage.removeItem('cpns-kode'); } throw new Error(j.error || 'gagal'); }
    ids.forEach(i => dirty.delete(i)); setSync('☁️ Tersimpan');
  }).catch(e => setSync('⚠️ Gagal menyimpan (' + e.message + ')'));
}
const push = (...rs) => send({ action: 'upsert', rows: rs.map(slim) }, rs.map(r => r.id));
const remove = id => send({ action: 'delete', id }, [id]);
async function pull(first) {
  if (!API) return setSync();
  if (denied) return;
  try {
    const get = () => fetch(`${API}?action=list&kode=${encodeURIComponent(kode)}`).then(r => r.json());
    let j = await get();
    if (!j.ok && j.error === 'kode') {   // server meminta kode akses
      kode = prompt(kode ? 'Kode akses salah. Masukkan lagi:' : 'Masukkan kode akses:') || '';
      if (!kode) { denied = true; return setSync('🔒 Kode akses diperlukan — muat ulang halaman'); }
      j = await get();
    }
    if (!j.ok) { kode = ''; localStorage.removeItem('cpns-kode'); return setSync('🔒 Kode akses salah — muat ulang halaman'); }
    localStorage.setItem('cpns-kode', kode);
    if (first === true && !j.rows.length && S.rows.length && confirm(`Google Sheet masih kosong. Unggah ${S.rows.length} alumni dari browser ini?`)) { push(...S.rows); return; }
    const loc = new Map(S.rows.map(r => [r.id, r]));
    const rows = j.rows.filter(r => !(dirty.has(r.id) && !loc.has(r.id))).map(r => dirty.has(r.id) ? loc.get(r.id) : r);
    S.rows.filter(r => dirty.has(r.id) && !j.rows.some(x => x.id === r.id)).forEach(r => rows.push(r));
    S.rows = rows;
    S.rows.forEach(r => { fixInst(r); if (r.key && !BY[r.key]) r.key = ''; if (!r.key) r.n = cands(r, '').length; });
    save(); setSync('☁️ Tersinkron');
    if (!(document.activeElement && document.activeElement.closest('#tb')) && dd.hidden) renderAll();   // jangan gambar ulang saat menu pilihan terbuka
  } catch (e) { setSync('⚠️ Tidak bisa terhubung ke Google Sheet'); }
}

/* ---------- event ---------- */
document.addEventListener('click', e => {
  const lg = e.target.closest('#logos [data-inst]'); if (lg) return gotoInstansi(lg.dataset.inst);
  const go = e.target.closest('[data-go]'); if (go) return gotoRow(go.dataset.go);
  const t = e.target.closest('[data-tab],[data-act]'); if (!t) return;
  if (t.dataset.tab) return tab(t.dataset.tab);
  const a = t.dataset.act;
  if (a === 'add') { const b = rowOf(t), r = { id: uid(), nama: b.nama }; fill(r); S.rows.push(r); save(); push(r); renderAll(); const el = $(`#tb tr[data-id="${r.id}"] input[data-c=inst]`); if (el) el.focus(); }
  else if (a === 'del') { const r = rowOf(t), g = grp(r); if (confirm(g.length > 1 ? `Hapus pilihan ${g.indexOf(r) + 1} milik ${r.nama}?` : `Hapus ${r.nama}?`)) { S.rows = S.rows.filter(x => x !== r); save(); remove(r.id); renderAll(); } }
  else if (a === 'export') download('alumni-cpns.json', JSON.stringify(S, null, 1), 'application/json');
  else if (a === 'csv') csv();
  else if (a === 'xlsx') excel();
});
document.addEventListener('change', e => {
  const i = e.target.closest('input[data-c]'); if (!i) return;
  const r = rowOf(i), c = i.dataset.c, v = i.value.trim();
  if (c === 'nama') { if (!v) { i.value = r.nama; return; } const g = grp(r); g.forEach(x => x.nama = v); push(...g.filter(x => x !== r)); }
  else if (!v) r[c] = '';
  else if (opts(r, c).includes(v)) r[c] = v;
  else if (opts({ nama: r.nama }, c).includes(v)) {   // nilai sah tapi tidak cocok dengan kolom lain: ganti, lalu pertahankan kolom lain yang masih cocok dan kosongkan sisanya
    const t = { nama: r.nama, [c]: v };
    for (const k of COLS) if (k !== c && r[k] && opts(t, k).includes(r[k])) t[k] = r[k];
    COLS.forEach(k => r[k] = t[k] || '');
    r.key = ''; r.n = undefined;
    $$('#tb tr[data-id="' + r.id + '"] input[data-c]').forEach(x => { if (x.dataset.c !== 'nama') x.value = r[x.dataset.c] || ''; });
  }
  else { r[c] = ''; i.value = ''; i.placeholder = 'pilih dari daftar yang muncul'; }
  if (c !== 'nama') fill(r);
  save(); push(r); syncAll(); i.value = r[c] || ''; if (c === 'nama') renderAll();
});
$('#addf').addEventListener('submit', e => {
  e.preventDefault();
  const r = { id: uid(), nama: $('#nn').value.trim() }; if (!r.nama) return;
  const ada = grp(r);
  if (ada.length && !confirm(`“${ada[0].nama}” sudah ada di daftar. Tambahkan sebagai pilihan formasi ke-${ada.length + 1} untuk alumni yang sama?\n\n(Batal = tidak menambah. Jika ini orang berbeda, tambahkan pembeda pada nama.)`)) return;
  fill(r); S.rows.push(r); save(); push(r); $('#nn').value = '';
  FA.q = FA.inst = FA.st = ''; syncFilterUI();   // pastikan baris baru tidak tersembunyi oleh filter
  renderAll();
});
$('#aq').addEventListener('input', e => { FA.q = e.target.value; renderTable(); });
$('#ainst').addEventListener('change', e => { FA.inst = e.target.value; renderTable(); });
$('#ast').addEventListener('change', e => { FA.st = e.target.value; renderTable(); });
$('#areset').onclick = () => { FA.q = FA.inst = FA.st = ''; syncFilterUI(); renderTable(); };
$('#more').onclick = () => { F.limit += 50; renderList(); };
[['#fq', 'q'], ['#finst', 'inst'], ['#fjenis', 'jenis'], ['#fjenjang', 'jenjang'], ['#fjalur', 'jalur']].forEach(([s, k]) =>
  $(s).addEventListener(k === 'q' ? 'input' : 'change', e => { F[k] = e.target.value; F.limit = 50; renderList(); }));
$('#imp').onchange = e => {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result); if (!Array.isArray(d.rows)) throw 0;
      if (confirm(`Impor ${d.rows.length} alumni? ${API ? 'Digabung dengan data yang ada (ID sama akan diperbarui).' : 'Data saat ini akan diganti.'}`)) {
        d.rows.forEach(r => { r.id = r.id || uid(); fixInst(r); if (!BY[r.key]) r.key = ''; });
        if (API) { const m = new Map(S.rows.map(r => [r.id, r])); d.rows.forEach(r => m.set(r.id, r)); S = { rows: [...m.values()] }; push(...d.rows); } else S = { rows: d.rows };
        save(); renderAll();
      }
    } catch (x) { alert('File JSON tidak valid.'); }
  };
  rd.readAsText(e.target.files[0]); e.target.value = '';
};
$('#note').textContent = API
  ? 'Data disimpan di Google Sheet (dibagikan ke semua pengisi); salinan juga ada di browser.'
  : 'Data tersimpan di browser ini saja (localStorage), tidak dikirim ke server.';
load();
tab('alumni');
