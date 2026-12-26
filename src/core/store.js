// Progress lives in this browser only. It can be exported and imported.
const KEY = 'ss-foundations-v1';
const blank = () => ({ v: 1, labs: {}, eggs: {}, cmds: {}, started: Date.now(), days: {} });
let data = blank(); let ok = true;
try { const t = localStorage.getItem(KEY); if (t) data = { ...blank(), ...JSON.parse(t) }; } catch { ok = false; }
const subs = new Set(); let timer = 0;
export const store = {
  get data() { return data; }, persistent: () => ok,
  save() { clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { ok = false; } }, 60); for (const f of subs) f(); },
  on(f) { subs.add(f); return () => subs.delete(f); },
  lab(id) { return (data.labs[id] ??= { done: {}, hints: 0 }); },
  peek(id) { return data.labs[id]; },
  egg(id) { if (data.eggs[id]) return false; data.eggs[id] = Date.now(); this.save(); return true; },
  cmd(n) { if (data.cmds[n]) { data.cmds[n]++; return; } data.cmds[n] = 1; this.save(); },
  export() { return JSON.stringify(data, null, 1); },
  import(t) { const d = JSON.parse(t); if (!d || d.v !== 1 || typeof d.labs !== 'object') throw new Error('not a progress file'); data = { ...blank(), ...d }; this.save(); },
  wipe() { data = blank(); this.save(); },
};
addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* nothing to do */ } });
