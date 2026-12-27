// TCP: the state machine of RFC 9293 with sequence numbers, acknowledgements, retransmission, flow control, congestion control (CUBIC or Reno), SYN backlog, SYN cookies, and an orderly end.
// host.tcp.listen(port, (conn) => {...}, { name, addr, backlog, max })   host.tcp.connect(ip, port, { open, data, close, error })   conn.write(bytes or text), conn.end(), conn.shut(), conn.abort()
//   addr: one address or a list, only there it listens. max: the program serves only so many connections at the same time. More wait in the accept queue (Recv-Q of ss -l). conn.read(false) stops reading: the window shrinks to 0. conn.slow = bytes per second reads slowly
//   cb.hold: the program does not close its side when the other one does (CLOSE-WAIT). conn.shut() closes only the way out, conn.end() closes the program's side for good
// Settings, as with sysctl: tcp.ctl. Counters, as with nstat: tcp.n. tcp.raw: functions that see every segment first, for scanners.
import { make, PR, utf, isV6, FL, cat } from './bytes.js';
const { FIN, SYN, RST, PSH, ACK } = FL; const m32 = (n) => n >>> 0; const lt = (a, b) => ((a - b) | 0) < 0, le = (a, b) => ((a - b) | 0) <= 0; const MSL = 30e6;
const RCV = 64256; // the receive buffer at the beginning: 502 * 128
export const CTL = { 'net.core.somaxconn': '4096', 'net.ipv4.ip_local_port_range': '32768\t60999', 'net.ipv4.tcp_available_congestion_control': 'reno cubic', 'net.ipv4.tcp_congestion_control': 'cubic', 'net.ipv4.tcp_fin_timeout': '60', 'net.ipv4.tcp_keepalive_time': '7200', 'net.ipv4.tcp_max_syn_backlog': '512', 'net.ipv4.tcp_max_tw_buckets': '32768', 'net.ipv4.tcp_retries2': '15', 'net.ipv4.tcp_rfc1337': '0', 'net.ipv4.tcp_rmem': '4096\t131072\t6291456', 'net.ipv4.tcp_sack': '1', 'net.ipv4.tcp_syn_retries': '6', 'net.ipv4.tcp_synack_retries': '5', 'net.ipv4.tcp_syncookies': '1', 'net.ipv4.tcp_tw_reuse': '2', 'net.ipv4.tcp_window_scaling': '1', 'net.ipv4.tcp_wmem': '4096\t16384\t4194304' };
export class Tcp {
  constructor(host) {
    this.h = host; this.conns = new Map(); this.ports = new Map(); this.raw = new Set(); this.ctl = { ...CTL, ...Object.fromEntries(Object.entries(host.cfg?.ctl ?? {}).map(([k, v]) => [k, String(v)])) };
    this.n = { act: 0, pas: 0, fail: 0, reset: 0, in: 0, out: 0, retr: 0, rst: 0, full: 0, synDrop: 0, cookOut: 0, cookIn: 0, tw: 0, timeouts: 0, fast: 0, synRetr: 0, zero: 0 };
  }
  get sim() { return this.h.net.sim; }
  num(k) { return +this.ctl['net.ipv4.' + k]; }
  listen(port, fn, o = {}) {
    if (this.ports.has(port)) return null;
    const l = { port, fn, addr: Array.isArray(o.addr) ? o.addr[0] : o.addr ?? null, also: Array.isArray(o.addr) ? o.addr.slice(1) : null, name: o.name ?? '', pid: o.pid, backlog: Math.min(+(o.backlog ?? 128), +this.ctl['net.core.somaxconn']), max: +(o.max ?? 0), queue: [], busy: 0, close: () => { this.ports.delete(port); for (const c of l.queue.splice(0)) c.abort(); } };
    this.ports.set(port, l); return l;
  }
  connect(ip, port, cb = {}, o = {}) {
    const { h } = this; const r = h.mine(ip) ? null : h.route(ip); if (!h.mine(ip) && !r) { cb.error?.('ENETUNREACH', {}); return null; }
    const c = new Conn(this, { lip: o.src ?? (h.mine(ip) ? ip : h.srcFor(ip, r)), lport: o.sport ?? h.port(), rip: ip, rport: port, cb, name: o.name, pid: o.pid });
    if (c.lip == null) { cb.error?.('ENETUNREACH', {}); return null; } if (this.conns.has(c.key)) { cb.error?.('EADDRNOTAVAIL', {}); return null; } this.n.act++; this.conns.set(c.key, c); c.state = 'SYN_SENT';
    h.net.say(h, `TCP: I start a connection to port ${port}. First step of the handshake: SYN.`, { uid: c.uid }); c.xmit(SYN); return c;
  }
  recheck() { for (const c of [...this.conns.values()]) if (!this.h.mine(c.lip) && c.state !== 'TIME_WAIT') c.fail('ENETDOWN'); }
  half(port) { let n = 0; for (const c of this.conns.values()) if (c.state === 'SYN_RCVD' && c.lport === port) n++; return n; }
  room(l) { return Math.min(l.backlog, this.num('tcp_max_syn_backlog')); }
  input(p, t, meta, raw, i) {
    this.n.in++; for (const f of this.raw) f(p, t, meta); const k = [p.dst, t.dport, p.src, t.sport].join(); const c = this.conns.get(k); if (c) return c.input(t, meta); const l = this.ports.get(t.dport); const { h } = this, lo = l?.addr == null || l.addr === p.dst || !!l.also?.includes(p.dst);
    if (l && lo && (t.flags & (SYN | ACK | RST)) === SYN) {
      if (l.queue.length > l.backlog) { this.n.full++; return h.net.drop(h, 'acceptfull', `A SYN for port ${t.dport}, but ${l.queue.length} finished connections already wait for the program. The queue is full, so I say nothing.`, raw, meta, i); }
      if (this.half(t.dport) >= this.room(l)) {
        if (this.ctl['net.ipv4.tcp_syncookies'] === '0') { this.n.synDrop++; return h.net.drop(h, 'synfull', `A SYN for port ${t.dport}, but ${this.room(l)} half-open connections already wait for their last ACK. There is no place left, so I throw the SYN away.`, raw, meta, i); }
        this.n.cookOut++; h.net.say(h, 'TCP: the list of half-open connections is full. I remember nothing, and hide what I must know in my sequence number (SYN cookie).', meta); this.answer(p, t, SYN | ACK, this.cookie(p, t), m32(t.seq + 1), make.synOpts(1460)); return;
      }
      const n = this.birth(p, t, l); n.irs = t.seq; n.rcv = m32(t.seq + 1); n.wnd = t.win; if (t.opts.mss) n.mss = Math.min(n.mss, t.opts.mss); n.wscale = t.opts.wscale !== undefined; n.state = 'SYN_RCVD';
      h.net.say(h, `TCP: a SYN for port ${t.dport}, and a program is waiting there. I answer with SYN and ACK.`, meta); n.uid = meta.uid; n.xmit(SYN | ACK); return;
    }
    if (l && lo && (t.flags & (SYN | ACK | RST)) === ACK && this.n.cookOut && t.ack === m32(this.cookie(p, t) + 1)) {
      this.n.cookIn++; const n = this.birth(p, t, l); n.irs = m32(t.seq - 1); n.rcv = t.seq; n.iss = this.cookie(p, t); n.una = n.nxt = t.ack; n.wscale = true; n.wnd = t.win * 128; n.first = true; h.net.say(h, 'TCP: the ACK carries my SYN cookie. So this computer is real, and the connection is open.', meta, 'good'); n.set('ESTABLISHED'); n.accept(); if (t.body.length || t.flags & FIN) n.input({ ...t, win: t.win }, meta); return;
    }
    if (t.flags & RST) return; if (l && lo && !(t.flags & (SYN | ACK))) return h.net.drop(h, 'noflags', `A segment for port ${t.dport} without SYN and without ACK. It belongs to no connection, so I say nothing.`, raw, meta, i);
    if (t.flags & SYN && !(t.flags & ACK)) h.net.drop(h, 'refused', l && !lo ? `A program waits on TCP port ${t.dport}, but only for connections from this computer itself (127.0.0.1). I answer with RST: connection refused.` : `No program waits on TCP port ${t.dport}. I answer with RST: connection refused.`, raw, meta, i);
    const a = t.flags & ACK; this.n.rst++; this.answer(p, t, a ? RST : RST | ACK, a ? t.ack : 0, a ? 0 : m32(t.seq + t.body.length + (t.flags & SYN ? 1 : 0) + (t.flags & FIN ? 1 : 0)));
  }
  birth(p, t, l) { const n = new Conn(this, { lip: p.dst, lport: t.dport, rip: p.src, rport: t.sport, cb: {}, name: l.name, pid: l.pid, listener: l }); this.conns.set(n.key, n); return n; }
  answer(p, t, flags, seq, ack, opts = []) { this.n.out++; this.h.send({ src: p.dst, dst: p.src, proto: PR.TCP, ttl: this.h.ttl, df: !isV6(p.src) }, make.tcp({ src: p.dst, dst: p.src, sport: t.dport, dport: t.sport, seq, ack, flags, win: flags & SYN ? 64240 : 0, opts }), { quiet: true }); }
  cookie(p, t) { let x = 0x811c9dc5; for (const c of `${p.src}/${t.sport}/${p.dst}/${t.dport}/${this.h.name}`) x = Math.imul(x ^ c.charCodeAt(0), 0x01000193) >>> 0; return m32(x ^ (x >>> 13)); }
  error(E) { const n = E.inner; for (const c of this.conns.values()) if (c.lport === n.sport && c.rport === n.dport && c.rip === n.dst) { c.soft = E; if (c.state === 'SYN_SENT' && E.type === 3 && E.code !== 4) c.fail(E.local || E.code === 1 ? 'EHOSTUNREACH' : E.code === 0 ? 'ENETUNREACH' : E.code === 3 ? 'ECONNREFUSED' : 'EHOSTUNREACH'); else if (E.type === 3 && E.code === 4 && E.mtu) { c.mss = Math.min(c.mss, E.mtu - 40); c.resend(true); } return; } }
  list() { return [...this.conns.values()]; }
}
export class Conn {
  constructor(T, o) {
    Object.assign(this, { T, h: T.h, state: 'CLOSED', cb: {}, uid: T.h.net.uid(), ...o }); const i = this.h.mine(this.lip); this.mss = Math.max(88, (i?.mtu ?? 1500) - (isV6(this.lip) ? 60 : 40)); this.iss = m32(Math.floor(T.sim.rnd() * 4294967296)); this.una = this.iss; this.nxt = this.iss; this.rcv = 0; this.wnd = 64240; this.cwnd = 10; this.ssthresh = Infinity;
    this.buf = new Uint8Array(0); this.q = []; this.ooo = new Map(); this.rto = 1e6; this.tries = 0; this.finAt = null; this.got = 0; this.sent = 0; this.retr = 0; this.born = T.sim.now; this.dups = 0; this.pend = []; this.pendLen = 0; this.cap = RCV; this.capMax = +(T.ctl['net.ipv4.tcp_rmem'].split(/\s+/)[2] ?? 6291456); this.segsIn = 0; this.segsOut = 0; this.minRtt = Infinity;
  }
  get key() { return [this.lip, this.lport, this.rip, this.rport].join(); }
  set(s) { this.state = s; this.since = this.T.sim.now; this.h.net.changed('tcp'); }
  // what I can still take: the window that I tell the other side, in units of 128 bytes (window scale 7)
  win() { const free = Math.max(0, this.cap - this.pendLen); const w = this.wscale ? Math.min(65535, free >> 7) : Math.min(64240, free); this.told = this.wscale ? w * 128 : w; return w; }
  // send one segment. Data and flags that use up sequence numbers are kept until they are acknowledged
  xmit(f, data = new Uint8Array(0), { again, seq: at } = {}) {
    const seq = again ? again.seq : at ?? this.nxt; const len = data.length + (f & SYN ? 1 : 0) + (f & FIN ? 1 : 0);
    if (len && !again) { this.q.push({ seq, f, data, len, t: this.T.sim.now }); this.nxt = m32(this.nxt + len); this.sent += data.length; if (!this.timer) this.arm(); } this.acked = true; this.segsOut++; this.T.n.out++; if (f & RST) this.T.n.rst++;
    const r = this.h.send({ src: this.lip, dst: this.rip, proto: PR.TCP, df: !isV6(this.rip), ttl: this.h.ttl }, make.tcp({ src: this.lip, dst: this.rip, sport: this.lport, dport: this.rport, seq, ack: f & ACK ? this.rcv : 0, flags: f, win: f & SYN ? 64240 : this.win(), opts: f & SYN ? make.synOpts(this.mss) : [] }, data), { uid: this.first ? undefined : this.uid, quiet: !(f & SYN) });
    this.first = true; if (r && this.state === 'SYN_SENT') this.T.sim.after(1, () => this.fail(r));
  }
  arm() { this.T.sim.cancel(this.timer); this.timer = this.q.length ? this.T.sim.after(this.rto, () => this.expire()) : null; if (this.timer) this.timerAt = this.T.sim.now + this.rto; }
  expire() {
    this.timer = null; if (!this.q.length || this.state === 'CLOSED') return; const max = this.state === 'SYN_SENT' ? this.T.num('tcp_syn_retries') : this.state === 'SYN_RCVD' ? this.T.num('tcp_synack_retries') : this.T.num('tcp_retries2'); if (++this.tries > max) return this.fail('ETIMEDOUT');
    this.rto = Math.min(this.rto * 2, 120e6); this.T.n.timeouts++; if (/^SYN/.test(this.state)) this.T.n.synRetr++; else if (this.tries === 1) this.lost(); this.cwnd = 1; this.recover = null; this.resend();
  }
  // something was lost: remember where the trouble began, and go on more slowly
  lost() { const reno = this.T.ctl['net.ipv4.tcp_congestion_control'] === 'reno', fl = Math.max(2, Math.min(this.cwnd, Math.ceil(m32(this.nxt - this.una) / this.mss))); this.wmax = fl; this.ssthresh = Math.max(2, Math.floor(fl * (reno ? 0.5 : 0.7))); this.epoch = null; }
  grow(n) { // one or more acknowledged segments
    if (this.cwnd < this.ssthresh) { this.cwnd = Math.min(this.cwnd + n, 4096); return; } if (this.T.ctl['net.ipv4.tcp_congestion_control'] === 'reno') { this.cwnd = Math.min(this.cwnd + n / this.cwnd, 4096); return; }
    const now = this.T.sim.now; if (this.epoch == null) { this.epoch = now; this.wmax = Math.max(this.wmax ?? 0, this.cwnd); this.Kt = Math.cbrt((this.wmax - this.cwnd) / 0.4); } const t = (now - this.epoch + (this.srtt ?? 0)) / 1e6; const w = 0.4 * (t - this.Kt) ** 3 + this.wmax; const re = this.cwnd + n / this.cwnd; this.cwnd = Math.min(4096, Math.max(re, w > this.cwnd ? this.cwnd + n * Math.min(0.5, (w - this.cwnd) / this.cwnd) : re));
  }
  resend(all) {
    const s = this.q[0]; if (!s) return; s.again = true; this.retr++; this.T.n.retr++; this.h.net.say(this.h, `TCP: no acknowledgement for sequence number ${m32(s.seq - this.iss)}. I send it again.`, {}, 'warn');
    if (s.data.length > this.mss) { const rest = s.data.subarray(this.mss); const b = { seq: m32(s.seq + this.mss), f: s.f, data: rest, len: s.len - this.mss, t: s.t, again: true }; s.data = s.data.subarray(0, this.mss); s.f &= ~FIN; s.len = this.mss; this.q.splice(1, 0, b); }
    this.xmit(s.f, s.data, { again: s }); if (all) for (const x of this.q.slice(1)) this.xmit(x.f, x.data, { again: x }); this.arm();
  }
  write(d) { if (!['ESTABLISHED', 'CLOSE_WAIT', 'SYN_SENT', 'SYN_RCVD'].includes(this.state) || this.finAt) return false; this.buf = cat(this.buf, typeof d === 'string' ? utf(d) : d); this.pump(); return true; }
  shut() { if (this.finAt || ['CLOSED', 'TIME_WAIT', 'LAST_ACK'].includes(this.state)) return; if (this.state === 'SYN_SENT') return this.drop(); this.finAt = true; this.pump(); }
  end() { this.gone = true; if (this.state === 'FIN_WAIT_2') this.orphan(); this.shut(); }
  orphan() { this.T.sim.cancel(this.tw); this.tw = this.T.sim.after(this.T.num('tcp_fin_timeout') * 1e6, () => this.drop(), true); }
  pump() {
    if (!['ESTABLISHED', 'CLOSE_WAIT', 'FIN_WAIT_1'].includes(this.state)) return;
    while (this.buf.length) { const fl = m32(this.nxt - this.una), room = Math.min(this.wnd - fl, Math.floor(this.cwnd * this.mss) - fl), want = Math.min(this.mss, this.buf.length); if (room <= 0 || (room < want && (fl > 0 || room < this.mss / 2))) break; const n = Math.min(want, room); const d = this.buf.slice(0, n); this.buf = this.buf.subarray(n); this.xmit(ACK | (this.buf.length ? 0 : PSH), d); }
    if (this.buf.length && !this.q.length && this.wnd < Math.min(this.mss, this.buf.length)) this.persist();
    if (this.finAt === true && !this.buf.length) { this.finAt = 'sent'; this.set(this.state === 'CLOSE_WAIT' ? 'LAST_ACK' : 'FIN_WAIT_1'); this.xmit(FIN | ACK); }
  }
  // the other side has no room. Ask again from time to time, or a lost window update would stop everything for ever
  persist() { if (this.pt) return; this.pwait = Math.max(2e5, Math.min(120e6, (this.pwait ?? this.rto / 2) * 2)); this.pt = this.T.sim.after(this.pwait, () => { this.pt = null; if (this.state === 'CLOSED' || !this.buf.length || this.wnd >= this.mss) return; this.T.n.zero++; this.xmit(ACK, undefined, { seq: m32(this.una - 1) }); this.persist(); }, true); this.ptAt = this.T.sim.now + this.pwait; }
  // the program reads: true again, false not any more
  read(on) { this.paused = !on; if (on) this.eat(); }
  give(d) { this.got += d.length; this.lastGot = this.T.sim.now; if (!this.paused && !this.slow && !(this.listener && !this.taken)) { if (this.capMax > 131072 && this.cap < this.capMax) this.cap = Math.min(this.capMax, Math.max(this.cap, this.got * 2)); this.cb.data?.(d, this); return; } this.pend.push(d); this.pendLen += d.length; this.eat(); }
  eat() {
    if (this.paused || this.et || !this.pend.length || (this.listener && !this.taken)) return; const go = () => { this.et = null; if (this.paused || this.state === 'CLOSED') return; let n = this.slow ? Math.max(512, this.slow / 20) : Infinity; while (n > 0 && this.pend.length) { const d = this.pend[0], k = d.subarray(0, Math.min(d.length, n)); n -= k.length; if (k.length === d.length) this.pend.shift(); else this.pend[0] = d.subarray(k.length); this.pendLen -= k.length; this.cb.data?.(k, this); if (this.state === 'CLOSED') return; }
      const free = this.cap - this.pendLen; if (free - (this.told ?? 0) >= Math.min(2 * this.mss, this.cap / 2) && (this.told ?? 0) < this.cap / 4 && ['ESTABLISHED', 'FIN_WAIT_1', 'FIN_WAIT_2'].includes(this.state)) this.xmit(ACK); if (!this.pend.length && this.late) { const f = this.late; this.late = null; f(); } this.eat(); };
    if (this.slow) this.et = this.T.sim.after(5e4, go); else go();
  }
  accept() { const l = this.listener; if (!l) return; if (l.max && l.busy >= l.max) { l.queue.push(this); this.h.net.changed('tcp'); return; } this.take(l); }
  take(l) { l.busy++; this.taken = true; l.fn?.(this); this.pump(); this.eat(); if (this.wantClose) { this.wantClose = false; this.closed2(); } }
  note() { if (this.got > 1e4 && !this.noted) { this.noted = true; (this.T.rxlog ??= []).push([this.got, (this.lastGot - this.born) / 1e6]); if (this.T.rxlog.length > 50) this.T.rxlog.shift(); } }
  drop() { this.note(); if (this.sent > (this.T.best?.[this.retr ? 'bad' : 'good'] ?? 0)) (this.T.best ??= {})[this.retr ? 'bad' : 'good'] = this.sent; this.T.sim.cancel(this.timer); this.T.sim.cancel(this.tw); this.T.sim.cancel(this.pt); this.T.sim.cancel(this.et); this.T.conns.delete(this.key); this.state = 'CLOSED'; this.free(); this.h.net.changed('tcp'); }
  free() { const l = this.listener; if (!l || this.freed) return; this.freed = true; const i = l.queue.indexOf(this); if (i >= 0) l.queue.splice(i, 1); else if (this.taken) { l.busy--; const n = l.queue.shift(); if (n) n.take(l); } }
  fail(why) { if (this.state === 'CLOSED') return; const s = this.state; this.drop(); this.T.n.fail++; this.h.net.say(this.h, `TCP: the connection has failed (${why}).`, {}, 'bad'); this.cb.error?.(why, { state: s, soft: this.soft }); }
  abort() { if (this.state === 'CLOSED') return; if (this.state === 'ESTABLISHED' && this.segsOut === 1 && !this.listener) this.xmit(ACK); this.xmit(RST | ACK); this.drop(); }
  closed2() { this.cb.close?.(this); if (this.state === 'CLOSE_WAIT' && !this.cb.hold) this.end(); }
  input(t, meta) {
    const S = this.state, sim = this.T.sim; this.acked = false; const { h } = this; this.segsIn++;
    if (S === 'SYN_SENT') { if (t.flags & ACK && t.ack !== this.nxt) return; if (t.flags & RST) { if (t.flags & ACK) this.fail('ECONNREFUSED'); return; } if (t.flags & SYN && t.flags & ACK) { this.irs = t.seq; this.rcv = m32(t.seq + 1); this.una = t.ack; this.wnd = t.win; if (t.opts.mss) this.mss = Math.min(this.mss, t.opts.mss); this.wscale = t.opts.wscale !== undefined; this.rtt(this.q[0]); this.q = []; this.tries = 0; this.arm(); this.set('ESTABLISHED'); h.net.say(h, 'TCP: SYN and ACK have arrived. I answer with ACK, and the connection is open.', meta, 'good'); this.cb.open?.(this); if (!this.acked && this.state !== 'CLOSED') this.xmit(ACK); this.pump(); } else if (t.flags & SYN) { /* both call each other at the same moment, or a program calls itself */ this.irs = t.seq; this.rcv = m32(t.seq + 1); this.wnd = t.win; if (t.opts.mss) this.mss = Math.min(this.mss, t.opts.mss); this.wscale = t.opts.wscale !== undefined; this.simul = true; this.set('SYN_RCVD'); const q = this.q[0]; q.f = SYN | ACK; this.xmit(SYN | ACK, undefined, { again: q }); } return; }
    if (S === 'TIME_WAIT') { if (t.flags & FIN) this.xmit(ACK); return; }
    const len = t.body.length + (t.flags & SYN ? 1 : 0) + (t.flags & FIN ? 1 : 0); if (t.flags & RST) { if (t.seq === this.rcv || lt(this.rcv, t.seq)) { this.drop(); this.T.n.reset++; h.net.say(h, 'TCP: the other side cut the connection with RST.', meta, 'bad'); this.cb.error?.('ECONNRESET', { state: S }); } return; }
    if (t.flags & SYN && S === 'SYN_RCVD' && this.simul && t.flags & ACK && t.ack === this.nxt) { this.una = t.ack; this.q = []; this.arm(); this.set('ESTABLISHED'); this.cb.open?.(this); this.pump(); return; } if (t.flags & SYN) { if (S === 'SYN_RCVD') this.resend(); else this.xmit(ACK); return; } t.win *= this.wscale ? 128 : 1;
    if (t.flags & ACK) {
      if (S === 'SYN_RCVD') { if (t.ack !== this.nxt) return; this.una = t.ack; this.rtt(this.q[0]); this.q = []; this.tries = 0; this.arm(); this.wnd = t.win; this.T.n.pas++; this.set('ESTABLISHED'); h.net.say(h, 'TCP: the last ACK of the handshake has arrived. The connection is open.', meta, 'good'); this.accept(); this.pump(); }
      else if (lt(this.una, t.ack) && le(t.ack, this.nxt)) {
        this.una = t.ack; this.tries = 0; this.dups = 0; let n = 0; while (this.q.length && le(m32(this.q[0].seq + this.q[0].len), t.ack)) { this.rtt(this.q.shift()); n++; } this.wnd = t.win; this.pwait = undefined;
        if (this.recover != null && lt(t.ack, this.recover)) this.resend(); else { if (this.recover != null) { this.recover = null; this.cwnd = this.ssthresh; } else this.grow(n); this.arm(); }
        if (this.finAt === 'sent' && t.ack === this.nxt) { if (this.state === 'FIN_WAIT_1') { this.set('FIN_WAIT_2'); if (this.gone) this.orphan(); } else if (this.state === 'CLOSING') this.wait(); else if (this.state === 'LAST_ACK') { this.drop(); this.cb.closed?.(this); return; } } this.pump();
      } else if (t.ack === this.una) { const up = t.win > this.wnd; const same = t.win === this.wnd; this.wnd = t.win; if (up && !this.q.length) { sim.cancel(this.pt); this.pt = null; this.pwait = undefined; this.pump(); } else if (up) this.pump(); else if (this.q.length && !len && same && ++this.dups === 3 && this.recover == null) { this.T.n.fast++; this.recover = this.nxt; this.lost(); this.cwnd = this.ssthresh; this.resend(); } }
    }
    if (!len) { if (t.seq === m32(this.rcv - 1) && !(t.flags & FIN)) this.xmit(ACK); return; } if (lt(t.seq, this.rcv) && le(m32(t.seq + len), this.rcv)) { this.xmit(ACK); return; } if (t.seq !== this.rcv) { if (lt(this.rcv, t.seq) && this.ooo.size < 4000) this.ooo.set(t.seq, t); this.xmit(ACK); return; }
    if (this.gone && t.body.length && this.state !== 'ESTABLISHED') { /* the program has gone. Nobody will read this */ if (/^FIN_WAIT/.test(this.state)) { this.T.n.rst++; this.T.answer({ src: this.rip, dst: this.lip }, t, RST, t.ack, 0); this.drop(); return; } }
    let x = t; while (x) { if (x.body.length) { this.rcv = m32(this.rcv + x.body.length); this.give(x.body.slice()); if (this.state === 'CLOSED') return; } if (x.flags & FIN) { this.rcv = m32(this.rcv + 1); this.gotFin = true; break; } this.ooo.delete(x.seq); x = this.ooo.get(this.rcv); }
    if (this.gotFin && !this.finDone) {
      this.finDone = true; h.net.say(h, 'TCP: the other side has finished (FIN).', meta); const tell = () => { if (this.pend.length) this.late = () => this.closed2(); else if (this.listener && !this.taken) this.wantClose = true; else this.closed2(); };
      if (this.state === 'ESTABLISHED') { this.set('CLOSE_WAIT'); tell(); } else if (this.state === 'FIN_WAIT_1') { this.set('CLOSING'); tell(); } else if (this.state === 'FIN_WAIT_2') { this.wait(); tell(); }
    } if (!this.acked) this.xmit(ACK);
  }
  wait() { this.note(); this.set('TIME_WAIT'); this.T.n.tw++; this.free(); this.T.sim.cancel(this.timer); this.T.sim.cancel(this.tw); this.tw = this.T.sim.after(MSL * 2, () => this.drop(), true); }
  rtt(s) { if (!s || s.again) return; const r = this.T.sim.now - s.t; this.minRtt = Math.min(this.minRtt, r); if (this.srtt === undefined) { this.srtt = r; this.var = r / 2; } else { this.var = 0.75 * this.var + 0.25 * Math.abs(this.srtt - r); this.srtt = 0.875 * this.srtt + 0.125 * r; } this.rto = Math.max(2e5, Math.min(120e6, this.srtt + 4 * this.var)); }
}
