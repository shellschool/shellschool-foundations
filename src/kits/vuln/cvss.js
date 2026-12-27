// CVSS 3.1 and 4.0, by the official formulas. No window here: app-score.js shows it.
// 3.1: https://www.first.org/cvss/v3.1/specification-document (section 7 and appendix A)
// 4.0: https://www.first.org/cvss/v4.0/specification-document. The table of scores and the interpolation follow the reference implementation
//      https://github.com/FIRSTdotorg/cvss-v4-calculator, Copyright (c) 2023 FIRST.ORG, Inc., Red Hat, and contributors, BSD-2-Clause (full text at the end of this file).
const LT = '100:9.8 9.5 9.4 8.7 9.1 8.1 9.4 8.9 8.6 7.4 7.7 6.4 8.7 7.5 7.4 6.3 6.3 4.9|101:9.4 8.9 8.8 7.7 7.6 6.7 8.6 7.6 7.4 5.8 5.9 5 7.2 5.7 5.7 5.2 5.2 2.5|102:8.3 7 5.4 6.5 5.8 2.6 5.3 2.1 1.3|110:9.5 9 8.8 7.6 7.6 7 9 7.7 7.5 6.2 6.1 5.3 7.7 6.6 6.8 5.9 5.2 3|111:8.9 7.8 7.6 6.7 6.2 5.8 7.4 5.9 5.7 5.7 4.7 2.3 6.1 5.2 5.7 2.9 2.4 1.6|112:7.1 5.9 3 5.8 2.6 1.5 2.3 1.3 0.6|200:9.3 8.7 8.6 7.2 7.5 5.8 8.6 7.4 7.4 6.1 5.6 3.4 7 5.4 5.2 4 4 2.2|201:8.5 7.5 7.4 5.5 6.2 5.1 7.2 5.7 5.5 4.1 4.6 1.9 5.3 3.6 3.4 1.9 1.9 0.8|202:6.4 5.1 2 4.7 2.1 1.1 2.4 0.9 0.4|210:8.8 7.5 7.3 5.3 6 5 7.3 5.5 5.9 4 4.1 2 5.4 4.3 4.5 2.2 2 1.1|211:7.5 5.5 5.8 4.5 4 2.1 6.1 5.1 4.8 1.8 2 0.9 4.6 1.8 1.7 0.7 0.8 0.2|212:5.3 2.4 1.4 2.4 1.2 0.5 1 0.3 0.1|000:10 9.9 9.8 9.5 9.5 9.2 10 9.6 9.3 8.7 9.1 8.1 9.3 9 8.9 8 8.1 6.8|001:9.8 9.5 9.5 9.2 9 8.4 9.3 9.2 8.9 8.1 8.1 6.5 8.8 8 7.8 7 6.9 4.8|002:9.2 8.2 7.2 7.9 6.9 5 6.9 5.5 2.7|010:9.9 9.7 9.5 9.2 9.2 8.5 9.5 9.1 9 8.3 8.4 7.1 9.2 8.1 8.2 7.1 7.2 5.3|011:9.5 9.3 9.2 8.5 8.5 7.3 9.2 8.2 8 7.2 7 5.9 8.4 7 7.1 5.2 5 3|012:8.6 7.5 5.2 7.1 5.2 2.9 6.3 2.9 1.7';
const TAIL = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 2; c++) TAIL.push(`${a}${b}${c}`);
export const LOOKUP = {}; for (const p of LT.split('|')) { const [h, v] = p.split(':'); const n = v.split(' ').map(Number); const T = n.length === 18 ? TAIL : TAIL.filter((t) => t[2] === '1'); n.forEach((x, i) => { LOOKUP[h + T[i]] = x; }); }
// ---- the metrics: [name, question, {value: [name, what it means]}] ----
const N = (o) => o, IM = (what) => ({ H: ['High', `${what} is lost completely, or the part that is lost matters a lot`], L: ['Low', `Some of it is lost, but the attacker cannot choose what, or the damage is limited`], N: ['None', 'No loss'] });
export const M31 = N({
  AV: ['Attack Vector', 'From how far away can it be attacked?', { N: ['Network', 'Across the internet or any network with routers'], A: ['Adjacent', 'Only from the same local network, or by radio nearby'], L: ['Local', 'Needs access to the computer itself, or a file that somebody opens there'], P: ['Physical', 'The attacker must touch the device'] }],
  AC: ['Attack Complexity', 'Does it need luck or conditions that the attacker cannot control?', { L: ['Low', 'It works again and again, whenever the attacker wants'], H: ['High', 'It needs preparation or a condition outside the control of the attacker'] }],
  PR: ['Privileges Required', 'Which rights must the attacker already have?', { N: ['None', 'No account at all'], L: ['Low', 'An ordinary account'], H: ['High', 'The rights of an administrator'] }],
  UI: ['User Interaction', 'Must another person do something?', { N: ['None', 'Nobody has to help'], R: ['Required', 'Somebody must click, open or accept something'] }],
  S: ['Scope', 'Does the damage cross a security border?', { U: ['Unchanged', 'The damage stays under the same security authority'], C: ['Changed', 'It reaches something that another authority protects, for example the host of a virtual machine'] }],
  C: ['Confidentiality', 'Can secrets be read?', IM('Secrecy')], I: ['Integrity', 'Can data be changed?', IM('Trust in the data')], A: ['Availability', 'Can it be made to stop?', IM('Access')],
});
export const T31 = N({
  E: ['Exploit Code Maturity', 'How far is the attack code?', { X: ['Not Defined', 'No information. Counts like High'], H: ['High', 'Works by itself everywhere, or is not needed'], F: ['Functional', 'Working code exists'], P: ['Proof-of-Concept', 'A demonstration exists'], U: ['Unproven', 'No code is known'] }],
  RL: ['Remediation Level', 'Is there a repair?', { X: ['Not Defined', 'No information. Counts like Unavailable'], U: ['Unavailable', 'No solution yet'], W: ['Workaround', 'Somebody other than the maker offers a way around it'], T: ['Temporary Fix', 'An official, but temporary fix'], O: ['Official Fix', 'A complete patch of the maker'] }],
  RC: ['Report Confidence', 'How sure is it that the hole exists?', { X: ['Not Defined', 'No information. Counts like Confirmed'], C: ['Confirmed', 'The maker says so, or it was reproduced'], R: ['Reasonable', 'Details are public, but not everything is proven'], U: ['Unknown', 'There are only hints'] }],
});
const REQ = (w) => ({ X: ['Not Defined', 'No information'], H: ['High', `Losing ${w} would be a disaster here`], M: ['Medium', 'It would be serious'], L: ['Low', 'It would hardly matter'] });
const mod = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['M' + k, ['Modified ' + v[0], 'Is it different in our house?', { X: ['Not Defined', 'Same as the base value'], ...v[2] }]]));
export const E31 = N({ CR: ['Confidentiality Requirement', 'How important is secrecy for this system?', REQ('secrecy')], IR: ['Integrity Requirement', 'How important are correct data?', REQ('trust in the data')], AR: ['Availability Requirement', 'How important is it that it runs?', REQ('access')], ...mod(M31) });
const IV = IM('Everything'), SV = { H: ['High', 'Other systems are hit hard'], L: ['Low', 'Other systems are touched a little'], N: ['None', 'Other systems are not touched'] };
export const M40 = N({
  AV: M31.AV, AC: ['Attack Complexity', 'Must the attacker get around a protection?', { L: ['Low', 'There is no protection to get around'], H: ['High', 'A protection must be beaten first, for example random memory addresses or a secret of this target'] }],
  AT: ['Attack Requirements', 'Must something be true about the target that the attacker cannot decide?', { N: ['None', 'It works on every installation'], P: ['Present', 'It needs a special setup, a race that must be won, or a place between two computers'] }],
  PR: M31.PR, UI: ['User Interaction', 'Must another person do something?', { N: ['None', 'Nobody has to help'], P: ['Passive', 'Somebody uses the system in the normal way, for example opens a page'], A: ['Active', 'Somebody must do something special, for example ignore a warning'] }],
  VC: ['Vulnerable System Confidentiality', 'Can secrets of this system be read?', IV], VI: ['Vulnerable System Integrity', 'Can data of this system be changed?', IV], VA: ['Vulnerable System Availability', 'Can this system be made to stop?', IV],
  SC: ['Subsequent System Confidentiality', 'Can secrets of OTHER systems be read?', SV], SI: ['Subsequent System Integrity', 'Can data of OTHER systems be changed?', SV], SA: ['Subsequent System Availability', 'Can OTHER systems be made to stop?', SV],
});
export const T40 = N({ E: ['Exploit Maturity', 'What is known about attacks?', { X: ['Not Defined', 'No information. Counts like Attacked'], A: ['Attacked', 'Attacks were reported, or a finished tool exists'], P: ['Proof-of-Concept', 'Demonstration code is public, no attacks known'], U: ['Unreported', 'Neither code nor attacks are known'] }] });
const safety = (o) => { const c = structuredClone(o); for (const k of ['MSI', 'MSA']) c[k][2] = { X: c[k][2].X, S: ['Safety', 'People could be hurt'], H: c[k][2].H, L: c[k][2].L, N: ['Negligible', 'Other systems are not touched'] }; c.MSC[2].N = ['Negligible', 'Other systems are not touched']; return c; };
export const E40 = N({ CR: E31.CR, IR: E31.IR, AR: E31.AR, ...safety(mod(M40)) });
export const S40 = N({
  S: ['Safety', 'Can people be hurt?', { X: ['Not Defined', ''], N: ['Negligible', 'No, or only slightly'], P: ['Present', 'Yes, an injury is possible'] }], AU: ['Automatable', 'Can an attacker do all steps by machine, against many targets?', { X: ['Not Defined', ''], N: ['No', 'Some step needs a person'], Y: ['Yes', 'All steps can be automated'] }],
  R: ['Recovery', 'Does the system come back by itself?', { X: ['Not Defined', ''], A: ['Automatic', 'By itself'], U: ['User', 'Somebody must restart it'], I: ['Irrecoverable', 'It is lost'] }], V: ['Value Density', 'How much does one hit give the attacker?', { X: ['Not Defined', ''], D: ['Diffuse', 'One small system'], C: ['Concentrated', 'A rich target, such as a server'] }],
  RE: ['Vulnerability Response Effort', 'How hard is the repair?', { X: ['Not Defined', ''], L: ['Low', 'Easy'], M: ['Moderate', 'Some work, some interruption'], H: ['High', 'Hard, or somebody must travel there'] }], U: ['Provider Urgency', 'What does the maker say?', { X: ['Not Defined', ''], Clear: ['Clear', 'Only information'], Green: ['Green', 'Reduced urgency'], Amber: ['Amber', 'Moderate urgency'], Red: ['Red', 'Highest urgency'] }],
});
export const rating = (s) => (s === 0 ? 'None' : s < 4 ? 'Low' : s < 7 ? 'Medium' : s < 9 ? 'High' : 'Critical');
// ---- reading and writing a vector ----
export const SETS = { 3.1: { base: M31, threat: T31, env: E31, extra: {} }, '4.0': { base: M40, threat: T40, env: E40, extra: S40 } };
export function parse(text) { // => {ver, m, err}
  const p = String(text).trim().replace(/^\(|\)$/g, '').split('/'); const v = /^CVSS:(\d\.\d)$/.exec(p[0])?.[1]; if (!v) return { err: 'A vector begins with CVSS:3.1/ or CVSS:4.0/' }; if (v !== '3.1' && v !== '4.0' && v !== '3.0') return { err: `Version ${v} is not supported here` };
  const S = SETS[v === '3.0' ? '3.1' : v], all = { ...S.base, ...S.threat, ...S.env, ...S.extra }, m = {}; for (const x of p.slice(1)) { if (!x) continue; const [k, w] = x.split(':'); if (!Object.hasOwn(all, k)) return { err: `${k || x} is not a metric of CVSS ${v}` }; if (w === undefined || !Object.hasOwn(all[k][2], w)) return { err: `${k} cannot be ${w ?? 'empty'}. Possible: ${Object.keys(all[k][2]).join(', ')}` }; if (m[k]) return { err: `${k} stands there twice` }; m[k] = w; }
  const miss = Object.keys(S.base).filter((k) => !m[k]); if (miss.length) return { err: `Missing: ${miss.join(', ')}`, ver: v, m }; return { ver: v, m };
}
export function vector(ver, m) { const S = SETS[ver]; return `CVSS:${ver}/` + Object.keys({ ...S.base, ...S.threat, ...S.env, ...S.extra }).filter((k) => m[k] && m[k] !== 'X').map((k) => `${k}:${m[k]}`).join('/'); }
// ---- 3.1 ----
export const W31 = { AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }, AC: { L: 0.77, H: 0.44 }, PR: { U: { N: 0.85, L: 0.62, H: 0.27 }, C: { N: 0.85, L: 0.68, H: 0.5 } }, UI: { N: 0.85, R: 0.62 }, CIA: { H: 0.56, L: 0.22, N: 0 }, E: { X: 1, H: 1, F: 0.97, P: 0.94, U: 0.91 }, RL: { X: 1, U: 1, W: 0.97, T: 0.96, O: 0.95 }, RC: { X: 1, C: 1, R: 0.96, U: 0.92 }, REQ: { X: 1, H: 1.5, M: 1, L: 0.5 } };
export const roundup = (x) => { const i = Math.round(x * 100000); return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10; };
export function score31(m) {
  const W = W31, exp = (av, ac, pr, ui, s) => 8.22 * W.AV[av] * W.AC[ac] * W.PR[s][pr] * W.UI[ui];
  const iss = 1 - (1 - W.CIA[m.C]) * (1 - W.CIA[m.I]) * (1 - W.CIA[m.A]); const ch = m.S === 'C'; const impact = ch ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss; const expl = exp(m.AV, m.AC, m.PR, m.UI, m.S); const base = impact <= 0 ? 0 : roundup(Math.min(ch ? 1.08 * (impact + expl) : impact + expl, 10));
  const tf = W.E[m.E ?? 'X'] * W.RL[m.RL ?? 'X'] * W.RC[m.RC ?? 'X']; const temporal = roundup(base * tf);
  const g = (k) => (m['M' + k] && m['M' + k] !== 'X' ? m['M' + k] : m[k]); const mc = g('S') === 'C', R = (k) => W.REQ[m[k] ?? 'X']; const miss = Math.min(1 - (1 - R('CR') * W.CIA[g('C')]) * (1 - R('IR') * W.CIA[g('I')]) * (1 - R('AR') * W.CIA[g('A')]), 0.915); const mi = mc ? 7.52 * (miss - 0.029) - 3.25 * (miss * 0.9731 - 0.02) ** 13 : 6.42 * miss; const me = exp(g('AV'), g('AC'), g('PR'), g('UI'), g('S')); const env = mi <= 0 ? 0 : roundup(roundup(Math.min(mc ? 1.08 * (mi + me) : mi + me, 10)) * tf);
  const has = (o) => Object.keys(o).some((k) => m[k] && m[k] !== 'X'); return { base, temporal, env, iss, impact, expl, tf, miss, mi, me, changed: ch, hasT: has(T31), hasE: has(E31), score: has(E31) ? env : has(T31) ? temporal : base };
}
// ---- 4.0 ----
const L4 = { AV: 'NALP', PR: 'NLH', UI: 'NPA', AC: 'LH', AT: 'NP', VC: 'HLN', VI: 'HLN', VA: 'HLN', SC: '_HLN', SI: 'SHLN', SA: 'SHLN', CR: 'HML', IR: 'HML', AR: 'HML' }; const dist = (k, a, b) => L4[k].indexOf(a) - L4[k].indexOf(b);
const V = (s) => s.split(' ').map((x) => Object.fromEntries(x.split('/').map((y) => y.split(':'))));
const MAX = {
  1: [V('AV:N/PR:N/UI:N'), V('AV:A/PR:N/UI:N AV:N/PR:L/UI:N AV:N/PR:N/UI:P'), V('AV:P/PR:N/UI:N AV:A/PR:L/UI:P')], 2: [V('AC:L/AT:N'), V('AC:H/AT:N AC:L/AT:P')], 4: [V('SC:H/SI:S/SA:S'), V('SC:H/SI:H/SA:H'), V('SC:L/SI:L/SA:L')],
  3: { '00': V('VC:H/VI:H/VA:H/CR:H/IR:H/AR:H'), '01': V('VC:H/VI:H/VA:L/CR:M/IR:M/AR:H VC:H/VI:H/VA:H/CR:M/IR:M/AR:M'), 10: V('VC:L/VI:H/VA:H/CR:H/IR:H/AR:H VC:H/VI:L/VA:H/CR:H/IR:H/AR:H'), 11: V('VC:L/VI:H/VA:L/CR:H/IR:M/AR:H VC:L/VI:H/VA:H/CR:H/IR:M/AR:M VC:H/VI:L/VA:H/CR:M/IR:H/AR:M VC:H/VI:L/VA:L/CR:M/IR:H/AR:H VC:L/VI:L/VA:H/CR:H/IR:H/AR:M'), 21: V('VC:L/VI:L/VA:L/CR:H/IR:H/AR:H') },
}; const DEPTH = { 1: [1, 4, 5], 2: [1, 2], 3: { '00': 7, '01': 6, 10: 8, 11: 8, 21: 10 }, 4: [6, 5, 4] };
export const eff40 = (m, k) => (k === 'E' ? (m.E && m.E !== 'X' ? m.E : 'A') : /^[CIA]R$/.test(k) ? (m[k] && m[k] !== 'X' ? m[k] : 'H') : m['M' + k] && m['M' + k] !== 'X' ? m['M' + k] : m[k]);
export function macro(m) { const g = (k) => eff40(m, k), f = (k, v) => g(k) === v; const e1 = f('AV', 'N') && f('PR', 'N') && f('UI', 'N') ? 0 : (f('AV', 'N') || f('PR', 'N') || f('UI', 'N')) && !f('AV', 'P') ? 1 : 2; const e2 = f('AC', 'L') && f('AT', 'N') ? 0 : 1; const e3 = f('VC', 'H') && f('VI', 'H') ? 0 : f('VC', 'H') || f('VI', 'H') || f('VA', 'H') ? 1 : 2; const e4 = f('SI', 'S') || f('SA', 'S') ? 0 : f('SC', 'H') || f('SI', 'H') || f('SA', 'H') ? 1 : 2; const e5 = 'APU'.indexOf(g('E')); const e6 = (f('CR', 'H') && f('VC', 'H')) || (f('IR', 'H') && f('VI', 'H')) || (f('AR', 'H') && f('VA', 'H')) ? 0 : 1; return `${e1}${e2}${e3}${e4}${e5}${e6}`; }
export function score40(m) {
  const g = (k) => eff40(m, k); const has = (o) => Object.keys(o).some((k) => m[k] && m[k] !== 'X'); const name = 'CVSS-B' + (has(T40) ? 'T' : '') + (has(E40) ? 'E' : ''); const mv = macro(m); if (['VC', 'VI', 'VA', 'SC', 'SI', 'SA'].every((k) => g(k) === 'N')) return { score: 0, macro: mv, top: 0, name, mean: 0, parts: [] };
  const top = LOOKUP[mv], d = [...mv].map(Number), at = (i, n = 1) => { const e = [...d]; for (const x of [i].flat()) e[x] += n; return LOOKUP[e.join('')]; }; const k36 = `${d[2]}${d[5]}`; const low36 = k36 === '00' ? Math.max(at(5), at(2)) : k36 === '10' ? at(5) : k36 === '21' ? undefined : at(2);
  const sum = (o) => { let s = 0; for (const [k, v] of Object.entries(o)) { const x = dist(k, g(k), v); if (x < 0) return null; s += x; } return s; }; const best = (L) => { for (const o of L) { const s = sum(o); if (s !== null) return s; } return 0; };
  const P = [['EQ1', at(0), best(MAX[1][d[0]]), DEPTH[1][d[0]]], ['EQ2', at(1), best(MAX[2][d[1]]), DEPTH[2][d[1]]], ['EQ3+EQ6', low36, best(MAX[3][k36]), DEPTH[3][k36]], ['EQ4', at(3), best(MAX[4][d[3]]), DEPTH[4][d[3]]], ['EQ5', at(4), 0, 1]].filter(([, l]) => l !== undefined).map(([n, l, s, dp]) => ({ n, gap: top - l, steps: s, depth: dp, part: ((top - l) * s) / dp }));
  const mean = P.length ? P.reduce((a, x) => a + x.part, 0) / P.length : 0; const v = Math.min(10, Math.max(0, top - mean)); return { score: Math.round((v + 1e-9) * 10) / 10, macro: mv, top, name, mean, parts: P };
}
export function score(text) { const p = parse(text); if (p.err) return { err: p.err }; const r = p.ver === '4.0' ? score40(p.m) : score31(p.m); return { ...r, ver: p.ver, m: p.m, rating: rating(r.score) }; }
// ---- SSVC, the decision table that CISA uses. Values from https://github.com/CERTCC/SSVC (CISA Coordinator 2.0.3), Copyright 2026 Carnegie Mellon University, MIT (SEI)-style licence, see public/licences.txt ----
export const SSVC = { exploitation: ['none', 'poc', 'active'], automatable: ['no', 'yes'], impact: ['partial', 'total'], mission: ['low', 'medium', 'high'] };
const DT = { none: 'tttttTttatta', poc: 'ttTtTattatTa', active: 'ttataAaaAaAA' }; const DN = { t: 'Track', T: 'Track*', a: 'Attend', A: 'Act' }; // order: automatable, impact, mission
export const ssvc = (e, au, ti, mi) => DN[DT[e]?.[SSVC.automatable.indexOf(au) * 6 + SSVC.impact.indexOf(ti) * 3 + SSVC.mission.indexOf(mi)]] ?? null;
/*
The score table and the method of version 4.0 are under this licence. It is also published in public/licences.txt, because the bundler removes comments.

Copyright (c) 2023 FIRST.ORG, Inc., Red Hat, and contributors

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
