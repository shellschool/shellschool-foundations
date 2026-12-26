import {
  FULL,
  bits,
  expand,
  hashOf,
  lines,
  regFull,
  toWin,
  yes
} from "./chunk.5KXUPTA4.js";
import {
  ALIASES,
  CMDLETS,
  HTable,
  NATIVE,
  PObj,
  TS,
  VIEWS,
  arr,
  custom,
  def,
  dfmt,
  err,
  isWild,
  lazy,
  member,
  str,
  table,
  toDate,
  truthy,
  wild
} from "./chunk.4FRU3LJN.js";
import {
  basename,
  dirname,
  readMan
} from "./chunk.2IBW3SJL.js";
import {
  __export
} from "./chunk.AS3VMXOQ.js";

// src/kits/win/man.js
var man_exports = {};
__export(man_exports, {
  KEYS: () => KEYS,
  MAN: () => MAN,
  SYMS: () => SYMS,
  first: () => first,
  symsTitle: () => symsTitle,
  title: () => title
});

// src/kits/win/system.js
var SysErr = class extends Error {
  constructor(code, m) {
    super(m ?? code);
    this.code = code;
  }
};
var D = 864e5;
var EV = { 4624: "An account was successfully logged on.", 4625: "An account failed to log on.", 4634: "An account was logged off.", 4648: "A logon was attempted using explicit credentials.", 4672: "Special privileges assigned to new logon.", 4688: "A new process has been created.", 4698: "A scheduled task was created.", 4699: "A scheduled task was deleted.", 4702: "A scheduled task was updated.", 4720: "A user account was created.", 4722: "A user account was enabled.", 4724: "An attempt was made to reset an account's password.", 4725: "A user account was disabled.", 4726: "A user account was deleted.", 4732: "A member was added to a security-enabled local group.", 4733: "A member was removed from a security-enabled local group.", 4740: "A user account was locked out.", 4719: "System audit policy was changed.", 4663: "An attempt was made to access an object.", 1102: "The audit log was cleared.", 104: "The log file was cleared.", 7045: "A service was installed in the system.", 7036: "The service entered a new state.", 7040: "The start type of a service was changed.", 7031: "A service terminated unexpectedly.", 7e3: "A service failed to start.", 6005: "The Event log service was started.", 6006: "The Event log service was stopped.", 6008: "The previous system shutdown was unexpected.", 41: "The system has rebooted without cleanly shutting down first.", 1074: "A process has initiated the restart of the computer.", 4104: "Creating Scriptblock text.", 1116: "Malware or other potentially unwanted software was detected.", 1117: "An action was taken to protect this machine.", 5001: "Real-time protection is disabled.", 5007: "The antimalware platform configuration changed." };
var AUD = { 4624: "Logon", 4625: "Logon", 4634: "Logon", 4672: "Special Logon", 4688: "Process Creation", 4698: "Other Object Access Events", 4699: "Other Object Access Events", 4702: "Other Object Access Events", 4720: "User Account Management", 4722: "User Account Management", 4724: "User Account Management", 4725: "User Account Management", 4726: "User Account Management", 4732: "Security Group Management", 4733: "Security Group Management", 4719: "Audit Policy Change", 4663: "File System" };
var WinSys = class {
  constructor(m) {
    this.m = m;
    this.host = m.host;
    this.now = m.now;
    this.rid = 1004;
    this.sidBase = "S-1-5-21-2841170911-3310021154-1190427764";
    this.users = /* @__PURE__ */ new Map();
    this.groups = /* @__PURE__ */ new Map();
    this.svcs = [];
    this.events = [];
    this.rec = 48210;
    this.tasks = [];
    this.shares = [];
    this.volumes = { C: { label: "Windows", size: 237 * 1024 ** 3, used: 121.4 * 1024 ** 3, fs: "NTFS", bl: "Off" } };
    this.hotfix = [];
    this.updates = [];
    this.policy = { exec: { CurrentUser: void 0, LocalMachine: "Restricted" }, pw: { min: 0, max: 42, minAge: 0, hist: "None", lock: "Never", dur: 30, win: 30 }, audit: { Logon: "Success and Failure", "Special Logon": "Success", "User Account Management": "Success", "Security Group Management": "Success", "Process Creation": "No Auditing", "Other Object Access Events": "No Auditing", "File System": "No Auditing", "Audit Policy Change": "Success", "Credential Validation": "No Auditing" }, uac: 5 };
    this.fw = { profiles: { Domain: true, Private: true, Public: true }, rules: [] };
    this.net = { ifs: [], conns: [], dns: {}, hosts: {}, cache: [], arp: [] };
    this.def = { rt: true, av: true, sig: 1, ver: "1.419.312.0", exc: [], excExt: [], threats: [], tamper: true, cloud: true };
  }
  note(...a) {
    this.m.note?.(...a);
  }
  // ---- events ----
  log(log, id, prov, data = {}, o = {}) {
    if (log === "Security" && !o.force && AUD[id]) {
      const a = this.policy.audit[AUD[id]] ?? "No Auditing";
      if (id === 4625 ? !/Failure/.test(a) : !/Success/.test(a)) return null;
    }
    const e = { log, id, prov: prov ?? (log === "Security" ? "Microsoft-Windows-Security-Auditing" : "Service Control Manager"), t: o.t ?? this.now(), lvl: o.lvl ?? (log === "Security" ? 0 : 4), kw: log === "Security" ? id === 4625 ? "Audit Failure" : "Audit Success" : "", data, msg: o.msg ?? EV[id] ?? "", rec: this.rec++ };
    if (o.t) {
      let i = this.events.length;
      while (i > 0 && this.events[i - 1].t > e.t) i--;
      this.events.splice(i, 0, e);
    } else this.events.push(e);
    if (!o.quiet) this.note("event", String(id));
    return e;
  }
  text(e) {
    const L = Object.entries(e.data);
    if (!L.length) return e.msg;
    const G2 = { SubjectUserName: "Subject|Account Name", SubjectDomainName: "Subject|Account Domain", TargetUserName: e.id === 4624 ? "New Logon|Account Name" : e.id === 4625 ? "Account For Which Logon Failed|Account Name" : e.id === 4720 ? "New Account|Account Name" : /473[23]/.test(e.id) ? "Group|Group Name" : "Target Account|Account Name", MemberName: "Member|Account Name", LogonType: "Logon Information|Logon Type", IpAddress: "Network Information|Source Network Address", WorkstationName: "Network Information|Workstation Name", NewProcessName: "Process Information|New Process Name", CommandLine: "Process Information|Process Command Line", ParentProcessName: "Process Information|Creator Process Name", FailureReason: "Failure Information|Failure Reason", Status: "Failure Information|Status", TaskName: "Task Information|Task Name", TaskContent: "Task Information|Task Content" };
    let out = e.msg + "\n", sec = null;
    for (const [k, v] of L) {
      const [s, n] = (G2[k] ?? `|${k.replace(/([a-z])([A-Z])/g, "$1 $2")}`).split("|");
      if (s && s !== sec) {
        out += `
${s}:
`;
        sec = s;
      }
      out += (s ? "	" : "") + `${n}:		${v}
`;
    }
    return out.trimEnd();
  }
  clearLog(log, who) {
    this.events = this.events.filter((e) => e.log !== log);
    if (log === "Security") this.log("Security", 1102, "Microsoft-Windows-Eventlog", { SubjectUserName: who?.name ?? "SYSTEM", SubjectDomainName: this.host }, { force: true });
    else this.log("System", 104, "Microsoft-Windows-Eventlog", { SubjectUserName: who?.name ?? "SYSTEM", Channel: log });
  }
  scriptBlock(src, path, who) {
    if (this.m.reg.val("HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging", "EnableScriptBlockLogging") === 1) this.log("Microsoft-Windows-PowerShell/Operational", 4104, "Microsoft-Windows-PowerShell", {}, { lvl: 3, msg: `Creating Scriptblock text (1 of 1):
${src}

ScriptBlock ID: ${this.rec}
Path: ${path ?? ""}`, user: who?.name });
  }
  // ---- accounts ----
  sid(n) {
    const u = this.users.get(n.toLowerCase());
    return u?.sid ?? { "nt authority\\system": "S-1-5-18", "builtin\\administrators": "S-1-5-32-544", "builtin\\users": "S-1-5-32-545", everyone: "S-1-1-0", "nt authority\\authenticated users": "S-1-5-11" }[n.toLowerCase()] ?? this.groups.get(n.toLowerCase())?.sid ?? "";
  }
  addUser(name, o = {}) {
    if (this.users.has(name.toLowerCase())) throw new SysErr("EXISTS", `User ${name} already exists.`);
    const u = { name, sid: `${this.sidBase}-${o.rid ?? this.rid++}`, on: true, full: "", desc: "", pw: null, last: null, set: this.now(), never: false, must: false, ...o };
    this.users.set(name.toLowerCase(), u);
    return u;
  }
  user(n) {
    return this.users.get(String(n).replace(/^.*\\/, "").toLowerCase()) ?? null;
  }
  addGroup(name, o = {}) {
    if (this.groups.has(name.toLowerCase())) throw new SysErr("EXISTS", `Group ${name} already exists.`);
    const g = { name, desc: "", members: [], sid: `${this.sidBase}-${this.rid++}`, builtin: false, ...o };
    this.groups.set(name.toLowerCase(), g);
    return g;
  }
  group(n) {
    return this.groups.get(String(n).replace(/^BUILTIN\\/i, "").toLowerCase()) ?? null;
  }
  groupsOf(n) {
    return [...this.groups.values()].filter((g) => g.members.some((x) => x.toLowerCase() === n.toLowerCase()));
  }
  pwCheck(p) {
    if (p.length < this.policy.pw.min) throw new SysErr("PWPOLICY", "The password does not meet the password policy requirements. Check the minimum password length, password complexity and password history requirements.");
  }
  subj(who) {
    return { SubjectUserName: who?.name ?? "SYSTEM", SubjectDomainName: this.host };
  }
  // ---- services ----
  svc(n) {
    const k = String(n).toLowerCase();
    return this.svcs.find((s) => s.name.toLowerCase() === k) ?? this.svcs.find((s) => s.disp.toLowerCase() === k) ?? null;
  }
  startSvc(n, who) {
    const s = this.svc(n);
    if (!s) throw new SysErr("NOSVC");
    if (who && !who.admin && !s.anyone) throw new SysErr("DENIED");
    if (s.status === "Running") throw new SysErr("RUNNING");
    if (s.start === "Disabled") throw new SysErr("DISABLED");
    for (const d of s.deps ?? []) {
      const x = this.svc(d);
      if (x && x.status !== "Running") this.startSvc(d, who);
    }
    const e = s.check?.(this);
    if (e) {
      this.log("System", 7e3, "Service Control Manager", {}, { lvl: 2, msg: `The ${s.disp} service failed to start due to the following error:
${e}` });
      throw new SysErr("FAILED", e);
    }
    this.up(s);
    this.log("System", 7036, "Service Control Manager", {}, { msg: `The ${s.disp} service entered the running state.` });
    this.note("svc-started", s.name);
  }
  up(s) {
    s.status = "Running";
    if (s.exe) {
      const p = this.m.procs.spawn({ name: s.exe, cmd: s.path.replace(/"/g, ""), path: s.vp, user: s.acct, ppid: 740, rss: s.rss ?? 12e3, cpu: s.cpu ?? 0, pub: s.pub, desc: s.disp, svc: s.name });
      s.pid = p.pid;
    }
    for (const c of s.listen ?? []) this.net.conns.push({ laddr: "0.0.0.0", lport: c, raddr: "0.0.0.0", rport: 0, state: "Listen", pid: s.pid });
  }
  stopSvc(n, who, { force } = {}) {
    const s = this.svc(n);
    if (!s) throw new SysErr("NOSVC");
    if (who && !who.admin && !s.anyone) throw new SysErr("DENIED");
    if (s.status !== "Running") throw new SysErr("STOPPED");
    if (s.nostop) throw new SysErr("NOSTOP");
    const kids = this.svcs.filter((x) => x.status === "Running" && x.deps?.some((d) => d.toLowerCase() === s.name.toLowerCase()));
    if (kids.length && !force) throw new SysErr("DEPS", kids.map((k) => k.name).join(", "));
    for (const k of kids) this.stopSvc(k.name, who, { force });
    this.down(s);
    this.log("System", 7036, "Service Control Manager", {}, { msg: `The ${s.disp} service entered the stopped state.` });
    this.note("svc-stopped", s.name);
  }
  down(s) {
    s.status = "Stopped";
    if (s.exe) {
      const p = this.m.procs.get(s.pid);
      if (p) {
        p.svc = null;
        this.m.procs.kill(s.pid, 9, null);
      }
    }
    this.net.conns = this.net.conns.filter((c) => c.pid !== s.pid);
    s.pid = 0;
  }
  setStart(n, t, who) {
    const s = this.svc(n);
    if (!s) throw new SysErr("NOSVC");
    if (who && !who.admin) throw new SysErr("DENIED");
    const o = s.start;
    s.start = t;
    this.m.reg.quiet = true;
    this.m.reg.set(`HKLM\\SYSTEM\\CurrentControlSet\\Services\\${s.name}`, "Start", { Automatic: 2, AutomaticDelayedStart: 2, Manual: 3, Disabled: 4 }[t], "DWord");
    this.m.reg.quiet = false;
    this.log("System", 7040, "Service Control Manager", {}, { msg: `The start type of the ${s.disp} service was changed from ${START[o]} to ${START[t]}.` });
    this.note("svc-start", s.name + "=" + t);
  }
  newSvc(o, who, quiet) {
    if (who && !who.admin) throw new SysErr("DENIED");
    if (this.svc(o.name)) throw new SysErr("EXISTS");
    const s = { status: "Stopped", start: "Manual", acct: "LocalSystem", desc: "", disp: o.name, deps: [], pid: 0, ...o };
    if (s.path && !s.exe) {
      s.vp ??= this.m.toVfs(s.path);
      s.exe = s.vp?.split("/").pop();
    }
    this.svcs.push(s);
    this.svcs.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);
    const k = `HKLM\\SYSTEM\\CurrentControlSet\\Services\\${s.name}`;
    const R = this.m.reg;
    R.quiet = true;
    R.set(k, "DisplayName", s.disp);
    R.set(k, "ImagePath", s.path ?? "", "ExpandString");
    R.set(k, "Start", { Automatic: 2, AutomaticDelayedStart: 2, Manual: 3, Disabled: 4 }[s.start], "DWord");
    R.set(k, "ObjectName", s.acct);
    R.set(k, "Type", 16, "DWord");
    if (s.desc) R.set(k, "Description", s.desc);
    R.quiet = false;
    if (!quiet) {
      this.log("System", 7045, "Service Control Manager", { ServiceName: s.disp, ServiceFileName: s.path, ServiceType: "user mode service", StartType: START[s.start], AccountName: s.acct });
      this.note("svc-new", s.name);
    }
    return s;
  }
  delSvc(n, who) {
    const s = this.svc(n);
    if (!s) throw new SysErr("NOSVC");
    if (!who.admin) throw new SysErr("DENIED");
    if (s.status === "Running") this.down(s);
    this.svcs.splice(this.svcs.indexOf(s), 1);
    this.m.reg.quiet = true;
    this.m.reg.del(`HKLM\\SYSTEM\\CurrentControlSet\\Services\\${s.name}`);
    this.m.reg.quiet = false;
    this.note("svc-deleted", s.name);
  }
  // ---- tasks ----
  task(n) {
    const k = String(n).toLowerCase().replace(/^\\/, "");
    return this.tasks.find((t) => (t.path + t.name).toLowerCase().replace(/^\\/, "") === k) ?? this.tasks.find((t) => t.name.toLowerCase() === k) ?? null;
  }
  addTask(o, who, quiet) {
    const t = { path: "\\", state: "Ready", author: `${this.host}\\${who?.name ?? "SYSTEM"}`, desc: "", user: who?.name ?? "SYSTEM", level: "Limited", trig: [], last: null, res: 267011, made: this.now(), ...o };
    this.tasks.push(t);
    if (!quiet) {
      this.log("Security", 4698, null, { ...this.subj(who), TaskName: t.path + t.name, TaskContent: `${t.exe} ${t.args ?? ""}`.trim() });
      this.note("task-new", t.name);
    }
    return t;
  }
  delTask(t, who) {
    this.tasks.splice(this.tasks.indexOf(t), 1);
    this.log("Security", 4699, null, { ...this.subj(who), TaskName: t.path + t.name });
    this.note("task-deleted", t.name);
  }
  async runTask(t) {
    t.last = this.now();
    t.res = 0;
    this.note("task-ran", t.name);
    const r = await t.run?.(this.m);
    if (r !== void 0) t.res = r;
    else await this.m.runTaskCmd?.(t);
  }
  nextRun(t) {
    if (t.state === "Disabled") return null;
    const n = this.now();
    let best = null;
    for (const g of t.trig) {
      let x = null;
      if (g.type === "Daily") {
        x = Math.floor(n / D) * D + g.at;
        if (x <= n) x += D * (g.every ?? 1);
      } else if (g.type === "Weekly") {
        for (let i = 0; i < 8; i++) {
          const d = Math.floor(n / D) * D + i * D;
          if (g.days.includes(new Date(d).getUTCDay()) && d + g.at > n) {
            x = d + g.at;
            break;
          }
        }
      } else if (g.type === "Once") x = g.t > n ? g.t : null;
      if (g.rep && x === null) x = Math.ceil(n / g.rep) * g.rep;
      if (x !== null && (best === null || x < best)) best = x;
    }
    return best;
  }
  // ---- network ----
  resolve(h) {
    const k = String(h).toLowerCase().replace(/\.$/, "");
    if (/^\d+(\.\d+){3}$/.test(k)) return k;
    if (k === "localhost") return "127.0.0.1";
    if (k === this.host.toLowerCase()) return this.net.ifs[0]?.ip;
    const H = this.m.vfs.tryGet("/C/Windows/System32/drivers/etc/hosts")?.data ?? "";
    for (const l of H.split("\n")) {
      const w = l.replace(/#.*/, "").trim().split(/\s+/);
      if (w.length > 1 && w.slice(1).some((x) => x.toLowerCase() === k)) return w[0];
    }
    if (this.dnsOk && !this.dnsOk()) return null;
    const a = this.net.dns[k] ?? this.net.dns[k + ".harbourline.lab"];
    if (a && !this.net.cache.some((c) => c.n === k)) this.net.cache.push({ n: k, a });
    return a ?? null;
  }
  portOpen(ip, port) {
    if (ip === "127.0.0.1" || ip === this.net.ifs[0]?.ip) return this.net.conns.some((c) => c.state === "Listen" && c.lport === port);
    return !!this.net.hosts[ip]?.ports?.includes(port);
  }
  blockedOut(ip, port) {
    return this.fw.rules.some((r) => r.on && r.dir === "Outbound" && r.act === "Block" && (r.raddr === "Any" || r.raddr === ip) && (r.rport === "Any" || +r.rport === port));
  }
};
var START = { Automatic: "auto start", AutomaticDelayedStart: "auto start", Manual: "demand start", Disabled: "disabled" };
var token = (m) => (name, admin, o = {}) => {
  const S = m.sys;
  const u = S.user(name);
  const G2 = S.groupsOf(u?.name ?? name).map((g) => (g.builtin ? "BUILTIN\\" : m.host + "\\") + g.name);
  const isA = G2.includes(FULL.admins);
  const T = new Set([`${m.host}\\${name}`, "Everyone", FULL.au, FULL.users, FULL.interactive, ...G2.filter((g) => g !== FULL.admins || admin)].map((x) => x.toLowerCase()));
  return { name, full: `${m.host}\\${name}`, sid: u?.sid, admin: !!admin && isA, couldAdmin: isA, priv: !!admin, groups: G2, is: (w) => T.has(String(w).toLowerCase()), ...o };
};

// src/kits/win/native.js
var p2 = (n) => String(n).padStart(2, "0");
var pad = (s, n) => String(s).padStart(n);
var padr = (s, n) => String(s).padEnd(n);
var S5 = "System error 5 has occurred.\n\nAccess is denied.\n\n";
var dt = (t) => t ? dfmt(new Date(t), "M/d/yyyy h:mm:ss tt") : "";
var OKC = "The command completed successfully.\n\n";
var cols = (rows, H) => {
  const w = H.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
  return [H, w.map((n) => "=".repeat(n)), ...rows].map((r) => r.map((v, i) => typeof rows[0]?.[i] === "number" ? pad(v, w[i]) : padr(v, w[i])).join(" ").trimEnd()).join("\n") + "\n";
};
var fpath = (c, s) => c.sh.fs(s.replace(/^"|"$/g, ""));
var user = (c) => c.who.system ? "nt authority\\system" : `${c.m.host}\\${c.who.name}`.toLowerCase();
NATIVE.whoami = (c, a) => {
  const f = a.join(" ").toLowerCase();
  const u = c.sys.user(c.who.name);
  if (!f) {
    c.out(user(c) + "\n");
    return 0;
  }
  const all = /\/all/.test(f);
  if (/\/user/.test(f) || all) c.out(`
USER INFORMATION
----------------

${cols([[user(c), u?.sid ?? "S-1-5-18"]], ["User Name", "SID"])}`);
  if (/\/groups/.test(f) || all) {
    const G2 = [["Everyone", "Well-known group", "S-1-1-0", "Mandatory group, Enabled by default, Enabled group"], ...c.who.groups.map((g) => [g, g.startsWith("BUILTIN") ? "Alias" : "Alias", c.sys.group(g.replace(/^.*\\/, ""))?.sid ?? "", g === FULL.admins && !c.who.admin ? "Group used for deny only" : "Mandatory group, Enabled by default, Enabled group"]), ["NT AUTHORITY\\Authenticated Users", "Well-known group", "S-1-5-11", "Mandatory group, Enabled by default, Enabled group"], [`Mandatory Label\\${c.who.admin ? "High" : "Medium"} Mandatory Level`, "Label", c.who.admin ? "S-1-16-12288" : "S-1-16-8192", ""]];
    c.out(`
GROUP INFORMATION
-----------------

${cols(G2, ["Group Name", "Type", "SID", "Attributes"])}`);
  }
  if (/\/priv/.test(f) || all) {
    const P = c.who.admin ? [["SeSecurityPrivilege", "Manage auditing and security log", "Disabled"], ["SeTakeOwnershipPrivilege", "Take ownership of files or other objects", "Disabled"], ["SeLoadDriverPrivilege", "Load and unload device drivers", "Disabled"], ["SeBackupPrivilege", "Back up files and directories", "Disabled"], ["SeRestorePrivilege", "Restore files and directories", "Disabled"], ["SeShutdownPrivilege", "Shut down the system", "Disabled"], ["SeDebugPrivilege", "Debug programs", "Enabled"], ["SeChangeNotifyPrivilege", "Bypass traverse checking", "Enabled"], ["SeImpersonatePrivilege", "Impersonate a client after authentication", "Enabled"]] : [["SeShutdownPrivilege", "Shut down the system", "Disabled"], ["SeChangeNotifyPrivilege", "Bypass traverse checking", "Enabled"], ["SeUndockPrivilege", "Remove computer from docking station", "Disabled"], ["SeTimeZonePrivilege", "Change the time zone", "Disabled"]];
    c.out(`
PRIVILEGES INFORMATION
----------------------

${cols(P, ["Privilege Name", "Description", "State"])}`);
  }
  return 0;
};
NATIVE.hostname = (c) => {
  c.out(c.m.host + "\n");
  return 0;
};
NATIVE.winver = (c) => {
  c.sh.term?.ctx?.desk?.notify("Windows", "Version 24H2 (OS Build 26100.2161)", { icon: "ps" });
  return 0;
};
NATIVE.systeminfo = (c) => {
  const g = (n, v) => padr(n + ":", 27) + v;
  const s = c.m;
  c.out("\n" + [g("Host Name", s.host), g("OS Name", "Microsoft Windows 11 Pro"), g("OS Version", "10.0.26100 N/A Build 26100"), g("OS Manufacturer", "Microsoft Corporation"), g("OS Configuration", "Standalone Workstation"), g("Registered Owner", "Harbourline IT"), g("Original Install Date", dt(c.m.now() - 420 * D).replace(" ", ", ")), g("System Boot Time", dt(s.boot).replace(" ", ", ")), g("System Manufacturer", "Lantern Systems"), g("System Model", "Slate 14"), g("System Type", "x64-based PC"), g("Processor(s)", "1 Processor(s) Installed."), " ".repeat(27) + "[01]: TIDE 8 mobile ~2400 Mhz", g("Windows Directory", "C:\\Windows"), g("Time Zone", "(UTC) Coordinated Universal Time"), g("Total Physical Memory", "16,078 MB"), g("Available Physical Memory", "8,412 MB"), g("Domain", "WORKGROUP"), g("Logon Server", "\\\\" + s.host), g("Hotfix(s)", `${c.sys.hotfix.length} Hotfix(s) Installed.`), ...c.sys.hotfix.map((h, i) => " ".repeat(27) + `[${p2(i + 1)}]: ${h.id}`), g("Network Card(s)", "1 NIC(s) Installed."), " ".repeat(27) + `[01]: ${c.sys.net.ifs[0].desc}`, " ".repeat(33) + `Connection Name: ${c.sys.net.ifs[0].name}`, " ".repeat(33) + "IP address(es)", " ".repeat(33) + `[01]: ${c.sys.net.ifs[0].ip}`].join("\n") + "\n");
  return 0;
};
NATIVE.findstr = (c, a) => {
  let ci = false, v = false, num = false, cnt = false, rx = true, name = false;
  let pats = [], files = [], rec = false;
  for (const x of a) {
    const m = /^\/([a-z])(?::(.*))?$/i.exec(x);
    if (m || /^\/[a-z]{2,}$/i.test(x)) {
      const f = x.slice(1).toLowerCase();
      if (m && m[1].toLowerCase() === "c" && m[2] !== void 0) {
        pats.push([m[2], true]);
        continue;
      }
      if (f.includes("i")) ci = true;
      if (f.includes("v")) v = true;
      if (f.includes("n")) num = true;
      if (f.includes("s")) rec = true;
      if (f.includes("m")) name = true;
      if (f.includes("l")) rx = false;
      continue;
    }
    if (!pats.length) pats = x.split(/\s+/).map((y) => [y, false]);
    else files.push(x);
  }
  if (!pats.length) {
    c.err("FINDSTR: Bad command line\n");
    return 2;
  }
  const R = pats.map(([t, lit]) => {
    try {
      return new RegExp(rx && !lit ? t : t.replace(/[.*+?^${}()|[\]\\]/g, (q) => rx && q === "." && !lit ? q : "\\" + q), ci ? "i" : "");
    } catch {
      return new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ci ? "i" : "");
    }
  });
  let hit = 0;
  const go = (T, f) => {
    let any = false;
    T.forEach((l, i) => {
      if (R.some((r) => r.test(l)) !== v) {
        hit++;
        any = true;
        if (!name && !cnt) c.out(`${f ? f + ":" : ""}${num ? i + 1 + ":" : ""}${l}
`);
      }
    });
    if (name && any) c.out(f + "\n");
  };
  if (files.length) {
    let L = [];
    for (const f of files) {
      if (rec) {
        const p = c.sh.path(f.includes("\\") ? f : ".\\" + f).p;
        const w = wild(basename(p));
        for (const x of c.vfs.descend(dirname(p), c.who)) if (x.node.t === "f" && w.test(basename(x.path))) L.push(x.path);
      } else L.push(...expand(c, f));
    }
    const many = L.length > 1 || rec;
    for (const p of L) {
      const n = c.vfs.tryGet(p);
      if (!n) {
        c.err(`FINDSTR: Cannot open ${toWin(p)}
`);
        continue;
      }
      try {
        go(lines(c.vfs.read(p, c.who)), many ? c.sh.loc.p && p.startsWith(c.sh.loc.p + "/") ? toWin("/x/" + p.slice(c.sh.loc.p.length + 1)).slice(3) : toWin(p) : "");
        c.sh.note("read", p);
      } catch {
        c.err(`FINDSTR: Cannot open ${toWin(p)}
`);
      }
    }
  } else go(c.stdin ?? [], "");
  return hit ? 0 : 1;
};
NATIVE.find = (c, a) => {
  const ci = a.some((x) => /^\/i$/i.test(x)), cn = a.some((x) => /^\/c$/i.test(x)), v = a.some((x) => /^\/v$/i.test(x)), n = a.some((x) => /^\/n$/i.test(x));
  const R = a.filter((x) => !/^\/\w$/.test(x));
  if (!R.length) {
    c.err("FIND: Parameter format not correct\n");
    return 2;
  }
  const q = ci ? R[0].toLowerCase() : R[0];
  const F = R.slice(1);
  const go = (T, f) => {
    const L = T.map((l, i) => [l, i]).filter(([l]) => (ci ? l.toLowerCase() : l).includes(q) !== v);
    if (f) c.out(`
---------- ${f.toUpperCase()}${cn ? ": " + L.length + "\n" : "\n"}`);
    else if (cn) c.out(L.length + "\n");
    if (!cn) L.forEach(([l, i]) => c.out((n ? `[${i + 1}]` : "") + l + "\n"));
    return L.length;
  };
  let k = 0;
  if (F.length) for (const f of F) for (const p of expand(c, f)) try {
    k += go(lines(c.vfs.read(p, c.who)), toWin(p));
  } catch {
    c.err(`File not found - ${f.toUpperCase()}
`);
  }
  else k = go(c.stdin ?? []);
  return k ? 0 : 1;
};
NATIVE.more = async (c, a) => {
  const t = a[0] ? lines(c.vfs.read(fpath(c, a[0]), c.who)) : c.stdin ?? [];
  if (c.term && t.length > (c.term.rows ?? 30)) await c.term.pager(t.join("\n"), { title: "-- More --" });
  else c.out(t.join("\n") + "\n");
  return 0;
};
NATIVE.sort = (c, a) => {
  const L = a.find((x) => x[0] !== "/") ? lines(c.vfs.read(fpath(c, a.find((x) => x[0] !== "/")), c.who)) : [...c.stdin ?? []];
  L.sort((x, y) => x.toLowerCase() < y.toLowerCase() ? -1 : 1);
  if (a.some((x) => /^\/r/i.test(x))) L.reverse();
  c.out(L.join("\n") + "\n");
  return 0;
};
NATIVE.clip = (c) => {
  c.sh.note("clip");
  void c;
  return 0;
};
NATIVE.fc = NATIVE.comp = (c, a) => {
  const [x, y] = a.filter((q) => q[0] !== "/").map((q) => lines(c.vfs.read(fpath(c, q), c.who)));
  c.out(`Comparing files ${a[0]} and ${a[1]?.toUpperCase()}
`);
  const d = x.map((l, i) => [l, y[i]]).filter(([l, m]) => l !== m);
  if (!d.length && x.length === y.length) {
    c.out("FC: no differences encountered\n\n");
    return 0;
  }
  c.out(`***** ${a[0]}
${d.map((q) => q[0]).join("\n")}
***** ${a[1]}
${d.map((q) => q[1] ?? "").join("\n")}
*****

`);
  return 1;
};
NATIVE.where = (c, a) => {
  const q = a.at(-1) ?? "";
  const L = [];
  const rx = wild(/\./.test(q) || /\*/.test(q) ? q : q + ".*");
  for (const d of [c.sh.loc.prov === "fs" ? toWin(c.sh.loc.p) : null, ...(c.sh.getEnv("Path") ?? "").split(";")]) {
    if (!d) continue;
    let E = [];
    try {
      E = c.vfs.list(fpath(c, d), c.who);
    } catch {
      continue;
    }
    for (const [n, x] of E) if (x.t === "f" && rx.test(n) && (/\./.test(q) || /\.(exe|com|cmd|bat)$/i.test(n))) L.push(d.replace(/\\$/, "") + "\\" + n);
  }
  if (!L.length) {
    c.err("INFO: Could not find files for the given pattern(s).\n");
    return 1;
  }
  c.out([...new Set(L)].join("\n") + "\n");
  return 0;
};
NATIVE.tree = (c, a) => {
  const f = a.some((x) => /^\/f$/i.test(x));
  const p = fpath(c, a.find((x) => x[0] !== "/") ?? ".");
  if (c.vfs.tryGet(p)?.t !== "d") {
    c.err("Invalid path\n");
    return 1;
  }
  c.out(`Folder PATH listing for volume Windows
Volume serial number is 7C3A-91D0
${toWin(p)}
`);
  let n = 0;
  const go = (q, pre) => {
    let L;
    try {
      L = c.vfs.list(q, c.who).filter(([, x]) => !x.attr?.includes("H"));
    } catch {
      return;
    }
    const F = L.filter(([, x]) => x.t !== "d"), G2 = L.filter(([, x]) => x.t === "d");
    if (f && F.length) {
      for (const [k] of F) c.out(`${pre}${G2.length ? "|   " : "    "}${k}
`);
      c.out(`${pre}${G2.length ? "|" : ""}
`);
    }
    G2.forEach(([k], i) => {
      if (++n > 900) return;
      const l = i === G2.length - 1;
      c.out(`${pre}${l ? "\\---" : "+---"}${k}
`);
      go(q + "/" + k, pre + (l ? "    " : "|   "));
    });
  };
  go(p, "");
  c.sh.note("tree");
  return 0;
};
NATIVE.attrib = (c, a) => {
  const ch = a.filter((x) => /^[+-][rhsa]$/i.test(x)), F = a.filter((x) => !/^[+-]|^\//.test(x)), S = a.some((x) => /^\/s$/i.test(x));
  let L = F.length ? F.flatMap((f) => expand(c, f, { hidden: true })) : c.vfs.list(c.sh.fs("."), c.who).filter(([, n]) => n.t === "f").map(([k]) => c.sh.fs(".") + "/" + k);
  if (S) L = L.flatMap((p) => [...c.vfs.descend(dirname(p), c.who)].filter((x) => x.node.t === "f" && wild(basename(F[0] ? c.sh.path(F[0]).p : "*")).test(basename(x.path))).map((x) => x.path));
  for (const p of L) {
    const n = c.vfs.tryGet(p);
    if (!n) {
      c.err(`File not found - ${toWin(p)}
`);
      return 1;
    }
    if (ch.length) {
      if (!c.vfs.can(n, "w", c.who)) {
        c.err(`Access denied - ${toWin(p)}
`);
        continue;
      }
      for (const x of ch) {
        const k = x[1].toUpperCase();
        n.attr = (n.attr ?? "").replace(k, "") + (x[0] === "+" ? k : "");
      }
      c.vfs.changed("meta", p);
      c.sh.note("attrib", p);
    } else {
      const A = n.attr ?? "";
      c.out(`${A.includes("A") ? "A" : " "}   ${A.includes("S") ? "S" : " "}${A.includes("H") ? "H" : " "}${A.includes("R") ? "R" : " "}               ${toWin(p)}
`);
    }
  }
  return 0;
};
NATIVE.icacls = (c, a) => {
  const f = a[0];
  if (!f) {
    c.out("ICACLS name /grant[:r] Sid:perm[...]   ICACLS name /deny Sid:perm\nICACLS name /remove[:g|:d] Sid        ICACLS name /inheritance:e|d|r\nICACLS name /setowner user            ICACLS name /reset\n");
    return 0;
  }
  const L = expand(c, f, { hidden: true }).filter((p) => c.vfs.exists(p));
  if (!L.length) {
    c.err(`${f}: The system cannot find the file specified.
Successfully processed 0 files; Failed processing 1 files
`);
    return 2;
  }
  const ops = a.slice(1);
  let ok = 0, bad = 0;
  const T = ops.some((x) => /^\/t$/i.test(x));
  const all = T ? L.flatMap((p) => [...c.vfs.descend(p, null)].map((x) => x.path)) : L;
  for (const p of all) {
    const n = c.vfs.get(p);
    if (!ops.some((x) => /^\/(grant|deny|remove|inheritance|setowner|reset)/i.test(x))) {
      if (!c.vfs.can(n, "r", c.who) && !c.vfs.can(n, "p", c.who)) {
        c.err(`${toWin(p)}: Access is denied.
`);
        bad++;
        continue;
      }
      const w = toWin(p) + " ";
      c.out(n.acl2.L.map((e, i2) => (i2 ? " ".repeat(w.length) : w) + `${e.w}:${e.i ? "(I)" : ""}${e.a ? "" : "(DENY)"}${/OI/.test(e.inh) ? "(OI)" : ""}${/CI/.test(e.inh) ? "(CI)" : ""}${e.io ? "(IO)" : ""}(${e.r})`).join("\n") + "\n\n");
      c.sh.note("acl-read", p);
      ok++;
      continue;
    }
    if (!c.vfs.can(n, "p", c.who) && !(ops.some((x) => /^\/setowner/i.test(x)) && c.who.admin)) {
      c.err(`${toWin(p)}: Access is denied.
`);
      bad++;
      continue;
    }
    let i = 0;
    while (i < ops.length) {
      const o = ops[i++].toLowerCase();
      if (/^\/(grant|deny)/.test(o)) {
        while (i < ops.length && ops[i][0] !== "/") {
          const m = /^(.+?):((?:\([^)]*\))*)\(?([A-Z,]+)\)?$/i.exec(ops[i++]);
          if (!m) {
            c.err(`Invalid parameter "${ops[i - 1]}"
`);
            return 87;
          }
          const w = c.m.principal(m[1]);
          if (!w) {
            c.err(`${m[1]}: No mapping between account names and security IDs was done.
Successfully processed 0 files; Failed processing 1 files
`);
            return 1332;
          }
          const deny = o.startsWith("/deny");
          if (deny || /:r$/.test(o)) n.acl2.L = n.acl2.L.filter((e) => e.i || e.w !== w || e.a === deny);
          const inh = n.t === "d" ? m[2].replace(/[()]/g, "").toUpperCase().replace("IO", "") : "";
          const r = m[3].toUpperCase();
          const ex = n.acl2.L.find((e) => !e.i && e.w === w && e.a === !deny && e.inh === inh);
          if (ex) ex.r = bits(r).length >= bits(ex.r).length ? r : ex.r;
          else n.acl2.L[deny ? "unshift" : "push"]({ w, a: !deny, r, inh, i: false, io: /\(IO\)/i.test(m[2]) });
        }
      } else if (/^\/remove/.test(o)) {
        while (i < ops.length && ops[i][0] !== "/") {
          const w = c.m.principal(ops[i++]);
          n.acl2.L = n.acl2.L.filter((e) => e.i || e.w !== w || o.endsWith(":g") && !e.a || o.endsWith(":d") && e.a);
        }
      } else if (/^\/inheritance:/.test(o)) {
        const m = o.slice(-1);
        if (m === "e") {
          n.acl2.off = false;
          const dir = c.vfs.get(dirname(p));
          n.acl2.L = [...n.acl2.L.filter((e) => !e.i), ...c.vfs.inherit(dir, n.t === "d").L];
        } else {
          n.acl2.off = true;
          n.acl2.L = m === "r" ? n.acl2.L.filter((e) => !e.i) : n.acl2.L.map((e) => ({ ...e, i: false }));
        }
      } else if (o === "/setowner") {
        n.acl2.o = c.m.principal(ops[i++]) ?? n.acl2.o;
      } else if (o === "/reset") {
        n.acl2.off = false;
        n.acl2.L = c.vfs.inherit(c.vfs.get(dirname(p)), n.t === "d").L;
      }
    }
    c.vfs.push(n);
    c.vfs.changed("acl", p);
    c.sh.note("icacls", p);
    if (!ops.some((x) => /^\/q$/i.test(x))) c.out(`processed file: ${toWin(p)}
`);
    ok++;
  }
  c.out(`Successfully processed ${ok} files; Failed processing ${bad} files
`);
  return bad ? 5 : 0;
};
NATIVE.takeown = (c, a) => {
  const f = a[a.findIndex((x) => /^\/f$/i.test(x)) + 1];
  if (!f) {
    c.err("ERROR: Invalid syntax. Mandatory option '/f' is missing.\n");
    return 1;
  }
  if (!c.who.admin) {
    c.err("ERROR: The current logged on user does not have administrative privileges.\n");
    return 1;
  }
  const p = fpath(c, f);
  const n = c.vfs.tryGet(p);
  if (!n) {
    c.err("ERROR: The system cannot find the file specified.\n");
    return 1;
  }
  const r = a.some((x) => /^\/r$/i.test(x));
  for (const x of r ? c.vfs.descend(p, null) : [{ path: p, node: n }]) {
    x.node.acl2.o = a.some((q) => /^\/a$/i.test(q)) ? FULL.admins : c.who.full;
    if (r) x.node.acl2.L = [...x.node.acl2.L, { w: c.who.full, a: true, r: "F", inh: x.node.t === "d" ? "OICI" : "" }];
    c.out(`
SUCCESS: The file (or folder): "${toWin(x.path)}" now owned by user "${c.m.host}\\${c.who.name}".
`);
  }
  c.vfs.changed("acl", p);
  return 0;
};
NATIVE.robocopy = NATIVE.xcopy = (c, a) => {
  const F = a.filter((x) => x[0] !== "/");
  if (F.length < 2) {
    c.err("ERROR : No Destination Directory Specified.\n");
    return 16;
  }
  const s = fpath(c, F[0]), d = fpath(c, F[1]);
  if (!c.vfs.exists(s)) {
    c.err(`ERROR 2 (0x00000002) Accessing Source Directory ${toWin(s)}
The system cannot find the file specified.
`);
    return 16;
  }
  let n = 0, k = 0;
  const mir = a.some((x) => /^\/mir$/i.test(x));
  c.vfs.mkdir(d, c.who, { parents: true });
  const seen = /* @__PURE__ */ new Set();
  for (const x of [...c.vfs.descend(s, c.who)]) {
    const q = d + x.path.slice(s.length);
    seen.add(q.toLowerCase());
    if (x.node.t === "d") {
      if (!c.vfs.exists(q)) c.vfs.mkdir(q, c.who, { parents: true });
      continue;
    }
    const y = c.vfs.tryGet(q);
    if (y && y.data === x.node.data) {
      k++;
      continue;
    }
    c.vfs.copy(x.path, q, c.who);
    n++;
  }
  if (mir) {
    for (const x of [...c.vfs.descend(d, c.who)]) if (!seen.has(x.path.toLowerCase()) && c.vfs.exists(x.path)) c.vfs.remove(x.path, c.who, { recursive: true, force: true });
  }
  c.out(c.name === "xcopy" ? `${n} File(s) copied
` : `
-------------------------------------------------------------------------------
   ROBOCOPY     ::     Robust File Copy for Windows
-------------------------------------------------------------------------------

   Source : ${toWin(s)}\\
     Dest : ${toWin(d)}\\

                Total    Copied   Skipped
   Files : ${pad(n + k, 9)} ${pad(n, 9)} ${pad(k, 9)}

`);
  c.sh.note("robocopy", toWin(d));
  return 0;
};
NATIVE.certutil = async (c, a) => {
  const f = a.join(" ").toLowerCase();
  if (/-hashfile/.test(f)) {
    const i = a.findIndex((x) => /-hashfile/i.test(x));
    const p = fpath(c, a[i + 1] ?? "");
    const n = c.vfs.tryGet(p);
    if (!n) {
      c.err("CertUtil: -hashfile command FAILED: 0x80070002 (WIN32: 2 ERROR_FILE_NOT_FOUND)\nCertUtil: The system cannot find the file specified.\n");
      return 1;
    }
    const al = (a[i + 2] ?? "SHA1").toUpperCase();
    c.out(`${al} hash of ${a[i + 1]}:
${(await hashOf(n, al)).toLowerCase()}
CertUtil: -hashfile command completed successfully.
`);
    c.sh.note("hashed", p);
    return 0;
  }
  if (/-(en|de)code/.test(f)) {
    const F = a.filter((x) => x[0] !== "-");
    const p = fpath(c, F[0]);
    const t = c.vfs.read(p, c.who);
    const o = /-encode/.test(f) ? "-----BEGIN CERTIFICATE-----\n" + btoa(unescape(encodeURIComponent(t))).replace(/(.{64})/g, "$1\n") + "\n-----END CERTIFICATE-----\n" : decodeURIComponent(escape(atob(t.replace(/-----[^\n]*\n?|\s/g, ""))));
    c.vfs.write(fpath(c, F[1]), o, c.who);
    c.out(`Input Length = ${t.length}
Output Length = ${o.length}
CertUtil: ${/-encode/.test(f) ? "-encode" : "-decode"} command completed successfully.
`);
    return 0;
  }
  if (/-urlcache/.test(f)) {
    const F = a.filter((x) => x[0] !== "-");
    try {
      const r = await c.m.web(F[0], c.sh);
      c.vfs.write(fpath(c, F[1] ?? F[0].split("/").pop()), r.body, c.who);
      c.out("****  Online  ****\nCertUtil: -URLCache command completed successfully.\n");
      return 0;
    } catch (e) {
      c.err("CertUtil: -URLCache command FAILED: " + e.message + "\n");
      return 1;
    }
  }
  c.out("Verbs:\n  -hashfile       -- Generate and display cryptographic hash over a file\n  -encode         -- Encode file to Base64\n  -decode         -- Decode Base64-encoded file\n  -urlcache       -- Display or delete URL cache entries\n");
  return 0;
};
NATIVE.cipher = (c) => {
  c.out("\n Listing " + toWin(c.sh.loc.p) + "\\\n New files added to this directory will not be encrypted.\n\n");
  return 0;
};
NATIVE.vssadmin = (c, a) => {
  if (!c.who.admin) {
    c.err("Error: You don't have the correct permissions to run this command.  Please run this utility from a command\nwindow that has elevated administrator privileges.\n");
    return 1;
  }
  if (/delete shadows/i.test(a.join(" "))) {
    c.sh.note("egg", "shadowdelete");
    c.sh.note("vss-deleted");
    c.out("Successfully deleted 1 shadow copies.\n");
    return 0;
  }
  c.out("vssadmin 1.1 - Volume Shadow Copy Service administrative command-line tool\n(C) Copyright 2001-2013 Microsoft Corp.\n\nContents of shadow copy set ID: {5b2d41a7-9f0e-4c1f-8f39-0b7e1f2a6c10}\n   Contained 1 shadow copies at creation time: " + dt(c.m.now() - D) + "\n      Original Volume: (C:)\n      Attributes: Persistent, Client-accessible, No auto release\n");
  return 0;
};
var mem = (k) => Math.round(k).toLocaleString("en-US") + " K";
NATIVE.tasklist = (c, a) => {
  const f = a.join(" ");
  let L = [...c.m.procs.list].sort((x, y) => x.pid - y.pid);
  for (const m of f.matchAll(/\/fi\s+"?(\w+)\s+(eq|ne|gt|lt)\s+([^"/]+?)"?(?=\s+\/|$)/gi)) {
    const k = m[1].toLowerCase(), v = m[3].trim();
    const g = (p) => ({ imagename: p.name, pid: p.pid, username: p.user, memusage: p.rss, services: p.svc ?? "" })[k] ?? "";
    L = L.filter((p) => {
      const x = g(p);
      return m[2] === "eq" ? wild(v).test(String(x)) : m[2] === "ne" ? !wild(v).test(String(x)) : m[2] === "gt" ? +x > +v : +x < +v;
    });
  }
  if (!L.length) {
    c.out("INFO: No tasks are running which match the specified criteria.\n");
    return 0;
  }
  const H = ["Image Name", "PID", "Session Name", "Session#", "Mem Usage"];
  const ses = (p) => /WS|mira|DWM/i.test(p.user) ? ["Console", 1] : ["Services", 0];
  c.sh.note("tasklist");
  if (/\/svc/i.test(f)) {
    c.out("\n" + [`${padr("Image Name", 25)} ${pad("PID", 8)} ${"Services".padEnd(44)}`, `${"=".repeat(25)} ${"=".repeat(8)} ${"=".repeat(44)}`, ...L.map((p) => `${padr(p.name, 25)} ${pad(p.pid, 8)} ${c.sys.svcs.filter((s) => s.pid === p.pid && s.status === "Running").map((s) => s.name).join(", ") || "N/A"}`)].join("\n") + "\n");
    return 0;
  }
  if (/\/v\b/i.test(f)) {
    c.out("\n" + [`${padr("Image Name", 25)} ${pad("PID", 8)} ${pad("Mem Usage", 12)} ${padr("User Name", 30)} CPU Time`, `${"=".repeat(25)} ${"=".repeat(8)} ${"=".repeat(12)} ${"=".repeat(30)} ${"=".repeat(9)}`, ...L.map((p) => `${padr(p.name, 25)} ${pad(p.pid, 8)} ${pad(mem(p.rss), 12)} ${padr(c.who.admin || p.user.endsWith(c.who.name) ? p.user : "N/A", 30)} 0:00:${p2(Math.floor((p.tcpu ?? 0) % 60))}`)].join("\n") + "\n");
    return 0;
  }
  if (/\/fo\s+csv/i.test(f)) {
    c.out([/\/nh/i.test(f) ? null : H.map((x) => `"${x}"`).join(","), ...L.map((p) => [p.name, p.pid, ...ses(p), mem(p.rss)].map((x) => `"${x}"`).join(","))].filter(Boolean).join("\n") + "\n");
    return 0;
  }
  c.out(`
${padr(H[0], 25)} ${pad(H[1], 8)} ${padr(H[2], 16)} ${pad(H[3], 11)} ${pad(H[4], 12)}
${"=".repeat(25)} ${"=".repeat(8)} ${"=".repeat(16)} ${"=".repeat(11)} ${"=".repeat(12)}
` + L.map((p) => {
    const s = ses(p);
    return `${padr((p.name === "Idle" ? "System Idle Process" : p.name).slice(0, 25), 25)} ${pad(p.pid, 8)} ${padr(s[0], 16)} ${pad(s[1], 11)} ${pad(mem(p.rss), 12)}`;
  }).join("\n") + "\n");
  return 0;
};
var mayKill = (c, p) => c.who.admin || p.user?.toLowerCase().endsWith("\\" + c.who.name.toLowerCase());
var killP = (c, p) => {
  const s = p.svc && c.sys.svc(p.svc);
  c.m.procs.kill(p.pid, 9, null);
  c.sys.net.conns = c.sys.net.conns.filter((x) => x.pid !== p.pid);
  if (s) {
    s.status = "Stopped";
    s.pid = 0;
    c.sys.log("System", 7031, "Service Control Manager", {}, { lvl: 2, msg: `The ${s.disp} service terminated unexpectedly.  It has done this 1 time(s).` });
    if (s.recover) setTimeout(() => {
      try {
        c.sys.up(s);
        c.sh.note("revived", s.name);
      } catch {
      }
    }, 700);
  }
  c.sh.note("killed", p.name);
  c.sh.note("killed", p.pid);
};
NATIVE.taskkill = (c, a) => {
  const f = a.join(" ");
  const force = a.some((x) => /^\/f$/i.test(x)), tree = a.some((x) => /^\/t$/i.test(x));
  let L = [], miss = [];
  for (let i = 0; i < a.length; i++) {
    if (/^\/pid$/i.test(a[i])) {
      const p = c.m.procs.get(+a[++i]);
      p ? L.push(p) : miss.push(a[i]);
    }
    if (/^\/im$/i.test(a[i])) {
      const n = a[++i] ?? "";
      const M = c.m.procs.list.filter((p) => wild(n).test(p.name));
      M.length ? L.push(...M) : miss.push(n);
    }
  }
  if (!L.length && !miss.length) {
    c.err('ERROR: Invalid syntax. Neither /FI nor /PID nor /IM were specified.\nType "TASKKILL /?" for usage.\n');
    return 1;
  }
  if (tree) L = L.flatMap((p) => {
    const o = [];
    const go = (q) => {
      c.m.procs.list.filter((x) => x.ppid === q.pid && x !== q).forEach(go);
      o.push(q);
    };
    go(p);
    return o;
  });
  let code = 0;
  for (const m of miss) {
    c.err(`ERROR: The process "${m}" not found.
`);
    code = 128;
  }
  for (const p of new Set(L)) {
    if (c.m.procs.critical.has(p.name)) {
      if (c.who.admin && force) {
        c.m.stop?.(p);
        return 0;
      }
      c.err(`ERROR: The process "${p.name}" with PID ${p.pid} could not be terminated.
Reason: ${c.who.admin ? "This is critical system process. Taskkill cannot end this process." : "Access is denied."}
`);
      code = 1;
      continue;
    }
    if (!mayKill(c, p)) {
      c.err(`ERROR: The process "${p.name}" with PID ${p.pid} could not be terminated.
Reason: Access is denied.
`);
      code = 1;
      continue;
    }
    if (!force && (p.stubborn || p.svc)) {
      c.err(`ERROR: The process "${p.name}" with PID ${p.pid} could not be terminated.
Reason: This process can only be terminated forcefully (with /F option).
`);
      code = 1;
      continue;
    }
    killP(c, p);
    c.out(`SUCCESS: ${force ? "The" : "Sent termination signal to the"} process "${p.name}" with PID ${p.pid}${force ? " has been terminated." : "."}
`);
  }
  void f;
  return code;
};
var ST = { Running: "4  RUNNING", Stopped: "1  STOPPED", Paused: "7  PAUSED" };
var SE = { NOSVC: ["OpenService FAILED 1060:\n\nThe specified service does not exist as an installed service.", 1060], DENIED: ["OpenService FAILED 5:\n\nAccess is denied.", 5], RUNNING: ["StartService FAILED 1056:\n\nAn instance of the service is already running.", 1056], DISABLED: ["StartService FAILED 1058:\n\nThe service cannot be started, either because it is disabled or because it has no enabled devices associated with it.", 1058], STOPPED: ["ControlService FAILED 1062:\n\nThe service has not been started.", 1062], NOSTOP: ["ControlService FAILED 1052:\n\nThe requested control is not valid for this service.", 1052], DEPS: ["ControlService FAILED 1051:\n\nA stop control has been sent to a service that other running services are dependent on.", 1051], EXISTS: ["CreateService FAILED 1073:\n\nThe specified service already exists.", 1073], FAILED: ["StartService FAILED 1053:\n\nThe service did not respond to the start or control request in a timely fashion.", 1053] };
var scq = (s, ex) => `
SERVICE_NAME: ${s.name} 
${ex ? "" : `DISPLAY_NAME: ${s.disp}
`}        TYPE               : 10  WIN32_OWN_PROCESS  
        STATE              : ${ST[s.status]} 
                                (${s.status === "Running" ? `${s.nostop ? "NOT_STOPPABLE" : "STOPPABLE"}, NOT_PAUSABLE, ACCEPTS_SHUTDOWN` : "NOT_STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN"})
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0
`;
NATIVE.sc = (c, a) => {
  const [v0, n, ...r] = a[0]?.startsWith("\\\\") ? a.slice(1) : a;
  const v = (v0 ?? "").toLowerCase();
  const S = c.sys;
  const kv = {};
  for (let i = 0; i < r.length; i++) {
    const m = /^(\w+)=(.*)$/.exec(r[i]);
    if (m) kv[m[1].toLowerCase()] = m[2] || r[++i];
  }
  const E = (e) => {
    if (!(e instanceof SysErr)) throw e;
    const x = SE[e.code] ?? [e.message, 1];
    c.err(`[SC] ${x[0]}

`);
    return x[1];
  };
  try {
    switch (v) {
      case "query":
      case "queryex": {
        if (!n || /=$/.test(n) || /=/.test(n)) {
          const all = /state= *all/i.test(a.join(" "));
          for (const s2 of S.svcs) if (all || s2.status === "Running") c.out(scq(s2));
          return 0;
        }
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        c.out(scq(s, true) + (v === "queryex" ? `        PID                : ${s.pid}
        FLAGS              : 
` : ""));
        return 0;
      }
      case "qc": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        c.sh.note("sc-qc", s.name);
        c.out(`[SC] QueryServiceConfig SUCCESS

SERVICE_NAME: ${s.name}
        TYPE               : 10  WIN32_OWN_PROCESS 
        START_TYPE         : ${{ Automatic: "2   AUTO_START", AutomaticDelayedStart: "2   AUTO_START  (DELAYED)", Manual: "3   DEMAND_START", Disabled: "4   DISABLED" }[s.start]}
        ERROR_CONTROL      : 1   NORMAL
        BINARY_PATH_NAME   : ${s.path}
        LOAD_ORDER_GROUP   : 
        TAG                : 0
        DISPLAY_NAME       : ${s.disp}
        DEPENDENCIES       : ${(s.deps ?? []).join("\n                           : ")}
        SERVICE_START_NAME : ${s.acct}
`);
        return 0;
      }
      case "qdescription": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        c.out(`[SC] QueryServiceConfig2 SUCCESS

SERVICE_NAME: ${s.name}
DESCRIPTION:  ${s.desc}
`);
        return 0;
      }
      case "qfailure": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        c.out(`[SC] QueryServiceConfig2 SUCCESS

SERVICE_NAME: ${s.name}
        RESET_PERIOD (in seconds)    : ${s.recover ? 86400 : 0}
        REBOOT_MESSAGE               : 
        COMMAND_LINE                 : 
${s.recover ? "        FAILURE_ACTIONS              : RESTART -- Delay = 60000 milliseconds.\n" : ""}`);
        return 0;
      }
      case "failure": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        if (!c.who.admin) throw new SysErr("DENIED");
        s.recover = /restart/i.test(kv.actions ?? "");
        c.sh.note("svc-recover", s.name);
        c.out("[SC] ChangeServiceConfig2 SUCCESS\n");
        return 0;
      }
      case "start":
        S.startSvc(n, c.who);
        c.out(scq({ ...S.svc(n), status: "Running" }, true).replace("4  RUNNING", "2  START_PENDING"));
        return 0;
      case "stop":
        S.stopSvc(n, c.who);
        c.out(scq({ ...S.svc(n) }, true).replace("1  STOPPED", "3  STOP_PENDING"));
        return 0;
      case "config": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        if (!c.who.admin) throw new SysErr("DENIED");
        if (kv.start) {
          const t = { auto: "Automatic", demand: "Manual", disabled: "Disabled", "delayed-auto": "AutomaticDelayedStart" }[kv.start.toLowerCase()];
          if (!t) {
            c.err("ERROR:  Invalid start= field\n");
            return 1;
          }
          S.setStart(s.name, t, c.who);
        }
        if (kv.binpath) {
          s.path = kv.binpath;
          s.vp = c.m.toVfs(kv.binpath);
          c.reg.set(`HKLM\\SYSTEM\\CurrentControlSet\\Services\\${s.name}`, "ImagePath", kv.binpath, "ExpandString");
          c.sh.note("svc-path", s.name);
        }
        if (kv.obj) s.acct = kv.obj;
        if (kv.displayname) s.disp = kv.displayname;
        c.out("[SC] ChangeServiceConfig SUCCESS\n");
        return 0;
      }
      case "create":
        S.newSvc({ name: n, disp: kv.displayname ?? n, path: kv.binpath, start: { auto: "Automatic", disabled: "Disabled" }[kv.start?.toLowerCase()] ?? "Manual", acct: kv.obj ?? "LocalSystem" }, c.who);
        c.out("[SC] CreateService SUCCESS\n");
        return 0;
      case "delete":
        S.delSvc(n, c.who);
        c.out("[SC] DeleteService SUCCESS\n");
        return 0;
      case "description": {
        const s = S.svc(n);
        if (!s) throw new SysErr("NOSVC");
        s.desc = r.join(" ");
        c.out("[SC] ChangeServiceConfig2 SUCCESS\n");
        return 0;
      }
      default:
        c.out("DESCRIPTION:\n        SC is a command line program used for communicating with the\n        Service Control Manager and services.\nUSAGE:\n        sc <server> [command] [service name] <option1> <option2>...\n\n        query, queryex, qc, start, stop, config, create, delete, failure, description\n");
        return v ? 1639 : 0;
    }
  } catch (e) {
    return E(e);
  }
};
var netE = (c, code, t) => {
  c.err(`${t}

More help is available by typing NET HELPMSG ${code}.

`);
  return 2;
};
NATIVE.net = NATIVE.net1 = async (c, a) => {
  const S = c.sys, w = (a[0] ?? "").toLowerCase();
  const add = a.some((x) => /^\/add$/i.test(x)), del = a.some((x) => /^\/del(ete)?$/i.test(x));
  const F = a.slice(1).filter((x) => x[0] !== "/");
  const op = Object.fromEntries(a.filter((x) => /^\/\w+:/.test(x)).map((x) => {
    const i = x.indexOf(":");
    return [x.slice(1, i).toLowerCase(), x.slice(i + 1)];
  }));
  const need2 = () => {
    if (c.who.admin) return false;
    c.err(S5);
    return true;
  };
  switch (w) {
    case "user":
    case "users": {
      if (!F.length) {
        const U = [...S.users.values()].map((u2) => u2.name).sort((x, y) => x.toLowerCase() < y.toLowerCase() ? -1 : 1);
        let t = `
User accounts for \\\\${c.m.host}

${"-".repeat(79)}
`;
        for (let i = 0; i < U.length; i += 3) t += U.slice(i, i + 3).map((x) => padr(x, 25)).join("").trimEnd() + "\n";
        c.out(t + OKC);
        return 0;
      }
      const u = S.user(F[0]);
      if (add) {
        if (need2()) return 2;
        if (u) return netE(c, 2224, "The account already exists.");
        let pw2 = F[1] ?? "";
        if (pw2 === "*") {
          pw2 = await c.term.ask("Type a password for the user: ", { secret: true });
          if (pw2 !== await c.term.ask("Retype the password to confirm: ", { secret: true })) {
            c.err("The passwords do not match.\n");
            return 1;
          }
        }
        try {
          S.pwCheck(pw2);
        } catch {
          return netE(c, 2245, "The password does not meet the password policy requirements. Check the minimum password length, password complexity and password history requirements.");
        }
        mkUser(c, F[0], pw2, { full: op.fullname, desc: op.comment });
        S.group("Users").members.push(F[0]);
        c.out(OKC);
        return 0;
      }
      if (!u) return netE(c, 2221, "The user name could not be found.");
      if (del) {
        if (need2()) return 2;
        rmUser(c, u);
        c.out(OKC);
        return 0;
      }
      if (F[1] !== void 0 || op.active || op.fullname || op.comment) {
        if (need2()) return 2;
        if (F[1] !== void 0) {
          let pw2 = F[1];
          if (pw2 === "*") {
            pw2 = await c.term.ask("Type a password for the user: ", { secret: true });
            await c.term.ask("Retype the password to confirm: ", { secret: true });
          }
          setPw(c, u, pw2);
        }
        if (op.active) enable(c, u, /^y/i.test(op.active));
        if (op.fullname) u.full = op.fullname;
        if (op.comment) u.desc = op.comment;
        c.out(OKC);
        return 0;
      }
      const g = (k, v) => padr(k, 29) + v;
      const G2 = S.groupsOf(u.name).map((x) => "*" + x.name);
      c.out([g("User name", u.name), g("Full Name", u.full), g("Comment", u.desc), g("User's comment", ""), g("Country/region code", "000 (System Default)"), g("Account active", u.on ? "Yes" : "No"), g("Account expires", "Never"), "", g("Password last set", dt(u.set) || "Never"), g("Password expires", u.never ? "Never" : dt(u.set && u.set + S.policy.pw.max * D) || "Never"), g("Password changeable", dt(u.set)), g("Password required", u.pw === null || u.pw === "" ? "No" : "Yes"), g("User may change password", "Yes"), "", g("Workstations allowed", "All"), g("Logon script", ""), g("User profile", ""), g("Home directory", ""), g("Last logon", dt(u.last) || "Never"), "", g("Logon hours allowed", "All"), "", g("Local Group Memberships", G2.join("  ")), g("Global Group memberships", "*None"), "The command completed successfully.\n\n"].join("\n"));
      c.sh.note("net-user", u.name);
      return 0;
    }
    case "localgroup": {
      if (!F.length) {
        c.out(`
Aliases for \\\\${c.m.host}

${"-".repeat(79)}
${[...S.groups.values()].map((g2) => "*" + g2.name).sort().join("\n")}
${OKC}`);
        return 0;
      }
      const g = S.group(F[0]);
      if (F.length === 1 && add) {
        if (need2()) return 2;
        if (g) return netE(c, 1379, "The specified local group already exists.");
        S.addGroup(F[0], { desc: op.comment ?? "" });
        c.sh.note("group-new", F[0]);
        c.out(OKC);
        return 0;
      }
      if (!g) return netE(c, 2220, "The group name could not be found.");
      if (F.length === 1 && del) {
        if (need2()) return 2;
        S.groups.delete(g.name.toLowerCase());
        c.out(OKC);
        return 0;
      }
      if (add || del) {
        if (need2()) return 2;
        for (const n of F.slice(1)) {
          const u = S.user(n);
          if (!u) {
            c.err(`There is no such global user or group: ${n}.

More help is available by typing NET HELPMSG 3783.

`);
            return 2;
          }
          const has = g.members.some((x) => x.toLowerCase() === u.name.toLowerCase());
          if (add && has) {
            c.err("System error 1378 has occurred.\n\nThe specified account name is already a member of the group.\n\n");
            return 2;
          }
          if (del && !has) {
            c.err("System error 1377 has occurred.\n\nThe specified account name is not a member of the group.\n\n");
            return 2;
          }
          member_(c, g, u, add);
        }
        c.out(OKC);
        return 0;
      }
      c.out(`Alias name     ${g.name}
Comment        ${g.desc}

Members

${"-".repeat(79)}
${g.members.join("\n")}${g.members.length ? "\n" : ""}${OKC}`);
      c.sh.note("net-group", g.name);
      return 0;
    }
    case "accounts": {
      const P = S.policy.pw;
      if (Object.keys(op).length) {
        if (need2()) return 2;
        if (op.minpwlen) P.min = +op.minpwlen;
        if (op.maxpwage) P.max = op.maxpwage;
        if (op.lockoutthreshold) P.lock = op.lockoutthreshold === "0" ? "Never" : +op.lockoutthreshold;
        if (op.uniquepw) P.hist = +op.uniquepw;
        if (op.lockoutduration) P.dur = +op.lockoutduration;
        if (op.lockoutwindow) P.win = +op.lockoutwindow;
        c.sh.note("pwpolicy");
        c.out(OKC);
        return 0;
      }
      const g = (k, v) => padr(k, 54) + v;
      c.out([g("Force user logoff how long after time expires?:", "Never"), g("Minimum password age (days):", P.minAge), g("Maximum password age (days):", P.max), g("Minimum password length:", P.min), g("Length of password history maintained:", P.hist), g("Lockout threshold:", P.lock), g("Lockout duration (minutes):", P.dur), g("Lockout observation window (minutes):", P.win), g("Computer role:", "WORKSTATION")].join("\n") + "\n" + OKC);
      return 0;
    }
    case "start": {
      if (!F.length) {
        c.out("These Windows services are started:\n\n" + S.svcs.filter((s2) => s2.status === "Running").map((s2) => "   " + s2.disp).join("\n") + "\n\n" + OKC);
        return 0;
      }
      const s = S.svc(F.join(" "));
      if (!s) return netE(c, 2185, "The service name is invalid.");
      try {
        S.startSvc(s.name, c.who);
        c.out(`The ${s.disp} service is starting.
The ${s.disp} service was started successfully.

`);
        return 0;
      } catch (e) {
        return e.code === "DENIED" ? (c.err(S5), 2) : e.code === "RUNNING" ? netE(c, 2182, "The requested service has already been started.") : e.code === "DISABLED" ? (c.err("System error 1058 has occurred.\n\nThe service cannot be started, either because it is disabled or because it has no enabled devices associated with it.\n\n"), 2) : (c.err(`The ${s.disp} service is starting.
The ${s.disp} service could not be started.

The service did not report an error.

More help is available by typing NET HELPMSG 3534.

`), 2);
      }
    }
    case "stop": {
      const s = S.svc(F.join(" "));
      if (!s) return netE(c, 2185, "The service name is invalid.");
      try {
        S.stopSvc(s.name, c.who, { force: a.some((x) => /^\/y$/i.test(x)) });
        c.out(`The ${s.disp} service is stopping.
The ${s.disp} service was stopped successfully.

`);
        return 0;
      } catch (e) {
        return e.code === "DENIED" ? (c.err(S5), 2) : e.code === "STOPPED" ? netE(c, 3521, `The ${s.disp} service is not started.`) : (c.err(`The requested pause, continue, or stop is not valid for this service.

More help is available by typing NET HELPMSG 2191.

`), 2);
      }
    }
    case "share": {
      if (!F.length) {
        c.out(`
${padr("Share name", 13)}${padr("Resource", 32)}Remark

${"-".repeat(79)}
${S.shares.map((s2) => padr(s2.name, 13) + padr(s2.path, 32) + s2.desc).join("\n")}
${OKC}`);
        c.sh.note("shares");
        return 0;
      }
      const m = /^([^=]+)=(.+)$/.exec(F[0]);
      if (m) {
        if (need2()) return 2;
        if (!c.vfs.exists(fpath(c, m[2]))) {
          c.err("The device or directory does not exist.\n\n");
          return 2;
        }
        const g = /^(.+),(read|change|full)$/i.exec(op.grant ?? "Everyone,READ");
        S.shares.push({ name: m[1], path: m[2], desc: op.remark ?? "", acl: [[g[1], "Allow", { read: "Read", change: "Change", full: "Full" }[g[2].toLowerCase()]]] });
        c.sh.note("share-new", m[1]);
        c.out(`${m[1]} was shared successfully.

`);
        return 0;
      }
      const s = S.shares.find((x) => x.name.toLowerCase() === F[0].toLowerCase());
      if (!s) {
        c.err("This shared resource does not exist.\n\n");
        return 2;
      }
      if (del) {
        if (need2()) return 2;
        S.shares.splice(S.shares.indexOf(s), 1);
        c.sh.note("share-gone", s.name);
        c.out(`${s.name} was deleted successfully.

`);
        return 0;
      }
      c.out(`Share name        ${s.name}
Path              ${s.path}
Remark            ${s.desc}
Maximum users     No limit
Permission        ${s.acl.map((x) => `${x[0]}, ${x[2].toUpperCase()}`).join("\n                  ")}
${OKC}`);
      return 0;
    }
    case "use": {
      c.out("New connections will be remembered.\n\n\nStatus       Local     Remote                    Network\n\n" + "-".repeat(79) + "\nOK           S:        \\\\files01\\share          Microsoft Windows Network\n" + OKC);
      return 0;
    }
    case "view": {
      c.out(`Server Name            Remark

${"-".repeat(79)}
\\\\FILES01              Shared files of Harbourline
${OKC}`);
      return 0;
    }
    case "session":
      if (need2()) return 2;
      c.out("There are no entries in the list.\n\n");
      return 0;
    case "statistics":
      c.out(`Workstation Statistics for \\\\${c.m.host}

Statistics since ${dt(c.m.boot)}

`);
      return 0;
    case "helpmsg":
      c.out("\nThis is the explanation of an error number. Search for it together with the text of the message.\n\n");
      return 0;
    default:
      c.out("The syntax of this command is:\n\nNET\n    [ ACCOUNTS | COMPUTER | CONFIG | CONTINUE | FILE | GROUP | HELP |\n      HELPMSG | LOCALGROUP | PAUSE | SESSION | SHARE | START |\n      STATISTICS | STOP | TIME | USE | USER | VIEW ]\n\n");
      return 1;
  }
};
var mkUser = (c, n, pw2, o = {}) => {
  const S = c.sys;
  const u = S.addUser(n, { full: o.full ?? "", desc: o.desc ?? "", pw: pw2, on: o.on ?? true, never: !!o.never, set: c.m.now() });
  S.log("Security", 4720, null, { ...S.subj(c.who), TargetUserName: n });
  S.log("Security", 4722, null, { ...S.subj(c.who), TargetUserName: n });
  S.log("Security", 4724, null, { ...S.subj(c.who), TargetUserName: n });
  c.sh.note("user-new", n);
  return u;
};
var rmUser = (c, u) => {
  const S = c.sys;
  S.users.delete(u.name.toLowerCase());
  for (const g of S.groups.values()) g.members = g.members.filter((x) => x.toLowerCase() !== u.name.toLowerCase());
  S.log("Security", 4726, null, { ...S.subj(c.who), TargetUserName: u.name });
  c.sh.note("user-gone", u.name);
};
var setPw = (c, u, pw2) => {
  c.sys.pwCheck(pw2);
  u.pw = pw2;
  u.set = c.m.now();
  c.sys.log("Security", 4724, null, { ...c.sys.subj(c.who), TargetUserName: u.name });
  c.sh.note("password", u.name);
};
var enable = (c, u, on) => {
  u.on = on;
  c.sys.log("Security", on ? 4722 : 4725, null, { ...c.sys.subj(c.who), TargetUserName: u.name });
  c.sh.note(on ? "user-on" : "user-off", u.name);
};
var member_ = (c, g, u, add) => {
  if (add) g.members.push(u.name);
  else g.members = g.members.filter((x) => x.toLowerCase() !== u.name.toLowerCase());
  c.sys.log("Security", add ? 4732 : 4733, null, { ...c.sys.subj(c.who), MemberName: `${c.m.host}\\${u.name}`, TargetUserName: g.name });
  c.sh.note(add ? "member-add" : "member-del", `${g.name}:${u.name}`);
  if (u.name.toLowerCase() === c.m.user && g.name === "Administrators" && !add) c.sh.note("self-demoted");
};
var RTN = { REG_SZ: "String", REG_DWORD: "DWord", REG_QWORD: "QWord", REG_EXPAND_SZ: "ExpandString", REG_MULTI_SZ: "MultiString", REG_BINARY: "Binary" };
var TN = Object.fromEntries(Object.entries(RTN).map(([a, b]) => [b, a]));
var rv = (v) => /Word/.test(v.t) ? "0x" + (v.d >>> 0).toString(16) : Array.isArray(v.d) ? v.d.join("\\0") : String(v.d);
NATIVE.reg = async (c, a) => {
  const [v0, k0, ...r] = a;
  const v = (v0 ?? "").toLowerCase();
  const o = {};
  for (let i = 0; i < r.length; i++) {
    const m = /^\/(\w+)$/.exec(r[i]);
    if (m) {
      const x = m[1].toLowerCase();
      if (["v", "t", "d", "f"].includes(x) && !(x === "f" && v !== "query") && r[i + 1] !== void 0) o[x] = r[++i];
      else o[x] = true;
    } else (o._ ??= []).push(r[i]);
  }
  const R = c.reg;
  const key = (k0 ?? "").replace(/^"|"$/g, "");
  const no = () => {
    c.err("ERROR: The system was unable to find the specified registry key or value.\n");
    return 1;
  };
  const den = () => {
    c.err("ERROR: Access is denied.\n");
    return 1;
  };
  const okH = /^(HK\w+)(\\|$)/i.test(key);
  if (["query", "add", "delete", "export", "save"].includes(v) && !okH) {
    c.err('ERROR: Invalid key name.\nType "REG ' + v.toUpperCase() + ' /?" for usage.\n');
    return 1;
  }
  switch (v) {
    case "query": {
      const k = R.get(key);
      if (!k) return no();
      if (!R.may(key, c.who)) return den();
      c.sh.note("regread", R.real(key));
      const show = (p, x, only) => {
        const V2 = [...x.vals.values()].filter((q) => !only || q.n.toLowerCase() === only.toLowerCase());
        if (V2.length || !only) {
          c.out("\n" + regFull(p) + "\n" + V2.map((q) => `    ${q.n || "(Default)"}    ${TN[q.t] ?? "REG_SZ"}    ${rv(q)}
`).join(""));
          return true;
        }
        return false;
      };
      if (o.f && typeof o.f === "string") {
        let n = 0;
        const rx = new RegExp(o.f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\*/g, ".*"), "i");
        for (const [p, x] of o.s ? R.walk(key) : [[R.real(key), k]]) {
          const V2 = [...x.vals.values()].filter((q) => rx.test(q.n) || rx.test(String(q.d)));
          if (V2.length) {
            n += V2.length;
            c.out("\n" + regFull(p) + "\n" + V2.map((q) => `    ${q.n || "(Default)"}    ${TN[q.t]}    ${rv(q)}
`).join(""));
          }
        }
        c.out(`
End of search: ${n} match(es) found.
`);
        return n ? 0 : 1;
      }
      if (o.v !== void 0) {
        if (!k.vals.has(String(o.v).toLowerCase())) return no();
        show(R.real(key), k, String(o.v));
        c.out("\n");
        return 0;
      }
      if (o.s) {
        for (const [p, x] of R.walk(key)) show(p, x);
        return 0;
      }
      if (k.vals.size) show(R.real(key), k);
      if (k.sub.size) c.out("\n" + [...k.sub.values()].map((s) => regFull(R.real(key)) + "\\" + s.name).join("\n") + "\n");
      return 0;
    }
    case "add":
      try {
        if (!R.may(key, c.who, true)) return den();
        if (o.v === void 0 && !o.ve) {
          R.make(key, c.who);
          c.out("The operation completed successfully.\n");
          return 0;
        }
        const n = o.ve ? "" : String(o.v);
        if (R.get(key)?.vals.has(n.toLowerCase()) && !o.f) {
          const x = await c.term.ask(`Value ${n} exists, overwrite(Yes/No)? `);
          if (!/^y/i.test(x)) {
            c.out("The operation was canceled by the user.\n");
            return 1;
          }
        }
        const t = RTN[String(o.t ?? "REG_SZ").toUpperCase()] ?? "String";
        const d = o.d === void 0 || o.d === true ? /Word/.test(t) ? 0 : "" : /Word/.test(t) ? Number(o.d) : t === "MultiString" ? String(o.d).split("\\0") : o.d;
        if (/Word/.test(t) && Number.isNaN(d)) {
          c.err("ERROR: Invalid syntax. Specify valid numeric value for '/d'.\n");
          return 1;
        }
        R.make(key, c.who);
        R.set(key, n, d, t, c.who);
        c.out("The operation completed successfully.\n");
        return 0;
      } catch {
        return den();
      }
    case "delete": {
      if (!R.get(key)) return no();
      if (!R.may(key, c.who, true)) return den();
      if (!o.f && !/^y/i.test(await c.term.ask(o.v !== void 0 ? `Delete the registry value ${o.v} (Yes/No)? ` : `Permanently delete the registry key ${regFull(R.real(key))} (Yes/No)? `))) {
        c.out("The operation was canceled by the user.\n");
        return 1;
      }
      if (o.v !== void 0) {
        if (!R.delVal(key, String(o.v), c.who)) return no();
      } else R.del(key, c.who);
      c.out("The operation completed successfully.\n");
      return 0;
    }
    case "export": {
      if (!R.get(key)) return no();
      const f = o._?.[0];
      if (!f) {
        c.err("ERROR: Invalid syntax.\n");
        return 1;
      }
      c.vfs.write(fpath(c, f), regText(R, key), c.who);
      c.sh.note("reg-export", R.real(key));
      c.out("The operation completed successfully.\n");
      return 0;
    }
    case "import": {
      const e = regImport(c, c.vfs.read(fpath(c, key), c.who));
      if (e) return den();
      c.sh.note("reg-import");
      c.out("The operation completed successfully.\n");
      return 0;
    }
    case "save":
      if (!c.who.admin) return den();
      c.vfs.write(fpath(c, o._?.[0] ?? "hive"), "\0regf", c.who);
      c.sh.note("reg-save", R.real(key));
      c.out("The operation completed successfully.\n");
      return 0;
    default:
      c.out("\nREG Operation [Parameter List]\n\n  Operation  [ QUERY   | ADD    | DELETE  | COPY    |\n               SAVE    | LOAD   | UNLOAD  | RESTORE |\n               COMPARE | EXPORT | IMPORT  | FLAGS ]\n");
      return v ? 1 : 0;
  }
};
var regText = (R, key) => "Windows Registry Editor Version 5.00\n" + [...R.walk(key)].map(([p, k]) => `
[${regFull(p)}]
` + [...k.vals.values()].map((v) => `${v.n ? `"${v.n.replace(/\\/g, "\\\\")}"` : "@"}=${/DWord/.test(v.t) ? "dword:" + (v.d >>> 0).toString(16).padStart(8, "0") : Array.isArray(v.d) ? "hex(7):" + v.d.join(",") : `"${String(v.d).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`}
`).join("")).join("");
var regImport = (c, t) => {
  let k = null;
  try {
    for (const l of lines(t)) {
      let m = /^\[(-?)(HK.+)\]$/.exec(l);
      if (m) {
        k = m[2];
        if (m[1]) {
          c.reg.del(k, c.who);
          k = null;
        } else c.reg.make(k, c.who);
        continue;
      }
      m = /^(?:"((?:[^"\\]|\\.)*)"|@)=(.*)$/.exec(l);
      if (m && k) {
        const n = (m[1] ?? "").replace(/\\(.)/g, "$1");
        if (m[2] === "-") c.reg.delVal(k, n, c.who);
        else if (/^dword:/i.test(m[2])) c.reg.set(k, n, parseInt(m[2].slice(6), 16), "DWord", c.who);
        else c.reg.set(k, n, m[2].slice(1, -1).replace(/\\(.)/g, "$1"), "String", c.who);
      }
    }
  } catch {
    return true;
  }
  return false;
};
var mask = (p) => [0, 8, 16, 24].map((s) => 4294967295 << 32 - p >>> 0 >>> 24 - s & 255).join(".");
var dot = (k) => ("   " + k + " ").padEnd(39, ". ").slice(0, 38) + ": ";
NATIVE.ipconfig = (c, a) => {
  const f = a.join(" ").toLowerCase();
  const S = c.sys.net;
  if (/flushdns/.test(f)) {
    S.cache = [];
    c.sh.note("flushdns");
    c.out("\nWindows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.\n");
    return 0;
  }
  if (/displaydns/.test(f)) {
    c.out("\nWindows IP Configuration\n\n" + S.cache.map((x) => `    ${x.n}
    ----------------------------------------
    Record Name . . . . . : ${x.n}
    Record Type . . . . . : 1
    Time To Live  . . . . : 86400
    A (Host) Record . . . : ${x.a}

`).join(""));
    return 0;
  }
  if (/release|renew/.test(f)) {
    const i = S.ifs[0];
    if (/renew/.test(f) && S.lease) Object.assign(i, S.lease);
    c.sh.note("dhcp-renew");
  }
  const all = /\/all/.test(f);
  c.out("\nWindows IP Configuration\n\n" + (all ? `${dot("Host Name")}${c.m.host}
${dot("Primary Dns Suffix")}
${dot("Node Type")}Hybrid
${dot("IP Routing Enabled")}No
${dot("WINS Proxy Enabled")}No
${dot("DNS Suffix Search List")}harbourline.lab
` : "") + S.ifs.map((i) => `
${/Wi/.test(i.name) ? "Wireless LAN" : "Ethernet"} adapter ${i.name}:

${i.up ? "" : dot("Media State") + "Media disconnected\n"}${dot("Connection-specific DNS Suffix")}${i.up ? "harbourline.lab" : ""}
${all ? `${dot("Description")}${i.desc}
${dot("Physical Address")}${i.mac}
${dot("DHCP Enabled")}${i.dhcp ? "Yes" : "No"}
` : ""}${i.up ? `${dot("IPv4 Address")}${i.ip}${all ? "(Preferred)" : ""}
${dot("Subnet Mask")}${mask(i.plen)}
${all && i.dhcp ? `${dot("Lease Obtained")}${dfmt(new Date(c.m.login), "F")}
` : ""}${dot("Default Gateway")}${i.gw ?? ""}
${all ? `${i.dhcp ? dot("DHCP Server") + i.gw + "\n" : ""}${dot("DNS Servers")}${(i.dns ?? []).join("\n" + " ".repeat(40))}
` : ""}` : ""}`).join(""));
  return 0;
};
NATIVE.ping = async (c, a) => {
  let n = 4, h = null;
  for (let i = 0; i < a.length; i++) {
    if (/^[-/]n$/i.test(a[i])) n = +a[++i];
    else if (/^[-/]t$/i.test(a[i])) n = 1e9;
    else if (/^[-/][lwi]$/i.test(a[i])) i++;
    else if (!/^[-/]/.test(a[i])) h = a[i];
  }
  if (!h) {
    c.out("\nUsage: ping [-t] [-n count] target_name\n");
    return 1;
  }
  const ip = c.sys.resolve(h);
  if (!ip) {
    c.err(`Ping request could not find host ${h}. Please check the name and try again.
`);
    c.sh.note("dns-failed", h);
    return 1;
  }
  const up2 = c.sys.net.reach ? c.sys.net.reach(ip) : /^127\./.test(ip) || ip === c.sys.net.ifs[0].ip || !!c.sys.net.hosts[ip];
  const far = c.sys.net.hosts[ip]?.far;
  c.out(`
Pinging ${h === ip ? "" : h + " "}${h === ip ? ip : `[${ip}]`} with 32 bytes of data:
`);
  let r = 0, k = 0;
  const T = [];
  try {
    for (; k < n; k++) {
      if (k) await c.wait(n > 4 ? 900 : 260);
      if (up2) {
        const t = far ? 21 + Math.floor(Math.random() * 6) : /^127/.test(ip) ? 0 : 1;
        T.push(t);
        r++;
        c.out(`Reply from ${ip}: bytes=32 time${t ? "=" + t : "<1"}ms TTL=${far ? 52 : 128}
`);
      } else c.out("Request timed out.\n");
    }
  } finally {
    c.out(`
Ping statistics for ${ip}:
    Packets: Sent = ${k}, Received = ${r}, Lost = ${k - r} (${k ? Math.round((k - r) / k * 100) : 0}% loss),
${r ? `Approximate round trip times in milli-seconds:
    Minimum = ${Math.min(...T)}ms, Maximum = ${Math.max(...T)}ms, Average = ${Math.round(T.reduce((x, y) => x + y, 0) / r)}ms
` : ""}`);
    c.sh.note("ping", h);
  }
  return r ? 0 : 1;
};
NATIVE.tracert = async (c, a) => {
  const h = a.filter((x) => x[0] !== "-").at(-1);
  const ip = h && c.sys.resolve(h);
  if (!ip) {
    c.err(`Unable to resolve target system name ${h ?? ""}.
`);
    return 1;
  }
  const far = c.sys.net.hosts[ip]?.far;
  const H = far ? ["10.20.4.1", "100.64.3.1", "198.51.100.9", ip] : [ip];
  c.out(`
Tracing route to ${h} [${ip}]
over a maximum of 30 hops:

`);
  for (const [i, x] of H.entries()) {
    await c.wait(200);
    const t = [1, 6, 14, 22][i];
    c.out(`${pad(i + 1, 3)}  ${pad(t === 1 ? "<1" : t, 4)} ms  ${pad(t === 1 ? "<1" : t + 1, 4)} ms  ${pad(t === 1 ? "<1" : t, 4)} ms  ${x}
`);
  }
  c.out("\nTrace complete.\n");
  c.sh.note("tracert", h);
  return 0;
};
NATIVE.nslookup = (c, a) => {
  const [h, s] = a.filter((x) => x[0] !== "-");
  const d = s ?? c.sys.net.ifs[0].dns?.[0];
  const bad = c.sys.dnsOk && !c.sys.dnsOk() && !(s && s === c.sys.gooddns);
  if (bad) {
    c.err(`DNS request timed out.
    timeout was 2 seconds.
Server:  UnKnown
Address:  ${d}

*** Request to UnKnown timed-out
`);
    return 1;
  }
  c.out(`Server:  dns01.harbourline.lab
Address:  ${d}

`);
  if (!h) return 0;
  const k = h.toLowerCase();
  const ip = c.sys.net.dns[k] ?? c.sys.net.dns[k + ".harbourline.lab"];
  if (/^\d+(\.\d+){3}$/.test(h)) {
    const e = Object.entries(c.sys.net.dns).find(([, v]) => v === h);
    if (e) {
      c.out(`Name:    ${e[0]}
Address:  ${h}

`);
      return 0;
    }
  }
  if (!ip) {
    c.err(`*** dns01.harbourline.lab can't find ${h}: Non-existent domain
`);
    return 1;
  }
  c.out(`Name:    ${c.sys.net.dns[k] ? h : h + ".harbourline.lab"}
Address:  ${ip}

`);
  return 0;
};
var CS = { Listen: "LISTENING", Established: "ESTABLISHED", SynSent: "SYN_SENT", TimeWait: "TIME_WAIT", CloseWait: "CLOSE_WAIT" };
NATIVE.netstat = (c, a) => {
  const f = a.filter((x) => /^[-/]/.test(x)).join("").replace(/[-/]/g, "").toLowerCase();
  if (f.includes("b") && !c.who.admin) {
    c.err("The requested operation requires elevation.\n");
    return 1;
  }
  if (f.includes("r")) return NATIVE.route(c, ["print"]);
  const L = c.sys.net.conns.filter((x) => f.includes("a") || x.state !== "Listen");
  c.out(`
Active Connections

  Proto  Local Address          Foreign Address        State${f.includes("o") ? "           PID" : ""}
`);
  for (const x of L) {
    const nm = (ip) => f.includes("n") || ip === "0.0.0.0" ? ip : c.sys.net.hosts[ip]?.name ?? ip;
    c.out(`  TCP    ${padr(`${x.laddr}:${x.lport}`, 22)} ${padr(`${nm(x.raddr)}:${x.rport}`, 22)} ${padr(CS[x.state] ?? x.state, 15)}${f.includes("o") ? " " + x.pid : ""}`.trimEnd() + "\n");
    if (f.includes("b")) c.out(` [${c.m.procs.get(x.pid)?.name ?? "System"}]
`);
  }
  c.sh.note("netstat", f);
  return 0;
};
NATIVE.arp = (c) => {
  const i = c.sys.net.ifs[0];
  c.out(`
Interface: ${i.ip} --- 0x${i.idx.toString(16)}
  Internet Address      Physical Address      Type
${c.sys.net.arp.map(([ip, m]) => `  ${padr(ip, 22)}${padr(m, 22)}dynamic
`).join("")}  ${padr("10.20.4.255", 22)}${padr("ff-ff-ff-ff-ff-ff", 22)}static
`);
  return 0;
};
NATIVE.route = (c) => {
  const i = c.sys.net.ifs[0];
  c.out(`===========================================================================
Interface List
${pad(i.idx, 3)}...${i.mac.replace(/-/g, " ").toLowerCase()} ......${i.desc}
  1...........................Software Loopback Interface 1
===========================================================================

IPv4 Route Table
===========================================================================
Active Routes:
Network Destination        Netmask          Gateway       Interface  Metric
${[["0.0.0.0", "0.0.0.0", i.gw, i.ip, 25], ["10.20.4.0", "255.255.255.0", "On-link", i.ip, 281], [i.ip, "255.255.255.255", "On-link", i.ip, 281], ["127.0.0.0", "255.0.0.0", "On-link", "127.0.0.1", 331]].map((r) => `${pad(r[0], 17)} ${pad(r[1], 16)} ${pad(r[2], 16)} ${pad(r[3], 15)} ${pad(r[4], 6)}`).join("\n")}
===========================================================================
`);
  return 0;
};
NATIVE.netsh = (c, a) => {
  const f = a.join(" ");
  const S = c.sys;
  if (/advfirewall/i.test(f)) {
    if (/show/i.test(f)) {
      if (/rule/i.test(f)) {
        const q = /name="?([^"]+?)"?(?:\s|$)/i.exec(f)?.[1] ?? "all";
        const L = S.fw.rules.filter((r) => q.toLowerCase() === "all" || r.disp.toLowerCase() === q.toLowerCase());
        if (!L.length) {
          c.out("\nNo rules match the specified criteria.\n");
          return 1;
        }
        c.out(L.map((r) => `
Rule Name:                            ${r.disp}
----------------------------------------------------------------------
Enabled:                              ${r.on ? "Yes" : "No"}
Direction:                            ${r.dir === "Inbound" ? "In" : "Out"}
Profiles:                             ${r.profile === "Any" ? "Domain,Private,Public" : r.profile}
Protocol:                             ${r.proto}
LocalPort:                            ${r.lport}
RemotePort:                           ${r.rport}
Action:                               ${r.act}
`).join(""));
        return 0;
      }
      c.out(Object.entries(S.fw.profiles).map(([k, v]) => `
${k} Profile Settings: 
----------------------------------------------------------------------
State                                 ${v ? "ON" : "OFF"}
Firewall Policy                       BlockInbound,AllowOutbound
`).join("") + "\nOk.\n\n");
      return 0;
    }
    if (!c.who.admin) {
      c.err("The requested operation requires elevation (Run as administrator).\n\n");
      return 1;
    }
    if (/set\s+(\w+)profiles?\s+state\s+(on|off)/i.test(f)) {
      const [, w, v] = /set\s+(\w+?)profiles?\s+state\s+(on|off)/i.exec(f);
      for (const k of Object.keys(S.fw.profiles)) if (/all/i.test(w) || k.toLowerCase() === w.toLowerCase()) S.fw.profiles[k] = /on/i.test(v);
      c.sh.note("fw-profile");
      c.out("Ok.\n\n");
      return 0;
    }
    const kv = Object.fromEntries(a.filter((x) => x.includes("=")).map((x) => {
      const i = x.indexOf("=");
      return [x.slice(0, i).toLowerCase(), x.slice(i + 1)];
    }));
    if (/add\s+rule/i.test(f)) {
      S.fw.rules.push({ name: kv.name, disp: kv.name, dir: /out/i.test(kv.dir) ? "Outbound" : "Inbound", act: /block/i.test(kv.action) ? "Block" : "Allow", on: true, proto: kv.protocol ?? "Any", lport: kv.localport ?? "Any", rport: kv.remoteport ?? "Any", raddr: kv.remoteip ?? "Any", prog: kv.program ?? "Any", group: "", profile: "Any" });
      c.sh.note("fw-rule", kv.name);
      c.out("Ok.\n\n");
      return 0;
    }
    if (/delete\s+rule/i.test(f)) {
      const n = S.fw.rules.length;
      S.fw.rules = S.fw.rules.filter((r) => r.disp.toLowerCase() !== kv.name?.toLowerCase());
      c.out(`
Deleted ${n - S.fw.rules.length} rule(s).
Ok.

`);
      return 0;
    }
  }
  if (/wlan show/i.test(f)) {
    c.out("\nThere is 1 interface on the system:\n\n    Name                   : Wi-Fi\n    State                  : disconnected\n");
    return 0;
  }
  c.out("The following commands are available:\n\nadvfirewall    - Changes to the firewall\ninterface      - Changes to network interfaces\nwlan           - Changes to wireless networks\n");
  return 0;
};
NATIVE.curl = async (c, a) => {
  let o = null, u = null, s = false, I = false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "-o") o = a[++i];
    else if (a[i] === "-O") o = "*";
    else if (/^-[sLk]+$/.test(a[i])) s = true;
    else if (a[i] === "-I") I = true;
    else u = a[i];
  }
  if (!u) {
    c.err("curl: try 'curl --help' for more information\n");
    return 2;
  }
  if (!/^\w+:/.test(u)) u = "http://" + u;
  void s;
  try {
    const r = await c.m.web(u, c.sh);
    c.sh.note("web", u);
    if (I) {
      c.out("HTTP/1.1 200 OK\nServer: nginx\nContent-Length: " + r.body.length + "\n\n");
      return 0;
    }
    if (o) {
      const p = fpath(c, o === "*" ? u.split("/").pop() : o);
      const n = c.vfs.write(p, r.body, c.who);
      n.ads = { "Zone.Identifier": `[ZoneTransfer]
ZoneId=3
HostUrl=${u}
` };
    } else c.out(r.body.endsWith("\n") ? r.body : r.body + "\n");
    return 0;
  } catch (e) {
    c.err(/resolved/.test(e.message) ? `curl: (6) Could not resolve host: ${/\/\/([^/:]+)/.exec(u)?.[1]}
` : /connect/.test(e.message) ? `curl: (7) Failed to connect to ${/\/\/([^/:]+)/.exec(u)?.[1]}
` : `curl: (22) ${e.message}
`);
    return 7;
  }
};
var trigText = (g) => {
  const h = g.at !== void 0 ? `${p2(Math.floor(g.at / 36e5) % 12 || 12)}:${p2(Math.floor(g.at / 6e4) % 60)}:00 ${g.at < 432e5 ? "AM" : "PM"}` : "";
  const DY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return (g.type === "Daily" ? `At ${h} every day` : g.type === "Weekly" ? `At ${h} every ${g.days.map((d) => DY[d]).join(", ")} of every week` : g.type === "Once" ? `One time only` : g.type === "AtLogOn" ? "At log on of any user" : g.type === "AtStartup" ? "At system startup" : g.type) + (g.rep ? `, repeat every ${g.rep / 6e4} minutes` : "");
};
NATIVE.schtasks = async (c, a) => {
  const f = a.join(" ");
  const o = {};
  for (let i = 0; i < a.length; i++) {
    const m = /^\/(\w+)$/.exec(a[i]);
    if (m) {
      const k = m[1].toLowerCase();
      o[k] = a[i + 1] !== void 0 && !/^\/(tn|tr|sc|st|ru|rl|f|v|fo|query|create|delete|run|end|change|mo|d|xml|disable|enable|nh|rp)$/i.test(a[i + 1]) ? a[++i] : true;
    }
  }
  const S = c.sys;
  const nf = () => {
    c.err("ERROR: The system cannot find the file specified.\n");
    return 1;
  };
  const vis = S.tasks.filter((t) => c.who.admin || !t.hidden);
  if (o.create) {
    if (!o.tn || !o.tr || !o.sc) {
      c.err('ERROR: Invalid syntax. Mandatory option missing.\nType "SCHTASKS /CREATE /?" for usage.\n');
      return 1;
    }
    const sc = String(o.sc).toLowerCase();
    const ru = String(o.ru === void 0 || o.ru === true ? c.who.name : o.ru);
    if ((/system/i.test(ru) || /onstart|onlogon/.test(sc) || /highest/i.test(String(o.rl))) && !c.who.admin) {
      c.err("ERROR: Access is denied.\n");
      return 1;
    }
    if (S.task(o.tn) && !o.f) {
      if (!/^y/i.test(await c.term.ask(`WARNING: The task name "${o.tn}" already exists. Do you want to replace it (Y/N)? `))) return 1;
    }
    if (S.task(o.tn)) S.tasks.splice(S.tasks.indexOf(S.task(o.tn)), 1);
    const at = /^(\d+):(\d+)/.exec(o.st === true ? "" : o.st ?? "");
    const T = at ? (+at[1] * 60 + +at[2]) * 6e4 : c.m.now() % D;
    const mo = +(o.mo ?? 1);
    const trig = { minute: [{ type: "Once", t: c.m.now(), rep: mo * 6e4 }], hourly: [{ type: "Once", t: c.m.now(), rep: mo * 36e5 }], daily: [{ type: "Daily", at: T }], weekly: [{ type: "Weekly", days: [["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(String(o.d ?? "").toLowerCase()) >= 0 ? ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(String(o.d).toLowerCase()) : new Date(c.m.now()).getUTCDay()], at: T }], once: [{ type: "Once", t: Math.floor(c.m.now() / D) * D + T }], onlogon: [{ type: "AtLogOn" }], onstart: [{ type: "AtStartup" }] }[sc];
    if (!trig) {
      c.err("ERROR: Invalid Schedule Type specified.\n");
      return 1;
    }
    const m = /^"([^"]+)"\s*(.*)$/.exec(o.tr) ?? /^(\S+)\s*(.*)$/.exec(o.tr);
    const n = String(o.tn).replace(/^\\/, "");
    const i = n.lastIndexOf("\\");
    S.addTask({ path: i < 0 ? "\\" : "\\" + n.slice(0, i + 1), name: n.slice(i + 1), exe: m[1], args: m[2], trig, user: /system/i.test(ru) ? "SYSTEM" : ru, level: /highest/i.test(String(o.rl)) ? "Highest" : "Limited" }, c.who);
    c.out(`SUCCESS: The scheduled task "${o.tn}" has successfully been created.
`);
    return 0;
  }
  if (o.delete || o.run || o.end || o.change) {
    const t = S.task(o.tn ?? "");
    if (!t) return nf();
    if (!c.who.admin && t.user !== c.who.name) {
      c.err("ERROR: Access is denied.\n");
      return 1;
    }
    if (o.delete) {
      if (!o.f && !/^y/i.test(await c.term.ask(`WARNING: Are you sure you want to remove the task "${o.tn}" (Y/N)? `))) return 1;
      S.delTask(t, c.who);
      c.out(`SUCCESS: The scheduled task "${o.tn}" was successfully deleted.
`);
      return 0;
    }
    if (o.run) {
      await S.runTask(t);
      c.out(`SUCCESS: Attempted to run the scheduled task "${o.tn}".
`);
      return 0;
    }
    if (o.change) {
      if (o.disable) t.state = "Disabled";
      if (o.enable) t.state = "Ready";
      c.sh.note(o.disable ? "task-off" : "task-changed", t.name);
      c.out(`SUCCESS: The parameters of scheduled task "${o.tn}" have been changed.
`);
      return 0;
    }
    c.out(`SUCCESS: The scheduled task "${o.tn}" has been terminated successfully.
`);
    return 0;
  }
  const L = o.tn ? [S.task(o.tn)].filter((t) => t && vis.includes(t)) : vis;
  if (!L.length) return nf();
  c.sh.note("schtasks", o.tn ? S.task(o.tn).name : "all");
  if (/list/i.test(String(o.fo)) || o.v) {
    for (const t of L) c.out(`
Folder: ${t.path === "\\" ? "\\" : t.path.slice(0, -1)}
` + [["HostName", c.m.host], ["TaskName", t.path + t.name], ["Next Run Time", dt(S.nextRun(t)) || "N/A"], ["Status", t.state], ["Logon Mode", "Interactive/Background"], ...o.v ? [["Last Run Time", dt(t.last) || "11/30/1999 12:00:00 AM"], ["Last Result", t.res], ["Author", t.author], ["Task To Run", `${t.exe} ${t.args ?? ""}`.trim()], ["Start In", "N/A"], ["Comment", t.desc || "N/A"], ["Scheduled Task State", t.state === "Disabled" ? "Disabled" : "Enabled"], ["Run As User", t.user], ["Schedule", t.trig.map(trigText).join("; ")]] : []].map(([k, v]) => padr(k + ":", 38) + v).join("\n") + "\n");
    return 0;
  }
  const F = {};
  for (const t of L) (F[t.path] ??= []).push(t);
  for (const [p, T] of Object.entries(F)) c.out(`
Folder: ${p === "\\" ? "\\" : p.slice(0, -1)}
TaskName                                 Next Run Time          Status         
======================================== ====================== ===============
` + T.map((t) => `${padr(t.name.slice(0, 40), 40)} ${padr(dt(S.nextRun(t)) || "N/A", 22)} ${t.state}`).join("\n") + "\n");
  void f;
  return 0;
};
NATIVE.wevtutil = (c, a) => {
  const [v, l] = a;
  const S = c.sys;
  const V2 = (v ?? "").toLowerCase();
  if (/^(el|enum-logs)$/.test(V2)) {
    c.out("Application\nMicrosoft-Windows-PowerShell/Operational\nMicrosoft-Windows-TaskScheduler/Operational\nMicrosoft-Windows-Windows Defender/Operational\nSecurity\nSetup\nSystem\n");
    return 0;
  }
  if (/^(cl|clear-log)$/.test(V2)) {
    if (!c.who.admin) {
      c.err(`Failed to clear log ${l}.
Access is denied.
`);
      return 5;
    }
    S.clearLog(l, c.who);
    c.sh.note("log-cleared", l);
    return 0;
  }
  if (/^(qe|query-events)$/.test(V2)) {
    if (/^security$/i.test(l) && !c.who.admin) {
      c.err("Failed to open event query.\nAccess is denied.\n");
      return 5;
    }
    const n = +(/\/c:(\d+)/i.exec(a.join(" "))?.[1] ?? 10);
    let L = S.events.filter((e) => e.log.toLowerCase() === String(l).toLowerCase());
    const id = /EventID=(\d+)/i.exec(a.join(" "))?.[1];
    if (id) L = L.filter((e) => e.id === +id);
    if (/\/rd:true/i.test(a.join(" "))) L.reverse();
    L.slice(0, n).forEach((e, i) => c.out(`Event[${i}]
  Log Name: ${e.log}
  Source: ${e.prov}
  Date: ${new Date(e.t).toISOString()}
  Event ID: ${e.id}
  Level: ${LV[e.lvl]}
  Computer: ${c.m.host}
  Description: 
${S.text(e)}

`));
    return 0;
  }
  c.out("Windows Events Command Line Utility.\n\nCommands:\n\nel | enum-logs          List log names.\nqe | query-events       Query events from a log or log file.\ncl | clear-log          Clear a log.\nepl | export-log        Export a log.\n");
  return 0;
};
var LV = { 0: "Information", 1: "Critical", 2: "Error", 3: "Warning", 4: "Information" };
NATIVE.auditpol = (c, a) => {
  if (!c.who.admin) {
    c.err("Error 0x00000522 occurred:\nA required privilege is not held by the client.\n\n");
    return 1314;
  }
  const f = a.join(" ");
  const A = c.sys.policy.audit;
  const sub = /\/subcategory:"?([^"/]+?)"?(?=\s+\/|$)/i.exec(f)?.[1];
  if (/\/set/i.test(f)) {
    const L = (sub ?? "").split(",").map((x) => Object.keys(A).find((k) => k.toLowerCase() === x.trim().toLowerCase()));
    if (L.some((k) => !k)) {
      c.err("Error 0x00000057 occurred:\nThe parameter is incorrect.\n");
      return 87;
    }
    for (const k of L) {
      const cur = A[k];
      const s = /\/success:enable/i.test(f) || /Success/.test(cur) && !/\/success:disable/i.test(f), x = /\/failure:enable/i.test(f) || /Failure/.test(cur) && !/\/failure:disable/i.test(f);
      A[k] = s && x ? "Success and Failure" : s ? "Success" : x ? "Failure" : "No Auditing";
      c.sh.note("auditpol", k);
    }
    c.sys.log("Security", 4719, null, c.sys.subj(c.who));
    c.out("The command was successfully executed.\n");
    return 0;
  }
  c.out("System audit policy\nCategory/Subcategory                      Setting\n" + Object.entries({ "Logon/Logoff": ["Logon", "Special Logon"], "Object Access": ["File System", "Other Object Access Events"], "Detailed Tracking": ["Process Creation"], "Policy Change": ["Audit Policy Change"], "Account Management": ["User Account Management", "Security Group Management"], "Account Logon": ["Credential Validation"] }).map(([k, L]) => {
    const M = L.filter((x) => !sub || x.toLowerCase() === sub.toLowerCase());
    return M.length ? `${k}
${M.map((x) => "  " + padr(x, 40) + A[x]).join("\n")}
` : "";
  }).join(""));
  return 0;
};
NATIVE.gpupdate = async (c) => {
  c.out("Updating policy...\n\n");
  await c.wait(500);
  c.out("Computer Policy update has completed successfully.\nUser Policy update has completed successfully.\n\n");
  return 0;
};
NATIVE.gpresult = (c) => {
  c.out(`
RSOP data for ${c.m.host}\\${c.who.name} on ${c.m.host} : Logging Mode

OS Configuration:            Standalone Workstation

COMPUTER SETTINGS
------------------
    Applied Group Policy Objects
    -----------------------------
        Local Group Policy
`);
  return 0;
};
NATIVE.sfc = async (c, a) => {
  if (!c.who.admin) {
    c.err("\nYou must be an administrator running a console session in order to\nuse the sfc utility.\n");
    return 1;
  }
  if (!/scannow|verifyonly/i.test(a.join(" "))) {
    c.out("\nSFC [/SCANNOW] [/VERIFYONLY]\n");
    return 1;
  }
  c.out("\nBeginning system scan.  This process will take some time.\n\nBeginning verification phase of system scan.\n");
  for (const p of [18, 47, 73, 100]) {
    await c.wait(260);
    c.out(`Verification ${p}% complete.
`);
  }
  const bad = [...c.sys.corrupt ?? []].filter((p) => c.vfs.tryGet(p)?.badsig || !c.vfs.exists(p));
  if (bad.length && /scannow/i.test(a.join(" "))) {
    for (const p of bad) {
      const n = c.vfs.tryGet(p);
      if (n) {
        delete n.badsig;
        n.pub = "Microsoft Windows";
        n.data = "MZ\0restored";
      }
      c.sh.note("sfc-fixed", p);
    }
    c.out("\nWindows Resource Protection found corrupt files and successfully repaired them.\nFor online repairs, details are included in the CBS log file located at\nwindir\\Logs\\CBS\\CBS.log.\n");
  } else c.out(bad.length ? "\nWindows Resource Protection found integrity violations.\n" : "\nWindows Resource Protection did not find any integrity violations.\n");
  c.sh.note("sfc");
  return 0;
};
NATIVE.dism = async (c) => {
  if (!c.who.admin) {
    c.err("\nError: 740\n\nElevated permissions are required to run DISM.\n");
    return 740;
  }
  c.out("\nDeployment Image Servicing and Management tool\nVersion: 10.0.26100.1150\n\nImage Version: 10.0.26100.2161\n\n");
  await c.wait(400);
  c.out("[==========================100.0%==========================]\nThe restore operation completed successfully.\nThe operation completed successfully.\n");
  c.sh.note("dism");
  return 0;
};
NATIVE.chkdsk = async (c) => {
  if (!c.who.admin) {
    c.err("Access Denied as you do not have sufficient privileges or\nthe disk may be locked by another process.\nYou have to invoke this utility running in elevated mode\nand make sure the disk is unlocked.\n");
    return 3;
  }
  c.out("The type of the file system is NTFS.\nVolume label is Windows.\n\nWARNING!  /F parameter not specified.\nRunning CHKDSK in read-only mode.\n\nStage 1: Examining basic file system structure ...\n");
  await c.wait(300);
  c.out("Stage 2: Examining file name linkage ...\nStage 3: Examining security descriptors ...\n\nWindows has scanned the file system and found no problems.\nNo further action is required.\n");
  return 0;
};
NATIVE.shutdown = (c, a) => {
  const f = a.join(" ").toLowerCase();
  if (/\/a/.test(f)) {
    if (c.sys.down_) {
      c.sys.down_ = false;
      c.sh.note("shutdown-abort");
      return 0;
    }
    c.err("Unable to abort the system shutdown because no shutdown was in progress.(1116)\n");
    return 1116;
  }
  if (/\/[rs]/.test(f)) {
    c.sys.down_ = true;
    c.sh.note("shutdown", /\/r/.test(f) ? "restart" : "off");
    c.out('This would restart or switch off the computer. In the lab, nothing happens. "shutdown /a" cancels it.\n');
    return 0;
  }
  c.out("Usage: shutdown [/s | /r | /a | /l | /h] [/t xxx]\n");
  return 0;
};
NATIVE.driverquery = (c) => {
  c.out("\n" + cols([["ACPI", "Microsoft ACPI Driver", "Kernel"], ["disk", "Disk Driver", "Kernel"], ["HTTP", "HTTP Service", "Kernel"], ["Ntfs", "Ntfs", "File System"], ["Tcpip", "TCP/IP Protocol Driver", "Kernel"], ["WdFilter", "Microsoft Defender Antivirus Mini-Filter Driver", "File System"]], ["Module Name", "Display Name", "Driver Type"]));
  return 0;
};
NATIVE["manage-bde"] = (c, a) => {
  if (!c.who.admin) {
    c.err("ERROR: An attempt to access a required resource was denied.\nCheck that you have administrative rights on the computer.\n");
    return 1;
  }
  if (/-on/i.test(a.join(" "))) {
    c.sys.volumes.C.bl = "On";
    c.sh.note("bitlocker");
    c.out("Encryption is now in progress.\n");
    return 0;
  }
  const on = c.sys.volumes.C.bl === "On";
  c.out(`Disk volumes that can be protected with
BitLocker Drive Encryption:
Volume C: [Windows]
[OS Volume]

    Size:                 237.00 GB
    Conversion Status:    ${on ? "Fully Encrypted" : "Fully Decrypted"}
    Percentage Encrypted: ${on ? "100.0" : "0.0"}%
    Protection Status:    Protection ${on ? "On" : "Off"}
`);
  return 0;
};
NATIVE.bcdedit = (c) => {
  if (!c.who.admin) {
    c.err("The boot configuration data store could not be opened.\nAccess is denied.\n");
    return 1;
  }
  c.out("\nWindows Boot Manager\n--------------------\nidentifier              {bootmgr}\ntimeout                 30\n\nWindows Boot Loader\n-------------------\nidentifier              {current}\npath                    \\Windows\\system32\\winload.efi\ndescription             Windows 11\nrecoveryenabled         Yes\n");
  return 0;
};
NATIVE.setx = (c, a) => {
  const m = a.some((x) => /^\/m$/i.test(x));
  const [k, v] = a.filter((x) => !/^\/m$/i.test(x));
  if (!k || v === void 0) {
    c.err('ERROR: Invalid syntax.\nType "SETX /?" for usage.\n');
    return 1;
  }
  if (m && !c.who.admin) {
    c.err("ERROR: Access to the registry path is denied.\n");
    return 1;
  }
  c.reg.set(m ? "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment" : "HKCU\\Environment", k, v, "String");
  c.m.env[k] = v;
  c.sh.note("setx", k);
  c.out("\nSUCCESS: Specified value was saved.\n");
  return 0;
};
NATIVE.timeout = async (c, a) => {
  const n = +(a.find((x) => /^\d+$/.test(x)) ?? 0);
  await c.wait(Math.min(n, 30) * 1e3);
  return 0;
};
NATIVE.query = NATIVE.quser = (c) => {
  c.out(` USERNAME              SESSIONNAME        ID  STATE   IDLE TIME  LOGON TIME
>${padr(c.m.user, 22)}console             1  Active      none   ${dfmt(new Date(c.m.login), "M/d/yyyy h:mm tt")}
`);
  return 0;
};
NATIVE.wmic = (c, a) => {
  const f = a.join(" ").toLowerCase();
  if (/^os/.test(f)) c.out("Caption                   Version     \nMicrosoft Windows 11 Pro  10.0.26100  \n");
  else if (/^process/.test(f)) c.out(cols(c.m.procs.list.map((p) => [p.name, p.pid, p.cmd]), ["Name", "ProcessId", "CommandLine"]).replace(/^=.*\n/m, ""));
  else if (/^service/.test(f)) c.out(cols(c.sys.svcs.map((s) => [s.name, s.path, s.start === "Automatic" ? "Auto" : s.start]), ["Name", "PathName", "StartMode"]).replace(/^=.*\n/m, ""));
  else c.out("WMIC is deprecated. Use Get-CimInstance in PowerShell.\n");
  c.sh.note("wmic");
  return 0;
};
NATIVE.runas = async (c, a) => {
  const u = /\/user:(\S+)/i.exec(a.join(" "))?.[1];
  if (!u) {
    c.out("RUNAS USAGE:\n\nRUNAS /user:<UserName> program\n");
    return 1;
  }
  const p = await c.term.ask(`Enter the password for ${u}: `, { secret: true });
  const x = c.sys.user(u);
  if (!x || x.pw !== p) {
    c.sys.log("Security", 4625, null, { TargetUserName: u.replace(/^.*\\/, ""), LogonType: 2, FailureReason: "Unknown user name or bad password.", IpAddress: "::1" });
    c.err(`RUNAS ERROR: Unable to run - ${a.at(-1)}
1326: The user name or password is incorrect.
`);
    return 1;
  }
  if (!x.on) {
    c.err(`RUNAS ERROR: Unable to run - ${a.at(-1)}
1331: This user can't sign in because this account is currently disabled.
`);
    return 1;
  }
  c.sys.log("Security", 4648, null, { ...c.sys.subj(c.who), TargetUserName: x.name });
  c.sys.log("Security", 4624, null, { TargetUserName: x.name, LogonType: 2, IpAddress: "::1" });
  c.sh.note("runas", x.name);
  c.out(`Attempting to start ${a.at(-1)} as user "${c.m.host}\\${x.name}" ...
`);
  return 0;
};
NATIVE.powershell = async (c, a) => {
  const f = a.join(" ");
  if (!a.length || /^-nol/i.test(f)) {
    if (c.sh.mode.at(-1) === "cmd") {
      c.sh.mode.push("ps");
      c.out("Windows PowerShell (simulated)\n\n");
      return 0;
    }
    c.sh.mode.push("ps");
    c.out("Windows PowerShell (simulated)\n\n");
    return 0;
  }
  const enc = /-e(?:nc|ncodedcommand|c)?\s+([A-Za-z0-9+/=]+)/i.exec(f);
  const old = c.sh.policy;
  if (/-(ep|exec\w*)\s+(\w+)/i.test(f)) c.sh.policy = /-(?:ep|exec\w*)\s+(\w+)/i.exec(f)[1];
  const { Parser } = await import("./parse.MJO7SXGX.js");
  try {
    let src;
    if (enc) {
      const b = atob(enc[1]);
      src = "";
      for (let i = 0; i < b.length; i += 2) src += String.fromCharCode(b.charCodeAt(i) | b.charCodeAt(i + 1) << 8);
      c.sh.note("encoded");
    } else src = /-(?:c|command)\s+([\s\S]+)$/i.exec(f)?.[1] ?? (/-f(?:ile)?\s+(.+)$/i.test(f) ? '& "' + /-f(?:ile)?\s+(.+)$/i.exec(f)[1] + '"' : f.replace(/-\w+(\s+(?=-))?/g, ""));
    src = src.replace(/^"([\s\S]*)"$/, "$1");
    c.sys.scriptBlock(src, "", c.who);
    const M = c.sh.mode;
    c.sh.mode = ["ps"];
    const out = [];
    try {
      await c.sh.block(new Parser(src).script(), (v) => out.push(...Array.isArray(v) ? v : [v]));
    } finally {
      c.sh.mode = M;
    }
    c.out(c.sh.format(out, 110));
  } finally {
    c.sh.policy = old;
  }
  return 0;
};
NATIVE.pwsh = NATIVE.powershell;
NATIVE.cmd = async (c, a) => {
  const f = a.join(" ");
  const m = /^\/[ck]\s+([\s\S]+)$/i.exec(f);
  if (m) {
    const { runCmd } = await import("./cmd.UZEZPKKN.js");
    return await runCmd(c.sh, m[1].replace(/^"([\s\S]*)"$/, "$1"), { emit: (t) => c.out(t + "\n") }) ?? 0;
  }
  c.sh.mode.push("cmd");
  c.sh.note("cmd-shell");
  c.out(`Microsoft Windows [Version 10.0.26100.2161] (simulated)

`);
  return 0;
};
var APP = { notepad: "editor", explorer: "files", regedit: "regedit", eventvwr: "eventvwr", services: "services", taskmgr: "taskmgr", lusrmgr: "usersapp", taskschd: "taskschd", compmgmt: "usersapp", wf: "firewall", msconfig: "taskmgr" };
for (const [k, app] of Object.entries(APP)) NATIVE[k] = (c, a) => {
  const d = c.term?.ctx?.desk;
  if (!d) return 0;
  if (!d.apps.includes(app) && app !== "editor") {
    d.notify(`${k} is not part of this lab`, "Use the tools on the desktop, or a command.", { icon: "ps" });
    return 0;
  }
  if (k === "notepad" && a[0]) {
    const p = c.sh.fs(a[0]);
    const go = () => d.open("editor", { path: p, who: c.who });
    if (!c.vfs.exists(p)) {
      d.ask({ title: "Notepad", body: `Cannot find the ${a[0]} file. Do you want to create a new file?`, ok: "Yes", cancel: "No", icon: "editor", run: () => {
        try {
          c.vfs.write(p, "", c.who);
          go();
        } catch {
          d.notify("Notepad", "Access is denied.", { kind: "bad" });
        }
      } });
      return 0;
    }
    go();
    return 0;
  }
  d.open(app, k === "explorer" && a[0] ? { path: c.sh.fs(a[0]) } : void 0);
  return 0;
};
NATIVE.calc = NATIVE.mspaint = NATIVE.control = NATIVE.mmc = (c) => {
  c.term?.ctx?.desk?.notify("Not part of this lab", "This program is not in the simulator.", { icon: "ps" });
  return 0;
};
NATIVE.mstsc = NATIVE.calc;

// src/kits/win/syscmd.js
var G = 1024 ** 3;
var V = VIEWS;
var D2 = 864e5;
var dv = (t) => t ? new Date(t) : null;
var pick = (L, pats, key) => pats?.length ? L.filter((x) => pats.some((p) => wild(str(p)).test(key(x)))) : L;
var need = (c, msg = "Access is denied.") => {
  if (!c.who.admin) throw err(msg, "AccessDenied", "PermissionDenied", "", "UnauthorizedAccessException");
};
var cim = (c) => {
  if (!c.who.admin) throw err("Access is denied. ", "Windows System Error 5", "PermissionDenied", "", "CimException");
};
var raws = (c, n, find, miss, prop) => {
  const O2 = [];
  if (c.p[n] === void 0 && c.p.InputObject !== void 0) for (const x of arr(c.p.InputObject)) O2.push(x?.raw ?? find(str(x))[0]);
  else if (c.p[n] !== void 0) for (const q of arr(c.p[n])) {
    if (q instanceof PObj && q.raw) {
      O2.push(q.raw);
      continue;
    }
    const L = find(str(q));
    if (!L.length && !isWild(str(q))) miss(str(q));
    O2.push(...L);
  }
  else for (const x of c.input) {
    if (x == null) continue;
    if (x instanceof PObj && x.raw && typeof x.raw === "object") {
      O2.push(x.raw);
      continue;
    }
    const q = x instanceof PObj ? str(member(x, prop ?? n)) : str(x);
    const L = find(q);
    if (!L.length) miss(q);
    O2.push(...L);
  }
  return O2.filter(Boolean);
};
var pname = (p) => p.name.replace(/\.exe$/i, "");
var tcpu = (p) => +(p.tcpu ?? 0).toFixed(2);
var procObj = (c, p) => {
  const see = c.who.admin || p.user?.toLowerCase().endsWith("\\" + c.who.name.toLowerCase());
  const o = { Handles: 90 + p.pid * 37 % 900, NPM: (8 + p.pid * 7 % 60) * 1024, PM: Math.round(p.rss * 0.82) * 1024, WS: p.rss * 1024, CPU: see ? tcpu(p) : null, Id: p.pid, SI: /WS-|DWM|mira/i.test(p.user ?? "") && !/^NT AUTH/.test(p.user) ? 1 : 0, ProcessName: pname(p), Name: pname(p), Path: see && p.path ? toWin(p.path) : null, Company: see ? p.pub ?? null : null, Description: see ? p.desc ?? null : null, FileVersion: see ? "10.0.26100.1" : null, StartTime: see ? dv(p.t) : null, WorkingSet64: p.rss * 1024, WorkingSet: p.rss * 1024, PriorityClass: p.prio ?? "Normal", Responding: !p.hung, HasExited: lazy(() => !c.m.procs.get(p.pid)), MainWindowTitle: p.title ?? "", Threads: Array(Math.min(p.threads ?? 1, 400)).fill("Thread"), Parent: p.ppid };
  if (c.p.IncludeUserName) o.UserName = p.user;
  return new PObj(c.p.IncludeUserName ? ["System.Diagnostics.Process#User", "System.Diagnostics.Process"] : "System.Diagnostics.Process", o, { raw: p, str: `System.Diagnostics.Process (${pname(p)})`, set: { priorityclass: (v) => {
    p.prio = str(v);
    c.sh.note("prio", p.name, str(v));
  } }, methods: { kill: () => {
    if (!mayKill(c, p)) throw err("Access is denied", "Win32Exception", "NotSpecified");
    killP(c, p);
    return void 0;
  }, waitforexit: () => void 0 } });
};
var PC = [{ h: "Handles", f: (o) => o.get("Handles") }, { h: "NPM(K)", f: (o) => Math.round(o.get("NPM") / 1024) }, { h: "PM(K)", f: (o) => Math.round(o.get("PM") / 1024) }, { h: "WS(K)", f: (o) => Math.round(o.get("WS") / 1024) }, { h: "CPU(s)", f: (o) => o.get("CPU") == null ? "" : o.get("CPU").toFixed(2), r: true }, { h: "Id", f: (o) => o.get("Id") }, { h: "SI", f: (o) => o.get("SI") }, { h: "ProcessName", f: (o) => o.get("ProcessName") }];
V["System.Diagnostics.Process"] = { cols: PC };
V["System.Diagnostics.Process#User"] = { cols: [PC[0], PC[3], PC[4], PC[5], { h: "UserName", f: (o) => o.get("UserName") }, PC[7]] };
var findP = (c) => (q) => c.m.procs.list.filter((p) => wild(q.replace(/\.exe$/i, "")).test(pname(p)));
var noP = (c) => (q) => c.fail(`Cannot find a process with the name "${q}". Verify the process name and call the cmdlet again.`, "NoProcessFoundForGivenName", "ObjectNotFound", q, "ProcessCommandException");
var procsOf = (c, all) => {
  if (c.p.Id !== void 0) {
    const O2 = [];
    for (const i of arr(c.p.Id)) {
      const p = c.m.procs.get(+i);
      p ? O2.push(p) : c.fail(`Cannot find a process with the process identifier ${i}.`, "NoProcessFoundForGivenId", "ObjectNotFound", String(i), "ProcessCommandException");
    }
    return O2;
  }
  if (c.p.Name === void 0 && all && !c.input.length) return [...c.m.procs.list];
  return raws(c, "Name", (q) => /^\d+$/.test(q) && !all ? [c.m.procs.get(+q)].filter(Boolean) : findP(c)(q), noP(c), "ProcessName");
};
def("Get-Process", "Name/ProcessName[]@0< Id/PID:int[] IncludeUserName? Module? FileVersionInfo? ComputerName", (c) => {
  if (c.p.IncludeUserName && !c.who.admin) throw err("The 'IncludeUserName' parameter requires elevated user rights. Try running the command again in a session that has been opened with elevated user rights (that is, Run as Administrator).", "IncludeUserNameRequiresElevation", "InvalidOperation", "", "InvalidOperationException");
  for (const p of procsOf(c, true).sort((a, b) => pname(a).toLowerCase() < pname(b).toLowerCase() ? -1 : pname(a).toLowerCase() > pname(b).toLowerCase() ? 1 : a.pid - b.pid)) c.emit(procObj(c, p));
  c.sh.note("ps");
}, { al: "gps ps", sum: "list the running programs", ex: [["Get-Process", "Every running process"], ["Get-Process browser", "Only the ones called browser"], ["Get-Process | Sort-Object CPU -Descending | Select-Object -First 5", "The five that used most processor time"]] });
def("Stop-Process", "Id/PID:int[]@0 Name/ProcessName[] InputObject< Force? PassThru?", async (c) => {
  for (const p of procsOf(c)) {
    const label = `${pname(p)} (${p.pid})`;
    if (!c.may(label)) continue;
    if (c.m.procs.critical.has(p.name) && c.who.admin) {
      if (!c.p.Force && !await yes(c, `Are you sure you want to perform the Stop-Process operation on the following item: ${label}?`)) continue;
      c.m.stop?.(p);
      return;
    }
    if (!mayKill(c, p)) {
      c.fail(`Cannot stop process "${label}" because of the following error: Access is denied`, "CouldNotStopProcess", "CloseError", `System.Diagnostics.Process (${pname(p)})`, "ProcessCommandException");
      continue;
    }
    if (!c.p.Force && !p.user.toLowerCase().endsWith("\\" + c.who.name.toLowerCase()) && !await yes(c, `Are you sure you want to perform the Stop-Process operation on the following item: ${label}?`)) continue;
    const o = procObj(c, p);
    killP(c, p);
    if (c.p.PassThru) c.emit(o);
  }
}, { al: "kill spps", sum: "end a program", ex: [["Stop-Process -Id 4688", "End one process by its number"], ["Stop-Process -Name docwriter -WhatIf", "Show what would happen, do nothing"]] });
def("Start-Process", "FilePath/PSPath@0! ArgumentList/Args[]@1 Verb WindowStyle Wait? PassThru? WorkingDirectory NoNewWindow? Credential RedirectStandardOutput", async (c) => {
  const f = str(c.p.FilePath), A = arr(c.p.ArgumentList).map(str);
  const k = f.toLowerCase().replace(/^.*[\\/]/, "").replace(/\.exe$/, "");
  if (/^runas$/i.test(str(c.p.Verb ?? ""))) {
    c.sh.note("elevate", k);
    const d = c.term?.ctx?.desk;
    if (d?.elevate) {
      d.elevate(k, A);
      return;
    }
    c.sh.write("(Windows asks for permission in a separate window.)\n");
    return;
  }
  if (/^https?:/.test(f)) {
    c.sh.note("open-link", f);
    return;
  }
  const st = { A: [], cmd: f };
  const { NATIVE: NATIVE2 } = await import("./lang.2IM2K6QJ.js");
  if (NATIVE2[k] && !/[\\/]/.test(f)) {
    await c.sh.native(k, A, null, (t) => c.sh.write(t), st);
    if (c.p.PassThru) c.emit(custom({ Id: 9e3, ProcessName: k }));
    return;
  }
  const p = c.sh.fs(f);
  let n = c.vfs.tryGet(p), q = p;
  if (!n && (n = c.vfs.tryGet(p + ".exe"))) q = p + ".exe";
  if (!n) throw err("This command cannot be run due to the error: The system cannot find the file specified.", "InvalidOperationException", "InvalidOperation", "", "InvalidOperationException");
  if (n.t === "d") {
    c.term?.ctx?.desk?.open("files", { path: q });
    return;
  }
  const r = await c.m.exec?.(q, n, A, c.sh, c.emit);
  let x = null;
  if (r === void 0) {
    x = c.m.startExe(q, A, c.who);
    c.sh.note("started", q);
  }
  if (c.p.PassThru && x) c.emit(procObj(c, c.m.procs.get(x.pid)));
}, { al: "saps start", sum: "start a program", ex: [["Start-Process notepad notes.txt", ""], ["Start-Process powershell -Verb RunAs", "Open a new window with administrator rights"]] });
def("Wait-Process", "Name[]@0 Id:int[] Timeout:int", async (c) => {
  await c.wait(400);
}, { sum: "wait until a program ends" });
def("Debug-Process", "Id:int@0", () => {
});
var svcObj = (c, s) => new PObj("System.ServiceProcess.ServiceController", { Status: lazy(() => s.status), Name: s.name, DisplayName: s.disp, StartType: lazy(() => s.start === "AutomaticDelayedStart" ? "Automatic" : s.start), CanStop: lazy(() => s.status === "Running" && !s.nostop), CanPauseAndContinue: false, CanShutdown: true, ServicesDependedOn: s.deps ?? [], DependentServices: lazy(() => c.sys.svcs.filter((x) => x.deps?.some((d) => d.toLowerCase() === s.name.toLowerCase())).map((x) => x.name)), RequiredServices: s.deps ?? [], ServiceName: s.name, ServiceType: "Win32OwnProcess", MachineName: "." }, { raw: s, str: "System.ServiceProcess.ServiceController", methods: { start: () => {
  c.sys.startSvc(s.name, c.who);
  return void 0;
}, stop: () => {
  c.sys.stopSvc(s.name, c.who);
  return void 0;
}, refresh: () => void 0 } });
V["System.ServiceProcess.ServiceController"] = { cols: ["Status", "Name", "DisplayName"] };
var findS = (c) => (q) => c.sys.svcs.filter((s) => wild(q).test(s.name) || !isWild(q) && s.disp.toLowerCase() === q.toLowerCase());
var noS = (c) => (q) => c.fail(`Cannot find any service with service name '${q}'.`, "NoServiceFoundForGivenName", "ObjectNotFound", q, "ServiceCommandException");
def("Get-Service", "Name/ServiceName[]@0< DisplayName[] Include[] Exclude[] DependentServices/DS? RequiredServices/SDO/ServicesDependedOn? InputObject", (c) => {
  let L = c.p.DisplayName ? c.sys.svcs.filter((s) => arr(c.p.DisplayName).some((q) => wild(str(q)).test(s.disp))) : c.p.Name === void 0 && !c.input.length ? [...c.sys.svcs] : raws(c, "Name", findS(c), noS(c));
  if (c.p.DisplayName && !L.length) c.fail(`Cannot find any service with display name '${str(c.p.DisplayName)}'.`, "NoServiceFoundForGivenDisplayName", "ObjectNotFound", str(c.p.DisplayName), "ServiceCommandException");
  if (c.p.Exclude) L = L.filter((s) => !arr(c.p.Exclude).some((q) => wild(str(q)).test(s.name)));
  if (c.p.DependentServices) L = L.flatMap((s) => c.sys.svcs.filter((x) => x.deps?.some((d) => d.toLowerCase() === s.name.toLowerCase())));
  if (c.p.RequiredServices) L = L.flatMap((s) => (s.deps ?? []).map((d) => c.sys.svc(d)).filter(Boolean));
  L.forEach((s) => c.emit(svcObj(c, s)));
  c.sh.note("services");
}, { al: "gsv", sum: "list the services and whether they run", ex: [["Get-Service Spooler", "One service"], ["Get-Service | Where-Object Status -eq 'Running'", "Only the running ones"]] });
var sErr = (c, s, e, verb) => {
  if (!(e instanceof SysErr)) throw e;
  const n = `${s.disp} (${s.name})`;
  const M = { DENIED: `Service '${n}' cannot be ${verb[1]} due to the following error: Cannot open ${s.name} service on computer '.'.`, DISABLED: `Service '${n}' cannot be started due to the following error: Cannot start service ${s.name} on computer '.'.`, FAILED: `Failed to start service '${n}'.`, NOSTOP: `Service '${n}' cannot be stopped due to the following error: Cannot stop ${s.name} service on computer '.'.`, DEPS: `Cannot stop service '${n}' because it has dependent services. It can only be stopped if the Force flag is set.` };
  c.fail(M[e.code] ?? e.message, e.code === "DEPS" ? "ServiceHasDependentServices" : `CouldNot${verb[0]}Service`, e.code === "DEPS" ? "InvalidOperation" : "OpenError", "System.ServiceProcess.ServiceController", "ServiceCommandException");
};
var up = async (c, s) => {
  try {
    c.sys.startSvc(s.name, c.who);
  } catch (e) {
    if (e.code === "RUNNING") return;
    sErr(c, s, e, ["Start", "started"]);
  }
};
var down = async (c, s) => {
  try {
    c.sys.stopSvc(s.name, c.who, { force: !!c.p.Force });
  } catch (e) {
    if (e.code === "STOPPED") return;
    sErr(c, s, e, ["Stop", "stopped"]);
  }
};
for (const [n, al, f, sum] of [["Start", "sasv", up, "start a service"], ["Stop", "spsv", down, "stop a service"], ["Restart", "", async (c, s) => {
  await down(c, s);
  if (s.status !== "Running") {
    await up(c, s);
    if (s.status === "Running") c.sh.note("svc-restarted", s.name);
  }
}, "stop and start a service again"]]) def(n + "-Service", "Name/ServiceName[]@0< DisplayName[] InputObject Force? PassThru? NoWait?", async (c) => {
  const L = c.p.DisplayName ? c.sys.svcs.filter((s) => arr(c.p.DisplayName).some((q) => wild(str(q)).test(s.disp))) : raws(c, "Name", findS(c), noS(c));
  for (const s of L) {
    if (!c.may(`${s.disp} (${s.name})`)) continue;
    await f(c, s);
    if (c.p.PassThru) c.emit(svcObj(c, s));
  }
}, { al, sum, ex: [[`${n}-Service Spooler`, "Needs a window with administrator rights"]] });
def("Suspend-Service", "Name@0", (c) => {
  throw err(`Service '${str(c.p.Name)}' cannot be suspended because the service does not support being suspended or resumed.`, "CouldNotSuspendServiceNotSupported", "CloseError");
});
def("Set-Service", "Name/ServiceName@0< StartupType/StartMode/SM/ST Status DisplayName/DN Description InputObject PassThru?", async (c) => {
  for (const s of raws(c, "Name", findS(c), noS(c))) {
    if (!c.may(`${s.disp} (${s.name})`)) continue;
    if (!c.who.admin) {
      c.fail(`Service '${s.disp} (${s.name})' cannot be configured due to the following error: Access is denied`, "CouldNotSetService", "PermissionDenied", "System.ServiceProcess.ServiceController", "ServiceCommandException");
      continue;
    }
    if (c.p.StartupType !== void 0) {
      const t = ["Automatic", "Manual", "Disabled", "AutomaticDelayedStart"].find((x) => x.toLowerCase() === str(c.p.StartupType).toLowerCase());
      if (!t) throw err(`Cannot bind parameter 'StartupType'. Cannot convert value "${str(c.p.StartupType)}" to type "System.ServiceProcess.ServiceStartMode". Specify one of the following enumerator names and try again: "Boot,System,Automatic,Manual,Disabled"`, "CannotConvertArgumentNoMessage", "InvalidArgument", "", "ParameterBindingException");
      c.sys.setStart(s.name, t, c.who);
    }
    if (c.p.DisplayName !== void 0) s.disp = str(c.p.DisplayName);
    if (c.p.Description !== void 0) s.desc = str(c.p.Description);
    if (/^running$/i.test(str(c.p.Status ?? ""))) await up(c, s);
    if (/^stopped$/i.test(str(c.p.Status ?? ""))) await down(c, s);
    if (c.p.PassThru) c.emit(svcObj(c, s));
  }
}, { sum: "change how a service starts", ex: [["Set-Service Spooler -StartupType Disabled", "It will not start again, not even by hand"]] });
def("New-Service", "Name@0! BinaryPathName/Path@1! DisplayName Description StartupType Credential DependsOn[]", (c) => {
  if (!c.who.admin) throw err(`Service '${str(c.p.Name)} (${str(c.p.Name)})' cannot be created due to the following error: Access is denied`, "CouldNotNewService", "PermissionDenied", str(c.p.Name), "ServiceCommandException");
  try {
    const s = c.sys.newSvc({ name: str(c.p.Name), disp: str(c.p.DisplayName ?? c.p.Name), path: str(c.p.BinaryPathName), desc: str(c.p.Description ?? ""), start: { manual: "Manual", disabled: "Disabled" }[str(c.p.StartupType ?? "").toLowerCase()] ?? "Automatic", deps: arr(c.p.DependsOn).map(str) }, c.who);
    c.emit(svcObj(c, s));
  } catch (e) {
    if (e.code === "EXISTS") throw err(`Service '${str(c.p.Name)}' cannot be created due to the following error: The specified service already exists`, "CouldNotNewService", "PermissionDenied", str(c.p.Name), "ServiceCommandException");
    throw e;
  }
}, { sum: "install a new service" });
var O = (cls, props, x = {}) => new PObj(["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/" + cls, "CimInstance"], props, x);
var osv = (c) => ({ SystemDirectory: "C:\\Windows\\system32", Organization: "Harbourline", BuildNumber: "26100", RegisteredUser: "Harbourline IT", SerialNumber: "00330-80000-00000-AA219", Version: "10.0.26100", Caption: "Microsoft Windows 11 Pro", OSArchitecture: "64-bit", InstallDate: new Date(c.m.now() - 420 * D2), LastBootUpTime: new Date(c.m.boot), LocalDateTime: new Date(c.m.now()), CSName: c.m.host, TotalVisibleMemorySize: 16464e3, FreePhysicalMemory: 8613e3 });
var CIM = {
  win32_operatingsystem: (c) => [O("Win32_OperatingSystem", osv(c))],
  win32_computersystem: (c) => [O("Win32_ComputerSystem", { Name: c.m.host, PrimaryOwnerName: "Harbourline IT", Domain: "WORKGROUP", TotalPhysicalMemory: 16859136e3, Model: "Slate 14", Manufacturer: "Lantern Systems", UserName: `${c.m.host}\\${c.m.user}`, PartOfDomain: false })],
  win32_bios: () => [O("Win32_BIOS", { SMBIOSBIOSVersion: "L14.22", Manufacturer: "Lantern Systems", Name: "L14.22", SerialNumber: "LT14-7731", Version: "LANTERN - 22" })],
  win32_processor: () => [O("Win32_Processor", { DeviceID: "CPU0", Name: "TIDE 8 mobile, 8 cores", Caption: "Intel64 Family 6", MaxClockSpeed: 2400, SocketDesignation: "U3E1", Manufacturer: "Tide", NumberOfCores: 8, NumberOfLogicalProcessors: 8 })],
  win32_logicaldisk: (c) => Object.entries(c.sys.volumes).map(([k, v]) => O("Win32_LogicalDisk", { DeviceID: k + ":", DriveType: v.usb ? 2 : 3, ProviderName: "", VolumeName: v.label, Size: v.size, FreeSpace: v.size - v.used })),
  win32_process: (c) => c.m.procs.list.map((p) => {
    const see = c.who.admin || p.user?.toLowerCase().endsWith("\\" + c.who.name);
    return O("Win32_Process", { ProcessId: p.pid, Name: p.name === "Idle" ? "System Idle Process" : p.name, HandleCount: 90 + p.pid * 37 % 900, WorkingSetSize: p.rss * 1024, VirtualSize: p.rss * 4096, ParentProcessId: p.ppid, CommandLine: see ? p.cmd || null : null, ExecutablePath: see && p.path ? toWin(p.path) : null, CreationDate: dv(p.t) }, { raw: p, methods: { getowner: () => custom({ Domain: p.user.split("\\")[0], User: p.user.split("\\")[1] }), terminate: () => {
      killP(c, p);
      return custom({ ReturnValue: 0 });
    } } });
  }),
  win32_service: (c) => c.sys.svcs.map((s) => O("Win32_Service", { ProcessId: s.pid ?? 0, Name: s.name, StartMode: { Automatic: "Auto", AutomaticDelayedStart: "Auto" }[s.start] ?? s.start, State: s.status, Status: "OK", ExitCode: 0, PathName: s.path, StartName: s.acct, DisplayName: s.disp, Description: s.desc }, { raw: s })),
  win32_startupcommand: (c) => startups(c).map((x) => O("Win32_StartupCommand", { Name: x.n, Command: x.c, Location: x.l, User: x.u, Caption: x.n })),
  win32_useraccount: (c) => [...c.sys.users.values()].map((u) => O("Win32_UserAccount", { AccountType: 512, Caption: `${c.m.host}\\${u.name}`, Domain: c.m.host, SID: u.sid, FullName: u.full, Name: u.name, Disabled: !u.on, LocalAccount: true })),
  win32_quickfixengineering: (c) => c.sys.hotfix.map((h) => O("Win32_QuickFixEngineering", { Description: h.desc, HotFixID: h.id, InstalledOn: new Date(h.t) })),
  win32_share: (c) => c.sys.shares.map((s) => O("Win32_Share", { Name: s.name, Path: s.path, Description: s.desc })),
  win32_product: (c) => [...c.reg.get("HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall")?.sub.values() ?? []].map((k) => O("Win32_Product", { Name: k.vals.get("displayname")?.d, Vendor: k.vals.get("publisher")?.d, Version: k.vals.get("displayversion")?.d }))
};
var startups = (c) => {
  const R = c.reg, L = [];
  const CV = "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run";
  for (const [h, u] of [["HKLM", "Public"], ["HKCU", `${c.m.host}\\${c.m.user}`]]) for (const v of R.get(`${h}\\${CV}`)?.vals.values() ?? []) L.push({ n: v.n, c: str(v.d), l: h === "HKLM" ? "HKLM\\" + CV : `HKU\\...\\${CV}`, u });
  for (const [d, u, l] of [[c.m.home + "/AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Startup", `${c.m.host}\\${c.m.user}`, "Startup"], ["/C/ProgramData/Microsoft/Windows/Start Menu/Programs/Startup", "Public", "Common Startup"]]) {
    const n = c.vfs.tryGet(d);
    for (const [k, f] of n?.c ?? []) L.push({ n: (f.n ?? k).replace(/\.\w+$/, ""), c: f.link ? toWin(f.link) : f.n ?? k, l, u });
  }
  return L;
};
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_OperatingSystem"] = { cols: ["SystemDirectory", "Organization", "BuildNumber", "RegisteredUser", "SerialNumber", "Version"] };
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_Process"] = { cols: ["ProcessId", "Name", "HandleCount", "WorkingSetSize", "VirtualSize"] };
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_Service"] = { cols: ["ProcessId", "Name", "StartMode", "State", "Status", "ExitCode"] };
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_LogicalDisk"] = { cols: ["DeviceID", "DriveType", "ProviderName", "VolumeName", "Size", "FreeSpace"] };
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_ComputerSystem"] = { cols: ["Name", "PrimaryOwnerName", "Domain", "TotalPhysicalMemory", "Model", "Manufacturer"] };
V["Microsoft.Management.Infrastructure.CimInstance#root/cimv2/Win32_StartupCommand"] = { cols: ["Command", "User", "Caption"] };
var cimF = async (c) => {
  const n = str(c.p.ClassName ?? /from\s+(\w+)/i.exec(str(c.p.Query ?? ""))?.[1] ?? "");
  const f = CIM[n.toLowerCase()];
  if (!f) throw err("Invalid class ", "HRESULT 0x80041010", "ObjectNotFound", `root\\cimv2:${n}`, "CimException");
  let L = f(c);
  const q = str(c.p.Filter ?? /where\s+(.+)$/i.exec(str(c.p.Query ?? ""))?.[1] ?? "");
  if (q) for (const t of q.split(/\s+and\s+/i)) {
    const m = /^\s*(\w+)\s*(=|<>|!=|like|>=|<=|>|<)\s*['"]?([^'"]*)['"]?\s*$/i.exec(t);
    if (!m) throw err("Invalid query ", "HRESULT 0x80041017", "InvalidArgument", "", "CimException");
    L = L.filter((o) => {
      const v = o.get(m[1]), w = m[3];
      const s = str(v).toLowerCase(), x = w.toLowerCase();
      switch (m[2].toLowerCase()) {
        case "=":
          return s === x || typeof v === "boolean" && String(v) === { 0: "false", 1: "true" }[x];
        case "<>":
        case "!=":
          return s !== x;
        case "like":
          return wild(w.replace(/%/g, "*")).test(str(v));
        case ">":
          return +v > +w;
        case "<":
          return +v < +w;
        case ">=":
          return +v >= +w;
        default:
          return +v <= +w;
      }
    });
  }
  L.forEach((o) => c.emit(o));
  c.sh.note("cim", n.toLowerCase());
};
def("Get-CimInstance", "ClassName/Class@0 Filter Query Namespace Property[] ComputerName", cimF, { al: "gcim", sum: "ask Windows about itself: hardware, system, processes", ex: [["Get-CimInstance Win32_OperatingSystem", ""], [`Get-CimInstance Win32_Process -Filter "Name='browser.exe'" | Select-Object ProcessId, CommandLine`, "Shows the command line of each process"]] });
def("Get-WmiObject", "ClassName/Class@0 Filter Query Namespace Property[] ComputerName", cimF, { al: "gwmi", sum: "the older form of Get-CimInstance" });
def("Get-ComputerInfo", "Property[]@0", (c) => {
  const s = osv(c);
  const o = { WindowsProductName: "Windows 11 Pro", WindowsVersion: "2009", OSDisplayVersion: "24H2", WindowsInstallDateFromRegistry: s.InstallDate, CsName: c.m.host, CsDomain: "WORKGROUP", CsManufacturer: "Lantern Systems", CsModel: "Slate 14", CsNumberOfLogicalProcessors: 8, CsProcessors: "{TIDE 8 mobile, 8 cores}", CsTotalPhysicalMemory: 16859136e3, CsUserName: `${c.m.host}\\${c.m.user}`, OsName: s.Caption, OsVersion: s.Version, OsBuildNumber: "26100", OsArchitecture: "64-bit", OsLastBootUpTime: s.LastBootUpTime, OsUptime: new TS(c.m.now() - c.m.boot), TimeZone: "(UTC) Coordinated Universal Time", BiosSerialNumber: "LT14-7731" };
  const P = c.p.Property && arr(c.p.Property).map(str);
  c.emit(custom(P ? Object.fromEntries(Object.entries(o).filter(([k]) => P.some((q) => wild(q).test(k)))) : o));
  c.sh.note("compinfo");
}, { al: "gin", sum: "one long list about this computer" });
def("Get-HotFix", "Id/HFID[]@0 Description[]", (c) => {
  const L = pick(c.sys.hotfix, arr(c.p.Id), (h) => h.id);
  if (!L.length && c.p.Id) throw err("Cannot find the requested hotfix on the 'localhost' computer. Verify the input and run your command again.", "GetHotFixNoEntriesFound", "ObjectNotFound", "", "ArgumentException");
  L.forEach((h) => c.emit(new PObj("Hotfix", { Source: c.m.host, Description: h.desc, HotFixID: h.id, InstalledBy: "NT AUTHORITY\\SYSTEM", InstalledOn: new Date(h.t) })));
  c.sh.note("hotfix");
}, { sum: "list the installed updates" });
V.Hotfix = { cols: ["Source", "Description", "HotFixID", "InstalledBy", { h: "InstalledOn", f: (o) => dfmt(o.get("InstalledOn"), "M/d/yyyy h:mm:ss tt") }] };
def("Get-Volume", "DriveLetter[]@0", (c) => {
  for (const [k, v] of Object.entries(c.sys.volumes)) if (!c.p.DriveLetter || arr(c.p.DriveLetter).some((x) => str(x).toUpperCase() === k)) c.emit(new PObj("Volume", { DriveLetter: k, FriendlyName: v.label, FileSystemLabel: v.label, FileSystemType: v.fs, FileSystem: v.fs, DriveType: v.usb ? "Removable" : "Fixed", HealthStatus: "Healthy", OperationalStatus: "OK", SizeRemaining: v.size - v.used, Size: v.size }));
  c.sh.note("volume");
}, { sum: "list the drives with their free space" });
var gb = (n) => n >= 1024 * G ? (n / G / 1024).toFixed(2) + " TB" : (n / G).toFixed(2) + " GB";
V.Volume = { cols: ["DriveLetter", "FriendlyName", "FileSystemType", "DriveType", "HealthStatus", "OperationalStatus", { h: "SizeRemaining", f: (o) => gb(o.get("SizeRemaining")), r: true }, { h: "Size", f: (o) => gb(o.get("Size")), r: true }] };
def("Get-Disk", "Number:int@0", (c) => c.emit(custom({ Number: 0, "Friendly Name": "Lantern NVMe 256", HealthStatus: "Healthy", "Total Size": "238.47 GB" })));
for (const [n, k] of [["Restart", "restart"], ["Stop", "off"]]) def(n + "-Computer", "ComputerName@0 Force?", (c) => {
  if (!c.may("localhost (WS-12)")) return;
  c.sh.note("shutdown", k);
  c.sh.write("In the lab the computer stays on, so your work is safe.\n");
});
def("Rename-Computer", "NewName@0! Restart? Force?", (c) => {
  need(c, "Fail to rename computer 'WS-12' to '" + str(c.p.NewName) + "' due to the following exception: Access is denied.");
  c.sys.newname = str(c.p.NewName);
  c.sh.note("renamed", str(c.p.NewName));
  c.sh.write("WARNING: The changes will take effect after you restart the computer WS-12.\n");
});
def("Get-WindowsOptionalFeature", "FeatureName@0 Online?", (c) => {
  need(c, "The requested operation requires elevation.");
  const F = { SMB1Protocol: c.sys.smb1 ? "Enabled" : "Disabled", TelnetClient: "Disabled", "MicrosoftWindowsPowerShellV2": "Enabled", "Microsoft-Windows-Subsystem-Linux": "Disabled", "Containers-DisposableClientVM": "Disabled", "Printing-PrintToPDFServices-Features": "Enabled", ...c.sys.features };
  for (const [k, v] of Object.entries(F)) if (!c.p.FeatureName || wild(str(c.p.FeatureName)).test(k)) c.emit(custom({ FeatureName: k, State: v }));
});
for (const [n, s] of [["Enable", "Enabled"], ["Disable", "Disabled"]]) def(n + "-WindowsOptionalFeature", "FeatureName@0! Online? NoRestart? All? Remove?", (c) => {
  need(c, "The requested operation requires elevation.");
  (c.sys.features ??= {})[str(c.p.FeatureName)] = s;
  if (/smb1/i.test(str(c.p.FeatureName))) c.sys.smb1 = s === "Enabled";
  c.sh.note("feature", `${str(c.p.FeatureName)}=${s}`);
  c.emit(custom({ Path: "", Online: true, RestartNeeded: false }));
});
var LUT = "Microsoft.PowerShell.Commands.LocalUser";
var LGT = "Microsoft.PowerShell.Commands.LocalGroup";
var userObj = (c, u) => new PObj(LUT, { AccountExpires: null, Description: u.desc, Enabled: lazy(() => u.on), FullName: u.full, PasswordChangeableDate: dv(u.set), PasswordExpires: u.never || !u.set ? null : new Date(u.set + 42 * D2), UserMayChangePassword: true, PasswordRequired: u.pw !== null && u.pw !== "", PasswordLastSet: dv(u.set), LastLogon: dv(u.last), Name: u.name, SID: u.sid, PrincipalSource: "Local", ObjectClass: "User" }, { raw: u, str: u.name });
V[LUT] = { cols: ["Name", "Enabled", "Description"] };
V[LGT] = { cols: ["Name", "Description"] };
V["Microsoft.PowerShell.Commands.LocalPrincipal"] = { cols: ["ObjectClass", "Name", "PrincipalSource"] };
var findU = (c) => (q) => [...c.sys.users.values()].filter((u) => wild(q).test(u.name) || u.sid === q);
var noU = (c) => (q) => c.fail(`User ${q} was not found.`, "UserNotFound", "ObjectNotFound", q, "UserNotFoundException");
var findG = (c) => (q) => [...c.sys.groups.values()].filter((g) => wild(q).test(g.name) || g.sid === q);
var noG = (c) => (q) => c.fail(`Group ${q} was not found.`, "GroupNotFound", "ObjectNotFound", q, "GroupNotFoundException");
var pw = (v) => v instanceof PObj ? v.raw : (() => {
  throw err(`Cannot bind parameter 'Password'. Cannot convert the "${str(v)}" value of type "System.String" to type "System.Security.SecureString".`, "CannotConvertArgumentNoMessage", "InvalidArgument", "", "ParameterBindingException");
})();
var pwG = (f) => {
  try {
    return f();
  } catch (e) {
    if (e.code === "PWPOLICY") throw err("Unable to update the password. The value provided for the new password does not meet the length, complexity, or history requirements of the domain.", "InvalidPassword", "InvalidArgument", "", "InvalidPasswordException");
    throw e;
  }
};
def("Get-LocalUser", "Name[]@0< SID[]", (c) => {
  const L = c.p.SID ? [...c.sys.users.values()].filter((u) => arr(c.p.SID).map(str).includes(u.sid)) : c.p.Name === void 0 && !c.input.length ? [...c.sys.users.values()].sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1) : raws(c, "Name", findU(c), noU(c));
  L.forEach((u) => c.emit(userObj(c, u)));
  c.sh.note("users");
}, { al: "glu", sum: "list the accounts on this computer", ex: [["Get-LocalUser", ""], ["Get-LocalUser mira | Format-List *", "Everything about one account"]] });
def("New-LocalUser", "Name@0! Password FullName Description NoPassword? PasswordNeverExpires? AccountNeverExpires? Disabled? UserMayNotChangePassword?", async (c) => {
  need(c);
  const n = str(c.p.Name);
  if (c.sys.user(n)) throw err(`User ${n} already exists.`, "UserExists", "ResourceExists", n, "UserExistsException");
  if (c.p.Password === void 0 && !c.p.NoPassword) c.p.Password = { raw: await c.term.ask("Password: ", { secret: true }), __proto__: PObj.prototype };
  const P = c.p.NoPassword ? "" : pw(c.p.Password);
  if (P !== "") pwG(() => c.sys.pwCheck(P));
  if (!c.may(n)) return;
  const u = mkUser(c, n, P, { full: str(c.p.FullName ?? ""), desc: str(c.p.Description ?? ""), on: !c.p.Disabled, never: c.p.PasswordNeverExpires });
  c.emit(userObj(c, u));
}, { al: "nlu", sum: "create an account", ex: [["$p = Read-Host -AsSecureString; New-LocalUser lena -Password $p -FullName 'Lena Brandt'", "The password is typed, not written into the command"]] });
def("Set-LocalUser", "Name@0<! Password FullName Description PasswordNeverExpires:bool AccountExpires UserMayChangePassword:bool", (c) => {
  need(c);
  for (const u of raws(c, "Name", findU(c), noU(c))) {
    if (!c.may(u.name)) continue;
    if (c.p.Password !== void 0) pwG(() => setPw(c, u, pw(c.p.Password)));
    if (c.p.FullName !== void 0) u.full = str(c.p.FullName);
    if (c.p.Description !== void 0) u.desc = str(c.p.Description);
    if (c.p.PasswordNeverExpires !== void 0) u.never = truthy(c.p.PasswordNeverExpires);
    c.sh.note("user-set", u.name);
  }
}, { al: "slu", sum: "change an account" });
def("Rename-LocalUser", "Name@0! NewName@1!", (c) => {
  need(c);
  const u = c.sys.user(str(c.p.Name));
  if (!u) return noU(c)(str(c.p.Name));
  c.sys.users.delete(u.name.toLowerCase());
  for (const g of c.sys.groups.values()) g.members = g.members.map((x) => x.toLowerCase() === u.name.toLowerCase() ? str(c.p.NewName) : x);
  u.name = str(c.p.NewName);
  c.sys.users.set(u.name.toLowerCase(), u);
});
for (const [n, al, f, sum] of [["Remove", "rlu", (c, u) => rmUser(c, u), "delete an account"], ["Disable", "dlu", (c, u) => enable(c, u, false), "switch an account off, but keep it"], ["Enable", "elu", (c, u) => enable(c, u, true), "switch an account on again"]]) def(n + "-LocalUser", "Name[]@0< SID InputObject", (c) => {
  need(c);
  for (const u of raws(c, "Name", findU(c), noU(c))) if (c.may(u.name)) f(c, u);
}, { al, sum });
var memObj = (c, n) => new PObj("Microsoft.PowerShell.Commands.LocalPrincipal", { ObjectClass: "User", Name: `${c.m.host}\\${n}`, PrincipalSource: "Local", SID: c.sys.user(n)?.sid ?? "" }, { str: `${c.m.host}\\${n}` });
def("Get-LocalGroup", "Name[]@0< SID", (c) => {
  const L = c.p.Name === void 0 && !c.input.length ? [...c.sys.groups.values()].sort((a, b) => a.name < b.name ? -1 : 1) : raws(c, "Name", findG(c), noG(c));
  L.forEach((g) => c.emit(new PObj(LGT, { Description: g.desc, Name: g.name, SID: g.sid, PrincipalSource: "Local", ObjectClass: "Group" }, { raw: g, str: g.name })));
  c.sh.note("groups");
}, { al: "glg", sum: "list the groups" });
def("New-LocalGroup", "Name@0! Description", (c) => {
  need(c);
  const n = str(c.p.Name);
  if (c.sys.group(n)) throw err(`Group ${n} already exists.`, "GroupExists", "ResourceExists", n, "GroupExistsException");
  const g = c.sys.addGroup(n, { desc: str(c.p.Description ?? "") });
  c.sh.note("group-new", n);
  c.emit(new PObj(LGT, { Description: g.desc, Name: g.name, SID: g.sid }, { raw: g, str: g.name }));
}, { al: "nlg", sum: "create a group" });
def("Remove-LocalGroup", "Name[]@0<!", (c) => {
  need(c);
  for (const g of raws(c, "Name", findG(c), noG(c))) {
    if (g.builtin) {
      c.fail(`Cannot delete the built-in group ${g.name}.`, "InvalidOperation", "InvalidOperation");
      continue;
    }
    if (c.may(g.name)) {
      c.sys.groups.delete(g.name.toLowerCase());
      c.sh.note("group-gone", g.name);
    }
  }
}, { sum: "delete a group" });
def("Get-LocalGroupMember", "Group/Name@0! Member@1", (c) => {
  const g = c.sys.group(str(c.p.Group));
  if (!g) return noG(c)(str(c.p.Group));
  g.members.filter((x) => !c.p.Member || wild(str(c.p.Member)).test(x)).forEach((x) => c.emit(memObj(c, x)));
  c.sh.note("group", g.name);
}, { al: "glgm", sum: "who is in this group?", ex: [["Get-LocalGroupMember Administrators", "The people with full power"]] });
for (const [n, al, add, sum] of [["Add", "algm", true, "put someone into a group"], ["Remove", "rlgm", false, "take someone out of a group"]]) def(n + "-LocalGroupMember", "Group/Name@0! Member[]@1<!", (c) => {
  const g = c.sys.group(str(c.p.Group));
  if (!g) return noG(c)(str(c.p.Group));
  need(c);
  for (const x of c.names("Member", "Name")) {
    const q = str(x).replace(/^.*\\/, "");
    const u = c.sys.user(q);
    if (!u) {
      c.fail(`Principal ${str(x)} was not found.`, "PrincipalNotFound", "ObjectNotFound", str(x), "PrincipalNotFoundException");
      continue;
    }
    const has = g.members.some((y) => y.toLowerCase() === u.name.toLowerCase());
    if (add === has) {
      c.fail(add ? `${str(x)} is already a member of group ${g.name}.` : `Member ${str(x)} was not found in group ${g.name}.`, add ? "MemberExists" : "MemberNotFound", add ? "ResourceExists" : "ObjectNotFound", g.name, add ? "MemberExistsException" : "MemberNotFoundException");
      continue;
    }
    if (c.may(`${g.name} (${str(x)})`)) member_(c, g, u, add);
  }
}, { al, sum });
var evObj = (c, e) => new PObj("System.Diagnostics.Eventing.Reader.EventLogRecord", { TimeCreated: new Date(e.t), Id: e.id, LevelDisplayName: LV[e.lvl], Message: lazy(() => c.sys.text(e)), ProviderName: e.prov, LogName: e.log, Level: e.lvl, RecordId: e.rec, MachineName: c.m.host, UserId: null, TaskDisplayName: e.log === "Security" ? e.kw : null, KeywordsDisplayNames: e.kw ? [e.kw] : [], Properties: Object.values(e.data).map((v) => custom({ Value: v })) }, { raw: e, methods: { toxml: () => xml(c, e) } });
var xml = (c, e) => `<Event xmlns='http://schemas.microsoft.com/win/2004/08/events/event'><System><Provider Name='${e.prov}'/><EventID>${e.id}</EventID><Level>${e.lvl}</Level><TimeCreated SystemTime='${new Date(e.t).toISOString()}'/><EventRecordID>${e.rec}</EventRecordID><Channel>${e.log}</Channel><Computer>${c.m.host}</Computer></System><EventData>${Object.entries(e.data).map(([k, v]) => `<Data Name='${k}'>${v}</Data>`).join("")}</EventData></Event>`;
V["System.Diagnostics.Eventing.Reader.EventLogRecord"] = { group: (o) => o.get("ProviderName"), head: (o) => `   ProviderName: ${o.get("ProviderName")}`, cols: [{ h: "TimeCreated", f: (o) => o.get("TimeCreated") }, "Id", "LevelDisplayName", { h: "Message", f: (o) => str(o.get("Message")).split("\n")[0] }], fl: ["TimeCreated", "ProviderName", "Id", "Message"] };
var LOGS = ["Application", "Security", "Setup", "System", "Microsoft-Windows-PowerShell/Operational", "Microsoft-Windows-TaskScheduler/Operational", "Microsoft-Windows-Windows Defender/Operational"];
var nolog = (n) => err(`There is not an event log on the localhost computer that matches "${n}".`, "NoMatchingLogsFound", "ObjectNotFound", "localhost", "Exception");
var xpath = (q) => {
  const T = [];
  for (const m of String(q).matchAll(/EventID\s*=\s*(\d+)/gi)) T.push(+m[1]);
  const L = +(/Level\s*=\s*(\d)/i.exec(q)?.[1] ?? NaN);
  const tm2 = +(/timediff\([^)]*\)\s*(?:<=|&lt;=)\s*(\d+)/i.exec(q)?.[1] ?? NaN);
  const Dn = [...String(q).matchAll(/Data\[@Name\s*=\s*['"](\w+)['"]\]\s*=\s*['"]([^'"]*)['"]/gi)].map((m) => [m[1], m[2]]);
  return (e, now) => (!T.length || T.includes(e.id)) && (Number.isNaN(L) || e.lvl === L) && (Number.isNaN(tm2) || now - e.t <= tm2) && Dn.every(([k, v]) => str(e.data[k]) === v);
};
def("Get-WinEvent", "LogName[]@0 FilterHashtable FilterXPath MaxEvents:int ListLog[] ProviderName[] Oldest? Path[] FilterXml ComputerName", (c) => {
  const S = c.sys;
  if (c.p.ListLog) {
    const L2 = LOGS.filter((l) => arr(c.p.ListLog).some((q) => wild(str(q)).test(l)));
    if (!L2.length) throw nolog(str(c.p.ListLog));
    for (const l of L2) c.emit(new PObj("LogInfo", { LogMode: "Circular", MaximumSizeInBytes: 20971520, RecordCount: l === "Security" && !c.who.admin ? null : S.events.filter((e) => e.log === l).length, LogName: l, IsEnabled: true }));
    c.sh.note("logs");
    return;
  }
  const F = c.p.FilterHashtable;
  let names = arr(c.p.LogName ?? F?.get("LogName")).map(str);
  let ids = null, lvl = null, from = null, to = null, prov = arr(c.p.ProviderName ?? F?.get("ProviderName")).map(str), data = [];
  if (F) for (const k of F.keys()) {
    const v = F.get(k);
    switch (String(k).toLowerCase()) {
      case "id":
        ids = arr(v).map(Number);
        break;
      case "level":
        lvl = arr(v).map(Number);
        break;
      case "starttime":
        from = +toDate(v);
        break;
      case "endtime":
        to = +toDate(v);
        break;
      case "logname":
      case "providername":
      case "path":
      case "keywords":
        break;
      default:
        data.push([String(k), arr(v).map(str)]);
    }
  }
  if (!names.length) names = prov.length ? LOGS : c.p.Path ? ["Security"] : LOGS.filter((x) => x !== "Security" || c.who.admin);
  names = names.flatMap((n) => {
    const L2 = LOGS.filter((l) => wild(n).test(l));
    if (!L2.length) throw nolog(n);
    return L2;
  });
  if (names.includes("Security") && !c.who.admin && !c.who.groups.some((g) => /Event Log Readers/.test(g))) throw err("Attempted to perform an unauthorized operation.", "System.UnauthorizedAccessException", "NotSpecified", "", "UnauthorizedAccessException");
  const xp = c.p.FilterXPath && str(c.p.FilterXPath) !== "*" ? xpath(str(c.p.FilterXPath)) : null;
  let L = S.events.filter((e) => names.includes(e.log) && (!ids || ids.includes(e.id)) && (!lvl || lvl.includes(e.lvl)) && (from === null || e.t >= from) && (to === null || e.t <= to) && (!prov.length || prov.some((q) => wild(q).test(e.prov))) && (!xp || xp(e, c.m.now())) && data.every(([k, v]) => k.toLowerCase() === "data" ? Object.values(e.data).some((x) => v.includes(str(x))) : Object.entries(e.data).some(([n, x]) => n.toLowerCase() === k.toLowerCase() && v.includes(str(x)))));
  if (!c.p.Oldest) L.reverse();
  if (c.p.MaxEvents !== void 0) L = L.slice(0, c.p.MaxEvents);
  if (!L.length) throw err("No events were found that match the specified selection criteria.", "NoMatchingEventsFound", "ObjectNotFound", "", "Exception");
  L.forEach((e) => c.emit(evObj(c, e)));
  c.sh.note("winevent", names.join(), (ids ?? []).join());
}, { sum: "read the event logs", ex: [["Get-WinEvent -LogName System -MaxEvents 20", "The newest 20"], ["Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}", "Failed sign-ins. Needs administrator rights"]] });
V.LogInfo = { cols: ["LogMode", "MaximumSizeInBytes", "RecordCount", "LogName"] };
def("Get-EventLog", "LogName@0! Newest:int InstanceId:int[] EntryType[] After:datetime Before:datetime Source[] Message List?", (c) => {
  const n = LOGS.slice(0, 4).find((l) => l.toLowerCase() === str(c.p.LogName).toLowerCase());
  if (!n) throw err(`The event log '${str(c.p.LogName)}' on computer '.' does not exist.`, "System.InvalidOperationException", "NotSpecified", "", "InvalidOperationException");
  if (n === "Security" && !c.who.admin) throw err("Requested registry access is not allowed.", "System.Security.SecurityException", "NotSpecified", "", "SecurityException");
  const ty = (e) => e.kw ? e.kw.replace("Audit ", "") + "Audit" : { 1: "Error", 2: "Error", 3: "Warning" }[e.lvl] ?? "Information";
  let L = c.sys.events.filter((e) => e.log === n && (!c.p.InstanceId || arr(c.p.InstanceId).includes(e.id)) && (!c.p.EntryType || arr(c.p.EntryType).some((t) => str(t).toLowerCase() === ty(e).toLowerCase())) && (!c.p.After || e.t > +toDate(c.p.After)) && (!c.p.Before || e.t < +toDate(c.p.Before)) && (!c.p.Source || arr(c.p.Source).some((q) => wild(str(q)).test(e.prov))) && (!c.p.Message || wild(str(c.p.Message)).test(c.sys.text(e)))).reverse();
  if (c.p.Newest) L = L.slice(0, c.p.Newest);
  L.forEach((e) => c.emit(new PObj("EventLogEntry", { Index: e.rec, Time: dfmt(new Date(e.t), "MMM dd HH:mm"), TimeGenerated: new Date(e.t), EntryType: ty(e), Source: e.prov.replace("Microsoft-Windows-", "").slice(0, 24), InstanceId: e.id, EventID: e.id, Message: c.sys.text(e) }, { raw: e })));
  c.sh.note("winevent", n, "");
}, { sum: "the older command for event logs" });
V.EventLogEntry = { cols: ["Index", "Time", "EntryType", "Source", "InstanceID", { h: "Message", f: (o) => str(o.get("Message")).split("\n")[0] }] };
def("Clear-EventLog", "LogName[]@0!", (c) => {
  need(c, "Requested registry access is not allowed.");
  for (const l of arr(c.p.LogName)) {
    const n = LOGS.find((x) => x.toLowerCase() === str(l).toLowerCase());
    if (n && c.may(n)) {
      c.sys.clearLog(n, c.who);
      c.sh.note("log-cleared", n);
    }
  }
}, { sum: "empty an event log. This leaves an event of its own" });
def("Write-EventLog", "LogName@0! Source! EventId:int! Message! EntryType", (c) => {
  c.sys.log(str(c.p.LogName), c.p.EventId, str(c.p.Source), {}, { msg: str(c.p.Message), lvl: { error: 2, warning: 3 }[str(c.p.EntryType ?? "").toLowerCase()] ?? 4 });
});
def("New-EventLog", "LogName@0! Source!", (c) => need(c));
var tm = (g) => new PObj("CimInstance#MSFT_Task" + g.type + "Trigger", { Enabled: true, StartBoundary: g.t ? new Date(g.t).toISOString() : "", Schedule: trigText(g) }, { raw: g, str: "MSFT_Task" + g.type + "Trigger" });
var act = (t) => new PObj("CimInstance#MSFT_TaskExecAction", { Id: "", Arguments: t.args ?? "", Execute: t.exe, WorkingDirectory: "" }, { raw: t, str: "MSFT_TaskExecAction" });
var taskObj = (c, t) => new PObj("CimInstance#Root/Microsoft/Windows/TaskScheduler/MSFT_ScheduledTask", { TaskPath: t.path, TaskName: t.name, State: lazy(() => t.state), Actions: [act(t)], Triggers: t.trig.map(tm), Author: t.author, Description: t.desc, Date: new Date(t.made ?? 0).toISOString().slice(0, 19), Principal: new PObj("CimInstance#MSFT_TaskPrincipal2", { UserId: t.user, RunLevel: t.level, LogonType: t.user === "SYSTEM" ? "ServiceAccount" : "Interactive" }, { str: "MSFT_TaskPrincipal2" }), URI: t.path + t.name }, { raw: t, str: `MSFT_ScheduledTask (TaskName = "${t.name}", TaskPath = "${t.path}")` });
V["CimInstance#Root/Microsoft/Windows/TaskScheduler/MSFT_ScheduledTask"] = { group: (o) => o.get("TaskPath"), head: () => "", cols: ["TaskPath", "TaskName", "State"], all: (L, w) => "\n" + table(L, [{ h: "TaskPath", f: (o) => o.get("TaskPath") }, { h: "TaskName", f: (o) => o.get("TaskName") }, { h: "State", f: (o) => o.get("State") }], w) + "\n\n" };
var findT = (c) => (q) => c.sys.tasks.filter((t) => (c.who.admin || !t.hidden) && wild(q.replace(/^\\/, "")).test(t.name) && (!c.p.TaskPath || wild(str(c.p.TaskPath)).test(t.path)));
var noT = () => (q) => {
  throw err(`No MSFT_ScheduledTask objects found with property 'TaskName' equal to '${q}'.  Verify the value of the property and retry.`, "CmdletizationQuery_NotFound_TaskName", "ObjectNotFound", q, "CimJobException");
};
var tasksOf = (c) => c.p.TaskName === void 0 && !c.input.length ? findT(c)("*") : raws(c, "TaskName", findT(c), noT(c));
def("Get-ScheduledTask", "TaskName[]@0 TaskPath[]@1", (c) => {
  tasksOf(c).sort((a, b) => a.path + a.name < b.path + b.name ? -1 : 1).forEach((t) => c.emit(taskObj(c, t)));
  c.sh.note("schtasks", c.p.TaskName ? str(c.p.TaskName) : "all");
}, { sum: "list the scheduled tasks", ex: [["Get-ScheduledTask", ""], ["(Get-ScheduledTask 'Tidebrowser Update').Actions", "What the task runs"]] });
def("Get-ScheduledTaskInfo", "TaskName[]@0 TaskPath", (c) => {
  for (const t of tasksOf(c)) c.emit(custom({ LastRunTime: dv(t.last), LastTaskResult: t.res, NextRunTime: dv(c.sys.nextRun(t)), NumberOfMissedRuns: 0, TaskName: t.name, TaskPath: t.path, PSComputerName: null }));
}, { sum: "when did it run, and with which result?" });
def("Export-ScheduledTask", "TaskName@0 TaskPath", (c) => {
  for (const t of tasksOf(c)) c.emit(`<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Author>${t.author}</Author>
    <URI>${t.path + t.name}</URI>
  </RegistrationInfo>
  <Triggers>${t.trig.map(trigText).join("; ")}</Triggers>
  <Principals>
    <UserId>${t.user}</UserId>
    <RunLevel>${t.level}</RunLevel>
  </Principals>
  <Actions>
    <Exec>
      <Command>${t.exe}</Command>
      <Arguments>${t.args ?? ""}</Arguments>
    </Exec>
  </Actions>
</Task>`);
  c.sh.note("task-xml");
});
def("New-ScheduledTaskAction", "Execute@0! Argument@1 WorkingDirectory", (c) => c.emit(act({ exe: str(c.p.Execute), args: str(c.p.Argument ?? "") })), { sum: "part 1 of a task: what to run" });
var DAY = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
def("New-ScheduledTaskTrigger", "Once? Daily? Weekly? AtStartup? AtLogOn? At DaysOfWeek[] DaysInterval:int WeeksInterval:int User RepetitionInterval", (c) => {
  const at = c.p.At !== void 0 ? toDate(c.p.At) : null;
  const ms = at ? (at.getUTCHours() * 60 + at.getUTCMinutes()) * 6e4 : 0;
  const rep = c.p.RepetitionInterval instanceof TS ? c.p.RepetitionInterval.ms : void 0;
  const g = c.p.Daily ? { type: "Daily", at: ms, every: c.p.DaysInterval } : c.p.Weekly ? { type: "Weekly", at: ms, days: arr(c.p.DaysOfWeek).map((d) => DAY.indexOf(str(d).toLowerCase())) } : c.p.AtStartup ? { type: "AtStartup" } : c.p.AtLogOn ? { type: "AtLogOn" } : { type: "Once", t: at ? +at : c.m.now(), rep };
  if ((c.p.Daily || c.p.Weekly || c.p.Once) && !at) throw err("Cannot process command because of one or more missing mandatory parameters: At.", "MissingMandatoryParameter", "InvalidArgument", "", "ParameterBindingException");
  c.emit(tm(g));
}, { sum: "part 2 of a task: when to run" });
def("New-ScheduledTaskPrincipal", "UserId@0! LogonType RunLevel", (c) => c.emit(custom({ UserId: str(c.p.UserId), RunLevel: str(c.p.RunLevel ?? "Limited"), LogonType: str(c.p.LogonType ?? "Interactive") })), { sum: "part 3 of a task: as which account" });
def("New-ScheduledTaskSettingsSet", "Hidden? AllowStartIfOnBatteries? StartWhenAvailable?", (c) => c.emit(custom({ Hidden: !!c.p.Hidden, StartWhenAvailable: !!c.p.StartWhenAvailable })));
def("Register-ScheduledTask", "TaskName@0! Action[] Trigger[] User Principal Settings Description RunLevel TaskPath Force? Password InputObject", (c) => {
  const n = str(c.p.TaskName);
  if (c.sys.task(n) && !c.p.Force) throw err("Cannot create a file when that file already exists.", "HRESULT 0x800700b7", "ResourceExists", `PS_ScheduledTask:Root/Microsoft/...S_ScheduledTask`, "CimException");
  if (!c.p.Action) throw err("The task XML is missing a required element or attribute.", "HRESULT 0x80041319", "NotSpecified", "", "CimException");
  const who = str(c.p.User ?? (c.p.Principal ? member(c.p.Principal, "UserId") : c.who.name)).replace(/^NT AUTHORITY\\/i, "");
  const lvl = str(c.p.RunLevel ?? (c.p.Principal ? member(c.p.Principal, "RunLevel") : "Limited"));
  const trig = arr(c.p.Trigger).map((t2) => t2.raw);
  if (!c.who.admin && (/^system$/i.test(who) || /highest/i.test(lvl) || trig.some((g) => /At/.test(g.type)))) cim(c);
  if (c.sys.task(n)) c.sys.tasks.splice(c.sys.tasks.indexOf(c.sys.task(n)), 1);
  const a = arr(c.p.Action)[0].raw;
  const t = c.sys.addTask({ name: n, path: str(c.p.TaskPath ?? "\\"), exe: a.exe, args: a.args, trig, user: /^system$/i.test(who) ? "SYSTEM" : who, level: /highest/i.test(lvl) ? "Highest" : "Limited", desc: str(c.p.Description ?? ""), hidden: c.p.Settings ? truthy(member(c.p.Settings, "Hidden")) : false }, c.who);
  c.emit(taskObj(c, t));
}, { sum: "save a task with its action and trigger", ex: [["$a = New-ScheduledTaskAction -Execute powershell -Argument '-File C:\\Scripts\\backup.ps1'\n    PS C:\\> $t = New-ScheduledTaskTrigger -Daily -At 6pm\n    PS C:\\> Register-ScheduledTask Backup -Action $a -Trigger $t", "Every evening at six"]] });
for (const [n, f, sum] of [["Unregister", async (c, t) => {
  if (c.p.Confirm === void 0 && !await yes(c, `Are you sure you want to perform this action?
Performing operation 'Delete' on Target '${t.path + t.name}'.`)) return;
  c.sys.delTask(t, c.who);
}, "delete a task"], ["Disable", (c, t) => {
  t.state = "Disabled";
  c.sh.note("task-off", t.name);
  c.emit(taskObj(c, t));
}, "keep a task, but never run it"], ["Enable", (c, t) => {
  t.state = "Ready";
  c.sh.note("task-on", t.name);
  c.emit(taskObj(c, t));
}, "let a task run again"], ["Start", async (c, t) => {
  await c.sys.runTask(t);
}, "run a task now"], ["Stop", () => {
}, "end a running task"]]) def(n + "-ScheduledTask", "TaskName[]@0< TaskPath InputObject", async (c) => {
  for (const t of tasksOf(c)) {
    if (!c.who.admin && t.user.toLowerCase() !== c.who.name.toLowerCase()) cim(c);
    if (n === "Start" && t.state === "Disabled") throw err("The task is disabled.", "HRESULT 0x80041326", "NotSpecified", t.name, "CimException");
    if (c.may(t.path + t.name)) await f(c, t);
  }
}, { sum });
var ifN = (c, p = "InterfaceAlias") => c.sys.net.ifs.filter((i) => (c.p[p] === void 0 || arr(c.p[p]).some((q) => wild(str(q)).test(i.name))) && (c.p.InterfaceIndex === void 0 || arr(c.p.InterfaceIndex).includes(i.idx)));
def("Get-NetIPAddress", "IPAddress[]@0 InterfaceAlias[] InterfaceIndex:int[] AddressFamily", (c) => {
  const L = ifN(c).filter((i) => i.ip && i.up).map((i) => ({ IPAddress: i.ip, InterfaceIndex: i.idx, InterfaceAlias: i.name, AddressFamily: "IPv4", Type: "Unicast", PrefixLength: i.plen, PrefixOrigin: i.dhcp ? "Dhcp" : "Manual", SuffixOrigin: i.dhcp ? "Dhcp" : "Manual", AddressState: "Preferred" }));
  if (!c.p.InterfaceAlias && !c.p.InterfaceIndex) L.push({ IPAddress: "127.0.0.1", InterfaceIndex: 1, InterfaceAlias: "Loopback Pseudo-Interface 1", AddressFamily: "IPv4", Type: "Unicast", PrefixLength: 8, PrefixOrigin: "WellKnown", SuffixOrigin: "WellKnown", AddressState: "Preferred" });
  if (!/v6/i.test(str(c.p.AddressFamily ?? ""))) L.filter((x) => !c.p.IPAddress || arr(c.p.IPAddress).some((q) => wild(str(q)).test(x.IPAddress))).forEach((x) => c.emit(custom(x)));
  c.sh.note("netip");
}, { sum: "the addresses of this computer" });
def("Get-NetIPConfiguration", "InterfaceAlias[]@0 All? Detailed?", (c) => {
  for (const i of ifN(c).filter((x) => x.up || c.p.All)) c.emit(custom({ InterfaceAlias: i.name, InterfaceIndex: i.idx, InterfaceDescription: i.desc, NetProfileName: "harbourline.lab", IPv4Address: i.ip, IPv4DefaultGateway: i.gw, DNSServer: (i.dns ?? []).join(", ") }));
  c.sh.note("netip");
}, { al: "gip", sum: "address, gateway and DNS server in one view" });
def("Get-NetAdapter", "Name[]@0 Physical?", (c) => {
  for (const i of ifN(c, "Name")) c.emit(new PObj("NetAdapter", { Name: i.name, InterfaceDescription: i.desc, ifIndex: i.idx, Status: i.off ? "Disabled" : i.up ? "Up" : "Disconnected", MacAddress: i.mac, LinkSpeed: i.up ? i.speed : "0 bps" }, { raw: i }));
}, { sum: "list the network adapters" });
V.NetAdapter = { cols: ["Name", "InterfaceDescription", "ifIndex", "Status", "MacAddress", "LinkSpeed"] };
for (const [n, off] of [["Disable", true], ["Enable", false]]) def(n + "-NetAdapter", "Name[]@0!", async (c) => {
  cim(c);
  for (const i of ifN(c, "Name")) {
    if (!c.may(i.name)) continue;
    if (off && c.p.Confirm === void 0 && !await yes(c, `Are you sure you want to perform this action?
${n}-NetAdapter '${i.name}'`)) continue;
    i.off = off;
    i.up = !off && !/Wi/.test(i.name);
    c.sh.note("adapter", `${i.name}=${off ? "off" : "on"}`);
  }
});
var connObj = (c, x) => new PObj("NetTCPConnection", { LocalAddress: x.laddr, LocalPort: x.lport, RemoteAddress: x.raddr, RemotePort: x.rport, State: x.state, AppliedSetting: x.state === "Listen" ? "" : "Internet", OwningProcess: x.pid, CreationTime: new Date(c.m.login) }, { raw: x });
V.NetTCPConnection = { cols: ["LocalAddress", { h: "LocalPort", f: (o) => String(o.get("LocalPort")) }, "RemoteAddress", { h: "RemotePort", f: (o) => String(o.get("RemotePort")) }, "State", "AppliedSetting", "OwningProcess"] };
def("Get-NetTCPConnection", "LocalAddress[]@0 LocalPort:int[] RemoteAddress[] RemotePort:int[] State[] OwningProcess:int[]", (c) => {
  const L = c.sys.net.conns.filter((x) => (!c.p.LocalPort || arr(c.p.LocalPort).includes(x.lport)) && (!c.p.RemotePort || arr(c.p.RemotePort).includes(x.rport)) && (!c.p.State || arr(c.p.State).some((s) => str(s).toLowerCase() === x.state.toLowerCase())) && (!c.p.OwningProcess || arr(c.p.OwningProcess).includes(x.pid)) && (!c.p.RemoteAddress || arr(c.p.RemoteAddress).map(str).includes(x.raddr)) && (!c.p.LocalAddress || arr(c.p.LocalAddress).map(str).includes(x.laddr)));
  if (!L.length) throw err(`No matching MSFT_NetTCPConnection objects found by CIM query for instances of the ROOT/StandardCimv2/MSFT_NetTCPConnection class on the CIM server. Verify query parameters and retry.`, "CmdletizationQuery_NotFound", "ObjectNotFound", "MSFT_NetTCPConnection", "CimJobException");
  L.forEach((x) => c.emit(connObj(c, x)));
  c.sh.note("netstat", "ps");
}, { sum: "connections and listening ports, with the process", ex: [["Get-NetTCPConnection -State Listen", "Which ports wait for visitors?"], ["Get-Process -Id (Get-NetTCPConnection -LocalPort 445).OwningProcess", "Which program is behind a port?"]] });
def("Get-NetUDPEndpoint", "LocalPort:int[]", (c) => c.emit(custom({ LocalAddress: "0.0.0.0", LocalPort: 5353, OwningProcess: 1236 })));
def("Get-NetRoute", "DestinationPrefix[]@0", (c) => {
  const i = c.sys.net.ifs[0];
  for (const [d, h, m] of [["0.0.0.0/0", i.gw, 25], ["10.20.4.0/24", "0.0.0.0", 256], ["127.0.0.0/8", "0.0.0.0", 256]]) if (!c.p.DestinationPrefix || arr(c.p.DestinationPrefix).some((q) => wild(str(q)).test(d))) c.emit(custom({ ifIndex: d.startsWith("127") ? 1 : i.idx, DestinationPrefix: d, NextHop: h, RouteMetric: m }));
}, { sum: "the routing table" });
def("Get-NetNeighbor", "IPAddress[]@0", (c) => c.sys.net.arp.forEach(([a, b]) => c.emit(custom({ ifIndex: 5, IPAddress: a, LinkLayerAddress: b.toUpperCase(), State: "Reachable" }))), { sum: "the neighbours: IP address and hardware address" });
def("Get-DnsClientServerAddress", "InterfaceAlias[]@0 InterfaceIndex:int[] AddressFamily", (c) => ifN(c).forEach((i) => c.emit(new PObj("DnsServer", { InterfaceAlias: i.name, InterfaceIndex: i.idx, AddressFamily: "IPv4", ServerAddresses: i.dns ?? [] }))), { sum: "which DNS server does each adapter ask?" });
V.DnsServer = { cols: ["InterfaceAlias", "InterfaceIndex", "AddressFamily", "ServerAddresses"] };
def("Set-DnsClientServerAddress", "InterfaceAlias[]@0 InterfaceIndex:int[] ServerAddresses[] ResetServerAddresses?", (c) => {
  cim(c);
  const L = ifN(c);
  if (!L.length) throw err("No matching MSFT_DNSClientServerAddress objects found.", "CmdletizationQuery_NotFound_InterfaceAlias", "ObjectNotFound", "", "CimJobException");
  for (const i of L) {
    i.dns = c.p.ResetServerAddresses ? [c.sys.gooddns ?? "10.20.4.2"] : arr(c.p.ServerAddresses).flatMap((x) => str(x).split(/,\s*/));
    c.sh.note("dns-set", i.dns.join());
  }
}, { sum: "choose the DNS server" });
def("Clear-DnsClientCache", "", (c) => {
  c.sys.net.cache = [];
  c.sh.note("flushdns");
}, { sum: "forget the remembered names" });
def("Get-DnsClientCache", "Entry[]@0", (c) => c.sys.net.cache.forEach((x) => c.emit(custom({ Entry: x.n, RecordName: x.n, RecordType: "A", Data: x.a }))));
def("Resolve-DnsName", "Name@0<! Type Server", (c) => {
  const n = str(c.p.Name ?? c.input[0]);
  if (c.sys.dnsOk && !c.sys.dnsOk() && str(c.p.Server ?? "") !== c.sys.gooddns) throw err(`${n} : This operation returned because the timeout period expired`, "ERROR_TIMEOUT", "OperationTimeout", n, "Win32Exception");
  const N = c.sys.net.dns;
  const k = N[n.toLowerCase()] ? n : n + ".harbourline.lab";
  const a = N[k.toLowerCase()];
  if (!a) throw err(`${n} : DNS name does not exist`, "DNS_ERROR_RCODE_NAME_ERROR", "ResourceUnavailable", n, "Win32Exception");
  c.emit(new PObj("DnsRecord", { Name: k, Type: "A", TTL: 3600, Section: "Answer", IPAddress: a }));
  c.sh.note("dns", n);
}, { sum: "turn a name into an address" });
V.DnsRecord = { cols: ["Name", "Type", "TTL", "Section", "IPAddress"] };
def("Test-Connection", "ComputerName/IPAddress[]@0<! Count:int Quiet? Delay:int", async (c) => {
  let ok = true;
  for (const h of c.names("ComputerName")) {
    const ip = c.sys.resolve(str(h));
    const up_ = ip && (/^127/.test(ip) || ip === c.sys.net.ifs[0].ip || c.sys.net.hosts[ip]);
    c.sh.note("ping", str(h));
    if (!up_) {
      ok = false;
      if (!c.p.Quiet) c.fail(`Testing connection to computer '${str(h)}' failed: ${ip ? "Error due to lack of resources" : "No such host is known"}`, "TestConnectionException", "ResourceUnavailable", str(h), "PingException");
      continue;
    }
    if (!c.p.Quiet) for (let i = 0; i < (c.p.Count ?? 4); i++) {
      if (i) await c.wait(200);
      c.emit(new PObj("Ping", { Source: c.m.host, Destination: str(h), IPV4Address: ip, IPV6Address: null, Bytes: 32, "Time(ms)": c.sys.net.hosts[ip]?.far ? 21 + i : 1 }));
    }
  }
  if (c.p.Quiet) c.emit(ok);
}, { sum: "ping, as objects", ex: [["Test-Connection files01 -Quiet", "Only True or False"]] });
V.Ping = { cols: ["Source", "Destination", "IPV4Address", "IPV6Address", "Bytes", "Time(ms)"] };
def("Test-NetConnection", "ComputerName/RemoteAddress@0< Port/RemotePort:int CommonTCPPort@1 InformationLevel TraceRoute?", async (c) => {
  const h = str(c.p.ComputerName ?? c.input[0] ?? "example.com");
  const port = c.p.Port ?? { http: 80, rdp: 3389, smb: 445, winrm: 5985 }[str(c.p.CommonTCPPort ?? "").toLowerCase()];
  const ip = c.sys.resolve(h);
  await c.wait(250);
  if (!ip) {
    c.sh.write(`WARNING: Name resolution of ${h} failed
`);
    c.emit(custom({ ComputerName: h, RemoteAddress: null, InterfaceAlias: "", SourceAddress: null, PingSucceeded: false }));
    return;
  }
  const o = { ComputerName: h, RemoteAddress: ip };
  const i = c.sys.net.ifs[0];
  const ping = !!c.sys.net.hosts[ip] || /^127/.test(ip) || ip === i.ip;
  if (port) {
    const ok = c.sys.portOpen(ip, port) && !c.sys.blockedOut(ip, port);
    if (!ok) c.sh.write(`WARNING: TCP connect to (${ip} : ${port}) failed
`);
    Object.assign(o, { RemotePort: port, InterfaceAlias: i.name, SourceAddress: i.ip }, ok ? {} : { PingSucceeded: ping, "PingReplyDetails (RTT)": "1 ms" }, { TcpTestSucceeded: ok });
  } else Object.assign(o, { InterfaceAlias: i.name, SourceAddress: i.ip, PingSucceeded: ping, "PingReplyDetails (RTT)": c.sys.net.hosts[ip]?.far ? "21 ms" : "1 ms" });
  if (/quiet/i.test(str(c.p.InformationLevel ?? ""))) c.emit(port ? o.TcpTestSucceeded : ping);
  else c.emit(custom(o));
  c.sh.note("tnc", h, port ?? 0);
}, { al: "tnc", sum: "can I reach this computer, and this port?", ex: [["Test-NetConnection files01 -Port 445", "Is file sharing reachable?"]] });
var web = async (c) => {
  const u = str(c.p.Uri);
  const U = /^\w+:/.test(u) ? u : "http://" + u;
  const r = await c.m.web(U, c.sh).catch((e) => {
    throw err(e.message, /404/.test(e.message) ? "WebCmdletWebResponseException" : "WebCmdletWebResponseException", "InvalidOperation", "(System.Net.HttpWebRequest:HttpWebRequest)", "WebException");
  });
  c.sh.note("web", U);
  if (c.p.OutFile) {
    const p = c.sh.fs(str(c.p.OutFile));
    const n = c.vfs.write(p, r.body, c.who);
    if (n) n.ads = {};
    c.sh.note("wrote", p);
    return null;
  }
  return r.body;
};
def("Invoke-WebRequest", "Uri@0! OutFile UseBasicParsing? Method Headers Body", async (c) => {
  const b = await web(c);
  if (b !== null) c.emit(new PObj("BasicHtmlWebResponseObject", { StatusCode: 200, StatusDescription: "OK", Content: b, RawContentLength: b.length, Headers: new HTable([["Server", "nginx"], ["Content-Length", b.length]]) }));
}, { al: "iwr wget curl", sum: "fetch a web page or file" });
def("Invoke-RestMethod", "Uri@0! OutFile Method Headers Body", async (c) => {
  const b = await web(c);
  if (b === null) return;
  try {
    const { fromJ } = await import("./base.BCFDAM5Q.js");
    c.emit(fromJ(JSON.parse(b)));
  } catch {
    c.emit(b);
  }
}, { al: "irm", sum: "fetch data from a web service" });
def("Get-NetConnectionProfile", "InterfaceAlias[]", (c) => c.emit(custom({ Name: "harbourline.lab", InterfaceAlias: "Ethernet", InterfaceIndex: 5, NetworkCategory: c.sys.net.cat ?? "Private", IPv4Connectivity: "Internet" })));
def("Set-NetConnectionProfile", "InterfaceAlias[] NetworkCategory!", (c) => {
  cim(c);
  c.sys.net.cat = str(c.p.NetworkCategory);
  c.sh.note("netcat", c.sys.net.cat);
});
def("Get-NetFirewallProfile", "Name/Profile[]@0 All?", (c) => {
  for (const [k, v] of Object.entries(c.sys.fw.profiles)) if (!c.p.Name || arr(c.p.Name).some((q) => wild(str(q)).test(k))) c.emit(new PObj("FwProfile", { Name: k, Enabled: v, DefaultInboundAction: "NotConfigured", DefaultOutboundAction: "NotConfigured", LogAllowed: false, LogBlocked: false, LogFileName: "%systemroot%\\system32\\LogFiles\\Firewall\\pfirewall.log" }, { raw: k }));
  c.sh.note("fw-profiles");
}, { sum: "is the firewall on?" });
V.FwProfile = { list: ["Name", "Enabled", "DefaultInboundAction", "DefaultOutboundAction", "LogAllowed", "LogBlocked"] };
def("Set-NetFirewallProfile", "Name/Profile[]@0 Enabled All? DefaultInboundAction DefaultOutboundAction LogBlocked LogAllowed", (c) => {
  cim(c);
  for (const k of Object.keys(c.sys.fw.profiles)) if (c.p.All || !c.p.Name && !c.input.length || c.input.some((x) => x?.raw === k) || arr(c.p.Name).some((q) => str(q).split(",").some((z) => z.trim().toLowerCase() === k.toLowerCase()))) {
    if (c.p.Enabled !== void 0) c.sys.fw.profiles[k] = c.p.Enabled === true || /^true$/i.test(str(c.p.Enabled));
  }
  c.sh.note("fw-profile");
}, { sum: "switch the firewall on or off" });
var ruleObj = (c, r) => new PObj("FwRule", { Name: r.name, DisplayName: r.disp, Description: r.desc ?? "", DisplayGroup: r.group, Group: r.group, Enabled: lazy(() => r.on ? "True" : "False"), Profile: r.profile, Platform: "{}", Direction: r.dir, Action: r.act, EdgeTraversalPolicy: "Block", PrimaryStatus: "OK", Status: "The rule was parsed successfully from the store. (65536)" }, { raw: r });
V.FwRule = { list: ["Name", "DisplayName", "Description", "DisplayGroup", "Enabled", "Profile", "Direction", "Action"] };
var noR = (c) => (q) => c.fail(`No MSFT_NetFirewallRule objects found with property 'DisplayName' equal to '${q}'.  Verify the value of the property and retry.`, "CmdletizationQuery_NotFound_DisplayName", "ObjectNotFound", q, "CimJobException");
var rulesOf = (c) => {
  const R = c.sys.fw.rules;
  let L;
  if (c.p.DisplayName !== void 0) L = raws(c, "DisplayName", (q) => R.filter((r) => wild(q).test(r.disp)), noR(c));
  else if (c.p.Name !== void 0) L = raws(c, "Name", (q) => R.filter((r) => wild(q).test(r.name)), noR(c));
  else if (c.p.DisplayGroup !== void 0) L = R.filter((r) => arr(c.p.DisplayGroup).some((q) => wild(str(q)).test(r.group)));
  else if (c.input.length) L = c.input.map((x) => x?.raw).filter(Boolean);
  else L = [...R];
  return L;
};
def("Get-NetFirewallRule", "Name[]@0 DisplayName[] DisplayGroup[] Enabled Direction Action All?", (c) => {
  rulesOf(c).filter((r) => (c.p.Enabled === void 0 || /^true$/i.test(str(c.p.Enabled)) === r.on) && (!c.p.Direction || str(c.p.Direction).toLowerCase() === r.dir.toLowerCase()) && (!c.p.Action || str(c.p.Action).toLowerCase() === r.act.toLowerCase())).forEach((r) => c.emit(ruleObj(c, r)));
  c.sh.note("fw-rules");
}, { sum: "list the firewall rules", ex: [["Get-NetFirewallRule -Enabled True -Direction Inbound | Format-Table DisplayName, Action", ""]] });
def("Get-NetFirewallPortFilter", "AssociatedNetFirewallRule", (c) => {
  for (const r of c.input.length ? c.input.map((x) => x?.raw) : arr(c.p.AssociatedNetFirewallRule).map((x) => x.raw)) if (r) c.emit(custom({ Protocol: r.proto, LocalPort: r.lport, RemotePort: r.rport, IcmpType: "Any", DynamicTarget: "Any" }));
}, { sum: "which port belongs to this rule?" });
def("Get-NetFirewallApplicationFilter", "AssociatedNetFirewallRule", (c) => {
  for (const x of c.input) if (x?.raw) c.emit(custom({ Program: x.raw.prog, Package: null }));
});
def("Get-NetFirewallAddressFilter", "AssociatedNetFirewallRule", (c) => {
  for (const x of c.input) if (x?.raw) c.emit(custom({ LocalAddress: "Any", RemoteAddress: x.raw.raddr }));
});
var cap = (v, L) => L.find((x) => x.toLowerCase() === str(v).toLowerCase()) ?? L[0];
def("New-NetFirewallRule", "DisplayName! Name Description Direction Action Protocol LocalPort[] RemotePort[] RemoteAddress[] Program Profile Enabled Group", (c) => {
  cim(c);
  if ((c.p.LocalPort || c.p.RemotePort) && !c.p.Protocol) throw err("The port is invalid when the protocol is Any. Specify a protocol, for example TCP.", "HRESULT 0x80070057", "InvalidArgument", "MSFT_NetFirewallRule", "CimException");
  const r = { name: str(c.p.Name ?? "{" + (c.sys.rec * 7919).toString(16).padStart(8, "0") + "-51aa-4c0e-9d11-0b7e1f2a6c10}"), disp: str(c.p.DisplayName), desc: str(c.p.Description ?? ""), dir: cap(c.p.Direction ?? "Inbound", ["Inbound", "Outbound"]), act: cap(c.p.Action ?? "Allow", ["Allow", "Block"]), on: !/^false$/i.test(str(c.p.Enabled ?? "True")), proto: str(c.p.Protocol ?? "Any").toUpperCase(), lport: arr(c.p.LocalPort).map(str).join(",") || "Any", rport: arr(c.p.RemotePort).map(str).join(",") || "Any", raddr: arr(c.p.RemoteAddress).map(str).join(",") || "Any", prog: str(c.p.Program ?? "Any"), group: str(c.p.Group ?? ""), profile: str(c.p.Profile ?? "Any") };
  c.sys.fw.rules.push(r);
  c.sh.note("fw-rule", r.disp);
  c.emit(ruleObj(c, r));
}, { sum: "add a firewall rule", ex: [["New-NetFirewallRule -DisplayName 'Block Telnet' -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block", ""]] });
for (const [n, f, sum] of [["Remove", (c, r) => {
  c.sys.fw.rules.splice(c.sys.fw.rules.indexOf(r), 1);
  c.sh.note("fw-gone", r.disp);
}, "delete a rule"], ["Enable", (c, r) => {
  r.on = true;
  c.sh.note("fw-on", r.disp);
}, "switch a rule on"], ["Disable", (c, r) => {
  r.on = false;
  c.sh.note("fw-off", r.disp);
}, "switch a rule off"]]) def(n + "-NetFirewallRule", "Name[]@0 DisplayName[] DisplayGroup[] InputObject", (c) => {
  cim(c);
  for (const r of rulesOf(c)) if (c.may(r.disp)) f(c, r);
}, { sum });
def("Set-NetFirewallRule", "Name[]@0 DisplayName[] Enabled Action Direction Profile RemoteAddress[] LocalPort[]", (c) => {
  cim(c);
  for (const r of rulesOf(c)) {
    if (c.p.Enabled !== void 0) r.on = /^true$/i.test(str(c.p.Enabled));
    if (c.p.Action) r.act = cap(c.p.Action, ["Allow", "Block"]);
    if (c.p.Profile) r.profile = str(c.p.Profile);
    if (c.p.RemoteAddress) r.raddr = arr(c.p.RemoteAddress).map(str).join(",");
    if (c.p.LocalPort) r.lport = arr(c.p.LocalPort).map(str).join(",");
    c.sh.note("fw-rule", r.disp);
  }
}, { sum: "change a rule" });
var shObj = (s) => new PObj("SmbShare", { Name: s.name, ScopeName: "*", Path: s.path, Description: s.desc, EncryptData: !!s.enc }, { raw: s, str: s.name });
V.SmbShare = { cols: ["Name", "ScopeName", "Path", "Description"] };
var findSh = (c) => (q) => c.sys.shares.filter((s) => wild(q).test(s.name));
var noSh = (c) => (q) => c.fail(`No MSFT_SMBShare objects found with property 'Name' equal to '${q}'.  Verify the value of the property and retry.`, "CmdletizationQuery_NotFound_Name", "ObjectNotFound", q, "CimJobException");
var accO = (c, s, x) => new PObj("SmbAccess", { Name: s.name, ScopeName: "*", AccountName: x[0], AccessControlType: x[1], AccessRight: x[2] });
V.SmbAccess = { cols: ["Name", "ScopeName", "AccountName", "AccessControlType", "AccessRight"] };
def("Get-SmbShare", "Name[]@0< Special:bool", (c) => {
  (c.p.Name === void 0 && !c.input.length ? [...c.sys.shares].sort((a, b) => a.name < b.name ? -1 : 1) : raws(c, "Name", findSh(c), noSh(c))).forEach((s) => c.emit(shObj(s)));
  c.sh.note("shares");
}, { sum: "which folders does this computer share?" });
def("New-SmbShare", "Name@0! Path@1! Description FullAccess[] ChangeAccess[] ReadAccess[] NoAccess[] Temporary?", (c) => {
  cim(c);
  if (c.sys.shares.some((s2) => s2.name.toLowerCase() === str(c.p.Name).toLowerCase())) throw err("The name has already been shared.", "Windows System Error 2118", "NotSpecified", "MSFT_SMBShare", "CimException");
  if (c.vfs.tryGet(c.sh.fs(str(c.p.Path)))?.t !== "d") throw err("The system cannot find the file specified.", "Windows System Error 2", "ObjectNotFound", "MSFT_SMBShare", "CimException");
  const acl = [];
  for (const [k, r] of [["FullAccess", "Full"], ["ChangeAccess", "Change"], ["ReadAccess", "Read"]]) for (const w of arr(c.p[k])) {
    const p = c.m.principal(str(w));
    if (!p) throw err("No mapping between account names and security IDs was done.", "Windows System Error 1332", "NotSpecified", "MSFT_SMBShare", "CimException");
    acl.push([p, "Allow", r]);
  }
  for (const w of arr(c.p.NoAccess)) acl.push([c.m.principal(str(w)) ?? str(w), "Deny", "Full"]);
  const s = { name: str(c.p.Name), path: toWin(c.sh.fs(str(c.p.Path))), desc: str(c.p.Description ?? ""), acl: acl.length ? acl : [["Everyone", "Allow", "Read"]] };
  c.sys.shares.push(s);
  c.sh.note("share-new", s.name);
  c.emit(shObj(s));
}, { sum: "share a folder" });
def("Remove-SmbShare", "Name[]@0<! Force?", async (c) => {
  cim(c);
  for (const s of raws(c, "Name", findSh(c), noSh(c))) {
    if (!c.may(s.name)) continue;
    if (!c.p.Force && c.p.Confirm === void 0 && !await yes(c, `Are you sure you want to perform this action?
Performing operation 'Remove-Share' on Target '*,${s.name}'.`)) continue;
    c.sys.shares.splice(c.sys.shares.indexOf(s), 1);
    c.sh.note("share-gone", s.name);
  }
}, { sum: "stop sharing a folder. The files stay" });
def("Get-SmbShareAccess", "Name[]@0<!", (c) => {
  for (const s of raws(c, "Name", findSh(c), noSh(c))) s.acl.forEach((x) => c.emit(accO(c, s, x)));
  c.sh.note("share-acl");
}, { sum: "who may use this share?" });
def("Grant-SmbShareAccess", "Name@0! AccountName[]! AccessRight! Force?", (c) => {
  cim(c);
  for (const s of raws(c, "Name", findSh(c), noSh(c))) {
    for (const w of arr(c.p.AccountName)) {
      const p = c.m.principal(str(w));
      if (!p) throw err("No mapping between account names and security IDs was done.", "Windows System Error 1332", "NotSpecified", "MSFT_SMBShare", "CimException");
      s.acl = s.acl.filter((x) => x[0] !== p || x[1] === "Deny");
      s.acl.push([p, "Allow", cap(c.p.AccessRight, ["Read", "Change", "Full"])]);
    }
    s.acl.forEach((x) => c.emit(accO(c, s, x)));
    c.sh.note("share-access", s.name);
  }
}, { sum: "let someone use a share" });
for (const [n, d] of [["Revoke", 0], ["Block", 1], ["Unblock", 2]]) def(n + "-SmbShareAccess", "Name@0! AccountName[]! Force?", (c) => {
  cim(c);
  for (const s of raws(c, "Name", findSh(c), noSh(c))) {
    for (const w of arr(c.p.AccountName)) {
      const p = c.m.principal(str(w)) ?? str(w);
      s.acl = s.acl.filter((x) => x[0] !== p || (d === 0 ? x[1] === "Deny" : d === 2 ? x[1] !== "Deny" : true));
      if (d === 1) s.acl.push([p, "Deny", "Full"]);
    }
    s.acl.forEach((x) => c.emit(accO(c, s, x)));
    c.sh.note("share-access", s.name);
  }
});
def("Get-SmbSession", "", (c) => {
  cim(c);
  (c.sys.sessions ?? []).forEach((x) => c.emit(custom(x)));
});
def("Get-SmbMapping", "", (c) => c.emit(custom({ Status: "OK", "Local Path": "S:", "Remote Path": "\\\\files01\\share" })));
def("Get-SmbServerConfiguration", "", (c) => {
  cim(c);
  c.emit(new PObj("SmbCfg", { EnableSMB1Protocol: !!c.sys.smb1, EnableSMB2Protocol: true, RequireSecuritySignature: !!c.sys.smbsign, EnableSecuritySignature: true, EncryptData: false, AutoShareWorkstation: true }));
});
V.SmbCfg = { list: null };
def("Set-SmbServerConfiguration", "EnableSMB1Protocol:bool RequireSecuritySignature:bool EncryptData:bool Force?", (c) => {
  cim(c);
  if (c.p.EnableSMB1Protocol !== void 0) c.sys.smb1 = truthy(c.p.EnableSMB1Protocol);
  if (c.p.RequireSecuritySignature !== void 0) c.sys.smbsign = truthy(c.p.RequireSecuritySignature);
  c.sh.note("smbcfg");
});
def("Get-MpComputerStatus", "", (c) => {
  const d = c.sys.def;
  c.emit(custom({ AMServiceEnabled: true, AMRunningMode: d.rt ? "Normal" : "Passive", AntispywareEnabled: d.av, AntivirusEnabled: d.av, AntivirusSignatureAge: d.sig, AntivirusSignatureLastUpdated: new Date(c.m.now() - d.sig * D2), AntivirusSignatureVersion: d.ver, BehaviorMonitorEnabled: d.rt, IsTamperProtected: d.tamper, QuickScanAge: d.scan ? 0 : 3, QuickScanEndTime: new Date(d.scan ?? c.m.now() - 3 * D2), RealTimeProtectionEnabled: d.rt }));
  c.sh.note("mp-status");
}, { sum: "is the virus protection on and up to date?" });
def("Get-MpPreference", "", (c) => {
  const d = c.sys.def;
  const hid = c.who.admin ? null : ["N/A: Must be an administrator to view exclusions"];
  c.emit(custom({ DisableRealtimeMonitoring: !d.rt, ExclusionExtension: hid ?? (d.excExt.length ? d.excExt : null), ExclusionPath: hid ?? (d.exc.length ? d.exc : null), ExclusionProcess: hid ?? null, MAPSReporting: d.cloud ? 2 : 0, PUAProtection: d.pua ? 1 : 0, ScanScheduleQuickScanTime: "03:00:00", EnableControlledFolderAccess: d.cfa ? 1 : 0, SubmitSamplesConsent: 1 }));
  c.sh.note("mp-pref");
}, { sum: "the settings of Defender, with the exclusions" });
var mpD = (c) => {
  if (!c.who.admin) throw err("Operation failed with the following error: 0x80070005. Operation: MpPreference. You don't have enough permissions to perform the requested operation.", "HRESULT 0x80070005", "PermissionDenied", "MSFT_MpPreference", "CimException");
};
def("Set-MpPreference", "DisableRealtimeMonitoring:bool PUAProtection EnableControlledFolderAccess MAPSReporting ExclusionPath[] SubmitSamplesConsent", (c) => {
  mpD(c);
  const d = c.sys.def;
  if (c.p.DisableRealtimeMonitoring !== void 0) {
    const off = truthy(c.p.DisableRealtimeMonitoring);
    if (off && d.tamper) {
      c.sh.note("tamper-blocked");
      return;
    }
    d.rt = !off;
    c.sys.log("Microsoft-Windows-Windows Defender/Operational", off ? 5001 : 5e3, "Microsoft-Windows-Windows Defender", {}, { lvl: 4, msg: `Microsoft Defender Antivirus Real-time Protection scanning for malware and other potentially unwanted software was ${off ? "disabled" : "enabled"}.` });
    c.sh.note("mp-rt", off ? "off" : "on");
  }
  if (c.p.PUAProtection !== void 0) d.pua = /^(1|enabled)$/i.test(str(c.p.PUAProtection));
  if (c.p.EnableControlledFolderAccess !== void 0) d.cfa = /^(1|enabled)$/i.test(str(c.p.EnableControlledFolderAccess));
  if (c.p.MAPSReporting !== void 0) d.cloud = !/^(0|disabled)$/i.test(str(c.p.MAPSReporting));
  if (c.p.ExclusionPath) d.exc = arr(c.p.ExclusionPath).map(str);
  c.sh.note("mp-set");
}, { sum: "change a setting of Defender" });
for (const [n, add] of [["Add", true], ["Remove", false]]) def(n + "-MpPreference", "ExclusionPath[] ExclusionExtension[] ExclusionProcess[] Force?", (c) => {
  mpD(c);
  const d = c.sys.def;
  for (const [k, f] of [["ExclusionPath", "exc"], ["ExclusionExtension", "excExt"]]) for (const x of arr(c.p[k])) {
    d[f] = d[f].filter((y) => y.toLowerCase() !== str(x).toLowerCase());
    if (add) d[f].push(str(x));
  }
  c.sys.log("Microsoft-Windows-Windows Defender/Operational", 5007, "Microsoft-Windows-Windows Defender", {}, { msg: `Microsoft Defender Antivirus Configuration has changed.
	Exclusions\\Paths\\${str(c.p.ExclusionPath ?? "")}` });
  c.sh.note(add ? "mp-exclude" : "mp-include", str(c.p.ExclusionPath ?? c.p.ExclusionExtension ?? ""));
}, { sum: add ? "add an exclusion: a place Defender does not look" : "take an exclusion away" });
def("Update-MpSignature", "", async (c) => {
  await c.wait(600);
  c.sys.def.sig = 0;
  c.sys.def.ver = "1.421.88.0";
  c.sh.note("mp-update");
}, { sum: "fetch the newest virus patterns" });
var thr = (t) => custom({ CategoryID: 8, IsActive: !t.gone, Resources: t.res ?? [], SeverityID: t.sev ?? 5, ThreatID: t.id, ThreatName: t.name });
def("Start-MpScan", "ScanType@0 ScanPath", async (c) => {
  const d = c.sys.def;
  const t = str(c.p.ScanType ?? "QuickScan").toLowerCase();
  const scope = c.p.ScanPath ? c.sh.fs(str(c.p.ScanPath)) : t === "fullscan" ? "/C" : "/C/Users";
  await c.wait(700);
  d.scan = c.m.now();
  let n = 0;
  for (const x of c.vfs.descend(scope, null)) {
    if (x.node.t !== "f" || !/SHELLSCHOOL-TEST-THREAT/.test(x.node.data ?? "")) continue;
    const w = toWin(x.path);
    if (d.exc.some((e) => w.toLowerCase().startsWith(e.toLowerCase()))) continue;
    n++;
    const name = /SHELLSCHOOL-TEST-THREAT:([\w:\/.!-]+)/.exec(x.node.data)?.[1] ?? "Trojan:Win32/LabSample";
    const id = 2147e6 + name.length * 131;
    d.threats.push({ id, name, res: ["file:_" + w], t: c.m.now(), path: x.path });
    c.sys.log("Microsoft-Windows-Windows Defender/Operational", 1116, "Microsoft-Windows-Windows Defender", {}, { lvl: 3, msg: `Microsoft Defender Antivirus has detected malware or other potentially unwanted software.
	Name: ${name}
	Path: file:_${w}` });
    for (const p of c.m.procs.list.filter((q) => q.path?.toLowerCase() === x.path.toLowerCase())) killP(c, p);
  }
  for (const q of d.threats) if (!q.gone && c.vfs.exists(q.path)) {
    c.vfs.remove(q.path, null, { force: true });
    q.gone = true;
  }
  if (n) c.term?.ctx?.desk?.notify("Virus & threat protection", `Defender found ${n} threat${n > 1 ? "s" : ""} and moved ${n > 1 ? "them" : "it"} to quarantine.`, { icon: "shield", kind: "bad" });
  c.sh.note("mp-scan", t, n);
}, { sum: "scan now", ex: [["Start-MpScan -ScanType QuickScan", ""], ["Start-MpScan -ScanType CustomScan -ScanPath C:\\Tools", ""]] });
def("Get-MpThreat", "ThreatID", (c) => c.sys.def.threats.forEach((t) => c.emit(thr(t))), { sum: "what did Defender find?" });
def("Get-MpThreatDetection", "ThreatID", (c) => c.sys.def.threats.forEach((t) => c.emit(custom({ ActionSuccess: true, DetectionID: "{7A1C}", InitialDetectionTime: new Date(t.t), ProcessName: "Unknown", Resources: t.res, ThreatID: t.id }))));
def("Remove-MpThreat", "", (c) => {
  mpD(c);
});
def("Get-BitLockerVolume", "MountPoint[]@0", (c) => {
  cim(c);
  for (const [k, v] of Object.entries(c.sys.volumes)) if (!c.p.MountPoint || arr(c.p.MountPoint).some((x) => str(x)[0].toUpperCase() === k)) c.emit(new PObj("BitLocker", { VolumeType: k === "C" ? "OperatingSystem" : "Data", MountPoint: k + ":", CapacityGB: +(v.size / G).toFixed(2), VolumeStatus: v.bl === "On" ? "FullyEncrypted" : "FullyDecrypted", EncryptionPercentage: v.bl === "On" ? 100 : 0, KeyProtector: v.keys ?? [], AutoUnlockEnabled: null, ProtectionStatus: v.bl === "On" ? "On" : "Off" }, { raw: v }));
  c.sh.note("bitlocker-status");
}, { sum: "is this drive encrypted?" });
V.BitLocker = { cols: ["VolumeType", { h: "Mount Point", f: (o) => o.get("MountPoint") }, "CapacityGB", "VolumeStatus", { h: "Encryption Percentage", f: (o) => o.get("EncryptionPercentage") }, "KeyProtector", "ProtectionStatus"] };
def("Enable-BitLocker", "MountPoint[]@0! EncryptionMethod UsedSpaceOnly? SkipHardwareTest? TpmProtector? RecoveryPasswordProtector? RecoveryKeyProtector? PasswordProtector?", (c) => {
  cim(c);
  for (const x of arr(c.p.MountPoint)) {
    const v = c.sys.volumes[str(x)[0].toUpperCase()];
    if (!v) continue;
    v.bl = "On";
    v.keys = [...v.keys ?? [], c.p.RecoveryPasswordProtector ? "RecoveryPassword" : "Tpm"];
    if (c.p.RecoveryPasswordProtector) c.sh.write("WARNING: ACTIONS REQUIRED:\n\n    1. Save this numerical recovery password in a secure location away from your computer:\n\n    110022-330044-550066-770088-990011-220033-440055-660077\n");
    c.sh.note("bitlocker", str(x)[0].toUpperCase());
  }
}, { sum: "encrypt a drive" });
def("Add-BitLockerKeyProtector", "MountPoint@0! RecoveryPasswordProtector? TpmProtector?", (c) => {
  cim(c);
  const v = c.sys.volumes[str(c.p.MountPoint)[0].toUpperCase()];
  (v.keys ??= []).push("RecoveryPassword");
  c.sh.note("bitlocker-key");
});

// src/kits/win/man.js
var title = "Windows";
var CAT = {
  "Help and discovery": "Get-Help Get-Command Get-Member Get-Alias Set-Alias New-Alias Get-History Get-Module Import-Module Update-Help Get-Host Clear-Host",
  "Files and folders": "Get-Location Set-Location Push-Location Pop-Location Get-ChildItem Get-Item Test-Path Resolve-Path Join-Path Split-Path New-Item mkdir Copy-Item Move-Item Rename-Item Remove-Item Invoke-Item Get-PSDrive Compress-Archive Expand-Archive",
  "Reading and writing text": "Get-Content Set-Content Add-Content Clear-Content Out-File Select-String Tee-Object Out-String",
  "Objects and the pipeline": "Where-Object ForEach-Object Select-Object Sort-Object Group-Object Measure-Object Compare-Object Get-Unique Format-Table Format-List Format-Wide Out-Null Out-Host Out-Default New-Object Add-Member",
  "Data formats": "ConvertTo-Json ConvertFrom-Json ConvertTo-Csv ConvertFrom-Csv Export-Csv Import-Csv ConvertTo-Html",
  Processes: "Get-Process Stop-Process Start-Process Wait-Process Debug-Process",
  Services: "Get-Service Start-Service Stop-Service Restart-Service Suspend-Service Set-Service New-Service",
  Registry: "Get-ItemProperty Get-ItemPropertyValue Set-ItemProperty New-ItemProperty Remove-ItemProperty",
  "Users and groups": "Get-LocalUser New-LocalUser Set-LocalUser Rename-LocalUser Remove-LocalUser Disable-LocalUser Enable-LocalUser Get-LocalGroup New-LocalGroup Remove-LocalGroup Get-LocalGroupMember Add-LocalGroupMember Remove-LocalGroupMember Get-Credential ConvertTo-SecureString",
  "Permissions and shares": "Get-Acl Set-Acl Get-SmbShare New-SmbShare Remove-SmbShare Get-SmbShareAccess Grant-SmbShareAccess Revoke-SmbShareAccess Block-SmbShareAccess Unblock-SmbShareAccess Get-SmbSession Get-SmbMapping Get-SmbServerConfiguration Set-SmbServerConfiguration",
  "Event logs": "Get-WinEvent Get-EventLog Clear-EventLog Write-EventLog New-EventLog",
  "Scheduled tasks": "Get-ScheduledTask Get-ScheduledTaskInfo Export-ScheduledTask New-ScheduledTaskAction New-ScheduledTaskTrigger New-ScheduledTaskPrincipal New-ScheduledTaskSettingsSet Register-ScheduledTask Unregister-ScheduledTask Enable-ScheduledTask Disable-ScheduledTask Start-ScheduledTask Stop-ScheduledTask",
  Network: "Get-NetIPAddress Get-NetIPConfiguration Get-NetAdapter Enable-NetAdapter Disable-NetAdapter Get-NetTCPConnection Get-NetUDPEndpoint Get-NetRoute Get-NetNeighbor Get-DnsClientServerAddress Set-DnsClientServerAddress Clear-DnsClientCache Get-DnsClientCache Resolve-DnsName Test-Connection Test-NetConnection Invoke-WebRequest Invoke-RestMethod Get-NetConnectionProfile Set-NetConnectionProfile",
  Firewall: "Get-NetFirewallProfile Set-NetFirewallProfile Get-NetFirewallRule New-NetFirewallRule Set-NetFirewallRule Enable-NetFirewallRule Disable-NetFirewallRule Remove-NetFirewallRule Get-NetFirewallPortFilter Get-NetFirewallApplicationFilter Get-NetFirewallAddressFilter",
  Security: "Get-FileHash Get-AuthenticodeSignature Unblock-File Get-ExecutionPolicy Set-ExecutionPolicy Get-MpComputerStatus Get-MpPreference Set-MpPreference Add-MpPreference Remove-MpPreference Update-MpSignature Start-MpScan Get-MpThreat Get-MpThreatDetection Remove-MpThreat Get-BitLockerVolume Enable-BitLocker Add-BitLockerKeyProtector",
  "About this computer": "Get-ComputerInfo Get-CimInstance Get-WmiObject Get-HotFix Get-Volume Get-Disk Restart-Computer Stop-Computer Rename-Computer Get-WindowsOptionalFeature Enable-WindowsOptionalFeature Disable-WindowsOptionalFeature Get-Date"
};
var catOf = Object.fromEntries(Object.entries(CAT).flatMap(([c, L]) => L.split(" ").map((n) => [n, c])));
var SUM = { "Add-Member": "add your own property to an object", "Clear-Variable": "empty a variable", "ConvertFrom-Csv": "turn CSV text into objects", "ConvertTo-Csv": "turn objects into CSV text", "ConvertTo-Html": "turn objects into a web page", "Get-ItemPropertyValue": "only the data of a registry value", "Get-Module": "list the loaded modules", "Get-Unique": "remove repeated neighbours from a sorted list", "Get-Variable": "list the variables", "Import-Module": "load a module", "New-Alias": "create a short name", "Pop-Location": "go back to the remembered folder", "Push-Location": "remember this folder and go to another", "Remove-Variable": "delete a variable", "Resolve-Path": "show the full path", "Set-PSReadLineOption": "change how typing works", "Set-StrictMode": "complain about sloppy scripts", "Set-Variable": "give a variable a value", "Write-Debug": "a message for the author of a script", "Write-Information": "a message for the user of a script", "Write-Progress": "show a progress bar", "Write-Verbose": "a message that appears only with -Verbose", "Get-Member": "which properties and methods does this object have?", "Remove-LocalGroup": "delete a group", "Get-LocalGroup": "list the groups", "Wait-Process": "wait until a program ends", "Debug-Process": "attach a debugger to a program", "Suspend-Service": "pause a service, if it allows it", "Get-SmbSession": "who is connected to the shares of this computer?", "Get-SmbMapping": "which network folders are connected here?", "Get-SmbServerConfiguration": "the settings of file sharing", "Set-SmbServerConfiguration": "change the settings of file sharing", "Get-SmbShareAccess": "who may use this share?", "Revoke-SmbShareAccess": "take away someone's access to a share", "Block-SmbShareAccess": "forbid someone to use a share", "Unblock-SmbShareAccess": "remove such a ban", "Rename-LocalUser": "give an account another name", "Write-EventLog": "write an event of your own", "New-EventLog": "register a source for your own events", "Export-ScheduledTask": "show a task as XML", "New-ScheduledTaskSettingsSet": "extra settings of a task", "Enable-NetAdapter": "switch a network adapter on", "Disable-NetAdapter": "switch a network adapter off", "Get-NetUDPEndpoint": "open UDP ports", "Get-DnsClientCache": "names this computer remembers", "Get-NetConnectionProfile": "is this network public, private or a domain?", "Set-NetConnectionProfile": "change the kind of a network", "Get-NetFirewallApplicationFilter": "which program belongs to this rule?", "Get-NetFirewallAddressFilter": "which addresses belong to this rule?", "Get-MpThreatDetection": "when and where was a threat found?", "Remove-MpThreat": "delete threats that were found", "Add-BitLockerKeyProtector": "add another way to unlock a drive", "Get-Disk": "list the physical disks", "Restart-Computer": "start the computer again", "Stop-Computer": "switch the computer off", "Rename-Computer": "give the computer another name", "Get-WindowsOptionalFeature": "list the optional parts of Windows", "Enable-WindowsOptionalFeature": "add an optional part of Windows", "Disable-WindowsOptionalFeature": "remove an optional part of Windows", "Get-Host": "about the program that runs PowerShell", "Clear-Host": "clear the screen", "Out-Null": "throw the output away", "Out-Default": "show the output as usual", "Out-Host": "show the output on the screen", "Update-Help": "download newer help pages" };
var PAR = { Name: "the name. * is allowed", Path: "the file, folder or key", LiteralPath: "like -Path, but * and [ ] are ordinary characters", Destination: "where to", Recurse: "everything inside, too", Force: "also hidden things, and no questions", Filter: "keep only what matches", Include: "only these names", Exclude: "not these names", Id: "the number", InputObject: "the object, usually from the pipeline", PassThru: "also give back the object", Credential: "the account to use", ComputerName: "the other computer", First: "only the first ones", Last: "only the last ones", Property: "which properties", Descending: "the largest or newest first", Unique: "each only once", Verb: "RunAs asks for administrator rights", ArgumentList: "what the program gets", Value: "the value or the text", Encoding: "how characters are stored", Tail: "only the last lines", Wait: "wait for the end, or for new lines", Raw: "one piece of text instead of lines", Pattern: "the text or regular expression", SimpleMatch: "the pattern is ordinary text", CaseSensitive: "large and small letters are different", StartupType: "Automatic, Manual or Disabled", DisplayName: "the long name", Description: "a text about it", Status: "the state", Password: "the password, as a SecureString", Group: "the name of the group", Member: "the account", LogName: "the log", MaxEvents: "at most this many", FilterHashtable: "a fast filter: @{LogName='Security'; Id=4625}", TaskName: "the name of the task", Action: "what to do", Trigger: "when", User: "the account", RunLevel: "Highest runs with administrator rights", Port: "the port", LocalPort: "the port here", RemotePort: "the port on the other side", State: "for example Listen or Established", Direction: "Inbound or Outbound", Protocol: "TCP or UDP", Algorithm: "SHA256 if you leave it out", ItemType: "File, Directory or Registry key", Hidden: "only hidden ones", Directory: "only folders", File: "only files", Stream: "the name of a hidden stream", Newest: "only the newest ones", After: "after this time", Before: "before this time", Count: "how many times", Quiet: "only True or False", AutoSize: "columns as wide as needed", Wrap: "do not cut long text", Examples: "only the examples", Full: "everything about it", AsSecureString: "hide what is typed", AsPlainText: "the text is not a secret", Scope: "for whom: Process, CurrentUser, LocalMachine", ExecutionPolicy: "which scripts may run", ExclusionPath: "a folder that is not checked", ScanType: "QuickScan, FullScan or CustomScan", ScanPath: "what to scan", OutFile: "save it in this file", Uri: "the address", FilePath: "the file or program", Enabled: "True or False", Profile: "Domain, Private or Public", FullAccess: "may do everything", ReadAccess: "may only read", ChangeAccess: "may read and change", ServerAddresses: "the addresses of the DNS servers", InterfaceAlias: "the name of the adapter", IncludeUserName: "show the owner. Needs administrator rights", ClassName: "what to ask for", Sum: "add them up", Average: "the average", Maximum: "the largest", Minimum: "the smallest", Line: "count lines", Word: "count words", Character: "count characters", NoTypeInformation: "without the type line at the top", Delimiter: "the character between the fields", Depth: "how many levels", Format: "the pattern, for example yyyy-MM-dd", Append: "add to the end", NewName: "the new name", AccountName: "the account", AccessRight: "Read, Change or Full", At: "the time", Daily: "every day", Weekly: "every week", AtLogOn: "when someone signs in", AtStartup: "when the computer starts", Execute: "the program", Argument: "its arguments", MountPoint: "the drive", FullName: "the name of the person", GroupBy: "a table for each group", ExpandProperty: "only the value, not an object", Skip: "leave out the first ones", Type: "the kind", PropertyType: "String, DWord, ExpandString...", Exact: "nothing else" };
var cap2 = (p) => p.t ? { int: "number", bool: "$true or $false", datetime: "time" }[p.t] ?? p.t : p.sw ? "" : "text";
var EX = { "Get-Content": [["Get-Content notes.txt -Tail 5", "The last five lines"], ["Get-Content sync.log -Wait", "Follow a log. Ctrl+C stops it"]], "Stop-Process": [["Stop-Process -Name docwriter -WhatIf", "Only say what would happen"]] };
var CL = String.raw`
#Classic programs: files
dir|list a folder|dir [path] [/a] [/s] [/b] [/r]|/a~also hidden files;/s~subfolders, too;/b~names only;/r~show streams;/o:-d~newest first|dir /a~Everything, also hidden files
cd|change the folder|cd [/d] [path]|/d~change the drive, too|cd ..~Up one level
copy|copy files|copy source target|/y~do not ask before replacing|copy report.txt D:\Backup~Copy to another drive
move|move files|move source target||move *.log C:\Logs~All log files
del|delete files|del [option] names|/s~subfolders, too;/q~do not ask;/f~also read-only files|del /q *.tmp~Delete temporary files
ren|rename files|ren old new||ren *.txt *.bak~Change the ending of many files
type|show a text file|type file||type C:\Windows\win.ini~Read it in the window
md|make a folder|md path||md C:\Data\2026~Also makes the folder Data
rd|remove a folder|rd [option] path|/s~with everything inside;/q~do not ask|rd /s /q old~Careful
attrib|show or change attributes|attrib [+r -r +h -h +s -s] file|+h~hide;-h~show again;+r~read-only;/s~subfolders, too|attrib -h -s secret.txt~Make a file visible
tree|show folders as a tree|tree [path] [/f]|/f~files, too|tree /f~With all files
xcopy|copy folders|xcopy source target [/e]|/e~with all subfolders|xcopy C:\Data D:\Data /e~Copy a folder
robocopy|copy folders reliably|robocopy source target [files] [option]|/e~all subfolders;/mir~make the target the same, also delete|robocopy C:\Data D:\Backup /mir~An exact copy
fc|compare two files|fc file1 file2||fc old.txt new.txt~What is different?
find|search for a text|find [option] "text" [file]|/i~ignore large and small letters;/c~count only;/v~lines without it|find /i "error" sync.log~Lines with error
findstr|search with patterns|findstr [option] pattern [files]|/i~ignore large and small letters;/s~subfolders, too;/n~line numbers;/m~file names only;/c:"a b"~a text with spaces;/r~regular expression|findstr /s /i password *.txt~Search many files
where|where is a program?|where name||where notepad~Full path of the program
more|show text page by page|more file||type long.txt \| more~Page by page
certutil|hashes, Base64 and certificates|certutil -hashfile file [algorithm]|-hashfile~calculate a fingerprint;-encode~to Base64;-decode~from Base64|certutil -hashfile setup.exe SHA256~Compare it with the maker's website
#Classic programs: permissions
icacls|show or change NTFS permissions|icacls path [option]|/grant user:right~give a right: F, M, RX, R, W;/deny user:right~forbid;/remove user~remove all entries of someone;/inheritance:r~stop taking rights from the folder above;/reset~back to inherited rights;/t~everything inside, too|icacls C:\Data~Who may do what?;icacls C:\Data /grant "lena:(OI)(CI)M"~Lena may change everything in it
takeown|become the owner of a file|takeown /f path [/r] [/a]|/r~everything inside, too;/a~the administrators, not only you|takeown /f C:\Old /r~When nobody has access any more
#Classic programs: processes and services
tasklist|list the processes|tasklist [option]|/svc~with the services inside;/v~with the owner;/fi "..."~filter|tasklist /svc~What is inside each svchost?;tasklist /fi "imagename eq browser.exe"~One program
taskkill|end a process|taskkill /pid number \| /im name [option]|/f~by force;/t~with its children|taskkill /im docwriter.exe /f~By name
sc|control services|sc [query \| qc \| start \| stop \| config \| create \| delete] name|query~the state;qc~program, account, start type;config name start= disabled~change it. The space after = is needed|sc.exe qc Spooler~In PowerShell write sc.exe, because sc means Set-Content
net|users, groups, shares, services|net [user \| localgroup \| share \| start \| stop \| accounts]||net user mira~Everything about an account;net localgroup Administrators~Who is an administrator?;net accounts~The password rules
runas|start a program as someone else|runas /user:name program||runas /user:priya cmd~Asks for the password of priya
#Classic programs: registry and system
reg|read and change the registry|reg [query \| add \| delete \| export \| import] key [option]|/v name~the value;/t type~REG_SZ, REG_DWORD...;/d data~the data;/s~all subkeys;/f~do not ask|reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run~What starts at sign-in?
schtasks|scheduled tasks|schtasks [/query \| /create \| /run \| /delete] [option]|/tn~name;/tr~program;/sc~daily, weekly, onlogon...;/st~time;/fo list /v~all details|schtasks /query /fo list /v~Everything about every task
wevtutil|event logs|wevtutil [el \| qe \| cl] log|qe~read events;cl~clear the log;/c:5~how many;/rd:true~newest first;/f:text~as text|wevtutil qe System /c:5 /rd:true /f:text~The newest five
auditpol|what does Windows write into the Security log?|auditpol [/get \| /set] /category:* \| /subcategory:name||auditpol /set /subcategory:"Process Creation" /success:enable~Record every program start
systeminfo|about this computer|systeminfo||systeminfo~Version, updates, memory, network
whoami|who am I, with which rights?|whoami [option]|/groups~my groups;/priv~my privileges;/all~everything|whoami /priv~What may this session do?
hostname|the name of this computer|hostname||hostname~One word
shutdown|switch off or restart|shutdown [/s \| /r \| /a]|/s~switch off;/r~restart;/a~cancel it;/t 60~after 60 seconds|shutdown /a~Stop a shutdown that is running
sfc|check the system files|sfc /scannow||sfc /scannow~Find and repair changed system files
dism|repair the store of system files|dism /online /cleanup-image /restorehealth||dism /online /cleanup-image /restorehealth~When sfc cannot repair something
chkdsk|check a disk|chkdsk [drive] [/f]|/f~repair|chkdsk C:~Only look
gpupdate|load the policies again|gpupdate [/force]||gpupdate /force~After a change of a policy
gpresult|which policies apply?|gpresult /r||gpresult /r~A short report
setx|store an environment variable|setx name value [/m]|/m~for the whole computer|setx REGION north~New windows will know it
manage-bde|BitLocker|manage-bde -status||manage-bde -status~Is the drive encrypted?
vssadmin|shadow copies of files|vssadmin list shadows||vssadmin list shadows~Older versions of files
#Classic programs: network
ipconfig|the addresses of this computer|ipconfig [option]|/all~also MAC address, DHCP and DNS;/flushdns~forget remembered names;/renew~ask DHCP again|ipconfig /all~Everything
ping|is it there?|ping [option] name|-n 2~how many times;-t~until Ctrl+C|ping files01~Four times
tracert|the way to another computer|tracert name||tracert example.com~Every router on the way
nslookup|ask a DNS server|nslookup name [server]||nslookup files01~Which address?
netstat|connections and open ports|netstat [option]|-a~also listening ports;-n~numbers instead of names;-o~process number;-b~program. Needs administrator rights|netstat -ano~The famous one
arp|neighbours on this network|arp -a||arp -a~IP and hardware addresses
route|the routing table|route print||route print~Where do packets go?
netsh|network settings and firewall|netsh advfirewall show allprofiles||netsh advfirewall show allprofiles~Is the firewall on?
curl|fetch a web address|curl.exe [option] address|-o file~save it;-I~only the headers|curl.exe -I http://web01~In PowerShell write curl.exe, because curl means Invoke-WebRequest
`;
var MAN = {};
for (const D3 of Object.values(CMDLETS).sort((a, b) => a.name < b.name ? -1 : 1)) {
  const al = Object.entries(ALIASES).filter(([, v]) => v === D3.name).map(([k]) => k);
  const P = D3.P;
  const syn = `${D3.name}${P.slice(0, 7).map((p) => ` ${p.must ? "" : "["}${p.pos !== void 0 ? "[" : ""}-${p.n}${p.pos !== void 0 ? "]" : ""}${p.sw ? "" : ` <${cap2(p)}${p.arr ? ", ..." : ""}>`}${p.must ? "" : "]"}`).join("")}${P.length > 7 ? " ..." : ""}${al.length ? `
Short: ${al.join(", ")}` : ""}`;
  const s = D3.sum ?? SUM[D3.name] ?? "a PowerShell command";
  MAN[D3.name] = { cat: catOf[D3.name] ?? "Scripts and variables", sum: s.replace(/\.$/, ""), syn, opts: P.filter((p) => PAR[p.n]).map((p) => [`-${p.n}${p.sw ? "" : ` <${cap2(p)}>`}`, PAR[p.n]]), ex: (EX[D3.name] ?? D3.ex ?? []).filter((x) => x[0]).map(([a, b]) => [a, b || s[0].toUpperCase() + s.slice(1)]), sec: 1 };
  if (!MAN[D3.name].ex.length) MAN[D3.name].ex = [[`Get-Help ${D3.name}`, "The help page in the terminal"]];
}
Object.assign(MAN, readMan(CL));
var first = "Get-Help";
var symsTitle = "Symbols: | $_ @{ }";
var KEYS = [["Tab", "Complete a command, a parameter or a path. Press twice to list the choices"], ["↑ and ↓", "Go through commands you typed before"], ["Ctrl+C", "Stop the running command, or clear the line"], ["Ctrl+L", "Clear the screen"], ["Windows+X", "On a real computer: the menu with Terminal (Admin)"], ["Windows+R", "On a real computer: run a program by its name, for example services.msc"]];
var SYMS = [["|", "Hand objects to the next command", "Get-Service | Sort-Object Status"], ["$_", "The object that is being looked at right now", "Get-Process | Where-Object { $_.Id -gt 4000 }"], ["$name", "A variable", "$files = Get-ChildItem"], [".", "A property of an object", "(Get-Date).Year"], ["{ }", "A block of commands", "1..3 | ForEach-Object { $_ * 2 }"], ["@{ }", "A hashtable: names with values", "Get-WinEvent -FilterHashtable @{LogName='System'; Id=7036}"], ["-eq -ne -gt -lt", "Equal, not equal, greater, less", "5 -gt 3"], ["-like -match", "Compare with * or with a regular expression", "'files01' -like 'files*'"], ["-and -or -not", "Join conditions", "($a -gt 1) -and ($a -lt 9)"], ["..", "A range of numbers", "1..10"], [">", "Write the output into a file", "Get-Process > list.txt"], [">>", "Add the output to a file", "Get-Date >> list.txt"], ["2>", "Send errors into a file", "Get-Item nope 2> errors.txt"], ["`", "The next character is an ordinary one, or the line goes on", '"Costs `$5"'], ["' '", "Text exactly as typed", "'$HOME'"], ['" "', "Text in which variables are replaced", '"I am $env:USERNAME"'], ["&", "Run what is in quotes", "& 'C:\\Program Files\\Mailbox\\mailbox.exe'"], ["#", "A comment", "# this is not run"], ["$env:", "Environment variables", "$env:Path"]];

export {
  SysErr,
  D,
  WinSys,
  token,
  killP,
  mkUser,
  rmUser,
  setPw,
  enable,
  member_,
  TN,
  rv,
  trigText,
  LV,
  xml,
  title,
  MAN,
  first,
  symsTitle,
  KEYS,
  SYMS,
  man_exports
};
