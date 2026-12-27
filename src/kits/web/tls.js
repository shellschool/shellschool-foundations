// Certificates and TLS, as far as a browser and curl need them. No real cryptography: the lesson is about what is checked and what is shown.
import { hash } from './http.js'; import { strftime } from '../../core/commands.js';
const DAYMS = 864e5;
// The trust store of the simulated computers. Lighthouse Trust is an invented public certificate authority.
export const CAS = {
  root: { cn: 'Lighthouse Root CA X1', o: 'Lighthouse Trust', c: 'IE', self: true, from: Date.UTC(2019, 5, 1), to: Date.UTC(2039, 5, 1), key: 'RSA 4096' }, inter: { cn: 'Lighthouse R7', o: 'Lighthouse Trust', c: 'IE', by: 'root', from: Date.UTC(2024, 2, 13), to: Date.UTC(2029, 2, 12), key: 'EC P-384' },
  harbour: { cn: 'Harbourline Internal CA', o: 'Harbourline Logistics', c: 'GB', self: true, from: Date.UTC(2023, 0, 9), to: Date.UTC(2033, 0, 6), key: 'RSA 4096' }, sluice: { cn: 'Sluice Interception CA', o: 'This computer only', c: 'GB', self: true, from: Date.UTC(2026, 10, 1), to: Date.UTC(2027, 10, 1), key: 'RSA 2048' },
};
export function makeCert({ cn, san = [cn], by = 'inter', from, to, days = 90, age = 20, o, c, key = 'EC P-256' }, now) { const f = from ? Date.parse(from) : Math.floor((now - age * DAYMS) / DAYMS) * DAYMS + 3 * 36e5 + 12 * 6e4; const t = to ? Date.parse(to) : f + days * DAYMS - 1000; const serial = hash(cn + f) + hash(f + cn); const self = by === 'self'; const chain = []; if (!self) for (let k = by; k; k = CAS[k].by) chain.push(CAS[k]); return { cn, san, o, c, by, from: f, to: t, key, serial, self, chain, issuer: self ? { cn, o, c } : CAS[by], print: hash(serial) + hash(serial + 'fp') + hash('fp' + serial) + hash(cn + serial) }; }
export const nameFits = (name, host) => { name = name.toLowerCase(); host = host.toLowerCase(); if (name === host) return true; if (!name.startsWith('*.') || /^[\d.]+$/.test(host)) return false; const i = host.indexOf('.'); return i > 0 && host.slice(i + 1) === name.slice(2); };
export const dn = (x, short) => [x.c && `C${short ? '=' : ' = '}${x.c}`, x.o && `O${short ? '=' : ' = '}${x.o}`, `CN${short ? '=' : ' = '}${x.cn}`].filter(Boolean).join(short ? '; ' : ', ');
// Is this certificate good for this name, now, for somebody who trusts these authorities? null, or { kind, text (curl), title, body (browser), num (openssl) }
export function judge(cert, host, now, trust) {
  const top = cert.self ? cert : cert.chain.at(-1);
  if (now > cert.to) return { kind: 'expired', num: 10, text: 'certificate has expired', title: 'The certificate has expired', body: `It was good until ${strftime('%e %B %Y', cert.to).trim()}. The owner forgot to renew it, or your clock is wrong.` };
  if (now < cert.from) return { kind: 'early', num: 9, text: 'certificate is not yet valid', title: 'The certificate is not valid yet', body: `It begins on ${strftime('%e %B %Y', cert.from).trim()}. Is your clock right?` };
  if (cert.self && !trust.has(cert.cn)) return { kind: 'self', num: 18, text: 'self-signed certificate', title: 'Nobody vouches for this certificate', body: `The server signed its own certificate. Anybody can write "${cert.cn}" on a card at home.` };
  if (cert.missing) return { kind: 'chain', num: 20, text: 'unable to get local issuer certificate', title: 'A link in the chain is missing', body: 'The server did not send the certificate of the authority in between.' };
  if (!trust.has(top.cn)) return { kind: 'issuer', num: cert.chain.length > 1 || top.self ? 19 : 20, text: 'self-signed certificate in certificate chain', title: 'The authority is unknown', body: `It was signed by "${top.cn}", and this computer does not know that authority.` };
  if (host && !cert.san.some((n) => nameFits(n, host))) return { kind: 'name', num: 62, text: `no alternative certificate subject name matches target host name '${host}'`, title: 'The certificate belongs to another name', body: `It is for ${cert.san.join(', ')}, and you wanted ${host}. You may be talking to the wrong server.` };
  return null;
}
export const VERS = ['1.0', '1.1', '1.2', '1.3'];
export function shake({ offer = ['1.2', '1.3'], versions = ['1.2', '1.3'], alpn = [], serves = ['h2', 'http/1.1'] }) { const v = [...VERS].reverse().find((x) => offer.includes(x) && versions.includes(x)); if (!v) return { error: 'version' }; return { version: v, offered: offer, cipher: v === '1.3' ? 'TLS_AES_256_GCM_SHA384' : 'ECDHE-ECDSA-AES256-GCM-SHA384', group: 'X25519', trips: v === '1.3' ? 1 : 2, alpn: serves.find((x) => alpn.includes(x)) ?? null }; }
// A certificate as a file. The base64 text holds our own small format, so that "openssl x509" can read it again.
export const pem = (c) => { const j = '0\x82' + JSON.stringify({ ...c, chain: undefined, issuer: { cn: c.issuer.cn, o: c.issuer.o, c: c.issuer.c } }); const b = btoa(j); return `-----BEGIN CERTIFICATE-----\n${b.match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`; };
export const unpem = (t) => { const m = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/.exec(t); if (!m) return null; try { return JSON.parse(atob(m[1].replace(/\s/g, '')).slice(2)); } catch { return null; } };
