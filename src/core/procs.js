// The process table. The terminal's ps/top/kill and the desktop's Task Manager read the same list.
export class Procs {
  constructor(list = [], { start = 1200, critical = [] } = {}) {
    this.list = []; this.next = start; this.listeners = new Set(); this.critical = new Set(critical);
    for (const p of list) this.add(p);
  }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  changed(type, p) { for (const fn of [...this.listeners]) fn(type, p); }
  add(p) {
    const q = { ppid: 1, user: 'root', cpu: 0, mem: 0.1, rss: 4200, vsz: 17000, tty: '?', stat: 'S', start: 'Oct08', time: '0:00', ni: 0, threads: 1, disk: 0, net: 0, ...p };
    q.pid ??= this.next++; q.base = q.cpu; q.name ??= q.cmd.split(' ')[0].split('/').pop(); this.list.push(q); return q;
  }
  spawn(p) { this.next += 1 + Math.floor(Math.random() * 4); const q = this.add({ start: 'now', ...p }); this.changed('spawn', q); return q; }
  get(pid) { return this.list.find((p) => p.pid === +pid); }
  kids(pid) { return this.list.filter((p) => p.ppid === +pid); }
  drop(pid) { const i = this.list.findIndex((p) => p.pid === pid); if (i >= 0) { const [p] = this.list.splice(i, 1); this.changed('exit', p); } }
  // returns 'ok' | 'ESRCH' | 'EPERM'
  kill(pid, sig = 15, who = null) {
    const p = this.get(pid); if (!p) return 'ESRCH';
    if (who && who.name !== 'root' && p.user !== who.name) return 'EPERM';
    if (sig === 0) return 'ok';
    if (sig === 19 || sig === 20) { p.stat = 'T'; p.base = p.cpu = 0; this.changed('stop', p); return 'ok'; }
    if (sig === 18) { p.stat = 'S'; this.changed('cont', p); return 'ok'; }
    if (p.stubborn && sig !== 9) { this.changed('ignored', p); return 'ok'; }
    this.drop(p.pid); p.onKill?.(sig); this.changed('killed', p); return 'ok';
  }
  tick() { for (const p of this.list) { if (p.base > 0.2) p.cpu = Math.max(0, +(p.base * (0.86 + Math.random() * 0.28)).toFixed(1)); else p.cpu = Math.random() < 0.06 ? +(Math.random() * 0.9).toFixed(1) : 0; } }
}
