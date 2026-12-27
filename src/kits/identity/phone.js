// The phone of a person: an authenticator app (codes), messages (SMS) and questions of the sign-in service ("Is this you?"). No window here, see apps/phone.js.
import { totp, step, parseUri } from './totp.js';
export class Phone {
  constructor(m, conf = {}) { this.m = m; this.owner = conf.owner ?? 'mary'; this.number = conf.number ?? '+44 7700 900142'; this.otp = []; this.sms = []; this.asks = []; this.auto = conf.clock === undefined; this.drift = conf.clock ?? 0; this.subs = new Set(); this.seq = 0; this.dead = !!conf.dead; for (const s of conf.sms ?? []) this.sms.push({ id: ++this.seq, from: s.from, text: s.text, t: m.now() - (s.ago ?? 60) * 6e4 }); }
  on(f) { this.subs.add(f); return () => this.subs.delete(f); } changed() { for (const f of [...this.subs]) f(); this.m.state?.poke?.(); }
  now() { return this.m.now() + (this.auto ? 0 : this.drift * 1000); }
  add(x) { const e = typeof x === 'string' ? parseUri(x) : x; if (!e) return null; const secret = e.secret.toUpperCase().replace(/[\s=-]/g, ''); if (!/^[A-Z2-7]{8,}$/.test(secret)) return null; const old = this.otp.find((y) => y.issuer === e.issuer && y.account === e.account); if (old) { old.secret = secret; this.changed(); return old; } const n = { digits: 6, period: 30, ...e, secret, id: ++this.seq }; this.otp.push(n); this.changed(); return n; }
  drop(id) { this.otp = this.otp.filter((x) => x.id !== id); this.changed(); }
  code(e) { return totp(e.secret, this.now(), { digits: e.digits, period: e.period }); } left(e) { return e.period - (Math.floor(this.now() / 1000) % e.period); } step(e) { return step(this.now(), e.period); }
  text(from, text) { this.sms.unshift({ id: ++this.seq, from, text, t: this.m.now(), fresh: true }); this.m.desk?.notify?.('Message from ' + from, text, { icon: 'phone', ms: 7000 }); this.changed(); }
  ask(q) { const a = { id: ++this.seq, t: this.m.now(), state: 'open', ...q }; this.asks.unshift(a); this.m.desk?.notify?.('Is this you?', `${q.app}: somebody signs in as ${q.user}, from ${q.where}`, { icon: 'phone', ms: 7000 }); this.changed(); return a; }
  // yes: with "right" (the number that the sign-in page shows) the person must choose or type this number
  answer(id, yes, number) { const a = this.asks.find((x) => x.id === id); if (!a || a.state !== 'open') return null; if (this.m.now() - a.t > 12e4) a.state = 'late'; else if (!yes) a.state = 'no'; else a.state = a.right === undefined || String(number).trim() === String(a.right) ? 'yes' : 'wrong'; a.done?.(a); this.changed(); return a.state; }
}
