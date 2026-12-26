import {
  NOW,
  Procs,
  jpg,
  noise,
  pdf,
  png
} from "./chunk.J4QVILYA.js";
import {
  VFS
} from "./chunk.2IBW3SJL.js";

// src/core/world-ws.js
var exe = (n, seed, extra = "") => "MZ\0\0\0\0\0\0\0ÿÿ\0\0¸\0\0\0\0\0\0\0@\0" + "\0".repeat(34) + "\0\0\0º\0´	Í!¸LÍ!This program cannot be run in DOS mode.\r\r\n$\0\0\0\0\0\0\0PE\0\0d\0" + noise(n, seed) + extra + noise(Math.floor(n / 2), seed + 1);
var zip = () => "PK\0\0\0\b\0" + noise(700, 31);
function buildWS({ infected = false } = {}) {
  const t0 = performance.now(), now = () => NOW + (performance.now() - t0), vfs = new VFS({ now });
  const day = (d) => NOW - d * 864e5;
  const D = (p, o = {}) => vfs.put(p, { type: "d", owner: "mira", mtime: day(o.d ?? 90), ...o }), F = (p, data, o = {}) => {
    const n = vfs.put(p, { data, owner: "mira", mtime: day(o.d ?? 12), bin: /[\0\x80-\x9f]/.test(data), ...o });
    if (o.pub) n.pub = o.pub;
    return n;
  };
  const H = "/C/Users/mira";
  for (const d of ["/C", "/C/Windows", "/C/Windows/System32", "/C/Windows/System32/drivers/etc", "/C/Program Files", "/C/Users", "/C/Users/Public", H, H + "/Desktop", H + "/Documents", H + "/Downloads", H + "/Pictures", H + "/Music", H + "/AppData", H + "/AppData/Local", H + "/AppData/Roaming", "/C/$Recycle.Bin"]) D(d);
  const OS = "Operating system";
  for (const [n, s] of [["svchost.exe", 5], ["lsass.exe", 6], ["csrss.exe", 7], ["services.exe", 8], ["winlogon.exe", 9], ["smss.exe", 10], ["wininit.exe", 11], ["dwm.exe", 12], ["cmd.exe", 13], ["kernel32.dll", 14], ["ntdll.dll", 15]]) F("/C/Windows/System32/" + n, exe(900, s), { owner: "SYSTEM", d: 60, pub: OS });
  F("/C/Windows/explorer.exe", exe(900, 16), { owner: "SYSTEM", d: 60, pub: OS });
  F("/C/Windows/System32/drivers/etc/hosts", "# hosts\n127.0.0.1 localhost\n", { owner: "SYSTEM", d: 200 });
  for (const [dir, n, p, s] of [["Tidebrowser", "browser.exe", "Tide Software", 20], ["DocWriter", "docwriter.exe", "DocWriter Ltd", 21], ["Mailbox", "mailbox.exe", "Tide Software", 22], ["Tunes", "tunes.exe", "Lantern Audio", 23]]) F(`/C/Program Files/${dir}/${n}`, exe(1100, s), { d: 80, pub: p });
  F(H + "/Documents/minutes-november.docx", zip(), { d: 6 });
  F(H + "/Documents/quarterly-report.xlsx", zip(), { d: 9 });
  F(H + "/Documents/to-do.txt", "Ring the depot about container 88214\nBook the dentist\nAsk IT why this laptop is so slow\n", { d: 1 });
  F(H + "/Pictures/berth4.jpg", jpg(1500, 4), { d: 40 });
  F(H + "/Pictures/team.png", png(), { d: 70 });
  F(H + "/Music/harbour-lights.mp3", "ID3\0\0" + noise(900, 17), { d: 100 });
  F(H + "/Downloads/manual-berth-crane.pdf", pdf("Berth crane manual"), { d: 20 });
  F(H + "/Downloads/photo-0417.jpg", jpg(1200, 6), { d: 8 });
  F(H + "/Downloads/price-list.zip", zip(), { d: 14 });
  F(H + "/Downloads/readme-first.txt", "Hi Mira, the invoice you asked about is attached.\nOpen it today please, the payment is late!\n", { d: 0 });
  F(H + "/Downloads/invoice-4471.pdf", exe(330, 25, "\0\0\0\0open_document_decoy\0http://203.0.113.50/gate\0SHELLSCHOOL{names_lie_bytes_dont}\0\0\0"), { d: 0 });
  F(H + "/Downloads/free-ram.exe", exe(400, 26), { d: 3 });
  F(H + "/Desktop/DO NOT OPEN.url", "[InternetShortcut]\nURL=https://www.youtube.com/watch?v=dQw4w9WgXcQ\n", { d: 2 });
  F(H + "/AppData/Local/WeatherNow/weather.exe", exe(700, 27), { d: 5 });
  F(H + "/AppData/Local/WeatherNow/settings.json", '{"city":"Harbourline","units":"c"}\n', { d: 5 });
  F(H + "/AppData/Local/Tidebrowser/User Data/Saved Logins.db", "SQLite format 3\0" + noise(900, 28), { d: 0 });
  const svc = (pid, g, o = {}) => ({ pid, ppid: 740, name: "svchost.exe", cmd: `svchost.exe -k ${g}`, user: "SYSTEM", path: "/C/Windows/System32/svchost.exe", pub: OS, desc: `Host for system services (${g})`, rss: 9e3 + pid * 37 % 3e4, threads: 6 + pid % 14, ...o });
  const sys = (pid, ppid, name, desc, o = {}) => ({ pid, ppid, name, cmd: name, user: "SYSTEM", path: "/C/Windows/System32/" + name, pub: OS, desc, rss: 6e3 + pid * 53 % 22e3, threads: 4 + pid % 12, ...o });
  const app = (pid, ppid, name, dir, pub, desc, o = {}) => ({ pid, ppid, name, cmd: name, user: "mira", path: dir + "/" + name, pub, desc, rss: 9e4, threads: 24, ...o });
  const TB = "/C/Program Files/Tidebrowser";
  const L = [{ pid: 4, ppid: 0, name: "System", cmd: "System", user: "SYSTEM", rss: 140, threads: 212, cpu: 0.4, pub: OS, desc: "The kernel itself" }, sys(412, 4, "smss.exe", "Starts user sessions"), sys(596, 412, "csrss.exe", "Core part of the desktop system"), sys(668, 412, "wininit.exe", "Starts the background system"), sys(700, 412, "winlogon.exe", "Handles signing in"), sys(740, 668, "services.exe", "Starts and stops every service"), sys(764, 668, "lsass.exe", "Checks passwords and permissions", { rss: 19800, threads: 11 }), svc(872, "DcomLaunch"), svc(960, "RPCSS", { user: "NETWORK" }), svc(1064, "netsvcs", { rss: 58e3, threads: 61, cpu: 0.6 }), svc(1120, "LocalService", { user: "LOCAL" }), svc(1236, "NetworkService", { user: "NETWORK" }), svc(1388, "LocalSystemNetworkRestricted"), svc(1572, "WbioSvcGroup"), svc(1844, "print"), sys(1184, 700, "dwm.exe", "Draws every window on the screen", { rss: 74e3, cpu: 1.4, user: "DWM" }), { pid: 2210, ppid: 740, name: "searchindex.exe", cmd: "searchindex.exe", user: "SYSTEM", path: "/C/Windows/System32/searchindex.exe", pub: OS, desc: "Builds the search index", rss: 41e3, threads: 18, disk: 0.4, cpu: 0.5 }, { pid: 2388, ppid: 740, name: "harbourguard.exe", cmd: "harbourguard.exe", user: "SYSTEM", path: "/C/Program Files/HarbourGuard/harbourguard.exe", pub: "Lantern Security", desc: "Antivirus. Last updated 214 days ago", rss: 121e3, threads: 32, cpu: 0.8 }, { pid: 3020, ppid: 2980, name: "explorer.exe", cmd: "explorer.exe", user: "mira", path: "/C/Windows/explorer.exe", pub: OS, desc: "The desktop, taskbar and file windows", rss: 98e3, threads: 58, cpu: 0.7 }, app(4112, 3020, "browser.exe", TB, "Tide Software", "Tidebrowser", { rss: 312e3, threads: 38, cpu: 2.2, net: 1.2 }), app(4180, 4112, "browser.exe", TB, "Tide Software", "Tidebrowser: graphics", { rss: 14e4, cpu: 0.8 }), app(4236, 4112, "browser.exe", TB, "Tide Software", 'Tidebrowser: tab "Depot rota"', { rss: 204e3, cpu: 1.1 }), app(4304, 4112, "browser.exe", TB, "Tide Software", 'Tidebrowser: tab "Lunch menu"', { rss: 166e3 }), app(4520, 3020, "mailbox.exe", "/C/Program Files/Mailbox", "Tide Software", "Mailbox", { rss: 188e3, net: 0.1, threads: 31 }), app(4688, 3020, "docwriter.exe", "/C/Program Files/DocWriter", "DocWriter Ltd", "DocWriter: minutes-november.docx", { rss: 154e3 }), app(4932, 3020, "tunes.exe", "/C/Program Files/Tunes", "Lantern Audio", "Tunes", { rss: 76e3, cpu: 0.9 })];
  const procs = new Procs(L.map((p) => ({ cpu: 0, ...p })), { start: 5200, critical: ["System", "smss.exe", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe"] });
  const startup = [{ name: "Mailbox", pub: "Tide Software", cmd: "C:\\Program Files\\Mailbox\\mailbox.exe", impact: "Low" }, { name: "Tunes helper", pub: "Lantern Audio", cmd: "C:\\Program Files\\Tunes\\tunes.exe /tray", impact: "Medium" }, { name: "HarbourGuard", pub: "Lantern Security", cmd: "C:\\Program Files\\HarbourGuard\\harbourguard.exe", impact: "High" }];
  if (infected) {
    const bad = H + "/AppData/Roaming/Updater";
    F(bad + "/svch0st.exe", exe(800, 41, "\0\0pool=203.0.113.50:3333\0user=wallet-77\0threads=6\0SHELLSCHOOL{one_zero_too_many}\0\0"), { d: 0 });
    F(bad + "/config.ini", "[pool]\nhost=203.0.113.50\nport=3333\nmax_cpu=80\n", { d: 0 });
    startup.splice(1, 0, { name: "System Updater", pub: null, cmd: "C:\\Users\\mira\\AppData\\Roaming\\Updater\\svch0st.exe", impact: "High" });
    const par = procs.add({ pid: 5012, ppid: 4688, name: "powershell.exe", cmd: "powershell.exe -WindowStyle Hidden", user: "mira", path: "/C/Windows/System32/powershell.exe", pub: OS, desc: "Command shell, running with no window", rss: 61e3, threads: 14, cpu: 0.6 });
    const mk = () => procs.add({ pid: procs.next += 14, ppid: par.pid, name: "svch0st.exe", cmd: "svch0st.exe", user: "mira", path: bad + "/svch0st.exe", desc: "", rss: 402e3, threads: 6, cpu: 78, net: 1.8, onKill: () => {
      if (procs.get(par.pid)) setTimeout(() => {
        if (procs.get(par.pid)) {
          mk();
          m.onRespawn?.();
        }
      }, 3500);
    } });
    const first = mk();
    first.pid = 5044;
  }
  const m = { skin: "ws", vfs, procs, startup, now, user: "mira", userLabel: "Mira", host: "WS-07", home: H, users: { mira: { uid: 1e3, gid: 1e3, group: "mira", groups: ["mira"], home: H }, root: { uid: 0, gid: 0, group: "root", groups: ["root"], home: "/C" } }, places: [["Home", H], ["Desktop", H + "/Desktop"], ["Documents", H + "/Documents"], ["Downloads", H + "/Downloads"], ["Pictures", H + "/Pictures"], ["C:", "/C"], ["Recycle Bin", "/C/$Recycle.Bin"]], assoc: { "weather.exe": "weather", "free-ram.exe": "freeram" } };
  return m;
}

export {
  exe,
  buildWS
};
