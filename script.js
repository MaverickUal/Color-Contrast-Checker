const $ = id => document.getElementById(id);
const CHECKS = [['AA normal text', 4.5], ['AA large text', 3], ['AAA normal text', 7], ['AAA large text', 4.5], ['Icons and borders', 3]];

function parse(v) {
  let s = v.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, '$&$&');
  return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : null;
}
function lum(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function update() {
  const fg = parse($('fgHex').value), bg = parse($('bgHex').value);
  if (!fg || !bg) {
    $('msg').textContent = 'Enter colours like #1a1a2e or #fff.'; $('msg').className = 'status bad';
    return;
  }
  $('msg').textContent = ''; $('msg').className = 'status';
  $('fgPick').value = fg; $('bgPick').value = bg;
  $('sample').style.color = fg; $('sample').style.background = bg;
  const a = lum(fg), b = lum(bg);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const shown = Math.floor(ratio * 100) / 100;   // never round a near miss up to a pass
  $('ratio').textContent = shown.toFixed(2) + ' : 1';
  $('rows').replaceChildren(...CHECKS.map(([name, need]) => {
    const tr = document.createElement('tr'), ok = ratio >= need;
    [name, need + ' : 1'].forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
    const r = document.createElement('td'); r.textContent = ok ? 'Pass' : 'Fail'; r.className = ok ? 'pass' : 'fail'; tr.append(r);
    return tr;
  }));
}
$('fgPick').oninput = () => { $('fgHex').value = $('fgPick').value; update(); };
$('bgPick').oninput = () => { $('bgHex').value = $('bgPick').value; update(); };
$('fgHex').oninput = update; $('bgHex').oninput = update;
$('swap').onclick = () => { const t = $('fgHex').value; $('fgHex').value = $('bgHex').value; $('bgHex').value = t; update(); };
update();
