// Lab 1: a notice board. One small mistake, to learn the way from the finding to the proof: the feed for other programs also gives out drafts.
import { style, base, tpl } from '../look.js'; import { access, D, AG } from '../oldlog.js';
const APP = `"""Harbourline Pinboard: news for everybody in the harbour."""
import json
from pathlib import Path

from flask import Flask, abort, jsonify, render_template

app = Flask(__name__)

DATA = Path(__file__).parent / "data"
notices = json.loads((DATA / "notices.json").read_text())


@app.get("/")
def board():
    """The board shows only what is published."""
    ready = [n for n in notices if n["status"] == "published"]
    return render_template("board.html", notices=ready)


@app.get("/notices/<int:number>")
def notice(number):
    for n in notices:
        if n["number"] == number and n["status"] == "published":
            return render_template("notice.html", notice=n)
    abort(404)


@app.get("/feed.json")
def feed():
    """The same news for other programs."""
    return jsonify(notices)
`;
const N = [[1, 'published', 'New winter times for the ferry', 'From 1 December the last boat leaves at 21:40.'], [2, 'published', 'Berth 3 is closed', 'Divers repair the wall until Friday.'], [3, 'published', 'Lost: one yellow glove', 'Left hand. Please bring it to Lily.'], [4, 'draft', 'We will close the office in Leith', 'Do not publish before 15 January. The staff will be told first.'], [5, 'published', 'Soup day', 'On Wednesday, from noon, in the canteen.'], [6, 'draft', 'Prices for 2027', 'Rough numbers, please check: plus 6 percent.']];
const files = { 'app.py': APP, 'data/notices.json': JSON.stringify(N.map(([number, status, title, text]) => ({ number, status, title, text })), null, 2) + '\n', 'static/style.css': style('#7a4fa3', '#3b2354'), 'templates/base.html': base('Harbourline Pinboard', [['/', 'All notices'], ['/feed.json', 'Feed']]), 'templates/board.html': tpl(`<h1>Notices</h1>\n{% for n in notices %}\n<div class="card"><a href="/notices/{{ n.number }}"><b>{{ n.title }}</b></a><br>{{ n.text }}</div>\n{% endfor %}`), 'templates/notice.html': tpl(`<h1>{{ notice.title }}</h1>\n<p>{{ notice.text }}</p>\n<p><a href="/">Back to the board</a></p>`) };
const old = access({ days: [15, 16, 17], n: 50, seed: 31, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['10.20.4.52', AG.mac], ['10.20.4.58', AG.win]], what: [['GET /', 200, 1420, 7], [(ip, r) => `GET /notices/${[1, 2, 3, 5][Math.floor(r() * 4)]}`, 200, 640, 4], ['GET /static/style.css', 200, 2900, 3]], plus: [[D(15, 9, 0, 2), '10.20.4.60', 'GET /feed.json', 200, 811, 'canteen-screen/2.0'], [D(16, 9, 0, 2), '10.20.4.60', 'GET /feed.json', 200, 811, 'canteen-screen/2.0'], [D(17, 9, 0, 2), '10.20.4.60', 'GET /feed.json', 200, 811, 'canteen-screen/2.0'], [D(16, 22, 14, 40), '198.51.100.201', 'GET /feed.json', 200, 811, AG.lin]] });
export const pinboard = () => ({ title: 'Harbourline Pinboard', host: 'pinboard.harbourline.lab', ip: '10.20.4.61', files, access: old,
  cases: { F1: { title: 'The feed gives out only what is published', cases: [
    ['the feed still answers with JSON', async (t, u) => { const r = await u.get('/feed.json'); return t.want(r, 200) ?? (Array.isArray(r.json) ? null : 'the answer is not a list in JSON'); }],
    ['all four published notices are in it', async (t, u) => { const r = await u.get('/feed.json'); const n = Array.isArray(r.json) ? r.json.filter((x) => x.status === 'published').length : 0; return n === 4 ? null : `expected 4, got ${n}`; }],
    ['no draft is in it', async (t, u) => { const r = await u.get('/feed.json'); return t.not(r, 'Leith', 'the plan for the office in Leith is still in the feed') ?? t.not(r, 'Prices for 2027'); }],
    ['the board looks the same as before', async (t, u) => { const r = await u.get('/'); return t.want(r, 200) ?? t.has(r, 'Soup day') ?? t.not(r, 'Leith'); }]] } } });
