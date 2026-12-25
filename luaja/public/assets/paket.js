/* LUAJA — formulir level layanan di portal: total mengikuti level, bahasa, masa bayar, mata uang dan kategori.
 * Harga dihitung server dan dikirim sebagai JSON; skrip ini hanya memilih dan menampilkan. */
(function () {
  'use strict';
  var f = document.querySelector('[data-plan]');
  if (!f) return;
  var prices = {};
  try { prices = JSON.parse(f.querySelector('[data-prices]').textContent || '{}'); } catch (e) { prices = {}; }
  var val = function (n) { var el = f.querySelector('input[name=' + n + ']:checked'); return el ? el.value : ''; };
  var paint = function () {
    var level = val('level'), masa = val('masa') || 'tahun', cur = val('mata_uang') || 'IDR';
    var all = level === 'lengkap', month = masa === 'bulan';
    f.querySelectorAll('input[name=bahasa]').forEach(function (r) { r.disabled = all; });
    var an = f.querySelector('[data-all-note]'); if (an) an.hidden = !all;
    f.querySelectorAll('input[name=kategori]').forEach(function (r) { r.disabled = month && r.value !== 'umum'; if (month && r.value === 'umum') r.checked = true; });
    var mn = f.querySelector('[data-month-note]'); if (mn) mn.hidden = !month;
    var tier = month ? 'umum' : (val('kategori') || 'umum');
    var out = prices[level + '|' + masa + '|' + tier + '|' + cur];
    f.querySelector('[data-total]').textContent = out || '—';
  };
  f.addEventListener('change', paint);
  paint();
})();
