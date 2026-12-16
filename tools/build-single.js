/* ============================================================
   وِرد — بناء ملف واحد
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بنستخدم الملفات المفصولة (css/ و js/) وإحنا بنشتغل، والملف
   ده بيرجّعهم ملف واحد تاني (dist/wird-single.html) — نفس اللي
   كان في الأول، بيتفتح بالدبل كليك من غير سيرفر، وبيتبعت لأي حد
   كملف واحد.
   طريقة الاستخدام:
       node tools/build-single.js
   ملحوظة: متعدّلش في dist بإيدك — عدّل في المصدر وابنِ تاني.
   ============================================================ */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'index.html');
const OUT = path.join(ROOT, 'dist', 'wird-single.html');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

/* أي </script> جوه كود بيتقفل بدري لو دخل جوه <script> — بنهرّبه */
function safe(text) {
  return text.replace(/<\/script/gi, '<\\/script');
}

function indent(text) {
  return text.split('\n').map(function (line) {
    return line.length ? '    ' + line : line;
  }).join('\n');
}

let html = read('index.html');
let cssCount = 0;
let jsCount = 0;

/* ---------- ١. الستايل: link → style ---------- */
html = html.replace(/[ \t]*<link rel="stylesheet" href="([^"]+)">\n/g, function (whole, href) {
  cssCount += 1;
  return '<style>\n' + indent(read(href).trim()) + '\n</style>\n';
});

/* ---------- ٢. السكربت: src → كود ---------- */
html = html.replace(/[ \t]*<script src="([^"]+)"><\/script>\n/g, function (whole, src) {
  jsCount += 1;
  return '<script>\n' + indent(safe(read(src).trim())) + '\n</script>\n';
});

/* ---------- ٣. موديول فايربيز ---------- */
html = html.replace(/[ \t]*<script type="module" src="([^"]+)"><\/script>\n/g, function (whole, src) {
  jsCount += 1;
  return '<script type="module">\n' + indent(safe(read(src).trim())) + '\n</script>\n';
});

/* ---------- ٤. الأيقونة: ملف → data URI ---------- */
const svg = read('assets/favicon.svg').trim();
const dataUri = 'data:image/svg+xml,' + encodeURIComponent(svg);
html = html.replace(/<link rel="icon" href="assets\/favicon.svg">/g, '<link rel="icon" href="' + dataUri + '">');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');

console.log('تم البناء: ' + path.relative(ROOT, OUT));
console.log('ستايلات: ' + cssCount + ' · سكربتات: ' + jsCount);
console.log('الحجم: ' + (fs.statSync(OUT).size / 1024).toFixed(0) + ' كيلوبايت');
