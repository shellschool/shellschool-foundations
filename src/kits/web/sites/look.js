// Shared look of the Harbourline pages: styles, pictures and the page frame. Everything here is an own drawing.
import { html, raw } from '../server.js';
export const CSS = `:root{--sea:#0f4c5c;--deep:#0b2f3a;--sand:#f7f3ea;--sun:#e9a23b;--ink:#17262b;--mut:#5b6d73;--line:#dcd6c8}
*{box-sizing:border-box}
body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#fff}
a{color:var(--sea)}
header.site{background:var(--deep);color:#fff;padding:14px 22px;display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center}
header.site b{font-size:20px;letter-spacing:.01em}
header.site nav{display:flex;flex-wrap:wrap;gap:4px 16px}
header.site a{color:#d7ecf1;text-decoration:none;font-size:15px}
header.site a:hover{text-decoration:underline}
main{max-width:920px;margin:0 auto;padding:22px}
h1{font-size:28px;line-height:1.2;margin:6px 0 12px}
h2{font-size:20px;margin:26px 0 10px}
.hero{background:var(--sand);border-radius:12px;padding:20px 24px;display:flex;gap:20px;align-items:center;flex-wrap:wrap}
.hero>div{flex:1;min-width:220px}
.hero img{width:210px;max-width:100%;border-radius:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;padding:0;margin:0;list-style:none}
.card{border:1px solid var(--line);border-radius:10px;padding:12px}
.card img{width:100%;height:92px;object-fit:contain;background:var(--sand);border-radius:6px}
.card a{font-weight:600;text-decoration:none;display:block;margin-top:8px}
.price{color:var(--mut)}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line)}
form.box{border:1px solid var(--line);border-radius:10px;padding:16px;max-width:460px;display:grid;gap:10px}
label{display:grid;gap:4px;font-size:14px;color:var(--mut)}
input,select,textarea{font:inherit;color:var(--ink);padding:8px 10px;border:1px solid #b9c3c5;border-radius:7px;background:#fff;width:100%}
input[type=checkbox],input[type=radio]{width:auto}
button,.button{font:inherit;font-weight:600;background:var(--sea);color:#fff;border:0;border-radius:8px;padding:9px 16px;cursor:pointer;text-decoration:none;display:inline-block}
button.quiet{background:#e7eef0;color:var(--sea)}
.note{background:var(--sand);border-left:4px solid var(--sun);padding:10px 14px;border-radius:4px;margin:14px 0}
.bad{background:#fdeeea;border-left:4px solid #c2412d;padding:10px 14px;border-radius:4px;margin:14px 0}
.good{background:#e9f6ee;border-left:4px solid #2c8a55;padding:10px 14px;border-radius:4px;margin:14px 0}
footer{color:var(--mut);font-size:14px;border-top:1px solid var(--line);margin-top:34px;padding:16px 22px}
code,pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}
pre{background:#f4f6f6;padding:12px;border-radius:8px;overflow:auto}
`;
const svg = (w, h, body, bg = '#f7f3ea') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>\n`;
export const PIC = {
  rope: svg(160, 100, '<g fill="none" stroke="#b98a4b" stroke-width="9"><ellipse cx="80" cy="50" rx="46" ry="26"/><ellipse cx="80" cy="50" rx="28" ry="14"/></g><path d="M122 58l22 18" stroke="#b98a4b" stroke-width="9" stroke-linecap="round"/>'),
  coat: svg(160, 100, '<path d="M58 22l22 8 22-8 18 16-10 14-8-6v36H58V46l-8 6-10-14z" fill="#f2c230"/><path d="M80 30v52" stroke="#a87e10" stroke-width="3"/>'),
  mug: svg(160, 100, '<rect x="52" y="28" width="46" height="48" rx="7" fill="#1f6f86"/><path d="M98 38h12a10 10 0 0 1 0 24H98" fill="none" stroke="#1f6f86" stroke-width="7"/><path d="M52 36h46" stroke="#fff" stroke-width="4"/>'),
  crate: svg(160, 100, '<rect x="44" y="24" width="72" height="54" rx="3" fill="#c99a5b"/><path d="M44 42h72M44 60h72M68 24v54M92 24v54" stroke="#8a6431" stroke-width="3"/>'),
  tape: svg(160, 100, '<circle cx="74" cy="50" r="26" fill="#d0a56a"/><circle cx="74" cy="50" r="13" fill="#f7f3ea"/><path d="M74 76h52v-8H92" fill="#e4c394"/>'),
  compass: svg(160, 100, '<circle cx="80" cy="50" r="32" fill="#c9993a"/><circle cx="80" cy="50" r="25" fill="#fffdf6"/><path d="M80 30l7 20h-14z" fill="#c2412d"/><path d="M80 70l7-20h-14z" fill="#35505a"/>'),
  gloves: svg(160, 100, '<path d="M54 78V44c0-8 10-8 10 0V30c0-7 9-7 9 0v-4c0-7 9-7 9 0v6c0-6 9-6 9 0v18l8-8c6-5 12 2 7 8L92 68v10z" fill="#d76f35"/>'),
  lantern: svg(160, 100, '<path d="M66 28h28l6 14v32H60V42z" fill="#35505a"/><rect x="68" y="44" width="24" height="26" rx="4" fill="#ffd96b"/><path d="M70 28a10 10 0 0 1 20 0" fill="none" stroke="#35505a" stroke-width="4"/>'),
  flags: svg(160, 100, '<path d="M20 26q60 24 120 0" fill="none" stroke="#5b6d73" stroke-width="2"/><path d="M34 31l20 6-12 24z" fill="#c2412d"/><path d="M66 38h22l-11 24z" fill="#f2c230"/><path d="M102 38l20-7-6 26z" fill="#1f6f86"/>'),
  wrap: svg(160, 100, '<rect x="46" y="22" width="68" height="56" rx="28" fill="#bfe0ea"/><g fill="#e8f6fa"><circle cx="64" cy="40" r="6"/><circle cx="82" cy="40" r="6"/><circle cx="98" cy="48" r="6"/><circle cx="70" cy="58" r="6"/><circle cx="88" cy="62" r="6"/></g>'),
  cap: svg(160, 100, '<path d="M50 64c0-44 60-44 60 0z" fill="#7a3f55"/><rect x="44" y="60" width="72" height="16" rx="8" fill="#99566e"/><circle cx="80" cy="26" r="7" fill="#99566e"/>'),
  knife: svg(160, 100, '<rect x="36" y="44" width="50" height="14" rx="7" fill="#8a3b2a"/><path d="M86 44h34l10 7-10 7H86z" fill="#9fb2b8"/>'),
  ship: svg(320, 180, '<circle cx="258" cy="42" r="20" fill="#e9a23b"/><path d="M0 128q40-14 80 0t80 0 80 0 80 0v52H0z" fill="#1f6f86"/><path d="M50 108h220l-26 34H76z" fill="#0b2f3a"/><g stroke="#fff" stroke-width="1.5"><rect x="92" y="84" width="34" height="24" fill="#c2412d"/><rect x="126" y="84" width="34" height="24" fill="#e9a23b"/><rect x="160" y="84" width="34" height="24" fill="#2c8a55"/><rect x="109" y="60" width="34" height="24" fill="#1f6f86"/><rect x="143" y="60" width="34" height="24" fill="#c2412d"/></g><path d="M216 108V56h30v52z" fill="#fff"/><path d="M222 66h18" stroke="#0b2f3a" stroke-width="5"/>', '#e4f1f4'),
};
export const head = (site, links, extra) => html`<header class="site"><b>${site}</b><nav>${links.map(([t, u]) => html`<a href="${u}">${t}</a>`)}</nav>${extra ?? ''}</header>`;
export const doc = ({ title, body, header = '', head: H = '', foot = 'Harbourline Logistics. A training company that exists only in this lab.' }) => html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
${H}
</head>
<body>
${header}
<main>
${body}
</main>
<footer>${foot}</footer>
</body>
</html>
`;
export { html, raw };
