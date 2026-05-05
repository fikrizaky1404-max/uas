var sirkuit = [];
var nextId  = 1;

// ============================================================
//  NAVIGASI TAB
// ============================================================
function showTab(id, el) {
  document.querySelectorAll('.section').forEach(function(s) { s.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
  document.getElementById('tab-' + id).classList.add('active');
  el.classList.add('active');
  if (id === 'panel')    renderPanel();
  if (id === 'gangguan') renderGangguanSelect();
}

// ============================================================
//  REKOMENDASI PROTEKSI
// ============================================================
function rekomendasi(daya, teg) {
  var arus = daya / teg;
  if (arus <= 4)  return { tipe: 'MCB',  rating: 6 };
  if (arus <= 8)  return { tipe: 'MCB',  rating: 10 };
  if (arus <= 13) return { tipe: 'MCB',  rating: 16 };
  if (arus <= 20) return { tipe: 'MCB',  rating: 25 };
  if (arus <= 25) return { tipe: 'MCCB', rating: 32 };
  if (arus <= 40) return { tipe: 'MCCB', rating: 50 };
  return { tipe: 'MCCB', rating: 63 };
}

// ============================================================
//  STATUS SIRKUIT
// ============================================================
function statusSirkuit(s) {
  var arus = s.hubungSingkat ? s.rating * 10 : s.daya / s.tegangan;
  if (s.hubungSingkat) {
    return { label: 'SHORT CIRCUIT', cls: 'b-err', arus: arus };
  }
  var tripFactor = s.tipe === 'MCCB' ? 1.25 : s.tipe === 'FUSE' ? 1.0 : 1.1;
  if (arus > s.rating * tripFactor) return { label: 'TRIP',     cls: 'b-err',  arus: arus };
  if (arus > s.rating * 0.9)        return { label: 'OVERLOAD', cls: 'b-warn', arus: arus };
  return { label: 'NORMAL', cls: 'b-ok', arus: arus };
}

// ============================================================
//  TAB TAMBAH : ISI TEMPLATE
// ============================================================
function isiTemplate() {
  var v = document.getElementById('tmpl').value;
  if (!v || v === '' || v === 'custom|0') {
    if (v === 'custom|0') {
      document.getElementById('inp-nama').value = '';
      document.getElementById('inp-daya').value = '';
    }
    hitungRek();
    return;
  }
  var parts = v.split('|');
  document.getElementById('inp-nama').value = parts[0];
  document.getElementById('inp-daya').value = parts[1];
  hitungRek();
}

function hitungRek() {
  var daya = parseFloat(document.getElementById('inp-daya').value) || 0;
  var teg  = parseFloat(document.getElementById('inp-tegangan').value) || 220;
  var box  = document.getElementById('rek-box');
  if (daya <= 0) { box.style.display = 'none'; return; }
  var r    = rekomendasi(daya, teg);
  var arus = (daya / teg).toFixed(2);
  box.style.display = 'block';
  box.innerHTML = '<b>Rekomendasi:</b> Arus = ' + arus + ' A &nbsp;&rarr;&nbsp; ' + r.tipe + ' ' + r.rating + 'A';
}

function pakaiRek() {
  var daya = parseFloat(document.getElementById('inp-daya').value) || 0;
  var teg  = parseFloat(document.getElementById('inp-tegangan').value) || 220;
  if (daya <= 0) { alert('Masukkan daya terlebih dahulu.'); return; }
  var r = rekomendasi(daya, teg);
  document.getElementById('inp-tipe').value   = r.tipe;
  document.getElementById('inp-rating').value = r.rating;
}

function tambahSirkuit() {
  var nama   = document.getElementById('inp-nama').value.trim();
  var daya   = parseFloat(document.getElementById('inp-daya').value) || 0;
  var teg    = parseFloat(document.getElementById('inp-tegangan').value) || 220;
  var tipe   = document.getElementById('inp-tipe').value;
  var rating = parseFloat(document.getElementById('inp-rating').value) || 0;

  if (!nama)     { alert('Nama sirkuit tidak boleh kosong.');       return; }
  if (daya <= 0) { alert('Daya harus lebih dari 0 Watt.');         return; }
  if (rating <= 0){ alert('Rating proteksi harus lebih dari 0 A.'); return; }

  sirkuit.push({ id: nextId++, nama: nama, daya: daya, tegangan: teg, tipe: tipe, rating: rating, hubungSingkat: false });

  // reset form
  document.getElementById('inp-nama').value   = '';
  document.getElementById('inp-daya').value   = '';
  document.getElementById('inp-rating').value = '';
  document.getElementById('inp-tipe').value   = 'MCB';
  document.getElementById('tmpl').value       = '';
  document.getElementById('rek-box').style.display = 'none';

  alert('Sirkuit "' + nama + '" berhasil ditambahkan ke panel!');
}

// ============================================================
//  TAB PANEL : RENDER
// ============================================================
function hapusSirkuit(id) {
  if (!confirm('Hapus sirkuit ini?')) return;
  sirkuit = sirkuit.filter(function(s) { return s.id !== id; });
  renderPanel();
}

function renderPanel() {
  var total = 0, totalArus = 0;
  sirkuit.forEach(function(s) { total += s.daya; totalArus += s.daya / s.tegangan; });

  document.getElementById('st-jml').textContent   = sirkuit.length;
  document.getElementById('st-beban').textContent = total + 'W';
  document.getElementById('st-arus').textContent  = totalArus.toFixed(2) + 'A';

  var tbody = document.getElementById('tbl-panel');
  if (sirkuit.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty">Belum ada sirkuit. Tambahkan via menu Tambah Sirkuit.</td></tr>';
    document.getElementById('rek-panel').innerHTML = '';
    return;
  }

  var html = '';
  sirkuit.forEach(function(s, i) {
    var st = statusSirkuit(s);
    html += '<tr>';
    html += '<td>' + (i + 1) + '</td>';
    html += '<td>' + s.nama + '</td>';
    html += '<td>' + s.daya + ' W</td>';
    html += '<td>' + st.arus.toFixed(2) + ' A</td>';
    html += '<td>' + s.tipe + '</td>';
    html += '<td>' + s.rating + ' A</td>';
    html += '<td><span class="badge ' + st.cls + '">' + st.label + '</span></td>';
    html += '<td><button class="btn btn-danger" style="padding:3px 10px;font-size:11px" onclick="hapusSirkuit(' + s.id + ')">Hapus</button></td>';
    html += '</tr>';
  });
  tbody.innerHTML = html;

  // Rekomendasi / alert
  var rekHtml = '';
  var adaMasalah = false;
  sirkuit.forEach(function(s) {
    var st = statusSirkuit(s);
    var r  = rekomendasi(s.daya, s.tegangan);
    if (st.label === 'OVERLOAD') {
      rekHtml += '<div class="alert alert-warn">&#9888; [' + s.nama + '] Mendekati batas! Disarankan naikkan ke ' + r.tipe + ' ' + r.rating + 'A.</div>';
      adaMasalah = true;
    } else if (st.label === 'TRIP') {
      rekHtml += '<div class="alert alert-err">&#10007; [' + s.nama + '] Proteksi TRIP! Ganti ke ' + r.tipe + ' ' + r.rating + 'A dan periksa beban.</div>';
      adaMasalah = true;
    } else if (st.label === 'SHORT CIRCUIT') {
      rekHtml += '<div class="alert alert-err">&#9889; [' + s.nama + '] HUBUNG SINGKAT terdeteksi! Periksa kabel dan isolasi segera.</div>';
      adaMasalah = true;
    }
  });
  if (!adaMasalah) rekHtml = '<div class="alert alert-ok">&#10003; Semua sirkuit dalam kondisi normal.</div>';
  document.getElementById('rek-panel').innerHTML = rekHtml;
}

// ============================================================
//  TAB GANGGUAN
// ============================================================
function renderGangguanSelect() {
  var sel = document.getElementById('sel-sirkuit');
  sel.innerHTML = '';
  if (sirkuit.length === 0) {
    sel.innerHTML = '<option>Belum ada sirkuit — tambahkan dulu</option>';
    return;
  }
  sirkuit.forEach(function(s) {
    sel.innerHTML += '<option value="' + s.id + '">' + s.nama + ' (' + s.daya + 'W)</option>';
  });
}

function getSirkuitById(id) {
  return sirkuit.find(function(s) { return s.id === parseInt(id); });
}

function tampilLog(html) {
  document.getElementById('log-gangguan').innerHTML = html;
  // refresh select agar nama/daya terupdate
  renderGangguanSelect();
}

function tambahBeban() {
  var id     = document.getElementById('sel-sirkuit').value;
  var s      = getSirkuitById(id);
  var tambah = parseFloat(document.getElementById('inp-tambah').value) || 0;
  if (!s)          { alert('Pilih sirkuit terlebih dahulu.'); return; }
  if (tambah <= 0) { alert('Masukkan nilai daya yang akan ditambahkan.'); return; }

  s.daya += tambah;
  s.hubungSingkat = false;
  var st = statusSirkuit(s);
  var cls = st.label === 'NORMAL' ? 'alert-ok' : st.label === 'OVERLOAD' ? 'alert-warn' : 'alert-err';
  tampilLog('<div class="alert ' + cls + '">Beban [' + s.nama + '] sekarang <b>' + s.daya + 'W</b> | Arus: ' + st.arus.toFixed(2) + 'A | Status: <b>' + st.label + '</b></div>');
}

function hubungSingkat() {
  var id = document.getElementById('sel-sirkuit').value;
  var s  = getSirkuitById(id);
  if (!s) { alert('Pilih sirkuit terlebih dahulu.'); return; }
  s.hubungSingkat = true;
  var st = statusSirkuit(s);
  tampilLog('<div class="alert alert-err">&#9889; HUBUNG SINGKAT pada [' + s.nama + '] diaktifkan! Arus melonjak ke <b>' + st.arus.toFixed(1) + 'A</b> — Proteksi TRIP!</div>');
}

function resetSirkuit() {
  var id = document.getElementById('sel-sirkuit').value;
  var s  = getSirkuitById(id);
  if (!s) { alert('Pilih sirkuit terlebih dahulu.'); return; }
  s.hubungSingkat = false;
  tampilLog('<div class="alert alert-ok">&#10003; [' + s.nama + '] berhasil direset ke kondisi normal.</div>');
}

// ============================================================
//  TAB REKOMENDASI
// ============================================================
function hitungRekSaja() {
  var daya = parseFloat(document.getElementById('rek-daya').value) || 0;
  var teg  = parseFloat(document.getElementById('rek-teg').value)  || 220;
  var box  = document.getElementById('rek-hasil');
  if (daya <= 0) { box.innerHTML = ''; return; }
  var r    = rekomendasi(daya, teg);
  var arus = (daya / teg).toFixed(2);
  box.innerHTML =
    '<div class="rec-box">' +
    '<b>Hasil untuk ' + daya + 'W / ' + teg + 'V:</b><br>' +
    'Arus = ' + arus + ' A &nbsp;|&nbsp; ' +
    'Rekomendasi Proteksi: <b>' + r.tipe + ' ' + r.rating + 'A</b>' +
    '</div>';
}
