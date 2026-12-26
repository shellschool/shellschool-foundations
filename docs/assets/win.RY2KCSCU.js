import {
  exe
} from "./chunk.XWP3SNGL.js";
import {
  NOW,
  Procs,
  anim,
  appIcon,
  bookOf,
  clear,
  h,
  line,
  noise,
  play,
  rng,
  termApp
} from "./chunk.J4QVILYA.js";
import {
  D,
  LV,
  SysErr,
  TN,
  WinSys,
  enable,
  killP,
  man_exports,
  member_,
  mkUser,
  rmUser,
  rv,
  setPw,
  token,
  trigText,
  xml
} from "./chunk.2NOWRBSC.js";
import {
  FULL,
  PSShell,
  Registry,
  WinFS,
  bits,
  regFull,
  toWin
} from "./chunk.UDJSUZXE.js";
import "./chunk.4JNDEQTB.js";
import {
  dfmt
} from "./chunk.4FRU3LJN.js";
import {
  PSIncomplete,
  PSSyntax,
  Parser
} from "./chunk.AAADCFML.js";
import "./chunk.2IBW3SJL.js";
import "./chunk.AS3VMXOQ.js";

// src/kits/win/world.js
var MS = "Microsoft Windows";
var H = 36e5;
var M = 6e4;
function buildWin(d = {}) {
  const w = d.world ?? {}, host = w.host ?? "WS-12", user = d.user ?? "mira", home = "/C/Users/" + user;
  const t0 = performance.now(), now = () => NOW + (performance.now() - t0) + (m?.skipped ?? 0);
  let m = null;
  const vfs = new WinFS({ now, host });
  const day = (n) => NOW - n * D;
  m = { skin: "ws", kind: "win", vfs, now, user, userLabel: user[0].toUpperCase() + user.slice(1), host, home, env: {}, assoc: {}, startup: [], missing: [], skipped: 0 };
  const S = m.sys = new WinSys(m);
  m.reg = new Registry({ now, sid: `${S.sidBase}-1001` });
  m.token = token(m);
  m.toVfs = (p) => {
    p = String(p).trim();
    const q2 = /^"([^"]+)"/.exec(p)?.[1] ?? /^.*?\.(?:exe|dll|ps1|bat|cmd|vbs|sys)/i.exec(p)?.[0] ?? p.split(" ")[0];
    return q2.replace(/%(\w+)%/g, (x, k) => ({ systemroot: "C:\\Windows", windir: "C:\\Windows", programdata: "C:\\ProgramData", programfiles: "C:\\Program Files", appdata: toWin(home) + "\\AppData\\Roaming" })[k.toLowerCase()] ?? x).replace(/^([A-Za-z]):/, "/$1").replace(/\\/g, "/").replace(/^\/([a-z])\//, (x, c) => `/${c.toUpperCase()}/`);
  };
  m.principal = (n) => {
    const k = String(n).toLowerCase();
    if (FULL[k]) return FULL[k];
    for (const v of Object.values(FULL)) if (v.toLowerCase() === k) return v;
    const s = k.replace(/^.*\\/, "");
    const u = S.user(s);
    if (u) return `${host}\\${u.name}`;
    const g2 = S.group(s);
    if (g2) return (g2.builtin ? "BUILTIN\\" : host + "\\") + g2.name;
    return null;
  };
  const gB = (name, desc, members = [], sid) => S.addGroup(name, { desc, members, builtin: true, sid });
  S.addUser("Administrator", { rid: 500, on: false, desc: "Built-in account for administering the computer/domain", set: day(420) });
  S.addUser("Guest", { rid: 501, on: false, desc: "Built-in account for guest access to the computer/domain", set: null });
  S.addUser("DefaultAccount", { rid: 503, on: false, desc: "A user account managed by the system.", set: null });
  S.addUser("WDAGUtilityAccount", { rid: 504, on: false, desc: "A user account managed and used by the system for Windows Defender Application Guard scenarios.", set: day(420) });
  S.addUser("mira", { rid: 1001, full: "Mira Okafor", pw: "shellschool", last: day(0) - 40 * M, set: day(60) });
  S.addUser("priya", { rid: 1002, full: "Priya Raman", pw: "Harbour-Tide-77", last: day(9), set: day(120) });
  gB("Administrators", "Administrators have complete and unrestricted access to the computer/domain", ["Administrator", "mira"], "S-1-5-32-544");
  gB("Users", "Users are prevented from making accidental or intentional system-wide changes and can run most applications", ["mira", "priya"], "S-1-5-32-545");
  gB("Guests", "Guests have the same access as members of the Users group by default, except for the Guest account which is further restricted", ["Guest"], "S-1-5-32-546");
  gB("Remote Desktop Users", "Members in this group are granted the right to logon remotely", [], "S-1-5-32-555");
  gB("Backup Operators", "Backup Operators can override security restrictions for the sole purpose of backing up or restoring files", [], "S-1-5-32-551");
  gB("Event Log Readers", "Members of this group can read event logs from local machine", [], "S-1-5-32-573");
  gB("Remote Management Users", "Members of this group can access WMI resources over management protocols (such as WS-Management via the Windows Remote Management service).", [], "S-1-5-32-580");
  gB("Performance Log Users", "Members of this group may schedule logging of performance counters", [], "S-1-5-32-559");
  S.rid = 1003;
  const Dr = (p, o = {}) => vfs.put(p, { type: "d", mtime: day(o.d ?? 200), ...o }), F = (p, data, o = {}) => vfs.put(p, { data, bin: /[\0\x80-\x9f]/.test(data), mtime: day(o.d ?? 12), ...o });
  Dr("/C", { d: 420, acl: ["admins:F", "system:F", "users:RX", "au:(OI)(CI)(IO)M", "au:(NONE)AD"] });
  const PF = ["ti:F", "system:F", "admins:F", "users:RX"];
  for (const p of ["/C/Windows", "/C/Program Files", "/C/Program Files (x86)"]) Dr(p, { d: 90, acl: PF });
  Dr("/C/ProgramData", { attr: "H", acl: ["system:F", "admins:F", "users:RX", "users:(CI)W"] });
  Dr("/C/Users", { acl: ["system:F", "admins:F", "users:RX"] });
  Dr("/C/Users/Public", { acl: ["system:F", "admins:F", "interactive:M", "users:RX"] });
  for (const f of ["Documents", "Downloads", "Desktop"]) Dr("/C/Users/Public/" + f);
  Dr("/C/PerfLogs", { acl: ["system:F", "admins:F"] });
  Dr("/C/$Recycle.Bin", { attr: "HS" });
  Dr("/C/System Volume Information", { attr: "HS", acl: ["system:F"] });
  F("/C/pagefile.sys", "\0", { attr: "HSA", size: 3221225472, acl: ["system:F"] });
  F("/C/hiberfil.sys", "\0", { attr: "HSA", size: 6871947673, acl: ["system:F"] });
  for (const u of ["mira", "priya"]) {
    const h2 = "/C/Users/" + u;
    Dr(h2, { d: 60, owner: u, acl: ["system:F", "admins:F", `${u}:F`] });
    for (const f of ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Videos", "Favorites", "Links", "Contacts", "Searches", "Saved Games", "3D Objects"]) Dr(`${h2}/${f}`, { d: 60 });
    Dr(h2 + "/AppData", { attr: "H", d: 60 });
    for (const f of ["Local", "Local/Temp", "Local/Microsoft", "LocalLow", "Roaming", "Roaming/Microsoft/Windows/Start Menu/Programs/Startup", "Roaming/Microsoft/Windows/PowerShell/PSReadLine", "Roaming/Microsoft/Windows/Recent"]) Dr(`${h2}/AppData/${f}`, { d: 40 });
    F(h2 + "/NTUSER.DAT", "\0regf" + noise(200, 7), { attr: "HA", d: 0 });
  }
  Dr("/C/ProgramData/Microsoft/Windows/Start Menu/Programs/Startup");
  const S32 = "/C/Windows/System32";
  for (const f of ["", "/drivers/etc", "/config", "/winevt/Logs", "/Tasks", "/WindowsPowerShell/v1.0", "/wbem"]) Dr(S32 + f, { d: 90 });
  for (const f of ["Temp", "SysWOW64", "Fonts", "inf", "Logs/CBS", "Prefetch", "SoftwareDistribution/Download", "WinSxS", "servicing", "assembly", "System"]) Dr("/C/Windows/" + f, { d: 90 });
  Dr(S32 + "/config", { acl: ["system:F", "admins:F"] });
  for (const f of ["SAM", "SECURITY", "SYSTEM", "SOFTWARE", "DEFAULT"]) {
    const n = F(`${S32}/config/${f}`, "\0regf" + noise(300, f.length), { d: 0, size: 65536 * (f.length + 1) });
    n.lock = true;
  }
  let q = 40;
  const bin = (dir, L2, pub = MS, o = {}) => L2.split(" ").forEach((n) => F(`${dir}/${n}`, exe(500 + q % 9 * 60, q++), { d: 90, pub, size: 40960 + q * 7919 % 900 * 1024, ...o }));
  bin(S32, "cmd.exe conhost.exe svchost.exe lsass.exe csrss.exe smss.exe services.exe wininit.exe winlogon.exe dwm.exe spoolsv.exe taskhostw.exe RuntimeBroker.exe SearchIndexer.exe ipconfig.exe ping.exe tracert.exe nslookup.exe netstat.exe arp.exe route.exe net.exe net1.exe sc.exe reg.exe icacls.exe takeown.exe attrib.exe tasklist.exe taskkill.exe schtasks.exe whoami.exe hostname.exe systeminfo.exe findstr.exe find.exe where.exe certutil.exe wevtutil.exe auditpol.exe gpupdate.exe gpresult.exe sfc.exe dism.exe chkdsk.exe shutdown.exe runas.exe notepad.exe calc.exe mmc.exe taskmgr.exe curl.exe netsh.exe msiexec.exe rundll32.exe regsvr32.exe mshta.exe wscript.exe cscript.exe bitsadmin.exe vssadmin.exe bcdedit.exe cipher.exe manage-bde.exe driverquery.exe fsutil.exe robocopy.exe xcopy.exe tree.com more.com consent.exe ntoskrnl.exe kernel32.dll ntdll.dll user32.dll advapi32.dll samsrv.dll crypt32.dll ws2_32.dll schedsvc.dll");
  bin(S32 + "/WindowsPowerShell/v1.0", "powershell.exe powershell_ise.exe");
  bin(S32 + "/wbem", "WMIC.exe WmiPrvSE.exe");
  bin("/C/Windows", "explorer.exe regedit.exe hh.exe");
  bin("/C/Program Files/Windows Defender", "MsMpEng.exe NisSrv.exe MpCmdRun.exe");
  F("/C/Windows/win.ini", "; for 16-bit app support\n[fonts]\n[extensions]\n[mci extensions]\n[files]\n[Mail]\nMAPI=1\n", { d: 420 });
  F(S32 + "/drivers/etc/hosts", "# Names and addresses that this computer knows without asking a DNS server.\n#\n# This file contains the mappings of IP addresses to host names.\n#\n#	127.0.0.1       localhost\n#	::1             localhost\n10.20.4.17	files01\n", { d: 200 });
  for (const [dir, n, p] of [["Tidebrowser", "browser.exe", "Tide Software"], ["DocWriter", "docwriter.exe", "DocWriter Ltd"], ["Mailbox", "mailbox.exe", "Tide Software"]]) bin("/C/Program Files/" + dir, n, p);
  bin("/C/Program Files/Harbourline/ShipSync", "shipsync.exe", "Harbourline IT");
  F("/C/Program Files/Harbourline/ShipSync/shipsync.config", "<configuration>\n  <server>files01</server>\n  <interval>300</interval>\n  <log>C:\\ProgramData\\ShipSync\\sync.log</log>\n</configuration>\n", { d: 80 });
  const r = rng(5);
  F("/C/ProgramData/ShipSync/sync.log", Array.from({ length: 180 }, (_, i) => {
    const t = new Date(NOW - (180 - i) * 5 * M);
    const x = r();
    return `${t.toISOString().slice(0, 19).replace("T", " ")} ${x < 0.05 ? "ERROR connection to files01 timed out" : x < 0.12 ? "WARN  retry 1 of 3" : `INFO  synced ${1 + Math.floor(r() * 20)} manifests`}`;
  }).join("\n") + "\n", { d: 0 });
  const U = "/C/Users/mira";
  F(U + "/Desktop/Welcome.txt", 'Hi Mira,\n\nthis laptop is WS-12. Your account is a member of Administrators,\nso please be careful when Windows asks "Do you want to allow this?"\n\nPrinter: 2nd floor, next to the coffee machine\nHelp:    ops@harbourline.lab\n', { d: 60 });
  F(U + "/Documents/budget-2026.csv", "Team,Month,Amount\nOps,January,4200\nOps,February,3900\nFinance,January,2100\nFinance,February,2300\nPort,January,8800\nPort,February,9100\n", { d: 20 });
  F(U + "/Documents/meeting-notes.txt", "Berth 4 is closed until Friday\nAsk Priya about the new crane contract\nTODO: order badges for the visitors\nTODO: send the tide table to Marcus\n", { d: 3 });
  F(U + "/Documents/ship-list.txt", "MV Solveig\nMV Aurelia\nMV Northwind\nMV Corvina\nMV Solveig\nMV Halcyon\n", { d: 9 });
  F(U + "/Pictures/berth4.jpg", "ÿØÿà\0JFIF" + noise(1400, 4), { d: 40, size: 2411520 });
  F(U + "/Downloads/crane-manual.pdf", "%PDF-1.7\n" + noise(900, 9), { d: 14, size: 5242880, ads: { "Zone.Identifier": "[ZoneTransfer]\nZoneId=3\nReferrerUrl=https://cranes.example/\nHostUrl=https://cranes.example/manual.pdf\n" } });
  F(U + "/AppData/Roaming/Microsoft/Windows/PowerShell/PSReadLine/ConsoleHost_history.txt", "ipconfig\nGet-Process\ncd Documents\n", { d: 1 });
  const R = m.reg;
  R.quiet = true;
  const K = (k, v = {}) => {
    R.make(k);
    for (const [n, x] of Object.entries(v)) Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && /^(DWord|ExpandString|Binary|MultiString|QWord)$/.test(x[0]) ? R.set(k, n, x[1], x[0]) : R.set(k, n, x);
  };
  const CV = "SOFTWARE\\Microsoft\\Windows\\CurrentVersion";
  K("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion", { ProductName: "Windows 10 Pro", DisplayVersion: "24H2", CurrentBuild: "26100", UBR: 2161, RegisteredOwner: "Harbourline IT", InstallDate: Math.floor(day(420) / 1e3), SystemRoot: "C:\\Windows", EditionID: "Professional" });
  K("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon", { Shell: "explorer.exe", Userinit: "C:\\Windows\\system32\\userinit.exe,", LegalNoticeCaption: "", LegalNoticeText: "" });
  K("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options");
  K(`HKLM\\${CV}\\Run`, { SecurityHealth: ["ExpandString", "%windir%\\system32\\SecurityHealthSystray.exe"] });
  K(`HKLM\\${CV}\\RunOnce`);
  K(`HKLM\\${CV}\\Policies\\System`, { EnableLUA: 1, ConsentPromptBehaviorAdmin: 5, PromptOnSecureDesktop: 1 });
  K(`HKLM\\${CV}\\Uninstall`);
  for (const [k, n, v, p] of [["Tidebrowser", "Tidebrowser", "131.0.2", "Tide Software"], ["DocWriter", "DocWriter 2026", "16.2.1", "DocWriter Ltd"], ["Mailbox", "Mailbox", "4.11", "Tide Software"], ["ShipSync", "ShipSync", "2.3.0", "Harbourline IT"]]) K(`HKLM\\${CV}\\Uninstall\\${k}`, { DisplayName: n, DisplayVersion: v, Publisher: p, UninstallString: `"C:\\Program Files\\${k}\\uninstall.exe"` });
  K("HKLM\\SYSTEM\\CurrentControlSet\\Control\\ComputerName\\ComputerName", { ComputerName: host });
  K("HKLM\\SYSTEM\\CurrentControlSet\\Control\\Terminal Server", { fDenyTSConnections: 1 });
  K("HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa", { RunAsPPL: 0, LmCompatibilityLevel: 3, NoLMHash: 1 });
  K("HKLM\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters", { SMB1: 0 });
  K("HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters", { Hostname: host, Domain: "" });
  K("HKLM\\SYSTEM\\Select", { Current: 1, Default: 1 });
  K("HKLM\\SAM\\SAM");
  K("HKLM\\SECURITY");
  K("HKLM\\HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0", { ProcessorNameString: "TIDE 8 mobile, 8 cores", "~MHz": 2400 });
  K("HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows");
  K("HKLM\\SOFTWARE\\Microsoft\\Windows Defender\\Exclusions\\Paths");
  K("HKLM\\SOFTWARE\\Classes\\.txt", { "": "txtfile" });
  K("HKLM\\SOFTWARE\\Classes\\txtfile\\shell\\open\\command", { "": ["ExpandString", "%SystemRoot%\\system32\\NOTEPAD.EXE %1"] });
  K("HKLM\\SOFTWARE\\Classes\\.ps1", { "": "Microsoft.PowerShellScript.1" });
  K("HKCU\\Environment", { TEMP: ["ExpandString", "%USERPROFILE%\\AppData\\Local\\Temp"], Path: ["ExpandString", "%USERPROFILE%\\AppData\\Local\\Microsoft\\WindowsApps;"] });
  K("HKCU\\Control Panel\\Desktop", { Wallpaper: "C:\\Windows\\Web\\Wallpaper\\swell.jpg", ScreenSaveActive: "1", ScreenSaveTimeOut: "900", ScreenSaverIsSecure: "0" });
  K("HKCU\\Control Panel\\Mouse", { MouseSpeed: "1", SwapMouseButtons: "0" });
  K(`HKCU\\${CV}\\Run`, { Mailbox: '"C:\\Program Files\\Mailbox\\mailbox.exe" /background' });
  K(`HKCU\\${CV}\\RunOnce`);
  K(`HKCU\\${CV}\\Explorer\\Advanced`, { Hidden: 2, HideFileExt: 1, ShowSuperHidden: 0, TaskbarAl: 1 });
  K(`HKCU\\${CV}\\Explorer\\RunMRU`, { a: "cmd\\1", b: "services.msc\\1", MRUList: "ba" });
  K(`HKCU\\${CV}\\Themes\\Personalize`, { AppsUseLightTheme: 0, SystemUsesLightTheme: 0 });
  K("HKCU\\Software\\Tide Software\\Tidebrowser", { HomePage: "https://intranet.harbourline.lab", DownloadPath: "C:\\Users\\mira\\Downloads" });
  K("HKU\\.DEFAULT");
  K("HKU\\S-1-5-18");
  K("HKU\\S-1-5-19");
  K("HKU\\S-1-5-20");
  K("HKCC\\Software");
  const sv = (name, disp, status, start, path, o = {}) => S.newSvc({ name, disp, status, start, path, ...o }, null, true);
  const host_ = (g2) => `C:\\Windows\\system32\\svchost.exe -k ${g2} -p`;
  const L = [["AppIDSvc", "Application Identity", "Stopped", "Manual", "LocalServiceNetworkRestricted"], ["Appinfo", "Application Information", "Running", "Manual", "netsvcs"], ["BITS", "Background Intelligent Transfer Service", "Stopped", "AutomaticDelayedStart", "netsvcs"], ["BFE", "Base Filtering Engine", "Running", "Automatic", "LocalServiceNoNetworkFirewall", { nostop: 1 }], ["CryptSvc", "Cryptographic Services", "Running", "Automatic", "NetworkService"], ["Dhcp", "DHCP Client", "Running", "Automatic", "LocalServiceNetworkRestricted"], ["Dnscache", "DNS Client", "Running", "Automatic", "NetworkService", { nostop: 1 }], ["EventLog", "Windows Event Log", "Running", "Automatic", "LocalServiceNetworkRestricted"], ["LanmanServer", "Server", "Running", "Automatic", "netsvcs"], ["LanmanWorkstation", "Workstation", "Running", "Automatic", "NetworkService"], ["mpssvc", "Windows Defender Firewall", "Running", "Automatic", "LocalServiceNoNetworkFirewall", { nostop: 1 }], ["Netlogon", "Netlogon", "Stopped", "Manual", ""], ["RemoteRegistry", "Remote Registry", "Stopped", "Disabled", "localService", { desc: "Enables remote users to modify registry settings on this computer." }], ["RpcSs", "Remote Procedure Call (RPC)", "Running", "Automatic", "rpcss", { nostop: 1 }], ["Schedule", "Task Scheduler", "Running", "Automatic", "netsvcs", { nostop: 1 }], ["SecurityHealthService", "Windows Security Service", "Running", "Manual", ""], ["TermService", "Remote Desktop Services", "Stopped", "Manual", "NetworkService"], ["Themes", "Themes", "Running", "Automatic", "netsvcs"], ["TrkWks", "Distributed Link Tracking Client", "Running", "Automatic", "LocalSystemNetworkRestricted"], ["W32Time", "Windows Time", "Stopped", "Manual", "LocalService"], ["WinRM", "Windows Remote Management (WS-Management)", "Stopped", "Manual", "NetworkService"], ["Winmgmt", "Windows Management Instrumentation", "Running", "Automatic", "netsvcs"], ["wuauserv", "Windows Update", "Running", "Manual", "netsvcs"], ["WSearch", "Windows Search", "Running", "AutomaticDelayedStart", ""], ["Wcmsvc", "Windows Connection Manager", "Running", "Automatic", "LocalServiceNetworkRestricted"]];
  const pid = { netsvcs: 1064, NetworkService: 1236, LocalServiceNetworkRestricted: 1120, LocalServiceNoNetworkFirewall: 1340, rpcss: 960, LocalSystemNetworkRestricted: 1388 };
  const DESC = { "AppIDSvc": "Finds out and checks the identity of a program. Needed for AppLocker.", "Appinfo": "Lets programs ask for administrator rights. Without it, User Account Control cannot open its question.", "BITS": "Transfers files in the background when the network is not busy. Windows Update uses it.", "BFE": "Manages the rules of the firewall and of IPsec.", "CryptSvc": "Checks the signatures of Windows files and manages certificates.", "Dhcp": "Gets an IP address for this computer and registers its name.", "Dnscache": "Remembers the addresses of computer names.", "EventLog": "Writes events into the logs and lets programs read them. Stopping it can hide an attack.", "LanmanServer": "Shares files and printers of this computer over the network.", "LanmanWorkstation": "Connects to shared folders on other computers.", "mpssvc": "Blocks unwanted connections from the network.", "Netlogon": "Keeps a secure channel to the domain controller. Only used in a domain.", "RpcSs": "Lets programs talk to each other, also over the network. Almost everything depends on it.", "Schedule": "Runs scheduled tasks at the planned time.", "SecurityHealthService": "Collects the state of the protection for the Windows Security window.", "TermService": "Allows people to work on this computer from another one.", "Themes": "Provides the look of the desktop.", "TrkWks": "Repairs links to files that were moved.", "W32Time": "Keeps the clock right. Wrong clocks break logins and make logs useless.", "WinRM": "Allows remote management, for example with Enter-PSSession.", "Winmgmt": "Gives scripts and tools information about this computer (WMI).", "wuauserv": "Finds, downloads and installs updates for Windows.", "WSearch": "Builds an index of files and mail, so that searches are fast.", "Wcmsvc": "Decides which network connection is used." };
  for (const [n, disp, st, start, g2, o = {}] of L) {
    const s = sv(n, disp, st, start, g2 ? host_(g2) : `C:\\Windows\\system32\\${n}.exe`, { acct: /Network/.test(g2) && g2 !== "LocalSystemNetworkRestricted" ? g2.startsWith("Local") ? "NT AUTHORITY\\LocalService" : "NT AUTHORITY\\NetworkService" : "LocalSystem", desc: DESC[n] ?? "", ...o });
    s.exe = null;
    s.pid = st === "Running" ? pid[g2] ?? 1572 : 0;
  }
  sv("Spooler", "Print Spooler", "Running", "Automatic", "C:\\Windows\\System32\\spoolsv.exe", { desc: "This service spools print jobs and handles interaction with the printer.", deps: ["RpcSs"], pid: 1844, exe: "spoolsv.exe", vp: S32 + "/spoolsv.exe", pub: MS });
  sv("WinDefend", "Microsoft Defender Antivirus Service", "Running", "Automatic", '"C:\\Program Files\\Windows Defender\\MsMpEng.exe"', { desc: "Helps protect users from malware and other potentially unwanted software", nostop: 1, pid: 2388, exe: "MsMpEng.exe", vp: "/C/Program Files/Windows Defender/MsMpEng.exe", pub: MS });
  sv("ShipSync", "ShipSync Agent", "Running", "Automatic", '"C:\\Program Files\\Harbourline\\ShipSync\\shipsync.exe" -service', { desc: "Copies shipping manifests from files01 every five minutes.", pid: 2744, exe: "shipsync.exe", vp: "/C/Program Files/Harbourline/ShipSync/shipsync.exe", pub: "Harbourline IT", rss: 41e3, check: () => vfs.tryGet("/C/Program Files/Harbourline/ShipSync/shipsync.config") ? /<server>\s*\S+\s*<\/server>/.test(vfs.get("/C/Program Files/Harbourline/ShipSync/shipsync.config").data) ? null : "The service did not respond to the start or control request in a timely fashion." : "The system cannot find the file specified." });
  const sp = (p, ppid, name, u, desc, o = {}) => ({ pid: p, ppid, name, cmd: o.cmd ?? name, user: u, path: o.path ?? `${S32}/${name}`, pub: o.pub ?? MS, desc, rss: o.rss ?? 6e3 + p * 53 % 22e3, threads: 4 + p % 12, cpu: 0, tcpu: p * 13 % 900 / 10, start: o.start ?? "boot", ...o });
  const SY = "NT AUTHORITY\\SYSTEM", me = `${host}\\${user}`;
  const app = (p, pp, n, dir, pub, desc, o) => sp(p, pp, n, me, desc, { path: `/C/Program Files/${dir}/${n}`, pub, start: "login", ...o });
  const P2 = [{ pid: 0, ppid: 0, name: "Idle", cmd: "", user: SY, rss: 8, threads: 8, cpu: 0, tcpu: 0 }, { pid: 4, ppid: 0, name: "System", cmd: "", user: SY, rss: 140, threads: 212, cpu: 0.4, tcpu: 311.2, pub: MS, desc: "The kernel itself" }, sp(412, 4, "smss.exe", SY, "Starts user sessions"), sp(596, 412, "csrss.exe", SY, "Core part of the desktop system"), sp(668, 412, "wininit.exe", SY, "Starts the background system"), sp(700, 412, "winlogon.exe", SY, "Handles signing in"), sp(740, 668, "services.exe", SY, "Starts and stops every service"), sp(764, 668, "lsass.exe", SY, "Checks passwords and permissions", { rss: 19800 }), ...[[872, "DcomLaunch", SY], [960, "rpcss", "NT AUTHORITY\\NETWORK SERVICE"], [1064, "netsvcs", SY], [1120, "LocalServiceNetworkRestricted", "NT AUTHORITY\\LOCAL SERVICE"], [1236, "NetworkService", "NT AUTHORITY\\NETWORK SERVICE"], [1340, "LocalServiceNoNetworkFirewall", "NT AUTHORITY\\LOCAL SERVICE"], [1388, "LocalSystemNetworkRestricted", SY], [1572, "UnistackSvcGroup", me]].map(([p, g2, u]) => sp(p, 740, "svchost.exe", u, `Host for system services (${g2})`, { cmd: host_(g2) })), sp(1184, 700, "dwm.exe", "Window Manager\\DWM-1", "Draws every window on the screen", { rss: 74e3, cpu: 1.4 }), sp(1844, 740, "spoolsv.exe", SY, "Print Spooler", { svc: "Spooler" }), sp(2210, 740, "SearchIndexer.exe", SY, "Builds the search index", { rss: 41e3 }), sp(2388, 740, "MsMpEng.exe", SY, "Microsoft Defender Antivirus", { path: "/C/Program Files/Windows Defender/MsMpEng.exe", rss: 181e3, cpu: 0.8, svc: "WinDefend" }), sp(2744, 740, "shipsync.exe", SY, "ShipSync Agent", { path: "/C/Program Files/Harbourline/ShipSync/shipsync.exe", cmd: '"C:\\Program Files\\Harbourline\\ShipSync\\shipsync.exe" -service', pub: "Harbourline IT", rss: 41e3, svc: "ShipSync" }), sp(3020, 2980, "explorer.exe", me, "The desktop, taskbar and file windows", { path: "/C/Windows/explorer.exe", rss: 98e3, cpu: 0.7, start: "login" }), sp(3312, 872, "RuntimeBroker.exe", me, "Checks permissions of store apps", { start: "login" }), sp(3340, 1064, "taskhostw.exe", me, "Host for scheduled tasks", { start: "login" }), app(4112, 3020, "browser.exe", "Tidebrowser", "Tide Software", "Tidebrowser", { rss: 312e3, cpu: 2.2, tcpu: 188.4 }), app(4180, 4112, "browser.exe", "Tidebrowser", "Tide Software", "Tidebrowser", { cmd: "browser.exe --type=renderer", rss: 148e3, tcpu: 41.9 }), app(4244, 4112, "browser.exe", "Tidebrowser", "Tide Software", "Tidebrowser", { cmd: "browser.exe --type=gpu-process", rss: 96e3, tcpu: 22.1 }), app(4688, 3020, "docwriter.exe", "DocWriter", "DocWriter Ltd", "DocWriter", { rss: 164e3, tcpu: 36.5 }), app(4820, 3020, "mailbox.exe", "Mailbox", "Tide Software", "Mailbox", { cmd: '"C:\\Program Files\\Mailbox\\mailbox.exe" /background', rss: 88e3, tcpu: 9.7 })];
  m.boot = day(2) - 58 * M;
  m.login = day(0) - 40 * M;
  for (const p of P2) p.t = p.start === "login" ? m.login + p.pid % 60 * 700 : m.boot + p.pid % 90 * 400;
  const procs = m.procs = new Procs(P2, { start: 5200, critical: ["System", "smss.exe", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe"] });
  const spawn = procs.spawn.bind(procs);
  procs.spawn = (p) => {
    const x = spawn({ threads: 6, rss: 14e3, tcpu: 0.1, ...p });
    x.t = now();
    if (!p.quiet) S.log("Security", 4688, null, { SubjectUserName: (p.user ?? SY).replace(/^.*\\/, ""), NewProcessName: x.path ? toWin(x.path) : x.name, ParentProcessName: procs.get(x.ppid)?.name ?? "", CommandLine: S.m.reg.val("HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit", "ProcessCreationIncludeCmdLine_Enabled") === 1 ? x.cmd : "" }, { quiet: true });
    return x;
  };
  const T = (path, name, desc, exe2, args, trig, o = {}) => S.addTask({ path, name, desc, exe: exe2, args, trig, author: "Microsoft Corporation", user: "SYSTEM", level: "Highest", last: day(1), res: 0, made: day(420), ...o }, null, true);
  T("\\Microsoft\\Windows\\Defrag\\", "ScheduledDefrag", "This task optimizes local storage drives.", "%windir%\\system32\\defrag.exe", "-c -h -k -g -$", [{ type: "Weekly", days: [0], at: 2 * H }]);
  T("\\Microsoft\\Windows\\WindowsUpdate\\", "Scheduled Start", "This task is used to start the Windows Update service when needed.", "C:\\Windows\\system32\\sc.exe", "start wuauserv", [{ type: "Daily", at: 11 * H + 20 * M }]);
  T("\\Microsoft\\Windows\\Windows Defender\\", "Windows Defender Scheduled Scan", "Periodic scan task.", "C:\\Program Files\\Windows Defender\\MpCmdRun.exe", "Scan -ScheduleJob", [{ type: "Daily", at: 3 * H }]);
  T("\\Microsoft\\Windows\\Time Synchronization\\", "SynchronizeTime", "Maintains date and time synchronization.", "%windir%\\system32\\sc.exe", "start w32time task_started", [{ type: "Weekly", days: [0], at: 1 * H }]);
  T("\\", "Tidebrowser Update", "Keeps Tidebrowser up to date.", "C:\\Program Files\\Tidebrowser\\update.exe", "/silent", [{ type: "Daily", at: 12 * H }], { author: "Tide Software" });
  Object.assign(S.net, { ifs: [{ name: "Ethernet", desc: "Harbour Gigabit Network Connection", idx: 5, mac: "52-54-00-7B-20-1C", ip: "10.20.4.112", plen: 24, gw: "10.20.4.1", dns: ["10.20.4.2"], dhcp: true, up: true, speed: "1 Gbps" }, { name: "Wi-Fi", desc: "Harbour Wireless 6E Adapter", idx: 11, mac: "A4-C3-F0-19-8E-55", ip: null, dhcp: true, up: false, speed: "0 bps" }], dns: { "files01.harbourline.lab": "10.20.4.17", "web01.harbourline.lab": "10.20.4.20", "intranet.harbourline.lab": "10.20.4.20", "mail.harbourline.lab": "10.20.4.25", "dc01.harbourline.lab": "10.20.4.5", "printer2.harbourline.lab": "10.20.4.90", "example.com": "93.184.215.14" }, hosts: { "10.20.4.1": { name: "gateway", ports: [80] }, "10.20.4.2": { name: "dns01", ports: [53] }, "10.20.4.5": { name: "dc01", ports: [53, 88, 135, 389, 445, 3389] }, "10.20.4.17": { name: "files01", ports: [22, 445] }, "10.20.4.20": { name: "web01", ports: [22, 80, 443] }, "10.20.4.25": { name: "mail", ports: [25, 443, 587, 993] }, "10.20.4.90": { name: "printer2", ports: [80, 631, 9100] }, "93.184.215.14": { name: "example.com", ports: [80, 443], far: 1 } }, arp: [["10.20.4.1", "52-54-00-00-04-01"], ["10.20.4.2", "52-54-00-00-04-02"], ["10.20.4.17", "52-54-00-3a-91-c4"]] });
  const con = (lport, pid_, o = {}) => S.net.conns.push({ laddr: "0.0.0.0", lport, raddr: "0.0.0.0", rport: 0, state: "Listen", pid: pid_, ...o });
  con(135, 960);
  con(445, 4);
  con(139, 4, { laddr: "10.20.4.112" });
  con(49664, 764);
  con(49665, 668);
  con(49666, 1120);
  const est = (lport, raddr, rport, pid_) => con(lport, pid_, { laddr: "10.20.4.112", raddr, rport, state: "Established" });
  est(50112, "10.20.4.17", 445, 4);
  est(50288, "10.20.4.25", 993, 4820);
  est(50340, "10.20.4.20", 443, 4112);
  est(50352, "10.20.4.17", 22, 2744);
  const fr = (disp, dir, act, on, proto, lport, prog, group, profile = "Any") => S.fw.rules.push({ name: disp.replace(/[^A-Za-z0-9]+/g, "-"), disp, dir, act, on, proto, lport, rport: "Any", raddr: "Any", prog: prog ?? "Any", group, profile });
  fr("File and Printer Sharing (SMB-In)", "Inbound", "Allow", true, "TCP", "445", "System", "File and Printer Sharing", "Private");
  fr("File and Printer Sharing (Echo Request - ICMPv4-In)", "Inbound", "Allow", false, "ICMPv4", "Any", null, "File and Printer Sharing", "Private");
  fr("Remote Desktop - User Mode (TCP-In)", "Inbound", "Allow", false, "TCP", "3389", null, "Remote Desktop");
  fr("Windows Remote Management (HTTP-In)", "Inbound", "Allow", false, "TCP", "5985", "System", "Windows Remote Management");
  fr("Core Networking - DNS (UDP-Out)", "Outbound", "Allow", true, "UDP", "Any", "%SystemRoot%\\system32\\svchost.exe", "Core Networking");
  S.fw.rules.at(-1).rport = "53";
  fr("Core Networking - DHCP (UDP-In)", "Inbound", "Allow", true, "UDP", "68", "%SystemRoot%\\system32\\svchost.exe", "Core Networking");
  fr("Tidebrowser", "Inbound", "Allow", true, "TCP", "Any", "C:\\Program Files\\Tidebrowser\\browser.exe", "");
  S.shares.push({ name: "ADMIN$", path: "C:\\Windows", desc: "Remote Admin", sys: true, acl: [] }, { name: "C$", path: "C:\\", desc: "Default share", sys: true, acl: [] }, { name: "IPC$", path: "", desc: "Remote IPC", sys: true, acl: [] });
  S.hotfix = [["KB5044030", "Update", 36], ["KB5046617", "Security Update", 6], ["KB5043937", "Update", 71]].map(([id, desc, n]) => ({ id, desc, t: Math.floor(day(n) / D) * D }));
  const g = rng(77);
  S.log("System", 6005, "EventLog", {}, { t: m.boot, quiet: 1 });
  S.log("System", 1074, "User32", {}, { t: m.boot - 4 * M, quiet: 1, msg: `The process C:\\Windows\\system32\\svchost.exe (${host}) has initiated the restart of computer ${host} on behalf of user NT AUTHORITY\\SYSTEM for the following reason: Operating System: Service pack (Planned)` });
  for (let t = m.boot + 5 * M; t < NOW - 45 * M; t += (6 + g() * 38) * M) {
    const x = g();
    if (x < 0.42) S.log("Security", 4624, null, { TargetUserName: "SYSTEM", LogonType: 5, IpAddress: "-" }, { t, quiet: 1 });
    else if (x < 0.55) S.log("Security", 4672, null, { SubjectUserName: "SYSTEM" }, { t, quiet: 1 });
    else if (x < 0.8) {
      const s = ["Windows Update", "Background Intelligent Transfer Service", "Windows Time", "Software Protection"][Math.floor(g() * 4)];
      S.log("System", 7036, "Service Control Manager", {}, { t, quiet: 1, msg: `The ${s} service entered the ${g() < 0.5 ? "running" : "stopped"} state.` });
    } else if (x < 0.93) S.log("Application", 1e3 + Math.floor(g() * 40), "ShipSync", {}, { t, quiet: 1, msg: `Synced ${1 + Math.floor(g() * 30)} manifests from files01.` });
    else S.log("System", 1014, "Microsoft-Windows-DNS-Client", {}, { t, quiet: 1, lvl: 3, msg: "Name resolution for the name wpad timed out after none of the configured DNS servers responded." });
  }
  S.log("Security", 4624, null, { TargetUserName: user, LogonType: 2, IpAddress: "127.0.0.1" }, { t: m.login, quiet: 1 });
  S.log("Security", 4672, null, { SubjectUserName: user }, { t: m.login + 20, quiet: 1 });
  m.env = { ALLUSERSPROFILE: "C:\\ProgramData", CommonProgramFiles: "C:\\Program Files\\Common Files", COMPUTERNAME: host, ComSpec: "C:\\Windows\\system32\\cmd.exe", HOMEDRIVE: "C:", LOGONSERVER: "\\\\" + host, NUMBER_OF_PROCESSORS: "8", OS: "Windows_NT", Path: "C:\\Windows\\system32;C:\\Windows;C:\\Windows\\System32\\Wbem;C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\;C:\\Users\\mira\\AppData\\Local\\Microsoft\\WindowsApps", PATHEXT: ".COM;.EXE;.BAT;.CMD;.VBS;.JS;.MSC", PROCESSOR_ARCHITECTURE: "AMD64", ProgramData: "C:\\ProgramData", ProgramFiles: "C:\\Program Files", "ProgramFiles(x86)": "C:\\Program Files (x86)", PSModulePath: "C:\\Program Files\\WindowsPowerShell\\Modules;C:\\Windows\\system32\\WindowsPowerShell\\v1.0\\Modules", PUBLIC: "C:\\Users\\Public", SystemDrive: "C:", SystemRoot: "C:\\Windows", USERDOMAIN: host, windir: "C:\\Windows" };
  m.places = [["Home", home], ["Desktop", home + "/Desktop"], ["Documents", home + "/Documents"], ["Downloads", home + "/Downloads"], ["Pictures", home + "/Pictures"], ["C:", "/C"], ["Recycle Bin", "/C/$Recycle.Bin"]];
  m.users = { [user]: { uid: 1001, groups: [user], home }, root: { uid: 0, groups: ["root"] } };
  m.unc = (s) => {
    const x = /^\\\\([^\\]+)\\([^\\]+)(.*)$/.exec(s);
    if (!x) return null;
    const h2 = x[1].toLowerCase();
    if (![host.toLowerCase(), "localhost", "127.0.0.1", "."].includes(h2)) return `/net/${h2}/${x[2]}${x[3].replace(/\\/g, "/")}`;
    const sh = S.shares.find((q2) => q2.name.toLowerCase() === x[2].toLowerCase());
    return sh ? (m.toVfs2(sh.path) + x[3].replace(/\\/g, "/")).replace(/\/$/, "") : null;
  };
  m.toVfs2 = (p) => p.replace(/^([A-Za-z]):/, (y, c) => "/" + c.toUpperCase()).replace(/\\/g, "/").replace(/\/$/, "");
  m.web = async (u) => {
    const b = m.sites?.[u.replace(/\/$/, "")];
    const hst = /^https?:\/\/([^/:]+)(?::(\d+))?/.exec(u);
    if (!hst) throw new Error("Invalid URI: The format of the URI could not be determined.");
    const ip = S.resolve(hst[1]);
    if (!ip) throw new Error(`The remote name could not be resolved: '${hst[1]}'`);
    const port = +(hst[2] ?? (u.startsWith("https") ? 443 : 80));
    if (S.blockedOut(ip, port) || b === void 0 && !S.portOpen(ip, port)) throw new Error("Unable to connect to the remote server");
    if (b === void 0) throw new Error("The remote server returned an error: (404) Not Found.");
    return { body: b, code: 200 };
  };
  m.startExe = (p, A) => {
    const n = vfs.get(p);
    const x = procs.spawn({ name: p.split("/").pop(), cmd: [toWin(p), ...A].join(" "), path: p, user: me, ppid: 3020, pub: n.pub, desc: "" });
    return { pid: x.pid };
  };
  R.quiet = false;
  setup(m, d);
  return m;
}
function setup(m, d) {
  const S = m.sys, V = m.vfs, R = m.reg, now = m.now();
  const ago = (s) => {
    const x = /^([\d.]+)\s*(s|m|h|d)$/.exec(String(s));
    return x ? now - x[1] * { s: 1e3, m: 6e4, h: 36e5, d: D }[x[2]] : Date.parse(s + "Z");
  };
  for (const [n, g] of Object.entries(d.groups ?? {})) if (!S.group(n)) S.addGroup(n, { desc: g?.desc ?? "", members: g?.members ?? [] });
  else S.group(n).members.push(...g.members ?? []);
  for (const [n, u] of Object.entries(d.users ?? {})) {
    if (u === null) {
      S.users.delete(n.toLowerCase());
      for (const g of S.groups.values()) g.members = g.members.filter((x2) => x2.toLowerCase() !== n.toLowerCase());
      continue;
    }
    const { groups, last, set, ...o } = u;
    const x = S.user(n) ? Object.assign(S.user(n), o) : S.addUser(n, o);
    if (last) x.last = ago(last);
    if (set) x.set = ago(set);
    for (const g of groups ?? (S.group("Users").members.includes(n) ? [] : ["Users"])) if (!S.group(g).members.includes(n)) S.group(g).members.push(n);
  }
  for (const f of d.files ?? []) {
    const p = f.path.startsWith("/") ? f.path : m.toVfs2(f.path);
    let c = f.content ?? "";
    if (typeof c === "string") c = c.replace(/%NOISE(\d+)%/g, (x, k) => noise(300, +k));
    if (f.exe) c = exe(420 + f.exe * 3, f.exe, f.strings ? "\0\0" + f.strings.join("\0") + "\0" : "");
    V.put(p, { type: f.dir ? "d" : "f", data: c, bin: !!f.binary || !!f.exe, owner: f.owner ?? (/^\/C\/Users\/(\w+)/.exec(p)?.[1] ?? "SYSTEM"), attr: f.attr, acl: f.acl, ads: f.zone ? { "Zone.Identifier": `[ZoneTransfer]
ZoneId=3
HostUrl=${f.zone}
`, ...f.ads ?? {} } : f.ads, pub: f.pub, mtime: f.at ? ago(f.at) : now - (f.age ?? 5) * D, size: f.size });
    if (f.acl2) {
      const n = V.get(p);
      n.acl2.L.push(...f.acl2.map((x) => ({ ...x })));
    }
  }
  for (const p of d.remove ?? []) {
    try {
      V.remove(p, null, { recursive: true, force: true });
    } catch {
    }
  }
  R.quiet = true;
  for (const [k, v] of Object.entries(d.registry ?? {})) {
    if (v === null) {
      R.del(k);
      continue;
    }
    R.make(k);
    for (const [n, x] of Object.entries(v)) {
      if (x === null) R.delVal(k, n);
      else if (x && typeof x === "object" && !Array.isArray(x)) R.set(k, n === "(default)" ? "" : n, x.v, x.t);
      else R.set(k, n === "(default)" ? "" : n, x);
    }
  }
  R.quiet = false;
  for (const s of d.services ?? []) {
    const { unit, ...o } = s;
    const n = o.name ?? unit;
    const x = S.svc(n);
    if (x) {
      const st = o.status;
      Object.assign(x, o);
      if (st === "Stopped" && x.pid) S.down(x);
      if (o.start) {
        R.quiet = true;
        R.set(`HKLM\\SYSTEM\\CurrentControlSet\\Services\\${x.name}`, "Start", { Automatic: 2, AutomaticDelayedStart: 2, Manual: 3, Disabled: 4 }[o.start], "DWord");
        R.quiet = false;
      }
      if (typeof o.fail === "string") x.check = () => V.exists(o.needs ?? "/nope") ? null : o.fail;
    } else {
      const y = S.newSvc({ ...o, status: "Stopped" }, null, true);
      if (o.fail) y.check = () => o.needs && V.exists(o.needs) ? null : o.fail;
      if (o.status === "Running") {
        S.up(y);
        y.t = ago(o.since ?? "2d");
        const p = m.procs.get(y.pid);
        if (p) p.t = y.t;
      }
    }
  }
  for (const t of d.tasks ?? []) S.addTask({ ...t, trig: (t.trig ?? []).map((g) => ({ ...g, at: typeof g.at === "string" ? (+g.at.split(":")[0] * 60 + +g.at.split(":")[1]) * 6e4 : g.at, rep: g.rep ? g.rep * 6e4 : void 0 })), made: ago(t.made ?? "30d"), last: t.last ? ago(t.last) : null, res: t.res ?? 0 }, null, true);
  for (const p of d.procs ?? []) {
    const x = m.procs.add({ threads: 6, rss: 14e3, tcpu: 2, cpu: 0, user: `${m.host}\\${m.user}`, ...p, path: p.path && (p.path.startsWith("/") ? p.path : m.toVfs2(p.path)) });
    x.t = ago(p.since ?? "1h");
  }
  for (const e of d.events ?? []) {
    const n = e.repeat ?? 1;
    for (let i = 0; i < n; i++) S.log(e.log ?? "Security", e.id, e.prov, { ...e.data ?? {} }, { t: ago(e.at) + i * (e.step ?? 7) * 1e3, lvl: e.lvl, msg: e.msg, force: true, quiet: true });
  }
  if (d.net) {
    const { conns, hosts, dns, ifs, ...o } = d.net;
    S.net.conns.push(...(conns ?? []).map((c) => ({ laddr: "0.0.0.0", raddr: "0.0.0.0", rport: 0, state: "Listen", ...c })));
    Object.assign(S.net.hosts, hosts ?? {});
    Object.assign(S.net.dns, dns ?? {});
    (ifs ?? []).forEach((x, i) => Object.assign(S.net.ifs[i], x));
    Object.assign(S.net, o);
  }
  if (d.gooddns) S.dnsOk = () => S.net.ifs[0].dns?.includes(d.gooddns);
  for (const s of d.shares ?? []) S.shares.push({ desc: "", acl: [["Everyone", "Allow", "Read"]], ...s });
  for (const r of d.fwrules ?? []) S.fw.rules.push({ name: r.disp.replace(/[^A-Za-z0-9]+/g, "-"), dir: "Inbound", act: "Allow", on: true, proto: "TCP", lport: "Any", rport: "Any", raddr: "Any", prog: "Any", group: "", profile: "Any", ...r });
  if (d.fwprofiles) Object.assign(S.fw.profiles, d.fwprofiles);
  if (d.defender) Object.assign(S.def, d.defender);
  if (d.policy) for (const [k, v] of Object.entries(d.policy)) typeof v === "object" ? Object.assign(S.policy[k], v) : S.policy[k] = v;
  if (d.updates) S.updates = d.updates;
  if (d.hotfix) S.hotfix = d.hotfix.map((x) => ({ ...x, t: Math.floor(ago(x.at) / D) * D }));
  if (d.volumes) for (const [k, v] of Object.entries(d.volumes)) {
    S.volumes[k] = { ...S.volumes[k] ?? { fs: "NTFS", label: "", bl: "Off" }, ...v };
    if (!V.exists("/" + k)) V.put("/" + k, { type: "d", acl: ["admins:F", "system:F", "au:M", "users:RX"] });
  }
  if (d.smb1) S.smb1 = true;
  m.sites = d.sites ?? {};
  Object.assign(m.assoc, d.assoc ?? {});
  m.history = [...d.history ?? []];
  if (d.env) Object.assign(m.env, d.env);
}

// src/kits/win/apps.js
var lang = (admin, cmdMode) => ({
  parse: (l, t) => t.sh.parse(l),
  complete: (sh, v) => sh.complete(v),
  more: (e) => e instanceof PSIncomplete,
  syntax: (e, l, t) => {
    if (!(e instanceof PSSyntax)) return false;
    t.write(`\x1B[31m${t.sh.syntaxText(l, e)}\x1B[0m
`);
    return true;
  },
  crash: (e) => `The simulation stopped at this command: ${e.message}
`,
  hist: false,
  cont: () => [">> "],
  keys: ["|", "\\", "-", "$", '"', "'"],
  prompt: (p) => [p.ps, h("b.p-w", {}, p.dir), p.sym + (p.ps ? " " : "")],
  start: (t, note) => {
    const sh = new PSShell({ m: t.m, admin, note, cmdMode });
    sh.term = t;
    t.m.sh = sh;
    return sh;
  },
  hello: (t) => {
    if (typeof t.m.banner === "string") t.write(t.m.banner + "\n\n");
    else if (t.m.banner !== false) t.write(cmdMode ? "Microsoft Windows [Version 10.0.26100.2161]\nThis is a simulated computer. Nothing here can harm yours.\n\n" : `Windows PowerShell${admin ? ", with administrator rights" : ""}

This is a simulated computer. Nothing here can harm yours.
\x1B[32mGet-Help Get-Process\x1B[0m explains a command. \x1B[32mTab\x1B[0m completes a word. \x1B[32mCtrl+C\x1B[0m stops a command.

`);
  }
});
function consent(desk, app, publisher, run, icon) {
  const S = desk.ctx0?.state, m = desk.machine;
  const lua = m.reg.val("HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "EnableLUA"), beh = m.reg.val("HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "ConsentPromptBehaviorAdmin");
  if (lua === 0 || beh === 0) {
    S?.note("uac-silent", app);
    run();
    return;
  }
  S?.note("uac-seen", app);
  const out = (ok) => {
    S?.note(ok ? "uac-yes" : "uac-no", app);
    play(ok ? "open" : "close");
    anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).then(() => b.remove());
    if (ok) run();
  };
  const b = h("div.dlg-b.uac", { onKeydown: (e) => {
    e.stopPropagation();
    if (e.key === "Escape") out(false);
  } }, h("div.uac-w", { role: "alertdialog", ariaLabel: "User Account Control" }, h("small", {}, "User Account Control"), h("b", {}, "Do you want to allow this app to make changes to your device?"), h("div.uac-a", {}, appIcon(icon, 40), h("div", {}, h("b", {}, app), h("span", {}, publisher ? `Verified publisher: ${publisher}` : "Publisher: Unknown"), h("span", {}, "File origin: Hard drive on this computer"))), h("div.uac-f", {}, h("button.btn.pri", { type: "button", onClick: () => out(true) }, "Yes"), h("button.btn", { type: "button", onClick: () => out(false) }, "No"))));
  b.classList.toggle("warn", !publisher);
  desk.root.append(b);
  anim(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
  b.querySelector(publisher ? ".pri" : ".btn:not(.pri)").focus();
  play("tick");
}
var once = (name, icon) => (desk, go) => {
  consent(desk, name, "Microsoft Windows", go, icon);
  return false;
};
var PSW = { w: 940, h: 540, min: [340, 220], single: false };
var apps = {
  powershell: { title: "PowerShell", desc: "terminal command line shell", ...PSW, create: termApp(lang(false, false), () => "Windows PowerShell") },
  psadmin: { title: "PowerShell (Admin)", desc: "terminal administrator elevated", ...PSW, before: once("Windows PowerShell", "powershell"), create: termApp(lang(true, false), () => "Administrator: Windows PowerShell") },
  cmd: { title: "Command Prompt", desc: "cmd dos terminal", ...PSW, create: termApp(lang(false, true), () => "Command Prompt") }
};
var t2 = (t) => t ? dfmt(new Date(t), "M/d/yyyy h:mm:ss tt") : "";
var val = (i) => i.value;
var live = (el, sig, draw) => {
  let s = sig();
  const t = setInterval(() => {
    if (!el.isConnected || el.querySelector(".w-dlg")) return;
    const n = sig();
    if (n !== s) {
      s = n;
      draw();
    }
  }, 450);
  return () => clearInterval(t);
};
var fail = (ctx, t) => {
  play("bad");
  ctx.desk.notify("This did not work", t, { kind: "bad" });
};
var guard = (ctx, f) => {
  try {
    const r = f();
    play("tick");
    return r ?? true;
  } catch (e) {
    fail(ctx, e instanceof SysErr ? { DEPS: `Other running services depend on it: ${e.message}`, NOSTOP: "Windows does not allow this service to be stopped.", DISABLED: "The service is disabled. Change its start type first.", STOPPED: "The service is not running.", RUNNING: "The service is already running.", FAILED: e.message, PWPOLICY: e.message, EXISTS: e.message }[e.code] ?? e.message : e.message);
    return false;
  }
};
function dialog(el, title, body, { ok = "OK", run, cancel = "Cancel", extra } = {}) {
  el.querySelector(".w-dlg")?.remove();
  const close = () => d.remove();
  const d = h("div.w-dlg", { onKeydown: (e) => {
    e.stopPropagation();
    if (e.key === "Escape") close();
  } }, h("form", { role: "dialog", ariaLabel: title, onSubmit: (e) => {
    e.preventDefault();
    if (run?.() !== false) close();
  } }, h("div.w-dh", {}, h("b", {}, title), h("button.ib", { type: "button", ariaLabel: "Close", onClick: close }, line("close", 16))), h("div.w-db", {}, body), h("div.w-df", {}, extra, h("span.sp"), run && h("button.btn.sm", { type: "button", onClick: close }, cancel), h("button.btn.sm.pri", { type: "submit" }, ok))));
  el.append(d);
  anim(d.firstChild, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 140 });
  (d.querySelector("input:not([readonly]),select") ?? d.querySelector(".pri")).focus();
  return { d, close };
}
var row = (l, x) => h("label.w-row", {}, h("span", {}, l), x);
var field = (v = "", o = {}) => h("input", { type: "text", value: v, spellcheck: false, autocomplete: "off", ...o });
var pick = (L, v, o = {}) => h("select", o, L.map((x) => {
  const [k, t] = Array.isArray(x) ? x : [x, x];
  return h("option", { value: k, selected: k === v }, t);
}));
function grid(cols, { onOpen, onPick, menu, label }) {
  let rows = [], sel = null, sort = [0, 1];
  const head = h("div.w-h"), body = h("div.w-b"), el = h("div.w-t", { tabIndex: 0, role: "grid", ariaLabel: label, "data-focus": "", style: { "--c": cols.map((c) => c.w ?? "1fr").join(" ") } }, head, body);
  el.dataset.focus = "";
  const cell = (c, r) => {
    const v = c.v(r);
    return v == null ? "" : v;
  };
  const pick1 = (r, quiet) => {
    sel = r?.key ?? null;
    for (const x of body.children) {
      const on = x._r?.key === sel;
      x.classList.toggle("sel", on);
      x.setAttribute("aria-selected", on);
    }
    if (!quiet) onPick?.(r);
  };
  const draw = () => {
    clear(head).append(...cols.map((c, i) => h("button", { type: "button", class: c.cls ?? "", onClick: () => {
      sort = [i, sort[0] === i ? -sort[1] : 1];
      draw();
    } }, c.h, sort[0] === i && sort[1] ? h("small", {}, sort[1] > 0 ? " ▲" : " ▼") : "")));
    const S = cols[sort[0]];
    const L = sort[1] ? [...rows].sort((a, b) => {
      const x = (S.s ?? S.v)(a), y = (S.s ?? S.v)(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").toLowerCase() < String(y ?? "").toLowerCase() ? -1 : String(x ?? "").toLowerCase() > String(y ?? "").toLowerCase() ? 1 : 0) * sort[1];
    }) : rows;
    const top = el.scrollTop;
    clear(body).append(...L.map((r) => {
      const x = h("div.w-r", { role: "row", class: `${r.cls ?? ""} ${r.key === sel ? "sel" : ""}`, onClick: () => pick1(r), onDblclick: () => onOpen?.(r), onContextmenu: (e) => {
        e.preventDefault();
        e.stopPropagation();
        pick1(r);
        menu?.(e, r);
      } }, cols.map((c) => h("span", { class: c.cls ?? "" }, r.icon && c === cols[0] ? r.icon() : "", cell(c, r))));
      x._r = r;
      return x;
    }));
    if (!L.length) body.append(h("p.w-0", {}, "Nothing here."));
    el.scrollTop = top;
  };
  el.addEventListener("keydown", (e) => {
    const L = [...body.children].filter((x) => x._r);
    const i = L.findIndex((x) => x._r.key === sel);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const x = L[Math.max(0, Math.min(L.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
      if (x) {
        pick1(x._r);
        x.scrollIntoView({ block: "nearest" });
      }
    } else if (e.key === "Enter" && i >= 0) {
      e.preventDefault();
      onOpen?.(L[i]._r);
    } else if (e.key.length === 1 && !e.ctrlKey) {
      const x = L.find((y, k) => k > i && String(cell(cols[0], y._r)).toLowerCase().startsWith(e.key.toLowerCase())) ?? L.find((y) => String(cell(cols[0], y._r)).toLowerCase().startsWith(e.key.toLowerCase()));
      if (x) {
        pick1(x._r);
        x.scrollIntoView({ block: "nearest" });
      }
    }
  });
  return { el, set: (R, o = {}) => {
    rows = R;
    if (o.sort) sort = o.sort;
    draw();
  }, get sel() {
    return rows.find((r) => r.key === sel) ?? null;
  }, pick: (k) => {
    const r = rows.find((x) => x.key === k);
    if (r) {
      pick1(r);
      [...body.children].find((x) => x._r === r)?.scrollIntoView({ block: "nearest" });
    }
  } };
}
apps.services = { title: "Services", w: 940, h: 540, min: [340, 300], desc: "start stop service", before: once("Services", "services"), create(el, ctx) {
  const m = ctx.machine, S = m.sys, who = m.token(m.user, true), note = (...a) => ctx.state?.note(...a);
  const info = h("div.w-s");
  const ST = { Automatic: "Automatic", AutomaticDelayedStart: "Automatic (Delayed Start)", Manual: "Manual", Disabled: "Disabled" };
  let q = "";
  const go = (s, what) => {
    guard(ctx, () => {
      if (what === "start") S.startSvc(s.name, who);
      if (what === "stop") S.stopSvc(s.name, who);
      if (what === "restart") {
        S.stopSvc(s.name, who);
        S.startSvc(s.name, who);
        note("svc-restarted", s.name);
      }
    });
    draw();
  };
  const props = (r) => {
    const s = r.s;
    note("svc-props", s.name);
    let tab = 0;
    const st = pick(Object.entries(ST), s.start, { ariaLabel: "Startup type" }), rec = pick([["no", "Take no action"], ["yes", "Restart the service"]], s.recover ? "yes" : "no", { ariaLabel: "If the service fails" });
    const p0 = () => [row("Service name", field(s.name, { readOnly: true })), row("Display name", field(s.disp, { readOnly: true })), row("Description", h("p.w-p", {}, s.desc || "-")), row("Path to executable", field(s.path, { readOnly: true })), row("Startup type", st), row("Service status", h("div.w-in", {}, h("b", {}, s.status), h("button.btn.sm", { type: "button", disabled: s.status === "Running", onClick: () => {
      go(s, "start");
      show();
    } }, "Start"), h("button.btn.sm", { type: "button", disabled: s.status !== "Running", onClick: () => {
      go(s, "stop");
      show();
    } }, "Stop")))], p1 = () => [row("Log on as", field({ LocalSystem: "Local System account" }[s.acct] ?? s.acct, { readOnly: true })), h("p.dim", {}, "The service has the rights of this account. A service that runs as Local System can do everything on this computer.")], p2 = () => [row("If the service fails", rec), h("p.dim", {}, "Windows can start a service again by itself when it ends unexpectedly.")], p3 = () => {
      const k = S.svcs.filter((x) => x.deps?.some((d) => d.toLowerCase() === s.name.toLowerCase()));
      return [h("b", {}, "This service depends on"), h("ul", {}, (s.deps?.length ? s.deps : ["No dependencies"]).map((d) => h("li", {}, S.svc(d)?.disp ?? d))), h("b", {}, "These services depend on it"), h("ul", {}, (k.length ? k.map((x) => x.disp) : ["No dependencies"]).map((d) => h("li", {}, d)))];
    };
    const bx = h("div"), tabs = h("div.w-tabs", {}, ["General", "Log On", "Recovery", "Dependencies"].map((t, i) => h("button", { type: "button", onClick: () => {
      tab = i;
      show();
    } }, t)));
    const show = () => {
      [...tabs.children].forEach((b, i) => b.classList.toggle("on", i === tab));
      clear(bx).append(...[p0, p1, p2, p3][tab]());
    };
    show();
    dialog(el, `${s.disp} Properties`, [tabs, bx], { run: () => {
      if (st.value !== s.start) guard(ctx, () => S.setStart(s.name, st.value, who));
      if (rec.value === "yes" !== !!s.recover) {
        s.recover = rec.value === "yes";
        note("svc-recover", s.name);
      }
      draw();
    } });
  };
  const g = grid([{ h: "Name", v: (r) => r.s.disp, w: "minmax(170px,1.5fr)" }, { h: "Description", v: (r) => r.s.desc, w: "minmax(0,1.7fr)", cls: "x" }, { h: "Status", v: (r) => r.s.status === "Running" ? "Running" : "", w: "76px" }, { h: "Startup Type", v: (r) => ST[r.s.start], w: "170px", cls: "x" }, { h: "Log On As", v: (r) => r.s.acct.replace("NT AUTHORITY\\", "").replace("LocalSystem", "Local System"), w: "124px", cls: "x" }], { label: "Services", onOpen: props, onPick: () => side(), menu: (e, r) => ctx.desk.menu(e, [{ label: "Start", off: r.s.status === "Running", run: () => go(r.s, "start") }, { label: "Stop", off: r.s.status !== "Running", run: () => go(r.s, "stop") }, { label: "Restart", off: r.s.status !== "Running", run: () => go(r.s, "restart") }, null, { label: "Properties", run: () => props(r) }]) });
  const side = () => {
    const r = g.sel;
    clear(info).append(...r ? [h("b", {}, r.s.disp), h("div.w-in", {}, r.s.status !== "Running" ? h("button.btn.sm", { type: "button", onClick: () => go(r.s, "start") }, "Start") : [h("button.btn.sm", { type: "button", onClick: () => go(r.s, "stop") }, "Stop"), h("button.btn.sm", { type: "button", onClick: () => go(r.s, "restart") }, "Restart")], h("button.btn.sm", { type: "button", onClick: () => props(r) }, "Properties")), h("p", {}, r.s.desc || "No description.")] : [h("p.dim", {}, "Select a service to see its description. Double-click it for all settings.")]);
  };
  const draw = () => {
    g.set(S.svcs.filter((s) => !q || (s.disp + s.name).toLowerCase().includes(q)).map((s) => ({ key: s.name, s })));
    side();
  };
  const f = h("input.w-q", { placeholder: "Find a service", ariaLabel: "Find a service", spellcheck: false, onInput: () => {
    q = f.value.trim().toLowerCase();
    draw();
  } });
  el.append(h("div.w-top", {}, f), h("div.w-m.sv", {}, info, g.el));
  draw();
  return { close: live(el, () => S.svcs.map((s) => s.name + s.status + s.start).join(), draw) };
} };
apps.regedit = { title: "Registry Editor", w: 940, h: 540, min: [340, 300], desc: "registry keys values", before: once("Registry Editor", "regedit"), create(el, ctx) {
  const m = ctx.machine, R = m.reg, who = m.token(m.user, true), note = (...a) => ctx.state?.note(...a);
  const open = /* @__PURE__ */ new Set([""]);
  let cur = "HKLM";
  const addr = h("input.w-a", { spellcheck: false, ariaLabel: "Address", onKeydown: (e) => {
    if (e.key === "Enter") {
      const k = R.real(addr.value.replace(/^Computer\\/i, ""));
      if (k) go(k, true);
      else fail(ctx, `There is no key ${addr.value}`);
    }
  } });
  const tree = h("div.w-tree", { role: "tree", tabIndex: 0, ariaLabel: "Keys" });
  const kids = (p) => p === "" ? [...R.root.keys()] : [...R.get(p)?.sub.values() ?? []].map((x) => p + "\\" + x.name);
  const go = (p, reveal) => {
    cur = p;
    note("regread", p);
    if (reveal) {
      const x = p.split("\\");
      for (let i = 1; i < x.length; i++) open.add(x.slice(0, i).join("\\"));
    }
    draw();
    tree.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
  };
  const drawTree = () => {
    const top = tree.scrollTop;
    const L = [];
    const walk = (p, d) => {
      for (const k of kids(p)) {
        const has = !!R.get(k)?.sub.size, on = open.has(k);
        L.push(h("div.w-n", { role: "treeitem", ariaExpanded: has ? String(on) : null, class: k === cur ? "sel" : "", style: { paddingLeft: 6 + d * 15 + "px" }, onClick: (e) => {
          if (e.target.closest(".w-tw")) {
            on ? open.delete(k) : open.add(k);
            drawTree();
          } else go(k);
        }, onDblclick: () => {
          on ? open.delete(k) : open.add(k);
          drawTree();
        }, onContextmenu: (e) => {
          e.preventDefault();
          e.stopPropagation();
          go(k);
          ctx.desk.menu(e, [{ label: "New key", run: () => newKey(k) }, { label: "Delete", danger: true, off: !k.includes("\\"), run: () => delKey(k) }, null, { label: "Copy key name", run: () => navigator.clipboard?.writeText(regFull(k)).catch(() => {
          }) }]);
        } }, h("i.w-tw", {}, has ? line(on ? "chev" : "fwd", 13) : ""), h("span", {}, d ? k.split("\\").at(-1) : regFull(k))));
        if (on) walk(k, d + 1);
      }
    };
    walk("", 0);
    clear(tree).append(...L);
    tree.scrollTop = top;
  };
  const g = grid([{ h: "Name", v: (r) => r.v.n || "(Default)", w: "minmax(130px,1fr)" }, { h: "Type", v: (r) => TN[r.v.t] ?? "REG_SZ", w: "118px", cls: "x" }, { h: "Data", v: (r) => r.v.d === void 0 ? "(value not set)" : /Word/.test(r.v.t) ? `${rv(r.v).replace("0x", "0x").padEnd(3)} (${r.v.d})` : rv(r.v), w: "minmax(0,1.8fr)" }], { label: "Values", onOpen: (r) => edit(r.v), menu: (e, r) => ctx.desk.menu(e, [{ label: "Modify", run: () => edit(r.v) }, { label: "Delete", danger: true, off: r.v.d === void 0, run: () => {
    ctx.desk.ask({ title: "Delete this value?", body: "Deleting certain registry values can make programs unstable.", ok: "Yes", cancel: "No", run: () => {
      guard(ctx, () => R.delVal(cur, r.v.n, who));
      draw();
    } });
  } }]) });
  const edit = (v) => {
    const num = /Word/.test(v.t);
    let hex = true;
    const i = field(num ? (v.d ?? 0).toString(16) : Array.isArray(v.d) ? v.d.join("\\0") : v.d ?? "", { ariaLabel: "Value data" });
    const base = num && h("div.seg", {}, [["Hexadecimal", true], ["Decimal", false]].map(([t, b]) => h("button", { type: "button", class: b ? "on" : "", onClick: (e) => {
      if (hex === b) return;
      const n = parseInt(i.value, hex ? 16 : 10) || 0;
      hex = b;
      i.value = n.toString(hex ? 16 : 10);
      for (const x of base.children) x.classList.toggle("on", x === e.currentTarget);
    } }, t)));
    dialog(el, `Edit ${num ? "DWORD (32-bit) Value" : "String"}`, [row("Value name", field(v.n || "(Default)", { readOnly: true })), row("Value data", i), num && row("Base", base)], { run: () => {
      const d = num ? parseInt(i.value, hex ? 16 : 10) : Array.isArray(v.d) ? i.value.split("\\0") : i.value;
      if (num && Number.isNaN(d)) {
        fail(ctx, "That is not a number.");
        return false;
      }
      guard(ctx, () => R.set(cur, v.n, d, v.t, who));
      draw();
    } });
  };
  const newVal = (t) => {
    const i = field("New Value #1", { ariaLabel: "Name" });
    dialog(el, `New ${t === "DWord" ? "DWORD (32-bit)" : "String"} Value`, row("Name", i), { ok: "Create", run: () => {
      if (!i.value.trim()) return false;
      const n = i.value.trim();
      if (guard(ctx, () => R.set(cur, n, t === "DWord" ? 0 : "", t, who))) {
        draw();
        setTimeout(() => edit(R.get(cur).vals.get(n.toLowerCase())), 30);
      }
    } });
  };
  const newKey = (k) => {
    const i = field("New Key #1", { ariaLabel: "Name" });
    dialog(el, "New Key", row("Name", i), { ok: "Create", run: () => {
      if (!i.value.trim()) return false;
      guard(ctx, () => R.make(k + "\\" + i.value.trim(), who));
      open.add(k);
      draw();
    } });
  };
  const delKey = (k) => ctx.desk.ask({ title: "Delete this key and all of its subkeys?", body: regFull(k), ok: "Yes", cancel: "No", danger: true, run: () => {
    if (guard(ctx, () => R.del(k, who))) go(k.replace(/\\[^\\]+$/, ""));
  } });
  const draw = () => {
    if (!R.get(cur)) cur = "HKLM";
    addr.value = "Computer\\" + regFull(cur);
    drawTree();
    const k = R.get(cur), ok = R.may(cur, who);
    const V = ok ? [...k.vals.values()] : [];
    if (!V.some((v) => v.n === "")) V.unshift({ n: "", t: "String", d: void 0 });
    g.set(V.map((v) => ({ key: v.n || "(Default)", v })));
    if (!ok) fail(ctx, "Even an administrator may not open this key. Only the system may.");
  };
  tree.addEventListener("keydown", (e) => {
    const N = [...tree.querySelectorAll(".w-n")], i = N.findIndex((x) => x.classList.contains("sel"));
    if (e.key === "ArrowDown") N[i + 1]?.click();
    else if (e.key === "ArrowUp") N[i - 1]?.click();
    else if (e.key === "ArrowRight") {
      open.add(cur);
      drawTree();
    } else if (e.key === "ArrowLeft") {
      open.delete(cur);
      drawTree();
    } else return;
    e.preventDefault();
  });
  el.append(h("div.w-top", {}, h("button.btn.sm", { type: "button", onClick: () => newKey(cur) }, "New key"), h("button.btn.sm", { type: "button", onClick: () => newVal("String") }, "New string"), h("button.btn.sm", { type: "button", onClick: () => newVal("DWord") }, "New DWORD")), addr, h("div.w-m.re", {}, tree, g.el));
  open.add("HKLM");
  open.add("HKLM\\SOFTWARE");
  open.add("HKCU");
  draw();
  return { close: live(el, () => {
    let n = "";
    for (const p of ["", ...open]) n += kids(p).length + ";";
    return n + [...R.get(cur)?.vals.values() ?? []].map((v) => v.n + v.d).join();
  }, draw), open: (a) => a?.path && go(R.real(a.path) ?? cur, true) };
} };
var LOGN = [["Application", "Application"], ["Security", "Security"], ["Setup", "Setup"], ["System", "System"], ["Microsoft-Windows-PowerShell/Operational", "PowerShell"], ["Microsoft-Windows-Windows Defender/Operational", "Windows Defender"], ["Microsoft-Windows-TaskScheduler/Operational", "Task Scheduler"]];
apps.eventvwr = { title: "Event Viewer", w: 1e3, h: 580, min: [340, 320], desc: "event logs security", before: once("Event Viewer", "eventvwr"), create(el, ctx) {
  const m = ctx.machine, S = m.sys, who = m.token(m.user, true), note = (...a) => ctx.state?.note(...a);
  let log = "System", F = {}, shown = 400, tab = "g";
  const nav = h("nav.w-nav"), cap = h("div.w-cap"), det = h("div.w-det");
  const g = grid([{ h: "Level", v: (r) => r.e.kw || LV[r.e.lvl], s: (r) => r.e.lvl, w: "minmax(112px,.7fr)" }, { h: "Date and Time", v: (r) => t2(r.e.t), s: (r) => r.e.t, w: "172px" }, { h: "Source", v: (r) => r.e.prov.replace("Microsoft-Windows-", ""), w: "minmax(0,1fr)", cls: "x" }, { h: "Event ID", v: (r) => r.e.id, w: "78px" }, { h: "About", v: (r) => S.text(r.e).split("\n")[0], w: "minmax(0,1.6fr)", cls: "x" }], { label: "Events", onPick: (r) => one(r?.e), onOpen: (r) => one(r.e) });
  const one = (e) => {
    if (!e) {
      clear(det).append(h("p.dim", {}, "Click an event to read it."));
      return;
    }
    note("ev-open", String(e.id));
    ctx.state?.set("ev.rec", e.rec);
    const seg = h("div.seg", {}, [["g", "General"], ["x", "Details (XML)"]].map(([k, t]) => h("button", { type: "button", class: tab === k ? "on" : "", onClick: () => {
      tab = k;
      one(e);
    } }, t)));
    clear(det).append(h("div.w-in", {}, h("b", {}, `Event ${e.id}, ${e.prov.replace("Microsoft-Windows-", "")}`), h("span.sp"), seg), h("pre.w-msg", {}, tab === "g" ? S.text(e) : xml({ m }, e).replace(/></g, ">\n<")), h("small.dim", {}, `${log}, record ${e.rec}, ${t2(e.t)}, computer ${m.host}`));
  };
  const filt = () => {
    const id = field(F.idText ?? "", { placeholder: "4624, 4625", ariaLabel: "Event IDs" }), tm = pick([["", "Any time"], ["3600", "Last hour"], ["43200", "Last 12 hours"], ["86400", "Last 24 hours"], ["604800", "Last 7 days"]], F.tm ?? "", { ariaLabel: "Logged" }), tx = field(F.q ?? "", { ariaLabel: "Words in the text" });
    const lv = [["Critical", 1], ["Error", 2], ["Warning", 3], ["Information", 4]].map(([t, n]) => [n, h("input", { type: "checkbox", checked: !!F.lvl?.includes(n) }), t]);
    dialog(el, "Filter Current Log", [row("Logged", tm), row("Event level", h("div.w-ck", {}, lv.map(([, i, t]) => h("label", {}, i, t)))), row("Event IDs", id), row("Words in the text", tx)], { run: () => {
      const L = lv.filter(([, i]) => i.checked).map(([n]) => n);
      F = { tm: tm.value, idText: id.value, ids: (id.value.match(/\d+/g) ?? []).map(Number), q: tx.value.trim().toLowerCase(), lvl: L.length ? L.includes(4) ? [...L, 0] : L : null };
      note("ev-filter", `${log}:${id.value.replace(/\s/g, "")}`);
      draw();
    } });
  };
  const draw = () => {
    clear(nav).append(h("small", {}, "Windows Logs"), ...LOGN.map(([k, t], i) => [i === 4 && h("small", {}, "Applications and Services"), h("button", { type: "button", class: k === log ? "on" : "", onClick: () => {
      log = k;
      F = {};
      shown = 400;
      note("ev-log", k);
      draw();
      one(null);
    } }, t)]).flat().filter(Boolean));
    const all = S.events.filter((e) => e.log === log);
    const now = m.now();
    const L = all.filter((e) => (!F.ids?.length || F.ids.includes(e.id)) && (!F.lvl || F.lvl.includes(e.lvl)) && (!F.tm || now - e.t <= F.tm * 1e3) && (!F.q || S.text(e).toLowerCase().includes(F.q)));
    const on = F.ids?.length || F.lvl || F.tm || F.q;
    clear(cap).append(h("b", {}, LOGN.find(([k]) => k === log)[1]), h("span", {}, on ? `${L.length} of ${all.length} events` : `Number of events: ${all.length}`), h("span.sp"), h("button.btn.sm", { type: "button", onClick: filt }, "Filter"), on ? h("button.btn.sm", { type: "button", onClick: () => {
      F = {};
      draw();
    } }, "Clear filter") : "", h("button.btn.sm", { type: "button", onClick: () => ctx.desk.ask({ title: `Clear the ${log} log?`, body: "All events in it will be gone. Windows writes down who did it.", ok: "Clear", danger: true, run: () => {
      S.clearLog(log, who);
      note("log-cleared", log);
      draw();
    } }) }, "Clear log"));
    g.set(L.slice(-shown).reverse().map((e) => ({ key: e.rec, e, cls: e.lvl === 2 || e.lvl === 1 || e.id === 4625 ? "e" : e.lvl === 3 ? "w" : "i", icon: () => h("i.w-l") })), { sort: [1, 0] });
    if (L.length > shown) g.el.append(h("p.w-0", {}, `The newest ${shown} of ${L.length} are shown. Use a filter to see others.`));
  };
  el.append(h("div.w-m.ev", {}, nav, h("div.w-c", {}, cap, g.el, det)));
  draw();
  one(null);
  return { close: live(el, () => S.events.length + ":" + S.rec, draw) };
} };
apps.usersapp = { title: "Users and Groups", w: 860, h: 500, min: [340, 300], desc: "local users groups accounts lusrmgr", before: once("Local Users and Groups", "usersapp"), create(el, ctx) {
  const m = ctx.machine, S = m.sys, who = m.token(m.user, true), note = (...a) => ctx.state?.note(...a);
  const c = { m, sys: S, who, sh: { note } };
  let tab = "u";
  const box = h("div.w-c"), nav = h("nav.w-nav");
  const uProps = (u) => {
    note("user-props", u.name);
    const on = h("input", { type: "checkbox", checked: !u.on }), nv = h("input", { type: "checkbox", checked: u.never }), fn = field(u.full, { ariaLabel: "Full name" }), ds = field(u.desc, { ariaLabel: "Description" });
    dialog(el, `${u.name} Properties`, [row("Full name", fn), row("Description", ds), row("", h("div.w-ck", {}, h("label", {}, nv, "Password never expires"), h("label", {}, on, "Account is disabled"))), row("Member of", h("p.w-p", {}, S.groupsOf(u.name).map((x) => x.name).join(", ") || "No group")), row("Last sign-in", h("p.w-p", {}, t2(u.last) || "Never")), row("Security ID", h("code", {}, u.sid))], { run: () => {
      u.full = fn.value;
      u.desc = ds.value;
      u.never = nv.checked;
      if (on.checked === u.on) enable(c, u, !on.checked);
      draw();
    } });
  };
  const pwd = (u) => {
    const a = field("", { type: "password", ariaLabel: "New password" }), b = field("", { type: "password", ariaLabel: "Confirm password" });
    dialog(el, `Set password for ${u.name}`, [h("p.dim", {}, "Use an invented password here. The owner loses access to files that were encrypted with the old one."), row("New password", a), row("Confirm", b)], { run: () => {
      if (a.value !== b.value) {
        fail(ctx, "The passwords are not the same.");
        return false;
      }
      return guard(ctx, () => setPw(c, u, a.value));
    } });
  };
  const newU = () => {
    const n = field("", { ariaLabel: "User name" }), f = field("", { ariaLabel: "Full name" }), p = field("", { type: "password", ariaLabel: "Password" });
    dialog(el, "New User", [row("User name", n), row("Full name", f), row("Password", p)], { ok: "Create", run: () => {
      if (!n.value.trim()) return false;
      const r = guard(ctx, () => {
        S.pwCheck(p.value);
        const u = mkUser(c, n.value.trim(), p.value, { full: f.value });
        S.group("Users").members.push(u.name);
      });
      draw();
      return r;
    } });
  };
  const gProps = (x) => {
    note("group-props", x.name);
    const list = h("div.w-mem");
    const add = pick(["", ...[...S.users.values()].map((u) => u.name)], "", { ariaLabel: "Add a member" });
    const show = () => clear(list).append(...x.members.length ? x.members.map((n) => h("div", {}, h("span", {}, n), h("button.btn.sm", { type: "button", onClick: () => {
      member_(c, x, S.user(n) ?? { name: n }, false);
      show();
      draw();
    } }, "Remove"))) : [h("p.dim", {}, "Nobody is in this group.")]);
    show();
    add.addEventListener("change", () => {
      const u = S.user(add.value);
      if (u && !x.members.some((y) => y.toLowerCase() === u.name.toLowerCase())) {
        member_(c, x, u, true);
        show();
        draw();
      }
      add.value = "";
    });
    dialog(el, `${x.name} Properties`, [h("p.dim", {}, x.desc), row("Members", list), row("Add", add)]);
  };
  const U = grid([{ h: "Name", v: (r) => r.u.name, w: "minmax(130px,.8fr)" }, { h: "Full Name", v: (r) => r.u.full, w: "minmax(0,.8fr)", cls: "x" }, { h: "Status", v: (r) => r.u.on ? "Active" : "Disabled", w: "86px" }, { h: "Description", v: (r) => r.u.desc, w: "minmax(0,1.6fr)", cls: "x" }], { label: "Users", onOpen: (r) => uProps(r.u), menu: (e, r) => ctx.desk.menu(e, [{ label: "Set password", run: () => pwd(r.u) }, { label: r.u.on ? "Disable" : "Enable", run: () => {
    enable(c, r.u, !r.u.on);
    draw();
  } }, null, { label: "Delete", danger: true, run: () => ctx.desk.ask({ title: `Delete the user ${r.u.name}?`, body: "Its security ID is gone for good. A new user with the same name does not get the old rights back.", ok: "Delete", danger: true, run: () => {
    rmUser(c, r.u);
    draw();
  } }) }, null, { label: "Properties", run: () => uProps(r.u) }]) }), Gr = grid([{ h: "Name", v: (r) => r.g.name, w: "minmax(150px,.8fr)" }, { h: "Members", v: (r) => r.g.members.join(", "), w: "minmax(0,.9fr)", cls: "x" }, { h: "Description", v: (r) => r.g.desc, w: "minmax(0,1.6fr)", cls: "x" }], { label: "Groups", onOpen: (r) => gProps(r.g), menu: (e, r) => ctx.desk.menu(e, [{ label: "Properties", run: () => gProps(r.g) }]) });
  const draw = () => {
    clear(nav).append(...[["u", "Users"], ["g", "Groups"]].map(([k, t]) => h("button", { type: "button", class: tab === k ? "on" : "", onClick: () => {
      tab = k;
      draw();
    } }, t)));
    clear(box).append(h("div.w-cap", {}, h("b", {}, tab === "u" ? "Users" : "Groups"), h("span.sp"), tab === "u" ? h("button.btn.sm", { type: "button", onClick: newU }, "New user") : "", h("button.btn.sm", { type: "button", onClick: () => {
      const r = tab === "u" ? U.sel : Gr.sel;
      if (!r) return ctx.desk.notify("Select a row first", "Click a name in the list.", { icon: "usersapp" });
      tab === "u" ? uProps(r.u) : gProps(r.g);
    } }, "Properties")), tab === "u" ? U.el : Gr.el);
    U.set([...S.users.values()].map((u) => ({ key: u.name, u, cls: u.on ? "" : "off" })));
    Gr.set([...S.groups.values()].map((x) => ({ key: x.name, g: x })));
  };
  el.append(h("div.w-m.ev", {}, nav, box));
  draw();
  return { close: live(el, () => [...S.users.values()].map((u) => u.name + u.on + u.full + u.desc).join() + [...S.groups.values()].map((x) => x.name + x.members).join(), draw) };
} };
apps.taskschd = { title: "Task Scheduler", w: 960, h: 560, min: [340, 320], desc: "scheduled tasks triggers", before: once("Task Scheduler", "taskschd"), create(el, ctx) {
  const m = ctx.machine, S = m.sys, who = m.token(m.user, true), note = (...a) => ctx.state?.note(...a);
  let dir = "\\", tab = 0;
  const nav = h("nav.w-nav"), det = h("div.w-det"), cap = h("div.w-cap");
  const RES = (r) => r === 0 ? "The operation completed successfully. (0x0)" : r === 267011 ? "The task has not yet run. (0x41303)" : `(0x${(r >>> 0).toString(16).toUpperCase()})`;
  const g = grid([{ h: "Name", v: (r) => r.t.name, w: "minmax(150px,1fr)" }, { h: "Status", v: (r) => r.t.state, w: "80px" }, { h: "Triggers", v: (r) => r.t.trig.map(trigText).join("; "), w: "minmax(0,1.3fr)", cls: "x" }, { h: "Next Run Time", v: (r) => t2(S.nextRun(r.t)), s: (r) => S.nextRun(r.t) ?? 0, w: "166px", cls: "x" }, { h: "Author", v: (r) => r.t.author, w: "minmax(0,.8fr)", cls: "x" }], { label: "Tasks", onPick: (r) => one(r?.t), onOpen: (r) => one(r.t), menu: (e, r) => ctx.desk.menu(e, acts(r.t)) });
  const acts = (t) => [{ label: "Run", off: t.state === "Disabled", run: () => {
    S.runTask(t);
    draw();
  } }, { label: t.state === "Disabled" ? "Enable" : "Disable", run: () => {
    t.state = t.state === "Disabled" ? "Ready" : "Disabled";
    note(t.state === "Disabled" ? "task-off" : "task-on", t.name);
    draw();
  } }, null, { label: "Delete", danger: true, run: () => ctx.desk.ask({ title: `Delete the task ${t.name}?`, ok: "Delete", danger: true, run: () => {
    S.delTask(t, who);
    draw();
    one(null);
  } }) }];
  const one = (t) => {
    if (!t) {
      clear(det).append(h("p.dim", {}, "Click a task to see when it runs, what it runs, and as which account."));
      return;
    }
    note("task-open", t.name);
    const P2 = [() => h("dl", {}, [["Name", t.name], ["Location", t.path], ["Author", t.author], ["Description", t.desc || "-"], ["Runs as", t.user], ["Privileges", t.level === "Highest" ? "Run with highest privileges" : "Normal"], ["Last run", t2(t.last) || "Never"], ["Last result", RES(t.res)]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])), () => h("ul", {}, t.trig.map((x) => h("li", {}, trigText(x)))), () => h("dl", {}, [["Program", t.exe], ["Arguments", t.args || "-"]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, h("code", {}, b))]))];
    clear(det).append(h("div.w-in", {}, h("div.seg", {}, ["General", "Triggers", "Actions"].map((x, i) => h("button", { type: "button", class: tab === i ? "on" : "", onClick: () => {
      tab = i;
      one(t);
    } }, x))), h("span.sp"), acts(t).filter(Boolean).map((a) => h("button.btn.sm", { type: "button", disabled: !!a.off, class: a.danger ? "warnb" : "", onClick: () => {
      a.run();
      if (S.tasks.includes(t)) one(t);
    } }, a.label))), P2[tab]());
  };
  const create = () => {
    const n = field("", { ariaLabel: "Name" }), tr = pick([["Daily", "Every day"], ["Weekly", "Every week"], ["AtLogOn", "When someone signs in"], ["AtStartup", "When the computer starts"]], "Daily", { ariaLabel: "When" }), at = h("input", { type: "time", value: "18:00", ariaLabel: "Time" }), dw = pick(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "Monday", { ariaLabel: "Day" }), ex = field("", { ariaLabel: "Program", placeholder: "C:\\Scripts\\report.cmd" }), ar = field("", { ariaLabel: "Arguments" }), hi = h("input", { type: "checkbox" });
    const r1 = row("Time", at), r2 = row("Day", dw);
    const vis = () => {
      r1.hidden = /At/.test(tr.value);
      r2.hidden = tr.value !== "Weekly";
    };
    tr.addEventListener("change", vis);
    vis();
    dialog(el, "Create Task", [row("Name", n), row("When", tr), r2, r1, row("Program", ex), row("Arguments", ar), row("", h("div.w-ck", {}, h("label", {}, hi, "Run with highest privileges")))], { ok: "Create", run: () => {
      if (!n.value.trim() || !ex.value.trim()) {
        fail(ctx, "A task needs a name and a program.");
        return false;
      }
      if (S.task(n.value.trim())) {
        fail(ctx, "There is already a task with this name.");
        return false;
      }
      const [H2, M2] = val(at).split(":").map(Number);
      const ms = (H2 * 60 + M2) * 6e4;
      const D2 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      S.addTask({ name: n.value.trim(), path: dir, exe: ex.value.trim(), args: ar.value.trim(), trig: [tr.value === "Daily" ? { type: "Daily", at: ms } : tr.value === "Weekly" ? { type: "Weekly", at: ms, days: [D2.indexOf(dw.value)] } : { type: tr.value }], level: hi.checked ? "Highest" : "Limited" }, who);
      play("good");
      draw();
    } });
  };
  const draw = () => {
    const P2 = [.../* @__PURE__ */ new Set(["\\", ...S.tasks.map((t) => t.path)])].sort();
    clear(nav).append(h("small", {}, "Task Scheduler Library"), ...P2.map((p) => h("button", { type: "button", class: p === dir ? "on" : "", title: p, onClick: () => {
      dir = p;
      draw();
      one(null);
    } }, p === "\\" ? "Top level" : p.replace(/^\\|\\$/g, "").replace("Microsoft\\Windows\\", ""))));
    clear(cap).append(h("b", {}, dir === "\\" ? "Tasks at the top level" : dir), h("span.sp"), h("button.btn.sm", { type: "button", onClick: create }, "Create task"));
    g.set(S.tasks.filter((t) => t.path === dir).map((t) => ({ key: t.name, t, cls: t.state === "Disabled" ? "off" : "" })));
  };
  el.append(h("div.w-m.ev", {}, nav, h("div.w-c", {}, cap, g.el, det)));
  draw();
  one(null);
  return { close: live(el, () => S.tasks.map((t) => t.path + t.name + t.state + t.last).join(), draw) };
} };
apps.winsec = { title: "Windows Security", w: 760, h: 560, min: [340, 320], desc: "virus threat protection firewall defender update bitlocker", create(el, ctx) {
  const m = ctx.machine, S = m.sys, d = S.def, note = (...a) => ctx.state?.note(...a);
  let tab = "home";
  const nav = h("nav.w-nav"), box = h("div.w-c.ws-p");
  const adm = (what, f) => consent(ctx.desk, "Windows Security", "Microsoft Windows", () => {
    f(m.token(m.user, true));
    note(what[0], what[1]);
    draw();
  }, "winsec");
  const card = (ok, t, x, ...k) => h("section.ws-c", { class: ok ? "ok" : "no" }, h("i", {}, line(ok ? "check" : "stop", 20)), h("div", {}, h("b", {}, t), h("p", {}, x), k));
  const sw = (on, l, f) => h("button.ws-sw", { type: "button", role: "switch", ariaChecked: String(!!on), ariaLabel: l, onClick: f }, h("i"), h("span", {}, on ? "On" : "Off"));
  const bl = () => S.volumes.C.bl === "On";
  const P2 = {
    home: ["At a glance", () => [card(d.rt && !d.threats.some((t) => !t.gone), "Virus and threat protection", d.rt ? "Watching. No action needed." : "Real-time protection is off. This computer is not protected.", h("button.btn.sm", { type: "button", onClick: () => go("virus") }, "Open")), card(Object.values(S.fw.profiles).every(Boolean), "Firewall and network protection", Object.values(S.fw.profiles).every(Boolean) ? "The firewall is on for every kind of network." : `The firewall is off for: ${Object.entries(S.fw.profiles).filter(([, v]) => !v).map(([k]) => k).join(", ")}.`, h("button.btn.sm", { type: "button", onClick: () => go("fire") }, "Open")), card(bl(), "Drive encryption", bl() ? "Drive C: is encrypted with BitLocker." : "Drive C: is not encrypted. Whoever has the disk can read it.", h("button.btn.sm", { type: "button", onClick: () => go("disk") }, "Open")), card(!S.updates.length, "Windows Update", S.updates.length ? `${S.updates.length} update${S.updates.length > 1 ? "s are" : " is"} waiting.` : "This computer is up to date.", h("button.btn.sm", { type: "button", onClick: () => go("upd") }, "Open"))]],
    virus: ["Virus and threat protection", () => [card(!d.threats.some((t) => !t.gone), "Current threats", d.threats.length ? `${d.threats.length} found and moved to quarantine.` : "No threats found.", h("p.dim", {}, `Last scan: ${d.scan ? t2(d.scan) : t2(m.now() - 3 * 864e5)}`), d.threats.map((t) => h("p", {}, h("code", {}, t.name), " ", t.res.join(", ").replace("file:_", ""))), h("button.btn.sm", { type: "button", onClick: () => runPS("Start-MpScan -ScanType QuickScan") }, "Quick scan")), h("div.ws-r", {}, h("div", {}, h("b", {}, "Real-time protection"), h("p", {}, "Checks every file when it is opened or saved.")), sw(d.rt, "Real-time protection", () => adm(["mp-rt", d.rt ? "off" : "on"], () => {
      d.rt = !d.rt;
      S.log("Microsoft-Windows-Windows Defender/Operational", d.rt ? 5e3 : 5001, "Microsoft-Windows-Windows Defender", {}, { lvl: 4, msg: `Real-time protection was ${d.rt ? "enabled" : "disabled"}.` });
    }))), h("div.ws-r", {}, h("div", {}, h("b", {}, "Tamper Protection"), h("p", {}, "Stops other programs from switching the protection off.")), sw(d.tamper, "Tamper Protection", () => adm(["tamper", d.tamper ? "off" : "on"], () => {
      d.tamper = !d.tamper;
    }))), h("div.ws-r", {}, h("div", {}, h("b", {}, "Virus patterns"), h("p", {}, `Version ${d.ver}, ${d.sig === 0 ? "from today" : d.sig + " days old"}.`)), h("button.btn.sm", { type: "button", onClick: () => runPS("Update-MpSignature") }, "Check for updates")), h("div.ws-x", {}, h("b", {}, "Exclusions"), h("p", {}, "Defender does not look in these places. Attackers like to add their own folder here."), d.exc.length ? d.exc.map((x) => h("div", {}, h("code", {}, x), h("button.btn.sm", { type: "button", onClick: () => adm(["mp-include", x], () => {
      d.exc = d.exc.filter((y) => y !== x);
    }) }, "Remove"))) : h("p.dim", {}, "There are no exclusions."))]],
    fire: ["Firewall and network protection", () => Object.entries(S.fw.profiles).map(([k, v]) => h("div.ws-r", {}, h("div", {}, h("b", {}, `${k} network`), h("p", {}, { Domain: "The network of a company with a domain.", Private: "A network you trust, for example at home.", Public: "Cafés, hotels, airports. Nobody there needs to reach you." }[k] + (k === (S.net.cat ?? "Private") ? " Active now." : ""))), sw(v, `Firewall for ${k} networks`, () => adm(["fw-profile", k], () => {
      S.fw.profiles[k] = !v;
    })))).concat(h("p.dim.pad", {}, `${S.fw.rules.filter((r) => r.on && r.dir === "Inbound" && r.act === "Allow").length} rules let something in. List them with Get-NetFirewallRule.`))],
    disk: ["Drive encryption", () => Object.entries(S.volumes).map(([k, v]) => h("div.ws-r", {}, h("div", {}, h("b", {}, `Drive ${k}: ${v.label}`), h("p", {}, v.bl === "On" ? `BitLocker is on. Protected by: ${(v.keys ?? ["Tpm"]).join(", ")}.` : "BitLocker is off.")), v.bl !== "On" && h("button.btn.sm", { type: "button", onClick: () => adm(["bitlocker", k], () => {
      v.bl = "On";
      v.keys = ["Tpm", "RecoveryPassword"];
      ctx.desk.notify("BitLocker is on", "Keep the recovery key somewhere else, not on this computer.", { icon: "winsec", ms: 9e3 });
    }) }, "Turn on BitLocker")))],
    upd: ["Windows Update", () => [S.updates.length ? h("div.ws-x", {}, S.updates.map((u) => h("div", {}, h("div", {}, h("b", {}, u.title), h("p", {}, u.about ?? "")), h("code", {}, u.id))), h("button.btn.sm.pri", { type: "button", onClick: () => adm(["updated", String(S.updates.length)], () => {
      S.hotfix.push(...S.updates.map((u) => ({ id: u.id, desc: u.kind ?? "Security Update", t: Math.floor(m.now() / 864e5) * 864e5 })));
      S.updates = [];
      S.log("System", 19, "Microsoft-Windows-WindowsUpdateClient", {}, { msg: "Installation Successful: Windows successfully installed the updates." });
    }) }, "Install now")) : card(true, "You are up to date", `Last checked: ${t2(m.now() - 36e5)}`), h("p.dim.pad", {}, `Installed: ${S.hotfix.map((x) => x.id).join(", ")}`)]]
  };
  const runPS = async (l) => {
    const sh = new PSShell({ m, admin: true, note: () => {
    } });
    sh.term = { cols: 100, write() {
    }, ask: async () => "y", clear() {
    }, ctx: { desk: ctx.desk } };
    ctx.desk.notify("Windows Security", /Scan/.test(l) ? "Scanning..." : "Looking for new patterns...", { icon: "winsec", ms: 1800 });
    await sh.run(l);
    note(/Scan/.test(l) ? "mp-scan" : "mp-update", "app");
    draw();
  };
  const go = (t) => {
    tab = t;
    note("sec-tab", t);
    draw();
  };
  const draw = () => {
    clear(nav).append(...Object.entries(P2).map(([k, [t]]) => h("button", { type: "button", class: k === tab ? "on" : "", onClick: () => go(k) }, t)));
    const top = box.scrollTop;
    clear(box).append(h("h2", {}, P2[tab][0]), ...[P2[tab][1]()].flat(3).filter(Boolean));
    box.scrollTop = top;
  };
  el.append(h("div.w-m.ev", {}, nav, box));
  draw();
  return { close: live(el, () => JSON.stringify([d.rt, d.tamper, d.sig, d.exc, d.threats.length, S.fw.profiles, S.volumes.C.bl, S.updates.length]), draw) };
} };
var css = `
.app-powershell{background:#0a1a30}.app-psadmin{background:#0a1a30;box-shadow:inset 0 2px 0 #ffd34d}.app-cmd{background:#0c0c0c}.p-w{font-weight:500}
.w-top{display:flex;gap:7px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line);flex-wrap:wrap;flex:none}.w-q,.w-a{height:32px;border:1px solid var(--line);border-radius:7px;background:var(--bg2);color:var(--ink);padding:0 10px;font-size:14px}.w-q{width:240px}.w-a{margin:8px 12px;font-family:var(--mono);font-size:12.5px;flex:none}
.w-m{flex:1;min-height:0;display:grid}.w-m.sv{grid-template-columns:230px minmax(0,1fr)}.w-m.re{grid-template-columns:minmax(200px,36%) minmax(0,1fr);border-top:1px solid var(--line)}.w-m.ev{grid-template-columns:178px minmax(0,1fr)}.w-s{padding:14px;border-right:1px solid var(--line);overflow:auto;font-size:14px;line-height:1.5}.w-s p{margin-top:12px;color:var(--mut)}.w-s .w-in{margin-top:12px}
.w-in{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.sp{flex:1}.w-c{min-width:0;min-height:0;display:flex;flex-direction:column}.w-cap{display:flex;gap:9px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line);flex-wrap:wrap;font-size:14px;flex:none}.w-cap>span:not(.sp){color:var(--mut);font-size:13px}
.w-nav{border-right:1px solid var(--line);padding:8px;overflow:auto;display:flex;flex-direction:column;gap:1px}.w-nav small{color:var(--mut);padding:8px 9px 4px;font-size:12px}.w-nav button{text-align:left;padding:7px 9px;border-radius:7px;font-size:13.5px;overflow-wrap:anywhere;flex:none}.w-nav button:hover{background:var(--bg2)}.w-nav button.on{background:var(--sel);font-weight:600}
.w-t{flex:1;min-width:0;min-height:90px;overflow:auto;outline-offset:-2px;scrollbar-width:thin;font-size:13.5px}.w-h,.w-r{display:grid;grid-template-columns:var(--c);gap:10px;padding:0 12px;align-items:center}.w-h{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);z-index:1}.w-h button{text-align:left;padding:7px 0;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w-h small{font-size:9px}.w-r{height:29px;cursor:default}.w-r>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}.w-r:hover{background:var(--bg2)}.w-r.sel{background:var(--sel)}.w-r.off{opacity:.55}.w-0{padding:18px 14px;color:var(--mut)}
.w-l{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;background:var(--blue);opacity:.75}.w-r.e .w-l{background:var(--bad);opacity:1;border-radius:2px}.w-r.w .w-l{background:var(--warn);opacity:1;clip-path:polygon(50% 0,100% 100%,0 100%)}
.w-det{border-top:1px solid var(--line);padding:11px 14px;overflow:auto;max-height:46%;font-size:13.5px;flex:none;min-height:96px}.w-msg{font:400 12.5px/1.55 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;margin:9px 0;tab-size:2}.w-det dl{display:grid;grid-template-columns:96px minmax(0,1fr);gap:5px 12px;margin-top:10px}.w-det dt{color:var(--mut)}.w-det dd{overflow-wrap:anywhere}.w-det ul{margin:10px 0 0 18px}
.w-tree{overflow:auto;border-right:1px solid var(--line);padding:6px 0;font-size:13px;outline-offset:-2px;scrollbar-width:thin}.w-n{display:flex;align-items:center;gap:3px;height:25px;white-space:nowrap;cursor:default}.w-n:hover{background:var(--bg2)}.w-n.sel{background:var(--sel);font-weight:600}.w-tw{width:20px;height:25px;display:grid;place-items:center;color:var(--mut);flex:none}
.w-dlg{position:absolute;inset:0;z-index:5;background:rgba(4,14,18,.42);display:grid;place-items:center;padding:10px}.w-dlg form{width:min(470px,100%);max-height:100%;display:flex;flex-direction:column;background:var(--bg);border-radius:11px;box-shadow:var(--shadow);overflow:hidden}.w-dh{display:flex;justify-content:space-between;align-items:center;padding:9px 9px 9px 16px;border-bottom:1px solid var(--line)}.w-db{padding:13px 16px;overflow:auto;font-size:14px}.w-df{display:flex;gap:8px;padding:11px 16px;background:var(--bg2)}
.w-row{display:grid;grid-template-columns:128px minmax(0,1fr);gap:10px;align-items:center;margin:7px 0}.w-row>span{color:var(--mut);font-size:13px}.w-row input:not([type=checkbox]),.w-row select{height:32px;width:100%;border:1px solid var(--line);border-radius:7px;background:var(--bg2);color:var(--ink);padding:0 9px;font-size:14px}.w-row input[readonly]{background:none;color:var(--mut)}.w-row code{font-size:12px;overflow-wrap:anywhere}.w-p{line-height:1.45}.w-db ul{margin:5px 0 12px 20px;color:var(--mut)}.w-ck{display:flex;flex-direction:column;gap:7px}.w-ck label{display:flex;gap:8px;align-items:center}.w-ck input{accent-color:var(--acc);width:16px;height:16px}.w-tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-4px 0 8px}.w-tabs button{padding:7px 11px;font-size:13.5px;border-bottom:2px solid transparent}.w-tabs .on{border-color:var(--acc);font-weight:600}.w-mem>div{display:flex;justify-content:space-between;align-items:center;padding:3px 0}
.uac-w{width:min(430px,100%);background:var(--bg);border-radius:12px;box-shadow:var(--shadow);overflow:hidden;display:grid}.uac-w>small{background:#1f4f9c;color:#fff;padding:8px 18px;font-size:13px}.uac.warn .uac-w>small{background:#8a5a00}.uac-w>b{padding:15px 18px 0;font:600 18px/1.35 var(--disp)}.uac-a{display:flex;gap:14px;padding:15px 18px}.uac-a>div{display:grid;gap:3px;font-size:13.5px}.uac-a span:not(.app-i){color:var(--mut)}.uac-f{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:13px 18px 17px}
.ws-p{overflow:auto;padding:16px 18px;gap:11px;display:block}.ws-p h2{font-size:20px;margin-bottom:12px}.ws-c,.ws-r{display:flex;gap:13px;padding:13px 0;border-top:1px solid var(--line);align-items:flex-start}.ws-r{align-items:center;justify-content:space-between}.ws-c>i{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:color-mix(in srgb,var(--good) 18%,transparent);color:var(--good)}.ws-c.no>i{background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad)}.ws-p p{color:var(--mut);font-size:13.5px;line-height:1.5;margin:2px 0 7px}.ws-x{border-top:1px solid var(--line);padding:13px 0}.ws-x>div{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 0;overflow-wrap:anywhere}
.ws-sw{display:flex;align-items:center;gap:8px;font-size:13px;flex:none;min-height:32px}.ws-sw i{width:38px;height:21px;border-radius:99px;background:var(--line);position:relative;transition:background .15s}.ws-sw i:after{content:"";position:absolute;left:3px;top:3px;width:15px;height:15px;border-radius:50%;background:#fff;transition:transform .15s}.ws-sw[aria-checked=true] i{background:var(--acc)}.ws-sw[aria-checked=true] i:after{transform:translateX(17px)}
@container app (max-width:660px){.w-m.sv,.w-m.ev,.w-m.re{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.w-m.re{grid-template-rows:minmax(0,46%) minmax(0,1fr)}.w-tree{border-right:0;border-bottom:1px solid var(--line)}.w-nav{flex-direction:row;border-right:0;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}.w-nav small{display:none}.w-nav button{white-space:nowrap}.w-s{border-right:0;border-bottom:1px solid var(--line);max-height:120px;padding:10px 12px}.w-t .x{display:none}.w-t{--c:var(--n,minmax(0,1fr) auto)!important}.w-r,.w-h{grid-template-columns:minmax(0,1fr) auto auto}.w-r{height:38px}.w-row{grid-template-columns:minmax(0,1fr);gap:4px}.w-det{max-height:52%}.w-q{flex:1;width:auto}.w-n{height:32px}}
`;

// src/kits/win/index.js
function hidden(m, admin) {
  const sh = new PSShell({ m, admin, note: () => {
  } });
  sh.term = { cols: 110, write() {
  }, ask: async () => "y", clear() {
  }, pager: async () => {
  }, ctx: { desk: m.desk } };
  return sh;
}
function machine(d) {
  const m = buildWin(d);
  m.startAt = d.startAt ? m.toVfs2(d.startAt) : null;
  m.banner = d.banner;
  m.sys.corrupt = d.corrupt?.map((p) => m.toVfs2(p));
  for (const p of m.sys.corrupt ?? []) {
    const n = m.vfs.tryGet(p);
    if (n) n.badsig = true;
  }
  m.book = bookOf(man_exports);
  m.quiet = 0;
  for (const f of d.files ?? []) if (f.run) {
    const n = m.vfs.tryGet(m.toVfs2(f.path));
    if (n) n.run = f.run;
  }
  m.exec = async (p, n, A, sh, emit) => {
    const r = n.run;
    if (!r) return void 0;
    if (r.proc !== false) m.startExe(p, A, sh.who);
    m.note?.("started", p);
    if (r.ps) {
      const h2 = hidden(m, sh.who.admin);
      await h2.block(new Parser(r.ps).script(), () => {
      });
    }
    if (r.out) emit(r.out);
    return 0;
  };
  m.runTaskCmd = async (t) => {
    const sh = hidden(m, t.level === "Highest" || t.user === "SYSTEM");
    if (t.user === "SYSTEM") sh.who = { ...sh.who, name: "SYSTEM", full: FULL.system, system: true };
    sh.mode = ["cmd"];
    try {
      const c = await sh.run(`"${t.exe}" ${t.args ?? ""}`);
      t.res = c ? 1 : 0;
    } catch {
      t.res = 2147942402;
    }
  };
  const off = /* @__PURE__ */ new Set();
  Object.defineProperty(m, "startup", { get() {
    const L = [];
    for (const h2 of ["HKLM", "HKCU"]) for (const v of m.reg.get(`${h2}\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run`)?.vals.values() ?? []) {
      const p = m.toVfs(String(v.d));
      const n = m.vfs.tryGet(p);
      L.push({ name: v.n, pub: n?.pub, cmd: String(v.d), impact: n ? "Low" : "Unknown", get off() {
        return off.has(v.n);
      }, set off(x) {
        x ? off.add(v.n) : off.delete(v.n);
      } });
    }
    return L;
  }, set() {
  } });
  m.started = ({ desk, state }) => {
    m.desk = desk;
    m.stop = (p) => desk.stop(p);
    desk.elevate = (k, A) => {
      const id = k === "cmd" || k === "powershell" || k === "pwsh" ? "psadmin" : { regedit: "regedit", eventvwr: "eventvwr", services: "services", taskschd: "taskschd", lusrmgr: "usersapp" }[k];
      if (id && desk.apps.includes(id)) desk.open(id);
      else consent(desk, k, "Microsoft Windows", () => {
      }, "exe");
      void A;
    };
    m.reg.on(() => state.poke());
  };
  m.endTask = (p) => {
    const w = m.token(m.user, false);
    if (!p.user?.toLowerCase().endsWith("\\" + w.name.toLowerCase())) return "Access is denied. This process belongs to " + p.user + ". Use PowerShell (Admin).";
    killP({ m, sys: m.sys, who: w, sh: { note: (...a) => m.note?.(...a) } }, p);
    return null;
  };
  return m;
}
var cut = (t) => t.split(/,\s*/).map((x) => x.trim());
var P = (m, p) => p.startsWith("/") ? p : m.toVfs2(p);
var like = (t) => {
  const i = t.indexOf(",");
  const x = t.slice(i + 1).trim(), j = x.lastIndexOf("/");
  return [t.slice(0, i).trim(), new RegExp(x.slice(1, j), x.slice(j + 1))];
};
var eff = (m, path, who, admin) => {
  const n = m.vfs.tryGet(P(m, path));
  return n && [n, m.sys.user(who) ? m.token(m.sys.user(who).name, admin) : { is: (w) => w.toLowerCase() === (m.principal(who) ?? who).toLowerCase() }];
};
var atoms = {
  regkey: (m, t) => !!m.reg.get(t),
  noregkey: (m, t) => !m.reg.get(t),
  reg: (m, t) => {
    const [k, n, ...v] = cut(t);
    const x = m.reg.val(k, n);
    return x !== void 0 && (!v.length || String(x).toLowerCase() === v.join(", ").toLowerCase());
  },
  noreg: (m, t) => {
    const [k, n] = cut(t);
    return m.reg.val(k, n) === void 0;
  },
  regLike: (m, t) => {
    const i = t.indexOf(","), [n, re] = like(t.slice(i + 1).trim());
    return re.test(String(m.reg.val(t.slice(0, i).trim(), n) ?? ""));
  },
  svc: (m, t) => {
    const [n, w] = cut(t);
    const s = m.sys.svc(n);
    return w === "gone" ? !s : !!s && (!w || s.status === w || s.start === w);
  },
  luser: (m, t) => !!m.sys.user(t),
  noluser: (m, t) => !m.sys.user(t),
  lon: (m, t) => !!m.sys.user(t)?.on,
  loff: (m, t) => m.sys.user(t)?.on === false,
  lgroup: (m, t) => !!m.sys.group(t),
  lmember: (m, t) => {
    const [g, u] = cut(t);
    return !!m.sys.group(g)?.members.some((x) => x.toLowerCase() === u.toLowerCase());
  },
  nolmember: (m, t) => {
    const [g, u] = cut(t);
    return !m.sys.group(g)?.members.some((x) => x.toLowerCase() === u.toLowerCase());
  },
  task: (m, t) => {
    const [n, w] = cut(t);
    const x = m.sys.task(n);
    return !!x && (!w || x.state === w || x.user === w || x.trig.some((g) => g.type === w));
  },
  notask: (m, t) => !m.sys.task(t),
  taskLike: (m, t) => {
    const [n, re] = like(t);
    const x = m.sys.task(n);
    return !!x && re.test(`${x.exe} ${x.args ?? ""}`);
  },
  taskat: (m, t) => {
    const [n, at] = cut(t);
    const x = m.sys.task(n);
    const [h2, i] = at.split(":").map(Number);
    return !!x?.trig.some((g) => g.at === (h2 * 60 + i) * 6e4);
  },
  can: (m, t) => {
    const [p, u, r] = cut(t);
    const x = eff(m, p, u);
    return !!x && [...bits(r)].every((b) => m.vfs.can(x[0], b, x[1]));
  },
  cannot: (m, t) => {
    const [p, u, r] = cut(t);
    const x = eff(m, p, u);
    return !!x && ![...bits(r) || r.toLowerCase()].some((b) => m.vfs.can(x[0], b, x[1]));
  },
  ace: (m, t) => {
    const [p, w, r] = cut(t);
    const n = m.vfs.tryGet(P(m, p));
    const f = m.principal(w);
    return !!n?.acl2.L.some((e) => e.w === f && e.a && !e.i && (!r || e.r === r));
  },
  noace: (m, t) => {
    const [p, w] = cut(t);
    const n = m.vfs.tryGet(P(m, p));
    const f = m.principal(w);
    return !!n && !n.acl2.L.some((e) => e.w === f);
  },
  noinherit: (m, t) => !!m.vfs.tryGet(P(m, t))?.acl2.off,
  ntowner: (m, t) => {
    const [p, w] = cut(t);
    return m.vfs.tryGet(P(m, p))?.acl2.o === m.principal(w);
  },
  attr: (m, t) => {
    const [p, a] = cut(t);
    return !!m.vfs.tryGet(P(m, p))?.attr?.includes(a);
  },
  noattr: (m, t) => {
    const [p, a] = cut(t);
    const n = m.vfs.tryGet(P(m, p));
    return !!n && !n.attr?.includes(a);
  },
  stream: (m, t) => {
    const [p, s] = cut(t);
    return !!m.vfs.tryGet(P(m, p))?.ads?.[s];
  },
  nostream: (m, t) => {
    const [p, s] = cut(t);
    const n = m.vfs.tryGet(P(m, p));
    return !!n && !n.ads?.[s];
  },
  streamLike: (m, t) => {
    const i = t.indexOf(","), [s, re] = like(t.slice(i + 1).trim());
    return re.test(m.vfs.tryGet(P(m, t.slice(0, i).trim()))?.ads?.[s] ?? "");
  },
  wexists: (m, t) => m.vfs.exists(P(m, t)),
  wgone: (m, t) => !m.vfs.exists(P(m, t)),
  wLike: (m, t) => {
    const [p, re] = like(t);
    return re.test(m.vfs.tryGet(P(m, p))?.data ?? "");
  },
  logged: (m, t) => m.sys.events.some((e) => e.id === +t && e.t > m.login),
  proc: (m, t) => m.procs.list.some((p) => p.name.toLowerCase() === t.toLowerCase()),
  noproc: (m, t) => !m.procs.list.some((p) => p.name.toLowerCase() === t.toLowerCase() || String(p.pid) === t),
  share: (m, t) => m.sys.shares.some((s) => s.name.toLowerCase() === t.toLowerCase()),
  noshare: (m, t) => !m.sys.shares.some((s) => s.name.toLowerCase() === t.toLowerCase()),
  shareacc: (m, t) => {
    const [n, w, r] = cut(t);
    return !!m.sys.shares.find((s) => s.name.toLowerCase() === n.toLowerCase())?.acl.some((x) => x[0] === m.principal(w) && x[1] === "Allow" && x[2] === r);
  },
  noshareacc: (m, t) => {
    const [n, w] = cut(t);
    const s = m.sys.shares.find((x) => x.name.toLowerCase() === n.toLowerCase());
    return !!s && !s.acl.some((x) => x[0] === m.principal(w));
  },
  fwon: (m, t) => Object.entries(m.sys.fw.profiles).every(([k, v]) => v || t && t !== k),
  fwrule: (m, t) => {
    const o = Object.fromEntries(cut(t).map((x) => x.split("=").map((y) => y.trim())));
    return m.sys.fw.rules.some((r) => Object.entries(o).every(([k, v]) => String(k === "on" ? r.on : r[k]).toLowerCase() === v.toLowerCase()));
  },
  nofwrule: (m, t) => !m.sys.fw.rules.some((r) => r.disp.toLowerCase() === t.toLowerCase() && r.on),
  dnsis: (m, t) => !!m.sys.net.ifs[0].dns?.includes(t),
  rtp: (m, t) => m.sys.def.rt === (t !== "off"),
  noexc: (m) => !m.sys.def.exc.length,
  clean: (m) => m.sys.def.threats.every((t) => t.gone),
  encrypted: (m, t) => m.sys.volumes[t || "C"]?.bl === "On",
  expol: (m, t) => {
    const [s, v] = cut(t);
    return m.sys.policy.exec[s] === v;
  },
  audited: (m, t) => {
    const [k, v] = cut(t);
    return new RegExp(v, "i").test(m.sys.policy.audit[k] ?? "");
  },
  wenv: (m, t) => {
    const [k, v] = cut(t);
    return m.reg.val("HKCU\\Environment", k) === v || m.sh?.getEnv(k) === v;
  },
  psvar: (m, t) => {
    const [k, v] = cut(t);
    return String(m.sh?.getVar(k) ?? "") === v;
  },
  smb1off: (m) => !m.sys.smb1,
  sigfresh: (m) => m.sys.def.sig === 0,
  found: (m) => m.sys.def.threats.length > 0,
  updated_: (m) => !m.sys.updates.length,
  minpw: (m, t) => m.sys.policy.pw.min >= +t,
  lockout: (m, t) => +m.sys.policy.pw.lock > 0 && +m.sys.policy.pw.lock <= +t,
  pwsetafter: (m, t) => (m.sys.user(t)?.set ?? 0) > m.login
};
export {
  FULL,
  PSShell,
  apps,
  atoms,
  buildWin,
  css,
  hidden,
  machine,
  toWin
};
