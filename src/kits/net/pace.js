// The clock between the simulation and the learner. While somebody watches the Network Lab, frames travel slowly enough to be seen.
// Between them, time runs a little faster than normal. Without a watcher everything is over at once. pause, play and step work for all windows.
export const SPEEDS = { slow: 1500, normal: 700, fast: 250, instant: 0 }; const IDLE = 3000; // idle: simulated microseconds per real millisecond, so 3 times normal
let one = null;
export class Pace {
  constructor(net, { speed = 'instant', dead = () => false } = {}) { Object.assign(this, { net, speed, dead, paused: false, stepping: 0, watchers: 0, burst: 0, quietFor: 0, last: performance.now() }); one?.stop(); one = this; this.timer = setInterval(() => this.tick(), 16); this.timer.unref?.(); net.pace = this; }
  stop() { clearInterval(this.timer); if (one === this) one = null; }
  set(o) { Object.assign(this, o); this.net.emit('pace', this); }
  step() { this.paused = true; this.stepping = 1; this.moved = false; this.net.emit('pace', this); }
  tick() {
    if (this.dead()) return this.stop(); const now = performance.now(); let dt = Math.min(120, now - this.last); this.last = now; const { sim, flights } = this.net; if (this.paused && !this.stepping) return; let n = 0;
    const hop = SPEEDS[this.speed] ?? 340; const watch = this.watchers > 0 && hop > 0; if (!flights.size) { this.quietFor += dt; if (this.quietFor > 260) this.burst = 0; } else this.quietFor = 0;
    while (dt > 0 && n < 5000) {
      const te = sim.peek(); let rate = IDLE; let fly = false; if (watch) for (const f of flights) { const d = f.t1 - f.t; if (!fly || d < rate) rate = d; fly = true; }
      if (fly) rate = Math.max(rate / (this.stepping ? hop : hop / (this.burst < 14 ? 1 : this.burst < 28 ? 2 : this.burst < 60 ? 4 : 12)), 1e-4); else if (this.stepping) { if (te === undefined || (!sim.live && this.moved)) { this.stepping = 0; this.net.emit('pace', this); return; } if (this.moved && te - sim.now > 5e4) { this.stepping = 0; this.net.emit('pace', this); return; } sim.now = te; rate = 1e12; }
      if (te === undefined) { sim.now += dt * rate; return; } const need = (te - sim.now) / rate; if (need > dt) { sim.now += dt * rate; return; } dt -= need; const had = flights.size; sim.step(); n++; if (flights.size < had) { this.burst++; if (this.stepping) { this.moved = true; let k = 0; while (sim.peek() !== undefined && sim.peek() - sim.now < 400 && ![...flights].some((f) => f.t1 <= sim.peek()) && k++ < 400) sim.step(); this.stepping = 0; this.net.emit('pace', this); return; } }
    }
  }
}
// Waits inside a command until done() is true or the simulated time is up. Without a clock (tests) the simulation simply runs on
export async function until(c, net, done, us = Infinity) { const end = net.sim.now + us; if (done()) return true; if (!net.pace) { net.sim.run(end, 3e5, done); await c.wait(0); return done(); } let told = 0; for (;;) { await c.wait(12); if (done()) return true; if (net.sim.now >= end) return false; if (net.pace.paused && !net.pace.stepping) { if (++told === 110) c.err('(The network is in Simulation mode and waits. Press Play or Capture / Forward in the Network Lab, or go back to Realtime.)\n'); } } }
