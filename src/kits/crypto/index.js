// Kit "crypto": cryptography on a normal Linux computer. Use it with "machine: linux" and "kits: [crypto]" in lab.yaml.
//   desktop.crypto   { make: [...], nginx: true, publicRoots: false, disk: true }. Every kind of step in "make" is described at the top of world.js
//   commands         openssl, gpg, sha*sum, b2sum, base32, dd, od, ent, shuf, mkpasswd, argon2, htpasswd, john (training copy), cryptsetup, nginx with TLS, curl with https
//   windows          galley (chain of operations), classic (old ciphers), noise (a file as a picture), avalanche (hashes), guess (how long does guessing take), aesview (one block of AES), modes (a picture in ECB, CBC, CTR, GCM),
//                    rsabench, dhbench, curve (small numbers), certview (certificates and chains), tlsview (a handshake, message by message)
//   conditions       see atoms in world.js, and below: cracked(user), differs(a, b), luks(...)
// The mathematics is real and was compared with published vectors and with OpenSSL (tests/mods/20-crypto-lib.test.mjs).
import * as T from './tools.js'; import * as N from './net.js'; import { openssl } from './openssl.js'; import { gpg } from './pgp.js'; import { john, WORDS } from './john.js'; import * as W from './world.js'; import { man } from './man.txt.js'; import { cryptsetup, luksAtoms, setupDisk, lsblk } from './luks.js'; import { apps } from './apps.js'; import { css } from './css.js'; import { toBytes } from '../../core/vfs.js';
export { man, apps, css };
export const commands = { ...T.commands, ...N.commands, openssl, gpg, john, cryptsetup, lsblk };
export function setup(m, d) {
  W.setup(m, d); const put = m.vfs.put.bind(m.vfs);
  put('/usr/share/john/password.lst', { data: WORDS.join('\n') + '\n' }); if (d.crypto?.disk) setupDisk(m, d.crypto.disk);
}
export const atoms = { ...W.atoms, ...luksAtoms, cracked: (m, t) => !!m.cracked?.has(t.trim()), differs: (m, t) => { const [a, b] = t.split(/,\s*/).map((p) => m.vfs.tryGet(p.trim())); if (!a || !b) return false; const x = toBytes(a), y = toBytes(b); return x.length !== y.length || x.some((v, i) => v !== y[i]); } };
