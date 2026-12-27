// Kit "crypto": cryptography on a normal Linux computer. Use it with "machine: linux" and "kits: [crypto]" in lab.yaml.
//   desktop.crypto   { make: [...], nginx: true, publicRoots: false, disk: [...], dice: true (word list for passphrases) }. Every kind of step in "make" is described at the top of world.js
//   commands         openssl, gpg, sha*sum, b2sum, base32, dd, od, ent, shuf, mkpasswd, argon2, htpasswd, john (training copy), cryptsetup, nginx with TLS, curl with https
//   windows          galley (chain of operations), classic (old ciphers), noise (a file as a picture), avalanche (hashes), guess (how long does guessing take), aesview (one block of AES), modes (a picture in ECB, CBC, CTR, GCM),
//                    rsabench, dhbench, curve (small numbers), certview (certificates and chains), tlsview (a handshake, message by message)
//   conditions       see atoms in world.js, and below: cracked(user), differs(a, b), luks(...)
// The mathematics is real and was compared with published vectors and with OpenSSL (tests/mods/20-crypto-lib.test.mjs).
import * as T from './tools.js'; import * as N from './net.js'; import { openssl } from './openssl.js'; import { gpg } from './pgp.js'; import { john, WORDS } from './john.js'; import * as W from './world.js'; import { man } from './man.txt.js'; import { cryptsetup, luksAtoms, setupDisk, lsblk } from './luks.js'; import { apps } from './apps.js'; import { css } from './css.js'; import { hex, unhex, utf, latin } from './bytes.js'; import { run } from './aes.js'; import { hmac } from './hash.js'; import { toBytes } from '../../core/vfs.js';
export { man, apps, css };
export const commands = { ...T.commands, ...N.commands, openssl, gpg, john, cryptsetup, lsblk };
// 7776 made-up words of four letters, one for each throw of five dice
const NO = new Set('puta kaka popo pipi homo nazi fuka pedo rape rapo pene tete teta kuka fufa nega nego goda gody sida kike zipi'.split(' ')); const diceWords = () => { const L = []; for (const a of 'bdfghjklmnprstvwyz') for (const b of 'aeiou') for (const c of 'bdfghjklmnprstvwyz') for (const e of 'aeiou') { const w = a + b + c + e; if (!NO.has(w)) L.push(w); } return L.slice(0, 7776).join('\n') + '\n'; };
export function setup(m, d) {
  W.setup(m, d); const put = m.vfs.put.bind(m.vfs);
  if (d.crypto?.dice) put('/usr/share/dict/dice.txt', { data: diceWords() });
  put('/usr/share/john/password.lst', { data: WORDS.join('\n') + '\n' }); if (d.crypto?.disk) setupDisk(m, d.crypto.disk);
}
export const atoms = { ...W.atoms, ...luksAtoms, /* openLike(file cipher keyhex ivhex, /re/): what the owner of the key would read */ openLike: (m, t) => { const i = t.indexOf(', /'), [p, c, k, iv] = t.slice(0, i).split(/\s+/), r = t.slice(i + 2), j = r.lastIndexOf('/'), n = m.vfs.tryGet(p); if (!n) return false; try { return new RegExp(r.slice(1, j), r.slice(j + 1)).test(latin(run(c.split('-').at(-1), 'dec', unhex(k), unhex(iv ?? '00'.repeat(16)), toBytes(n)))); } catch { return false; } }, /* hmacok(tag file, message, key file) */ hmacok: (m, t) => { const [g, f, k] = t.split(/,\s*/).map((p) => m.vfs.tryGet(p.trim())); return !!g && !!f && !!k && String(g.data).toLowerCase().includes(hex(hmac('sha256', utf(String(k.data).replace(/\n+$/, '')), toBytes(f)))); }, cracked: (m, t) => !!m.cracked?.has(t.trim()), differs: (m, t) => { const [a, b] = t.split(/,\s*/).map((p) => m.vfs.tryGet(p.trim())); if (!a || !b) return false; const x = toBytes(a), y = toBytes(b); return x.length !== y.length || x.some((v, i) => v !== y[i]); } };
