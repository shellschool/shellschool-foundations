// Signatures with an SSH key (gpg.format=ssh), as `git commit -S`, `git tag -s`, `git log --show-signature` and Boatyard use them.
// The mathematics is simulated: a signature holds the public key and a checksum of the signed text. Who can sign is decided by who can read the private key file.
import { normalize } from '../../core/vfs.js'; import { readKey } from '../../core/commands-remote.js'; import { SUB, USE, opt, usage, Usage } from './cmd.js';
import { GitErr, die } from './repo.js'; import { sha1, b64, toB, sshPrint } from './bytes.js';
const HEAD = '-----BEGIN SSH SIGNATURE-----', END = '-----END SSH SIGNATURE-----'; const KIND = { ed25519: 'ED25519', rsa: 'RSA', ecdsa: 'ECDSA' };
const raw = (t) => { const e = new GitErr('', 128); e.raw = t; return e; };
const mac = (blob, body) => sha1('sshsig' + blob + sha1(body));
export async function signer(g, want) { // -> (bytes) => text of the signature
  const R = g.R; const fmt = R.conf('gpg.format') ?? 'openpgp'; const me = R.me('committer');
  if (fmt !== 'ssh') throw raw(`error: gpg failed to sign the data:\ngpg: skipped "${want ?? R.conf('user.signingkey') ?? `${me.name} <${me.email}>`}": No secret key\n[GNUPG:] INV_SGNR 9 ${want ?? me.email}\n[GNUPG:] FAILURE sign 17\ngpg: signing failed: No secret key\n\nfatal: failed to write commit object\n`);
  const k = want ?? R.conf('user.signingkey'); if (!k) throw raw('error: either user.signingkey or gpg.ssh.defaultKeyCommand needs to be configured\nfatal: failed to write commit object\n');
  let blob = /^(?:key::)?ssh-\S+ (\S+)/.exec(k)?.[1], path = null; if (!blob) { path = normalize(k.replace(/^~\//, g.who.home + '/'), g.cwd); const n = g.vfs.tryGet(path); if (!n) throw raw(`error: Load key "${k}": No such file or directory?\n\nfatal: failed to write commit object\n`); const priv = readKey(n.data); blob = priv?.blob ?? /^ssh-\S+ (\S+)/m.exec(n.data)?.[1]; if (!blob) throw raw(`error: Load key "${k}": invalid format?\n\nfatal: failed to write commit object\n`); path = path.replace(/\.pub$/, ''); }
  if (!(g.sh.agent ?? []).some((a) => a.blob === blob)) { const n = path && g.vfs.tryGet(path); const priv = n && readKey(n.data); if (!priv) throw raw(`error: Couldn't get agent socket?\nerror: No private key found for "${k}"?\n\nfatal: failed to write commit object\n`); if (n.mode & 0o077) throw raw(`error: @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nPermissions 0${(n.mode & 0o777).toString(8)} for '${path}' are too open.\nIt is required that your private key files are NOT accessible by others.\nThis private key will be ignored.\n\nfatal: failed to write commit object\n`);
    if (priv.lock) { let ok = false; for (let i = 0; i < 3 && !ok; i++) ok = btoa('salt' + (await g.c.term?.ask(`Enter passphrase for "${path}": `, { secret: true }) ?? '')) === priv.lock; if (!ok) throw raw(`error: Load key "${path}": incorrect passphrase supplied to decrypt private key?\n\nfatal: failed to write commit object\n`); } }
  g.sh.note('git-signed', blob); return (body) => { const s = b64('SSHSIG\0\0\0\x01' + JSON.stringify({ n: 'git', h: 'sha512', k: blob, s: mac(blob, body) }).padEnd(260)); return `${HEAD}\n${s.match(/.{1,70}/g).join('\n')}\n${END}`; };
}
export function parts(R, id) { // -> {body, sig} of a commit or tag
  const o = R.obj(id), d = o.data; if (o.type === 'tag') { const i = d.indexOf('-----BEGIN '); return i < 0 ? { body: d, sig: null } : { body: d.slice(0, i), sig: d.slice(i) }; }
  const m = /^gpgsig (.*(?:\n .*)*)\n/m.exec(d.slice(0, d.indexOf('\n\n') + 1)); return m ? { body: d.slice(0, m.index) + d.slice(m.index + m[0].length), sig: m[1].replace(/\n /g, '\n') } : { body: d, sig: null };
}
export function read(sig) { try { return JSON.parse(atob(sig.replace(/-----[^-]+-----|\s/g, '')).slice(10).trim()); } catch { return null; } }
export function check(R, id) { // without a list of trusted keys: null, {good, key}
  const { body, sig } = parts(R, id); if (!sig) return null; const s = read(sig); return { key: s?.k ?? null, good: !!s && s.s === mac(s.k, body) }; }
export function verify(g, id) { // {st: G good, U good but unknown key, B bad, N none, E cannot check}
  const R = g.R; const { body, sig } = parts(R, id); if (!sig) return { st: 'N', text: '' }; const s = read(sig);
  const f = R.conf('gpg.ssh.allowedsignersfile'); const n = f && g.vfs.tryGet(normalize(f.replace(/^~\//, g.who.home + '/'), R.wt ?? g.cwd));
  if (!n) { g.err('error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification\n'); return { st: 'N', text: 'No signature\n' }; }
  if (!s || s.s !== mac(s.k, body)) return { st: 'B', text: 'Could not verify signature.\n', key: s && sshPrint(s.k) };
  const key = sshPrint(s.k); const type = KIND[/^AAAAC3/.test(s.k) ? 'ed25519' : /^AAAAB3/.test(s.k) ? 'rsa' : 'ecdsa']; const L = n.data.split('\n').map((l) => l.trim()).filter((l) => l && l[0] !== '#').find((l) => l.includes(s.k)); if (!L) return { st: 'U', key, text: `Good "git" signature with ${type} key ${key}\nNo principal matched.\n` };
  const who = L.split(/\s+/)[0].split(',')[0].replace(/^"|"$/g, ''); return { st: 'G', key, who, text: `Good "git" signature for ${who} with ${type} key ${key}\n` };
}
for (const [n, t] of [['verify-commit', 'commit'], ['verify-tag', 'tag']]) { USE[n] = `${n} [-v | --verbose] [--raw] <${t}>...`; SUB[n] = (g) => { const [o, r] = opt(g, 'v verbose; raw; format='); if (!r.length) throw new Usage(usage(n)); let code = 0; for (const e of r) { const id = g.R.rev(t === 'tag' ? 'refs/tags/' + e : e, { cwd: g.cwd }); const x = id && g.R.get(id); if (!x) { g.err(`error: ${t} '${e}' not found.\n`); code = 1; continue; } if (x.type !== t) { g.err(`error: ${e}: cannot verify a non-${t} object of type ${x.type}.\n`); code = 1; continue; } if (o.verbose) g.out(parts(g.R, id).body); const v = verify(g, id); if (v.st === 'N') { if (!parts(g.R, id).sig) { if (t === 'tag') g.err('error: no signature found\n'); } code = 1; } else { g.err(v.text); if (v.st !== 'G') code = 1; } g.sh.note('git-verify', v.st); } return code; }; }
export { die };
