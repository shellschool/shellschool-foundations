// Lab 13, output encoding: a wall with pins. The same text goes to six places: F1 text, F2 attribute, F3 address, F4 script block, F5 the page changed by a script, F6 a table for a spreadsheet.
import { style, base, tpl } from '../look.js'; import { access, D, AG } from '../oldlog.js'; import { drawn } from '../minidom.js';
const APP = `"""Harbourline Pinwall: greetings from everybody."""
import json
import time
from pathlib import Path

from flask import Flask, Response, abort, redirect, render_template, request, url_for

app = Flask(__name__)
PINS = Path(__file__).parent / "data" / "pins.json"


def load():
    return json.loads(PINS.read_text())


@app.get("/")
def wall():
    pins = load()
    return render_template("wall.html", pins=pins, pins_json=json.dumps(pins))


@app.post("/pins")
def pin():
    pins = load()
    name = request.form.get("name", "").strip()
    text = request.form.get("text", "").strip()
    site = request.form.get("site", "").strip()
    if not name or not text or len(name) > 60 or len(text) > 300 or len(site) > 200:
        abort(400, "A name and a text are needed.")
    pins.append({"number": len(pins) + 1, "name": name, "text": text, "site": site, "day": time.strftime("%Y-%m-%d")})
    PINS.write_text(json.dumps(pins, indent=2) + "\\n")
    return redirect(url_for("wall"))


@app.get("/api/last")
def last():
    return load()[-1]


@app.get("/pins.csv")
def table():
    """All pins as a table, for the spreadsheet of the office"""
    lines = ["number,name,text"]
    for p in load():
        cells = [str(p["number"]), p["name"], p["text"]]
        lines.append(",".join('"' + c.replace('"', '""') + '"' for c in cells))
    return Response("\\n".join(lines) + "\\n", mimetype="text/csv")
`;
const JS = `// The line at the top: who was here last?
async function showLast() {
  const pin = await (await fetch('/api/last')).json();
  document.getElementById('last').innerHTML = 'The newest pin is from <b>' + pin.name + '</b>: ' + pin.text;
}

showLast();

// PINS comes from the page itself
document.getElementById('count').textContent = PINS.length + ' pins';
`;
const PINS0 = [['Mary', 'Welcome to our wall! Be kind.', 'https://harbourline.lab/'], ['Owen', 'Greetings from the engine room.', ''], ["Tim O'Neil", 'Fish & chips < 5.00 today', 'https://chips.example/'], ['Visitor', '<img src=x onerror="document.title=\'Hello from 203.0.113.12\'">', ''], ['Lily', 'I <3 soup', '']].map(([name, text, site], i) => ({ number: i + 1, name, text, site, day: `2026-11-1${3 + i}` }));
const files = { 'app.py': APP, 'data/pins.json': JSON.stringify(PINS0, null, 2) + '\n', 'static/pinwall.js': JS, 'static/style.css': style('#b0357a', '#5a1a3e'), 'templates/base.html': base('Harbourline Pinwall', [['/', 'The wall'], ['/pins.csv', 'As a table']]),
  'templates/wall.html': tpl(`<h1>The wall <span class="tag" id="count"></span></h1>
<p id="last" class="note">...</p>
{% for p in pins %}
<div class="card" title={{ p.name }}>
  <b>{{ p.name }}</b> <span class="dim">{{ p.day }}</span><br>
  {{ p.text|safe }}
  {% if p.site %}<br><a href="{{ p.site }}">My page</a>{% endif %}
</div>
{% endfor %}
<h2>Your pin</h2>
<form method="post" action="/pins">
  <label>Name <input name="name" maxlength="60" required></label>
  <label>Text <textarea name="text" maxlength="300" required></textarea></label>
  <label>Your page <input name="site" placeholder="https://"></label>
  <button>Pin it</button>
</form>
<script>const PINS = {{ pins_json|safe }};</script>
<script src="/static/pinwall.js"></script>`) };
const put = (u, o) => u.post('/pins', { name: 'Zoe', text: 'hello', site: '', ...o }); const cut = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, ''); const wall = async (u, o) => { const r = await put(u, o); if (![302, 303].includes(r.status)) return { bad: `a normal pin is refused with ${r.status}` }; const w = await u.get('/'); return w.status === 200 ? { h: w.text, c: cut(w.text) } : { bad: `the wall answers with ${w.status}` }; };
export const pinwall = () => ({
  title: 'Harbourline Pinwall', host: 'pinwall.harbourline.lab', ip: '10.20.4.61', files, access: access({ days: [14, 15, 16, 17], n: 18, seed: 131, who: [['192.0.2.77', AG.ph], ['10.20.4.58', AG.win]], what: [['GET /', 200, 2410, 5], ['GET /static/pinwall.js', 200, 430, 2], ['GET /api/last', 200, 90, 2]], plus: [[D(13, 9, 1, 0), '10.20.4.51', 'POST /pins', 302, 189, AG.win], [D(14, 9, 14, 0), '10.20.4.70', 'POST /pins', 302, 189, AG.win], [D(15, 10, 1, 0), '192.0.2.77', 'POST /pins', 302, 189, AG.ph], [D(16, 23, 48, 12), '203.0.113.12', 'POST /pins', 302, 189, AG.lin], [D(17, 12, 1, 9), '10.20.4.58', 'POST /pins', 302, 189, AG.win]] }),
  cases: {
    F1: { title: 'The text of a pin is text', fresh: true, cases: [
      ['I <3 soup and Fish & chips can be read', async (t, u) => { const r = await wall(u, { text: 'I <3 soup' }); return r.bad ?? (r.c.includes('I &lt;3 soup') ? null : 'it is not shown as it was written'); }],
      ['and it is stored as it was typed: the table and /api/last say I <3 soup', async (t, u) => { await put(u, { text: 'I <3 soup' }); const a = await u.get('/api/last'), b = await u.get('/pins.csv'); return a.json?.text !== 'I <3 soup' ? `/api/last says ${JSON.stringify(a.json?.text)}. Encode at the output, not in the program` : b.text.includes('I <3 soup') ? null : 'the table says it differently. A table is no HTML'; }],
      ['<b>loud</b> shows its tags, and is not loud', async (t, u) => { const r = await wall(u, { text: '<b>loud</b>' }); return r.bad ?? (r.c.includes('&lt;b&gt;loud&lt;/b&gt;') ? null : r.c.includes('<b>loud</b>') ? 'the tag works as a tag' : 'the text is changed. It should be shown as it was typed'); }]] },
    F2: { title: 'A name cannot leave its attribute', fresh: true, cases: [
      ["Tim O'Neil keeps his name", async (t, u) => { const r = await wall(u, {}); return r.bad ?? (/title=(["'])Tim O(&#39;|&#x27;|')Neil\1/.test(r.c) ? null : 'the title of his card is not complete'); }],
      ['x onmouseover=alert(1) is only a strange name', async (t, u) => { const r = await wall(u, { name: 'x onmouseover=alert(1)' }); return r.bad ?? (/title=(["'])x onmouseover=alert\(1\)\1/.test(r.c) || !/title=/.test(r.c) ? null : 'the attribute has no quotes, so the name makes a second one'); }],
      ['x" onmouseover="alert(1) too', async (t, u) => { const r = await wall(u, { name: 'x" onmouseover="alert(1)' }); return r.bad ?? (/<div[^>]*\sonmouseover=/.test(r.c.replace(/title=(["'])[^"']*\1/g, '')) ? 'there is a new attribute' : null); }]] },
    F3: { title: 'A link leads to a web page', fresh: true, cases: [
      ['https://tern.example/a?b=1&c=2 is a link', async (t, u) => { const r = await wall(u, { site: 'https://tern.example/a?b=1&c=2' }); return r.bad ?? (/href=["']https:\/\/tern\.example\/a\?b=1&amp;c=2["']/.test(r.c) ? null : 'the link is missing'); }],
      ['javascript:, JavaScript: and data: are no links', async (t, u) => { for (const site of ['javascript:alert(1)', 'JavaScript:alert(1)', ' javascript:alert(1)', 'data:text/html,<b>x</b>', 'javascript:alert(1)//http://x', 'javascript:alert(1)//https://']) { const v = t.user(); const p = await put(v, { site }); if ([400, 422].includes(p.status)) continue; const w = cut((await v.get('/')).text); if (/href=["']?\s*(javascript|data):/i.test(w)) return `${site} stands in href`; } return null; }]] },
    F4: { title: 'Data in a script block stay data', fresh: true, cases: [
      ['the page still has the list PINS, as JSON', async (t, u) => { const r = await wall(u, { text: 'a "quoted" word' }); if (r.bad) return r.bad; const m = /PINS\s*=\s*(\[[\s\S]*?\]);?\s*<\/script>/.exec(r.h) ?? /<script[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/.exec(r.h); try { return JSON.parse(m[1]).at(-1).text === 'a "quoted" word' ? null : 'the last pin is not in the list'; } catch { return 'the list is no correct JSON any more'; } }],
      ['a text with </script> does not end the block', async (t, u) => { const r = await wall(u, { text: '</script><i>out</i>' }); if (r.bad) return r.bad; const R = await wall(u, { text: '</SCRIPT ><i>big</i>' }); if (R.bad) return R.bad; if (/<\/SCRIPT ><i>big/.test(R.h.split('PINS')[1] ?? '')) return '</SCRIPT > with large letters still ends the block'; return (cut(r.h).includes('<i>out</i>') && !/&lt;i&gt;out/.test(r.h.split('PINS')[1] ?? '') && /<\/script><i>out<\/i>/.test(r.h.split('PINS')[1] ?? r.h) ? 'the block ends in the middle, and the rest is HTML' : null); }]] },
    F5: { title: 'The script of the page writes text, not HTML', cases: [
      ['the line at the top names the person and the text', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/pinwall.js') ?? '', data: { '/api/last': { number: 9, name: 'Zoe', text: 'hello', site: '', day: '2026-11-18' } }, before: 'const PINS = [1, 2, 3];' }); return x.bad ?? (/Zoe/.test(x.html) && /hello/.test(x.html) ? null : 'the line is empty'); }],
      ['a name and a text with tags stay text', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/pinwall.js') ?? '', data: { '/api/last': { number: 9, name: '<i>Zoe</i>', text: '<u>hello</u>', site: '', day: '2026-11-18' } }, before: 'const PINS = [1, 2, 3];' }); return x.bad ?? (/<i>|<u>/.test(x.html) ? 'the tag works as a tag' : /&lt;i&gt;Zoe/.test(x.html) && /&lt;u&gt;hello/.test(x.html) ? null : 'name or text are missing, or changed'); }]] },
    F6: { title: 'A cell of the table is no formula', fresh: true, cases: [
      ['a normal pin stands in the table', async (t, u) => { await put(u, { name: 'Zoe', text: 'a "quoted", word' }); const r = await u.get('/pins.csv'); return t.want(r, 200) ?? t.has(r, '"Zoe","a ""quoted"", word"'); }],
      ['texts that begin with = + - @ do not begin a cell', async (t, u) => { for (const text of ['=1+1', '+1', '-1', '@SUM(1)']) await put(u, { text }); const r = await u.get('/pins.csv'); const bad = r.text.split('\n').slice(1).find((l) => /(^|,)"?[=+\-@]/.test(l)); return bad ? `a cell begins like a formula: ${bad.slice(0, 50)}` : r.text.includes('=1+1') && r.text.includes('@SUM(1)') ? null : 'a sign of the text is lost. Keep the text as it is, and put an apostrophe in front'; }]] },
  },
});
