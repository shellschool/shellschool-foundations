import {
  BOOKS,
  NICK,
  PRI,
  TITLES,
  anim,
  appIcon,
  bookOf,
  buildWS,
  calm,
  clamp,
  clear,
  cronDue,
  cronNext,
  cronParse,
  drag,
  fileIcon,
  full,
  guideView,
  guide_default,
  h,
  line,
  linuxFor,
  play,
  rng,
  s,
  setSound,
  small,
  soundOn,
  store,
  sudoMay,
  terminal_default
} from "./chunk.DL44XCFC.js";
import "./chunk.4JNDEQTB.js";
import {
  CATS,
  FSErr,
  MAN,
  basename,
  cmds,
  dirname,
  fileType,
  human,
  modeStr,
  normalize,
  octal,
  readMan,
  strftime,
  toBytes
} from "./chunk.2IBW3SJL.js";
import "./chunk.AS3VMXOQ.js";

// src/gen/load.js
var MODULES = { "01-how-computers-work": () => import("./01-how-computers-work.W2WEVCG7.js"), "02-linux-101": () => import("./02-linux-101.RJNX4RJG.js"), "03-linux-administration": () => import("./03-linux-administration.X3KR3LD5.js"), "04-windows-101": () => import("./04-windows-101.2DAW6R5O.js") };
var KITS = { "win": () => import("./win.2Y4TPGEK.js") };

// src/apps/files.js
var BIN = "/C/$Recycle.Bin";
var winPath = (p) => p === "/C" ? "C:\\" : p.replace(/^\/C/, "C:").replace(/\//g, "\\");
var showPath = (m, p) => m.skin === "ws" ? winPath(p) : p;
var KIND = { exe: "Application", txt: "Text file", md: "Markdown file", log: "Log file", csv: "CSV file", pdf: "PDF document", jpg: "JPEG image", png: "PNG image", zip: "Zip archive", gz: "Gzip archive", sh: "Shell script", docx: "Document", xlsx: "Spreadsheet", conf: "Config file", url: "Internet shortcut", html: "Web page", dll: "System library", db: "Database", php: "PHP script", lnk: "Shortcut" };
var kind = (n, x) => x.t === "d" ? "Folder" : x.t === "l" ? "Link" : KIND[(/\.(\w+)$/.exec(n)?.[1] ?? "").toLowerCase()] ?? (x.mode & 73 ? "Program" : "File");
var clip = null;
var files_default = {
  title: "Files",
  w: 820,
  h: 500,
  min: [340, 240],
  single: false,
  desc: "folders explorer",
  create(el, ctx) {
    const m = ctx.machine, vfs = m.vfs, ws = m.skin === "ws";
    const nt = m.kind === "win", who = () => nt ? m.token(m.user, false) : { name: m.user, ...m.users[m.user] }, seen = ([n, x]) => hidden || !(n.startsWith(".") && !nt || nt && /[HS]/.test(x.attr ?? ""));
    let cwd = ctx.args?.path ?? m.home, sel = null, back = [], fwd = [], view = "list", sort = ["name", 1], hidden = false;
    const S = ctx.state;
    const crumbs = h("div.f-crumbs"), list2 = h("div.f-list", { tabIndex: 0, "data-focus": "", role: "grid", ariaLabel: "Files" }), side = h("nav.f-side"), foot2 = h("div.f-foot");
    list2.dataset.focus = "";
    const nav2 = (n, l, f) => h("button.ib", { type: "button", ariaLabel: l, title: l, onClick: f }, line(n));
    const bB = nav2("back", "Back", () => {
      if (back.length) {
        fwd.push(cwd);
        cwd = back.pop();
        draw();
      }
    }), bF = nav2("fwd", "Forward", () => {
      if (fwd.length) {
        back.push(cwd);
        cwd = fwd.pop();
        draw();
      }
    }), bU = nav2("up", "Up one folder", () => go2(dirname(cwd)));
    el.append(h("div.f-top", {}, bB, bF, bU, crumbs, nav2("grid", "Switch view", () => {
      view = view === "list" ? "grid" : "list";
      draw();
    }), (!ws || nt) && h("button.ib", { type: "button", title: "Show hidden files", ariaLabel: "Show hidden files", onClick: (e) => {
      hidden = !hidden;
      e.currentTarget.classList.toggle("on", hidden);
      S?.set("files.hidden");
      draw();
    } }, ".*")), h("div.f-main", {}, side, list2), foot2);
    const fail = (e, what) => {
      play("bad");
      ctx.desk.notify(what, e instanceof FSErr ? e.message + "." : String(e), { icon: "files", kind: "bad" });
    };
    const go2 = (p) => {
      try {
        vfs.list(p, who());
      } catch (e) {
        return fail(e, `Cannot open ${basename(p)}`);
      }
      if (p === cwd) return;
      back.push(cwd);
      fwd = [];
      cwd = p;
      sel = null;
      S?.note("listed", p);
      draw(true);
    };
    const open = (name) => {
      const p = normalize(name, cwd);
      const n = vfs.tryGet(p);
      if (!n) return;
      if (n.t === "d") return go2(p);
      if (cwd === BIN) return ctx.desk.notify("This file is in the recycle bin", "Restore it first. Right-click the file and choose Restore.", { icon: "bin" });
      if (/\.url$/.test(name)) {
        const u = /https?:\/\/\S+/.exec(n.data)?.[0];
        S?.note("open-link", u);
        return;
      }
      const app = Object.entries(m.assoc ?? {}).find(([k]) => p.toLowerCase().endsWith(k));
      if (app) return ctx.desk.open(app[1], { path: p });
      if (n.bin) {
        if (/\.(jpe?g|png)$/i.test(name)) return ctx.desk.notify(name, "Pictures are not drawn in this lab. You can still look at the raw bytes.", { icon: "files", action: ctx.desk.apps.includes("hex") && { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } });
        return ctx.desk.notify(`Cannot open ${name}`, "No app here can show this file as text.", { icon: "files", action: ctx.desk.apps.includes("hex") && { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } });
      }
      try {
        vfs.read(p, who());
        ctx.desk.open("editor", { path: p });
      } catch (e) {
        fail(e, `Cannot open ${name}`);
      }
    };
    const act = { rename: (n) => {
      const row = [...list2.querySelectorAll("[data-n]")].find((r) => r.dataset.n === n), s2 = row?.querySelector(".f-n");
      if (!s2) return;
      const i = h("input.f-ren", { value: n, ariaLabel: "New name", onKeydown: (e) => {
        e.stopPropagation();
        if (e.key === "Enter") i.blur();
        if (e.key === "Escape") {
          i.value = n;
          i.blur();
        }
      }, onBlur: () => {
        const v = i.value.trim();
        if (v && v !== n && !v.includes("/")) {
          try {
            if (vfs.exists(normalize(v, cwd))) throw new FSErr("EEXIST");
            vfs.move(normalize(n, cwd), normalize(v, cwd), who());
            sel = v;
          } catch (e) {
            fail(e, `Cannot rename ${n}`);
          }
        }
        draw();
      } });
      s2.replaceWith(i);
      i.focus();
      const d = n.lastIndexOf(".");
      i.setSelectionRange(0, d > 0 ? d : n.length);
    }, del: (n) => {
      const p = normalize(n, cwd);
      try {
        if (ws && cwd !== BIN) {
          vfs.move(p, BIN + "/" + n, who());
          (m.binFrom ??= {})[n] = p;
          S?.note("file-binned", p);
        } else {
          vfs.remove(p, who(), { recursive: true });
          S?.note("file-deleted", p);
        }
        sel = null;
      } catch (e) {
        fail(e, `Cannot delete ${n}`);
      }
    }, restore: (n) => {
      try {
        vfs.move(BIN + "/" + n, m.binFrom?.[n] ?? m.home + "/" + n, who());
      } catch (e) {
        fail(e, `Cannot restore ${n}`);
      }
    }, paste: () => {
      if (!clip) return;
      const n = basename(clip.path);
      let t = normalize(n, cwd);
      if (vfs.exists(t)) t = normalize(n.replace(/(\.[^.]+)?$/, " (copy)$1"), cwd);
      try {
        clip.cut ? vfs.move(clip.path, t, who()) : vfs.copy(clip.path, t, who());
        if (clip.cut) clip = null;
      } catch (e) {
        fail(e, "Cannot paste");
      }
    }, mk: (dir) => {
      let n = dir ? "New folder" : "New file.txt", i = 2;
      while (vfs.exists(normalize(n, cwd))) n = dir ? `New folder ${i++}` : `New file ${i++}.txt`;
      try {
        dir ? vfs.mkdir(normalize(n, cwd), who()) : vfs.write(normalize(n, cwd), "", who());
        draw();
        act.rename(n);
      } catch (e) {
        fail(e, "Cannot create it here");
      }
    } };
    const props = (n) => {
      const p = normalize(n, cwd), x = vfs.tryGet(p, { follow: false });
      if (!x) return;
      S?.note("props", p);
      S?.set("props:" + p);
      const sz = vfs.size(x);
      const rows = [["Type", kind(n, x)], ["Detected as", x.t === "f" ? fileType(x).split(",")[0] : "-"], ["Location", showPath(m, cwd)], ["Size", `${human(sz)} (${sz.toLocaleString("en")} bytes)`], ["Modified", strftime("%e %b %Y, %H:%M", x.m)], ...nt ? [["Owner", x.acl2?.o ?? "-"], ["Attributes", [...x.attr ?? ""].map((a) => ({ R: "Read-only", H: "Hidden", S: "System", A: "Archive" })[a]).join(", ") || "-"], ["Publisher", x.pub ?? (/\.exe$/i.test(n) ? "Unknown (not signed)" : "-")], ["Permissions", h("ul.f-acl", {}, (x.acl2?.L ?? []).map((e) => h("li", {}, `${e.w.replace(/^.*\\/, "")}: ${e.a ? "" : "DENY "}${{ F: "Full control", M: "Modify", RX: "Read and run", R: "Read", W: "Write" }[e.r] ?? e.r}${e.i ? " (inherited)" : ""}`)))], ...x.ads?.["Zone.Identifier"] ? [["Security", h("div", {}, "This file came from another computer. ", h("button.btn.sm", { type: "button", onClick: () => {
        delete x.ads["Zone.Identifier"];
        S?.note("unblocked", p);
        S?.set("unblocked", p);
        d.remove();
      } }, "Unblock"))]] : []] : ws ? [["Owner", x.u], ["Publisher", x.pub ?? (/\.exe$/i.test(n) ? "Unknown (not signed)" : "-")]] : [["Owner", `${x.u} : ${x.g}`], ["Permissions", `${modeStr(x)}  (${octal(x)})`], ["Inode", x.ino]]];
      const d = h("div.f-props", { role: "dialog", ariaLabel: "Properties" }, h("div.f-ph", {}, fileIcon(n, x, 40), h("b", {}, n), h("button.ib", { type: "button", ariaLabel: "Close", onClick: () => d.remove() }, line("close", 16))), h("dl", {}, rows.map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])));
      el.querySelector(".f-props")?.remove();
      el.append(d);
      anim(d, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 150 });
      d.querySelector("button").focus();
    };
    const menu = (e, n) => {
      e.preventDefault();
      e.stopPropagation();
      if (n) {
        pick(n);
        const p = normalize(n, cwd);
        const x = vfs.tryGet(p, { follow: false });
        ctx.desk.menu(e, cwd === BIN ? [{ label: "Restore", run: () => act.restore(n) }, { label: "Delete for good", danger: true, run: () => act.del(n) }, null, { label: "Properties", run: () => props(n) }] : [{ label: "Open", run: () => open(n) }, x.t === "f" && ctx.desk.apps.includes("hex") ? { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } : null, null, { label: "Cut", run: () => {
          clip = { path: p, cut: true };
        } }, { label: "Copy", run: () => {
          clip = { path: p };
        } }, { label: "Rename", run: () => act.rename(n) }, { label: "Delete", danger: true, run: () => act.del(n) }, null, { label: "Properties", run: () => props(n) }].filter((a, i, z) => a || z[i - 1]));
      } else ctx.desk.menu(e, cwd === BIN ? [{ label: "Empty recycle bin", danger: true, off: !vfs.list(BIN).length, run: () => {
        for (const [k] of vfs.list(BIN)) {
          S?.note("file-deleted", m.binFrom?.[k] ?? k);
          vfs.remove(BIN + "/" + k, null, { recursive: true });
        }
        S?.set("bin-emptied");
        play("close");
      } }] : [{ label: "New folder", run: () => act.mk(true) }, { label: "New text file", run: () => act.mk(false) }, { label: "Paste", off: !clip, run: act.paste }, null, { label: "Refresh", run: () => draw() }]);
    };
    const pick = (n) => {
      sel = n;
      for (const r of list2.querySelectorAll("[data-n]")) {
        const on2 = r.dataset.n === n;
        r.classList.toggle("sel", on2);
        r.setAttribute("aria-selected", on2);
      }
      status();
    };
    const status = () => {
      let c = 0;
      try {
        c = vfs.list(cwd, who()).filter(seen).length;
      } catch {
      }
      const x = sel && vfs.tryGet(normalize(sel, cwd));
      clear(foot2).append(h("span", {}, `${c} item${c === 1 ? "" : "s"}`), x ? h("span", {}, `${sel}${x.t === "f" ? "  " + human(vfs.size(x)) + (vfs.size(x) < 1024 ? " B" : "") : ""}`) : "", cwd === BIN && c ? h("button.btn.sm", { type: "button", onClick: () => {
        for (const [k] of vfs.list(BIN)) {
          S?.note("file-deleted", m.binFrom?.[k] ?? k);
          vfs.remove(BIN + "/" + k, null, { recursive: true });
        }
        S?.set("bin-emptied");
        play("close");
      } }, "Empty recycle bin") : "");
    };
    const grab = (n, row, e) => {
      if (small()) return;
      let g = null, target = null;
      drag(e, { threshold: 7, start: () => {
        g = h("div.f-ghost", {}, fileIcon(n, vfs.get(normalize(n, cwd)), 28), n);
        document.body.append(g);
        row.classList.add("ghosted");
      }, move: (_, __, ev) => {
        g.style.transform = `translate(${ev.clientX + 10}px,${ev.clientY + 8}px)`;
        document.querySelector(".shield").style.pointerEvents = "none";
        const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-drop]");
        document.querySelector(".shield").style.pointerEvents = "";
        if (t !== target) {
          target?.classList.remove("drop");
          target = t && t.dataset.drop !== normalize(n, cwd) && t.dataset.drop !== cwd ? t : null;
          target?.classList.add("drop");
        }
      }, end: (_, moved) => {
        row.classList.remove("ghosted");
        g?.remove();
        target?.classList.remove("drop");
        if (moved && target) {
          const to = target.dataset.drop;
          try {
            if (to === BIN) return act.del(n);
            const d = normalize(n, to);
            if (vfs.exists(d)) throw new FSErr("EEXIST");
            vfs.move(normalize(n, cwd), d, who());
            play("snap");
            S?.note("dragged-file", d);
            S?.set("files.dragged");
          } catch (er) {
            fail(er, `Cannot move ${n}`);
          }
        }
      } });
    };
    const draw = (slide) => {
      if (!vfs.exists(cwd)) cwd = m.home;
      bB.disabled = !back.length;
      bF.disabled = !fwd.length;
      bU.disabled = cwd === "/" || ws && cwd === "/C";
      clear(crumbs);
      const parts2 = cwd.split("/").filter(Boolean);
      const cr = (t, p) => h("button.crumb", { type: "button", "data-drop": p, onClick: () => go2(p) }, t);
      if (!ws) crumbs.append(cr("/", "/"));
      let acc = "";
      parts2.forEach((x, i) => {
        acc += "/" + x;
        if (i || !ws) crumbs.append(i ? h("span.sep", {}, line("fwd", 12)) : "");
        crumbs.append(cr(ws && !i ? "C:" : cwd === BIN && i ? "Recycle Bin" : x, acc));
      });
      crumbs.scrollLeft = 1e4;
      clear(side).append(...(m.places ?? []).filter(([, p]) => p === BIN || vfs.exists(p)).map(([t, p]) => h("button.f-pl", { type: "button", class: p === cwd ? "on" : "", "data-drop": p, onClick: () => go2(p) }, fileIcon("x", { t: "d", mode: 0 }, 18), t)));
      let L = [];
      let denied = null;
      try {
        L = vfs.list(cwd, who());
      } catch (e) {
        denied = e;
      }
      L = L.filter(seen);
      const val = { name: ([n, x]) => (x.t === "d" ? "0" : "1") + n.toLowerCase(), date: ([, x]) => x.m, type: ([n, x]) => kind(n, x), size: ([, x]) => x.t === "d" ? -1 : vfs.size(x) }[sort[0]];
      L.sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) * sort[1]);
      clear(list2);
      list2.className = "f-list " + view;
      if (view === "list") list2.append(h("div.f-head", {}, [["name", "Name"], ["date", "Modified"], ["type", "Type"], ["size", "Size"]].map(([k, t]) => h("button", { type: "button", onClick: () => {
        sort = [k, sort[0] === k ? -sort[1] : 1];
        draw();
      } }, t, sort[0] === k ? sort[1] > 0 ? " ▲" : " ▼" : ""))));
      if (denied) list2.append(h("p.f-empty", {}, denied.message));
      else if (!L.length) list2.append(h("p.f-empty", {}, cwd === BIN ? "The recycle bin is empty" : "This folder is empty"));
      for (const [n, x] of L) {
        const p = normalize(n, cwd);
        const r = h("div.f-row", { role: "row", class: n === sel ? "sel" : "", "data-n": n, "data-drop": x.t === "d" ? p : null, onPointerdown: (e) => {
          if (e.target.closest("input")) return;
          pick(n);
          grab(n, r, e);
        }, onDblclick: () => open(n), onClick: (e) => {
          if (e.pointerType === "touch") open(n);
        }, onContextmenu: (e) => menu(e, n) }, h("span.f-ic", {}, fileIcon(n, x, view === "grid" ? 44 : 22), x.t === "l" ? h("i.lnk", {}, "↗") : ""), h("span.f-n", {}, n));
        if (view === "list") r.append(h("span.f-d", {}, strftime("%d/%m/%Y %H:%M", x.m)), h("span.f-t", {}, kind(n, x)), h("span.f-s", {}, x.t === "d" ? "" : human(vfs.size(x)) + (vfs.size(x) < 1024 ? " B" : "")));
        list2.append(r);
      }
      if (slide) anim(list2, [{ opacity: 0.3, transform: "translateX(10px)" }, { opacity: 1, transform: "none" }], { duration: 160 });
      status();
      ctx.setTitle?.(cwd === BIN ? "Recycle Bin" : (parts2.at(-1) === "C" ? "C:" : parts2.at(-1)) ?? "Files");
    };
    list2.addEventListener("contextmenu", (e) => {
      if (!e.target.closest("[data-n]")) menu(e, null);
    });
    list2.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("[data-n],.f-head")) pick(null);
    });
    list2.addEventListener("keydown", (e) => {
      if (e.target !== list2) return;
      const N3 = [...list2.querySelectorAll("[data-n]")].map((r) => r.dataset.n), i = N3.indexOf(sel);
      const K = { ArrowDown: () => pick(N3[Math.min(N3.length - 1, i + 1)]), ArrowUp: () => pick(N3[Math.max(0, i - 1)]), Enter: () => sel && open(sel), Delete: () => sel && act.del(sel), F2: () => sel && act.rename(sel), Backspace: () => !bU.disabled && go2(dirname(cwd)) }[e.key];
      if (K && N3.length) {
        K();
        e.preventDefault();
        list2.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
      }
    });
    let q = 0;
    const off = vfs.on(() => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(() => {
        if (!list2.querySelector(".f-ren")) draw();
      });
    });
    draw();
    S?.note("listed", cwd);
    return { close: off, open: (a) => a.path && go2(a.path) };
  }
};

// src/apps/editor.js
var editor_default = {
  title: "Text Editor",
  w: 680,
  h: 460,
  min: [320, 220],
  single: false,
  desc: "notes write",
  create(el, ctx) {
    const m = ctx.machine, who = ctx.args?.who ?? (m.token ? m.token(m.user, false) : { name: m.user, ...m.users[m.user] });
    let path = ctx.args?.path ?? null, saved = "";
    const ta = h("textarea.ed-t", { spellcheck: false, ariaLabel: "Text", wrap: "off" }), nums = h("div.ed-n"), st = h("div.ed-s");
    ta.dataset.focus = "";
    const load = (p) => {
      path = p;
      try {
        saved = m.vfs.read(p, who);
        ctx.state?.note("read", p);
      } catch {
        saved = "";
      }
      ta.value = saved;
      upd();
    };
    const dirty = () => ta.value !== saved;
    const save = () => {
      if (!path) {
        ctx.desk.ask({ title: "Save as", body: `The file goes in ${showPath(m, m.home)}`, value: "untitled.txt", ok: "Save", icon: "editor", run: (n) => {
          if (!n) return;
          path = n.startsWith("/") ? n : m.home + "/" + n;
          save();
        } });
        return false;
      }
      try {
        m.vfs.write(path, ta.value, who);
        saved = ta.value;
        ctx.state?.note("wrote", path);
        play("good");
        upd();
        return true;
      } catch (e) {
        play("bad");
        ctx.desk.notify(`Could not save ${basename(path)}`, e.message + ".", { icon: "editor", kind: "bad" });
        return false;
      }
    };
    const upd = () => {
      const n = ta.value.split("\n").length;
      if (nums.childElementCount !== n) clear(nums).append(...Array.from({ length: n }, (_, i) => h("i", {}, i + 1)));
      ctx.setTitle?.(`${dirty() ? "● " : ""}${path ? basename(path) : "Untitled"}`);
      pos();
    };
    const pos = () => {
      const b = ta.value.slice(0, ta.selectionStart).split("\n");
      clear(st).append(h("span", {}, path ? showPath(m, path) : "Not saved yet"), h("span", {}, `Line ${b.length}, column ${b.at(-1).length + 1}`));
    };
    ta.addEventListener("input", upd);
    ta.addEventListener("keyup", pos);
    ta.addEventListener("click", pos);
    ta.addEventListener("scroll", () => {
      nums.style.transform = `translateY(${-ta.scrollTop}px)`;
    });
    ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
      if (e.key === "Tab") {
        e.preventDefault();
        ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
        upd();
      }
    });
    el.append(h("div.ed-b", {}, h("button.btn.sm", { type: "button", onClick: save }, "Save"), h("span.dim", {}, "Ctrl+S or ⌘S")), h("div.ed-m", {}, h("div.ed-g", {}, nums), ta), st);
    if (path) load(path);
    else upd();
    return { open: (a) => load(a.path), canClose: () => {
      if (!dirty()) return true;
      ctx.desk.ask({ title: `Close ${path ? basename(path) : "this file"} without saving?`, body: "Your changes will be lost.", ok: "Close without saving", danger: true, icon: "editor", run: () => {
        saved = ta.value;
        ctx.close();
      } });
      return false;
    }, title: path ? basename(path) : "Untitled", mounted: () => {
      ta.focus();
      ta.setSelectionRange(0, 0);
      upd();
    } };
  }
};

// src/apps/perms.js
var perms_default = {
  title: "Permission Calculator",
  w: 620,
  h: 470,
  min: [340, 300],
  desc: "chmod mode octal",
  create(el, ctx) {
    let mode = 420, dir = false;
    const S = ctx.state;
    const who = ["Owner", "Group", "Everyone else"], bits = [["r", "Read", 4], ["w", "Write", 2], ["x", "Execute", 1]];
    const grid = h("div.pc-g"), out = h("div.pc-o"), words = h("ul.pc-w");
    const inp = h("input.pc-i", { value: "644", maxLength: 4, inputMode: "numeric", ariaLabel: "Octal mode", onInput: () => {
      if (/^[0-7]{3,4}$/.test(inp.value)) {
        mode = parseInt(inp.value, 8);
        draw(true);
      }
    } });
    const say = (v, i) => {
      const n = ["The owner", "The group", "Everyone else"][i];
      const f = dir ? { 4: "list the names inside", 2: "add and delete files inside", 1: "enter it" } : { 4: "read it", 2: "change it", 1: "run it" };
      const a = [4, 2, 1].filter((b) => v & b).map((b) => f[b]);
      return `${n} ${a.length ? "can " + a.join(", ").replace(/, ([^,]*)$/, " and $1") : "has no access"}.`;
    };
    const draw = (typed) => {
      clear(grid).append(h("span"), ...bits.map((b) => h("b", {}, b[1])), h("b", {}, "Number"));
      who.forEach((w2, i) => {
        const sh = (2 - i) * 3, v = mode >> sh & 7;
        grid.append(h("b.l", {}, w2), ...bits.map(([l, n, b]) => h("button.pc-b", { type: "button", class: v & b ? "on" : "", ariaPressed: String(!!(v & b)), ariaLabel: `${w2}: ${n}`, onClick: () => {
          mode ^= b << sh;
          play("tick");
          draw();
        } }, v & b ? l : "-", h("small", {}, b))), h("span.pc-n", {}, v));
      });
      if (!typed) inp.value = mode.toString(8).padStart(3, "0");
      const m = modeStr({ t: dir ? "d" : "f", mode });
      clear(out).append(h("div", {}, h("small", {}, "As ls -l shows it"), h("code", {}, m)), h("div", {}, h("small", {}, "In numbers"), inp), h("div", {}, h("small", {}, "Command"), h("code", {}, `chmod ${mode.toString(8).padStart(3, "0")} ${dir ? "folder" : "file"}`)));
      clear(words).append(...[6, 3, 0].map((s2, i) => h("li", {}, say(mode >> s2 & 7, i))), mode & 2 ? h("li.warn", {}, dir ? "Anyone on this computer can change what is inside. That is rarely what you want." : "Anyone on this computer can change this file. That is rarely what you want.") : "");
      S?.set("perm.mode", mode.toString(8).padStart(3, "0"));
    };
    const sp = [[2048, "setuid", "runs as the file owner"], [1024, "setgid", "new files keep the folder group"], [512, "sticky", "only owners may delete"]].map(([b, n, d]) => h("label.pc-s", {}, h("input", { type: "checkbox", onChange: () => {
      mode ^= b;
      draw();
    } }), h("b", {}, n), " " + d));
    el.append(h("div.pc", {}, h("div.seg", {}, ["File", "Folder"].map((t, i) => h("button", { type: "button", class: !!i === dir ? "on" : "", onClick: (e) => {
      dir = !!i;
      for (const b of e.currentTarget.parentNode.children) b.classList.toggle("on", b === e.currentTarget);
      draw();
    } }, t))), grid, out, words, h("details", {}, h("summary", {}, "Special bits"), sp)));
    draw();
  }
};

// src/apps/report.js
var report_default = {
  title: "Incident Report",
  w: 560,
  h: 560,
  min: [340, 320],
  desc: "findings form",
  create(el, ctx) {
    const R3 = ctx.lab.report;
    const S = ctx.state;
    const F = R3.fields.map((f) => {
      const i = f.options ? h("select", { ariaLabel: f.label }, h("option", { value: "" }, "Choose…"), f.options.map((o) => h("option", { value: o }, o))) : h("input", { type: "text", spellcheck: false, placeholder: f.placeholder ?? "", ariaLabel: f.label });
      const fb = h("small.r-f");
      return { f, i, fb, row: h("label.r-r", {}, h("b", {}, f.label), f.help && h("span.dim", {}, f.help), i, fb) };
    });
    const res = h("div.r-res", { role: "status" });
    const norm = (x) => x.trim().toLowerCase().replace(/\s+/g, " ");
    const submit = (e) => {
      e.preventDefault();
      let ok = 0;
      for (const { f, i, fb } of F) {
        const v = norm(i.value);
        const good = f.accept.some((a) => /^\/.*\/$/.test(a) ? new RegExp(a.slice(1, -1), "i").test(v) : norm(a) === v);
        i.classList.toggle("good", good);
        i.classList.toggle("bad", !good);
        clear(fb).append(good ? "" : v ? f.wrong ?? "That does not match the evidence." : "Still empty.");
        if (good) ok++;
      }
      clear(res);
      if (ok === F.length) {
        play("good");
        res.append(h("div.r-ok", {}, line("check", 22), h("div", {}, h("b", {}, "Report accepted"), h("p", {}, R3.success), R3.flag && h("code.flag", {}, R3.flag))));
        anim(res, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
        S?.set("report.ok");
      } else {
        play("bad");
        res.append(h("p.r-no", {}, `${ok} of ${F.length} correct. Check the fields marked below against the evidence.`));
        el.querySelector(".bad")?.focus();
      }
    };
    el.append(h("form.report", { onSubmit: submit }, h("h2", {}, R3.title), h("p.dim", {}, R3.intro), res, F.map((x) => x.row), h("button.btn.pri", { type: "submit" }, "Submit report")));
  }
};

// src/apps/builder.js
var pins = (x, y, w2, hh, gap, c, r = 1) => {
  const g = s("g", { fill: c });
  for (let i = x; i < x + w2; i += gap) for (let j = y; j < y + hh; j += gap) g.append(s("rect", { x: i, y: j, width: r * 2, height: r * 2, rx: 0.4 }));
  return g;
};
var R = (x, y, w2, hh, fill2, o = {}) => s("rect", { x, y, width: w2, height: hh, fill: fill2, ...o });
var T = (x, y, t, o = {}) => s("text", { x, y, "font-family": "Inter,sans-serif", "font-size": 11, fill: "#cfe0d6", ...o }, t);
var PARTS = {
  cpu: { name: "Processor (CPU)", spec: "8 cores, 4.7 GHz", job: "Runs instructions. Everything else exists to feed it.", w: 96, h: 96, draw: () => [R(0, 0, 96, 96, "#1f6a45", { rx: 4 }), pins(6, 6, 86, 5, 6, "#e6c66a", 0.9), pins(6, 86, 86, 5, 6, "#e6c66a", 0.9), R(12, 12, 72, 72, "#c9d0d3", { rx: 6 }), R(17, 17, 62, 62, "#dfe4e6", { rx: 4 }), T(48, 46, "TIDE 8", { "text-anchor": "middle", fill: "#5b666c", "font-weight": 700, "font-size": 13 }), T(48, 61, "4.7 GHz", { "text-anchor": "middle", fill: "#7b868c", "font-size": 9 }), s("path", { d: "M5 91l7-7v7z", fill: "#e6c66a" })] },
  cooler: { name: "CPU cooler", spec: "Heatsink and fan", job: "Moves heat away. Without it the CPU shuts itself down within seconds.", w: 150, h: 150, draw: () => [R(0, 0, 150, 150, "#2b3135", { rx: 10 }), ...Array.from({ length: 13 }, (_, i) => R(8 + i * 10.6, 4, 5, 142, "#454e54", { rx: 1 })), s("circle", { cx: 75, cy: 75, r: 62, fill: "#14181a" }), s("g", { class: "fan" }, ...Array.from({ length: 7 }, (_, i) => s("path", { d: "M75 75C68 50 78 24 96 20C104 34 98 58 75 75Z", fill: "#59636a", transform: `rotate(${i * 51.4} 75 75)` })), s("circle", { cx: 75, cy: 75, r: 17, fill: "#2b3135" })), T(75, 78, "SWELL", { "text-anchor": "middle", "font-size": 8, fill: "#9fb0ad" })] },
  ram1: { name: "Memory (RAM)", spec: "16 GB, DDR5", job: "Holds what the computer is working on right now. Forgets it all at power-off.", w: 18, h: 220, draw: () => ram() },
  ram2: { name: "Memory (RAM)", spec: "16 GB, DDR5", job: "A matching second stick. In the right slots, two sticks work side by side.", w: 18, h: 220, draw: () => ram() },
  ssd: { name: "NVMe SSD", spec: "1 TB storage", job: "Keeps files and the operating system when the power is off.", w: 150, h: 40, draw: () => [R(0, 0, 150, 40, "#183a63", { rx: 3 }), R(16, 7, 40, 26, "#10161b", { rx: 2 }), R(64, 7, 32, 26, "#10161b", { rx: 2 }), R(102, 11, 22, 18, "#10161b", { rx: 2 }), pins(2, 4, 6, 32, 5, "#e6c66a", 1), s("circle", { cx: 144, cy: 20, r: 5, fill: "#0a1420" }), T(36, 23, "NAND", { "text-anchor": "middle", "font-size": 8 })] },
  gpu: { name: "Graphics card (GPU)", spec: "12 GB, PCIe x16", job: "Draws the screen. Thousands of small cores doing the same sum at once.", w: 380, h: 92, draw: () => [R(0, 0, 14, 92, "#a9b3b8"), R(10, 4, 370, 74, "#262c31", { rx: 8 }), R(10, 4, 370, 8, "#34e27a", { rx: 4, opacity: 0.8 }), ...[95, 205, 315].map((x) => s("g", {}, s("circle", { cx: x, cy: 44, r: 28, fill: "#12161a" }), s("g", { class: "fan sm", style: `transform-origin:${x}px 44px` }, ...Array.from({ length: 9 }, (_, i) => s("path", { d: `M${x} 44C${x - 3} 32 ${x + 2} 20 ${x + 10} 18C${x + 12} 27 ${x + 9} 37 ${x} 44Z`, fill: "#566169", transform: `rotate(${i * 40} ${x} 44)` })), s("circle", { cx: x, cy: 44, r: 8, fill: "#262c31" })))), pins(60, 80, 220, 5, 7, "#e6c66a", 1.2), R(58, 78, 224, 3, "#1f6a45")] },
  psu: { name: "24-pin power cable", spec: "From the power supply", job: "Turns wall power into the steady low voltages every part needs.", w: 34, h: 150, draw: () => [R(0, 0, 34, 150, "#15191c", { rx: 4 }), pins(6, 8, 24, 136, 11.6, "#3a4349", 3), ...Array.from({ length: 6 }, (_, i) => s("path", { d: `M34 ${14 + i * 24}c40 0 50 -10 90 -6`, stroke: ["#d9b23a", "#c4452f", "#2b2b2b", "#dd7d28", "#2b2b2b", "#5b8dd6"][i], "stroke-width": 7, fill: "none", "stroke-linecap": "round" }))] }
};
function ram() {
  return [R(0, 0, 18, 220, "#1d6b52", { rx: 2 }), R(2, 6, 14, 208, "#1d2b3f", { rx: 2 }), ...Array.from({ length: 8 }, (_, i) => R(4.5, 14 + i * 25, 9, 18, "#0d141f", { rx: 1 })), R(0, 0, 18, 5, "#4fc3f7", { rx: 2 })];
}
var SOCK = { cpu: { x: 292, y: 112, w: 96, h: 96, name: "CPU socket", ok: ["cpu"] }, cooler: { x: 265, y: 85, w: 150, h: 150, name: "cooler mount", ok: ["cooler"] }, A1: { x: 478, y: 60, w: 18, h: 220, name: "memory slot A1", ok: ["ram1", "ram2"] }, A2: { x: 508, y: 60, w: 18, h: 220, name: "memory slot A2", ok: ["ram1", "ram2"] }, B1: { x: 538, y: 60, w: 18, h: 220, name: "memory slot B1", ok: ["ram1", "ram2"] }, B2: { x: 568, y: 60, w: 18, h: 220, name: "memory slot B2", ok: ["ram1", "ram2"] }, m2: { x: 262, y: 300, w: 150, h: 40, name: "M.2 slot", ok: ["ssd"] }, pcie: { x: 90, y: 382, w: 380, h: 92, name: "PCIe x16 slot", ok: ["gpu"] }, atx: { x: 636, y: 90, w: 34, h: 150, name: "24-pin power socket", ok: ["psu"] } };
var WHY = { cpu: "The CPU only fits the square socket with the lever.", cooler: "The cooler goes on top of the CPU.", ram1: "Memory sticks fit the tall narrow slots beside the CPU.", ram2: "Memory sticks fit the tall narrow slots beside the CPU.", ssd: "This drive slides into the short M.2 slot.", gpu: "The graphics card needs the long PCIe x16 slot near the bottom.", psu: "The wide 24-pin cable plugs into the right edge of the board." };
var builder_default = {
  title: "PC Workbench",
  w: 940,
  h: 620,
  min: [520, 400],
  max: false,
  desc: "build computer hardware",
  create(el, ctx) {
    const S = ctx.state;
    const inst = {};
    let held = null, mode = "bench", timers = [], fw = { order: ["usb", "nvme", "net"], secure: false };
    const wait = (ms, f) => timers.push(setTimeout(f, calm() ? Math.min(ms, 200) : ms));
    const stopAll = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const tray = h("div.pb-tray"), svg2 = s("svg", { viewBox: "0 0 720 540", class: "pb-board", role: "img", "aria-label": "Motherboard" }), info = h("div.pb-info", { role: "status" }), screen = h("div.pb-screen", { hidden: true });
    const pw = h("button.btn.pri", { type: "button", onClick: () => power() }, line("power", 16), " Power on");
    el.append(h("div.pb", {}, tray, h("div.pb-stage", {}, svg2, screen), h("div.pb-foot", {}, info, pw)));
    const say = (t, bad) => {
      clear(info).append(t);
      info.classList.toggle("bad", !!bad);
    };
    const base = s("g");
    svg2.append(base);
    base.append(R(20, 20, 670, 500, "#14312a", { rx: 14 }), R(20, 20, 670, 500, "none", { rx: 14, stroke: "#2a5a4c", "stroke-width": 2 }));
    svg2.prepend(s("defs", {}, s("clipPath", { id: "pcb" }, R(22, 22, 666, 496, "#000", { rx: 12 }))));
    const tr = s("g", { "clip-path": "url(#pcb)" });
    base.append(tr);
    for (let i = 0; i < 46; i++) {
      const y = 40 + i * 53 % 460, x = 40 + i * 131 % 560;
      tr.append(s("path", { d: `M${x} ${y}h${30 + i % 5 * 26}l12 12v${10 + i % 4 * 18}`, fill: "none", stroke: "#1d4438", "stroke-width": 1.4 }));
    }
    for (const [x, y] of [[36, 36], [674, 36], [36, 504], [674, 504], [360, 504]]) base.append(s("circle", { cx: x, cy: y, r: 7, fill: "#0b1a16", stroke: "#c9a94f", "stroke-width": 3 }));
    base.append(R(32, 60, 52, 190, "#8f9aa0", { rx: 4 }), ...[70, 108, 146, 184, 220].map((y) => R(38, y, 40, 26, "#3c464c", { rx: 2 })), R(120, 70, 100, 46, "#2f3a40", { rx: 5 }), R(120, 124, 46, 110, "#2f3a40", { rx: 5 }), R(540, 390, 100, 84, "#2f3a40", { rx: 6 }), T(590, 436, "CHIPSET", { "text-anchor": "middle", "font-size": 10, fill: "#90a5a0" }), s("circle", { cx: 200, cy: 280, r: 18, fill: "#d3d9db", stroke: "#8f9aa0", "stroke-width": 2 }), T(200, 284, "CR2032", { "text-anchor": "middle", "font-size": 7, fill: "#59646a" }), T(590, 506, "HARBOUR X8", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#5d8a7c" }));
    const leds = {};
    const ledG = s("g");
    ["CPU", "DRAM", "VGA", "BOOT"].forEach((n, i) => {
      leds[n] = s("circle", { cx: 640, cy: 282 + i * 18, r: 4.5, fill: "#223a33" });
      ledG.append(leds[n], T(628, 286 + i * 18, n, { "text-anchor": "end", "font-size": 9 }));
    });
    const sg = {}, layer = s("g");
    for (const [id, k] of Object.entries(SOCK)) {
      const vis = { cpu: () => [R(0, 0, 96, 96, "#0c1512", { rx: 4, stroke: "#87969b", "stroke-width": 4 }), pins(10, 10, 78, 78, 7, "#c9a94f", 0.8)], cooler: () => [[4, 4], [146, 4], [4, 146], [146, 146]].map(([a, b]) => s("circle", { cx: a, cy: b, r: 5, fill: "#0b1a16", stroke: "#a9b3b8", "stroke-width": 2 })), m2: () => [R(0, 0, 150, 40, "#0f231d", { rx: 3, stroke: "#3b6a5b", "stroke-dasharray": "4 3" }), R(-8, 3, 10, 34, "#0a0d0c", { rx: 1 }), T(75, 24, "M.2", { "text-anchor": "middle", fill: "#6f9c8c" })], pcie: () => [R(48, 72, 240, 14, "#0a0d0c", { rx: 2, stroke: "#a9b3b8", "stroke-width": 1 }), T(168, 64, "PCIe x16", { "text-anchor": "middle", fill: "#6f9c8c" })], atx: () => [R(0, 0, 34, 150, "#e8ece9", { rx: 3 }), pins(6, 8, 24, 136, 11.6, "#7d8a86", 3)] }[id] ?? (() => [R(0, 0, 18, 220, id[1] === "2" ? "#0f1c2b" : "#22292d", { rx: 2, stroke: "#7e8b90", "stroke-width": 1.4 }), s("path", { d: "M9 12v196", stroke: "#c9a94f", "stroke-width": 2, "stroke-dasharray": "2 3" }), T(9, 236, id, { "text-anchor": "middle", "font-size": 9 })]);
      const g = s("g", { class: "pb-sock", transform: `translate(${k.x} ${k.y})`, "data-s": id, tabindex: 0, role: "button", "aria-label": k.name, onClick: () => clickSock(id), onKeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          clickSock(id);
        }
      } }, ...vis(), R(-6, -6, k.w + 12, k.h + 12, "transparent", { class: "pb-hit", rx: 6 }));
      sg[id] = g;
    }
    for (const id of ["cooler", "cpu", "A1", "A2", "B1", "B2", "m2", "pcie", "atx"]) svg2.append(sg[id]);
    svg2.append(ledG, layer);
    const where = (p) => Object.keys(inst).find((k) => inst[k] === p);
    const pic = (p, scale = 1) => {
      const d = PARTS[p];
      const extra = p === "psu" ? 60 : 0;
      return s("svg", { viewBox: `0 0 ${d.w + extra} ${d.h}`, width: (d.w + extra) * scale, height: d.h * scale }, ...d.draw());
    };
    const drawTray = () => {
      clear(tray).append(h("h3", {}, "Parts"));
      const left = Object.keys(PARTS).filter((p) => !where(p));
      for (const p of left) {
        const d = PARTS[p];
        const k = Math.min(64 / (d.w + (p === "psu" ? 60 : 0)), 52 / d.h);
        const c = h("button.pb-part", { type: "button", class: held === p ? "held" : "", "data-part": p, onPointerdown: (e) => grab(p, e), onClick: () => {
          held = held === p ? null : p;
          drawTray();
          mark();
          say(held ? `${d.name} picked up. Click the place on the board where it goes, or drag it there.` : "Put down.");
        } }, h("span.pb-pic", {}, pic(p, k)), h("span", {}, h("b", {}, d.name), h("small", {}, d.spec)));
        tray.append(c);
      }
      if (!left.length) tray.append(h("p.dim", {}, "Every part is fitted. Try the power button."));
    };
    const mark = (p = held) => {
      for (const [id, g] of Object.entries(sg)) g.classList.toggle("fits", !!p && SOCK[id].ok.includes(p) && !inst[id]);
    };
    const grab = (p, e) => {
      if (mode !== "bench") return;
      let g = null, over = null;
      const k = svg2.getScreenCTM().a;
      drag(e, { threshold: 5, start: () => {
        g = h("div.pb-ghost", {}, pic(p, k));
        document.body.append(g);
        mark(p);
        say(PARTS[p].job);
      }, move: (_, __, ev) => {
        const d = PARTS[p];
        g.style.transform = `translate(${ev.clientX - d.w * k / 2}px,${ev.clientY - d.h * k / 2}px) rotate(-2deg)`;
        const n = near(ev.clientX, ev.clientY, p);
        if (n !== over) {
          sg[over]?.classList.remove("over");
          over = n;
          sg[over]?.classList.add("over");
        }
      }, end: (ev, moved) => {
        g?.remove();
        sg[over]?.classList.remove("over");
        mark(null);
        if (!moved) return;
        held = null;
        if (over) fit(p, over);
        else {
          say("Dropped outside the board. It went back to the tray.");
          drawTray();
        }
      } });
    };
    const near = (cx2, cy, p) => {
      const M = svg2.getScreenCTM(), x = (cx2 - M.e) / M.a, y = (cy - M.f) / M.d;
      let best = null, bd = 1e9;
      for (const [id, q] of Object.entries(SOCK)) {
        if (id === "cooler" && p !== "cooler") continue;
        if (id === "cpu" && p === "cooler") continue;
        const mx = Math.max(q.x - x, 0, x - q.x - q.w), my = Math.max(q.y - y, 0, y - q.y - q.h), d = Math.hypot(mx, my) + (SOCK[id].ok.includes(p) ? 0 : 6) + Math.abs(x - q.x - q.w / 2) * 0.05;
        if (Math.hypot(mx, my) < 26 && d < bd) {
          bd = d;
          best = id;
        }
      }
      return best;
    };
    const clickSock = (id) => {
      if (mode !== "bench") return;
      if (held) {
        const p = held;
        held = null;
        if (p === "cooler" && id === "cpu") id = "cooler";
        fit(p, id);
        mark(null);
        drawTray();
        return;
      }
      if (inst[id]) remove(id);
      else say(`This is the ${SOCK[id].name}. Pick up a part first.`);
    };
    const fit = (p, id) => {
      if (!SOCK[id].ok.includes(p)) {
        play("bad");
        say(`That does not fit the ${SOCK[id].name}. ${WHY[p]}`, true);
        shake(sg[id]);
        drawTray();
        return;
      }
      if (inst[id]) {
        play("bad");
        say(`The ${SOCK[id].name} is already in use.`, true);
        drawTray();
        return;
      }
      if (p === "cpu" && inst.cooler) {
        play("bad");
        say("Take the cooler off first.", true);
        drawTray();
        return;
      }
      if (p === "cooler" && !inst.cpu) {
        play("bad");
        say("There is no CPU under it yet. Fit the CPU first, then the cooler.", true);
        S?.set("pc.cooler-early");
        drawTray();
        return;
      }
      inst[id] = p;
      play("snap");
      const extra = { A1: " It works, but the board manual says to fill A2 and B2 first.", B1: " It works, but the board manual says to fill A2 and B2 first." }[id] ?? "";
      say(`${PARTS[p].name} fitted. ${PARTS[p].job}${extra}`);
      draw(id);
      drawTray();
      sync();
    };
    const remove = (id) => {
      if (id === "cpu" && inst.cooler) id = "cooler";
      const p = inst[id];
      delete inst[id];
      play("close");
      say(`${PARTS[p].name} removed.`);
      draw();
      drawTray();
      sync();
    };
    const shake = (n) => anim(n, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }], { duration: 260 });
    const draw = (fresh) => {
      clear(layer);
      for (const id of ["cpu", "cooler", "A1", "A2", "B1", "B2", "m2", "pcie", "atx"]) {
        const p = inst[id];
        if (!p) continue;
        const k = SOCK[id];
        const g = s("g", { class: "pb-inst", "data-in": id, style: "cursor:pointer", onClick: () => clickSock(id) }, s("title", {}, `${PARTS[p].name}. Click to remove.`), ...PARTS[p].draw());
        layer.append(s("g", { transform: `translate(${k.x} ${k.y})` }, g));
        if (id === fresh) {
          g.style.transformOrigin = `${k.w / 2}px ${k.h / 2}px`;
          anim(g, [{ transform: "translateY(-26px) scale(1.12)", opacity: 0.5 }, { transform: "none", opacity: 1 }], { duration: 260 });
        }
      }
    };
    const sync = () => {
      const v = Object.values(inst);
      S?.set("pc.cpu", v.includes("cpu"));
      S?.set("pc.cooler", v.includes("cooler"));
      S?.set("pc.dual", !!inst.A2 && !!inst.B2);
      S?.set("pc.ramwrong", !!inst.A1 || !!inst.B1);
      S?.set("pc.rest", !!inst.m2 && !!inst.pcie && !!inst.atx);
    };
    const led = (n, c) => {
      leds[n].setAttribute("fill", c ?? "#223a33");
      leds[n].style.filter = c ? `drop-shadow(0 0 5px ${c})` : "";
    };
    const off = () => {
      stopAll();
      for (const n of Object.keys(leds)) led(n);
      svg2.classList.remove("on");
      mode = "bench";
      clear(pw).append(line("power", 16), " Power on");
      screen.hidden = true;
    };
    const fail = (n, t, snd) => {
      led(n, "#ff5a4a");
      if (snd) play(snd);
      say(t, true);
      S?.set("pc.fault", n);
    };
    function power() {
      if (mode !== "bench") {
        off();
        say("Powered off.");
        return;
      }
      if (!inst.atx) {
        play("tick");
        say("Nothing happens. No lights, no fans. The board has no power, so check the 24-pin cable.", true);
        S?.set("pc.nopower");
        return;
      }
      mode = "on";
      clear(pw).append(line("power", 16), " Power off");
      svg2.classList.add("on");
      play("fan");
      say("Power good. The firmware starts and tests each part in turn. This is POST, the power-on self-test.");
      led("CPU", "#ffc14d");
      wait(700, () => {
        if (!inst.cpu) return fail("CPU", "The CPU light stays red. No processor, so nothing can run, not even the self-test.", "beep");
        led("CPU", "#34e27a");
        if (!inst.cooler) {
          wait(900, () => {
            play("bad");
            say("91 °C... 104 °C... The CPU has no cooler, so it switched itself off to avoid damage.", true);
            S?.set("pc.overheat");
            wait(1200, off);
          });
          return;
        }
        led("DRAM", "#ffc14d");
        wait(700, () => {
          const n = ["A1", "A2", "B1", "B2"].filter((x) => inst[x]).length;
          if (!n) return fail("DRAM", "Three beeps and a red DRAM light. The board cannot find any memory.", "beep3");
          led("DRAM", "#34e27a");
          led("VGA", "#ffc14d");
          wait(600, () => {
            if (!inst.pcie) return fail("VGA", "The VGA light is red. The computer may be running, but it has no graphics card to draw a picture.", "beep");
            led("VGA", "#34e27a");
            led("BOOT", "#ffc14d");
            wait(500, () => {
              play("beep");
              S?.set("pc.post");
              splash();
            });
          });
        });
      });
    }
    const show = (cls2, ...k) => {
      screen.hidden = false;
      screen.className = "pb-screen " + cls2;
      clear(screen).append(...k);
    };
    function splash() {
      let go2 = true;
      const b = h("button.btn.sm", { type: "button", onClick: () => {
        go2 = false;
        stopAll();
        setup();
      } }, "Enter setup");
      show("fw", h("div.fw-logo", {}, "HARBOUR X8"), h("p", {}, `Memory: ${32 / (inst.A2 && inst.B2 ? 1 : ["A1", "A2", "B1", "B2"].filter((x) => inst[x]).length === 2 ? 1 : 2)} GB${inst.A2 && inst.B2 ? ", dual channel" : ", single channel (slower)"}`), h("p.dim", {}, "Press Del or F2 to enter firmware setup"), b);
      b.focus();
      const k = (e) => {
        if ((e.key === "Delete" || e.key === "F2") && go2) {
          e.preventDefault();
          go2 = false;
          stopAll();
          setup();
        }
      };
      screen.onkeydown = k;
      screen.tabIndex = -1;
      wait(5200, () => go2 && boot());
    }
    function setup() {
      S?.set("pc.setup");
      const NM = { usb: "USB: FOUND-IN-CAR-PARK", nvme: "NVMe: TIDE SSD 1TB", net: "Network boot (PXE)" };
      const L = h("ol.fw-order");
      const dl = () => {
        clear(L).append(...fw.order.map((id, i) => {
          const mv = (d) => {
            const j = i + d;
            if (j < 0 || j > 2) return;
            [fw.order[i], fw.order[j]] = [fw.order[j], fw.order[i]];
            play("tick");
            dl();
            L.children[j].querySelector("button")?.focus();
          };
          const li = h("li", { onPointerdown: (e) => {
            if (e.target.closest("button")) return;
            const H2 = li.offsetHeight + 6;
            let to = i;
            drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
              li.style.transform = `translateY(${dy}px)`;
              to = Math.max(0, Math.min(2, Math.round(i + dy / H2)));
            }, end: (_, m) => {
              li.classList.remove("dragging");
              li.style.transform = "";
              if (m && to !== i) {
                fw.order.splice(to, 0, fw.order.splice(i, 1)[0]);
                play("snap");
                dl();
              }
            } });
          } }, h("span.grip", { ariaHidden: "true" }, line("grid", 14)), h("b", {}, i + 1), h("span", {}, NM[id]), h("button.ib", { type: "button", ariaLabel: `Move ${NM[id]} up`, disabled: !i, onClick: () => mv(-1) }, line("up", 14)));
          return li;
        }));
      };
      dl();
      const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: String(fw.secure), class: fw.secure ? "on" : "", onClick: () => {
        fw.secure = !fw.secure;
        sw.classList.toggle("on", fw.secure);
        sw.setAttribute("aria-checked", fw.secure);
        play("tick");
      } }, h("i"));
      show("fw setup", h("h3", {}, "Firmware setup (UEFI)"), h("div.fw-cols", {}, h("div", {}, h("h4", {}, "Boot order"), h("p.dim", {}, "The firmware tries these from the top. Drag to change the order."), L), h("div", {}, h("h4", {}, "Secure Boot"), h("div.fw-sb", {}, sw, h("p.dim", {}, "When on, the firmware only starts boot loaders with a trusted signature.")), h("h4", {}, "This computer"), h("p.dim", {}, `CPU TIDE 8, 32 GB RAM, ${inst.m2 ? "1 TB NVMe" : "no drive found"}`))), h("div.fw-foot", {}, h("button.btn.pri", { type: "button", onClick: () => {
        S?.set("pc.secure", fw.secure);
        S?.set("pc.first", fw.order[0]);
        boot();
      } }, "Save and exit")));
    }
    function boot() {
      const src = fw.order.find((x) => x === "usb" ? true : x === "nvme" ? inst.m2 : false);
      if (src === "usb") {
        if (fw.secure) {
          play("bad");
          show("fw", h("div.fw-logo", {}, "Secure Boot violation"), h("p", {}, "The boot loader on the USB stick is not signed by anyone this computer trusts, so the firmware refused to run it."), h("button.btn.sm", { type: "button", onClick: setup }, "Back to setup"));
          S?.set("pc.blocked");
          led("BOOT", "#ff5a4a");
          return;
        }
        play("rabbit");
        led("BOOT", "#ff5a4a");
        show("usb", h("pre", {}, `  Hello, human who plugs in USB sticks from the car park.

  I am the first thing on your boot list, so your computer
  ran me before your operating system, your antivirus
  and your password screen.

  Today I am only a lesson. Next time I might not be.

  Hint: firmware setup, boot order, Secure Boot.`), h("button.btn.sm", { type: "button", onClick: setup }, "Restart into setup"));
        S?.set("pc.usbboot");
        return;
      }
      if (!inst.m2) {
        show("fw", h("div.fw-logo", {}, "No bootable device"), h("p", {}, "The firmware found no drive with an operating system. Is the SSD fitted?"));
        led("BOOT", "#ff5a4a");
        say("The BOOT light is red. There is nowhere to load an operating system from.", true);
        return;
      }
      led("BOOT", "#34e27a");
      const ST = [["Firmware", "UEFI finds the EFI partition on the SSD and checks the boot loader signature."], ["Boot loader", "A small program that knows how to find the operating system and load its kernel into RAM."], ["Kernel", "The core of the operating system. It takes control of the CPU, memory and devices."], ["Drivers and services", "The kernel starts the first process, which starts everything else: network, sound, updates."], ["Login", "A process draws the login screen and waits for you."]];
      const li = ST.map(([a, b]) => h("li", {}, h("i"), h("div", {}, h("b", {}, a), h("p", {}, b))));
      const out = h("div");
      show("boot", h("h3", {}, fw.secure ? "Starting. Secure Boot is on." : "Starting. Secure Boot is off."), h("ol.boot-l", {}, li), out);
      li.forEach((x, i) => {
        wait(500 + i * 1250, () => {
          x.classList.add("now");
          li[i - 1]?.classList.replace("now", "ok");
          play("tick");
        });
      });
      wait(500 + ST.length * 1250, () => {
        li.at(-1).classList.replace("now", "ok");
        play("good");
        const good = fw.secure && fw.order[0] === "nvme";
        out.append(h("div.boot-ok", {}, h("span.avatar", {}, "M"), h("b", {}, "Welcome, Mira"), good ? h("p", {}, "Built, configured and booted by you.") : h("p", {}, fw.secure ? "" : "It boots, but Secure Boot is still off. Power off, and go back into setup.")));
        S?.set("pc.booted", good);
      });
    }
    drawTray();
    say("Drag a part from the left onto the board. You can also click a part, then click where it goes. Click a fitted part to take it out.");
    return { close: stopAll };
  }
};

// src/apps/bits.js
var CTL = ["NUL", "SOH", "STX", "ETX", "EOT", "ENQ", "ACK", "BEL", "BS", "TAB", "LF (new line)", "VT", "FF", "CR (return)"];
var bits_default = {
  title: "Byte Workbench",
  w: 620,
  h: 470,
  min: [340, 320],
  desc: "binary hex ascii bits convert",
  create(el, ctx) {
    let v = 0;
    const S = ctx.state;
    const row = h("div.bw-r"), eq = h("div.bw-eq"), out = h("div.bw-o"), word = h("div.bw-word");
    let text = [];
    const set = (n, from) => {
      v = n & 255;
      draw(from);
      S?.set("bits.value", v);
    };
    const field = (l, k, fmt, parse, max) => {
      const i = h("input", { value: "", maxLength: max, spellcheck: false, ariaLabel: l, onInput: () => {
        const n = parse(i.value);
        if (n != null && n >= 0 && n < 256) set(n, k);
      } });
      i.dataset.k = k;
      return h("label", {}, h("small", {}, l), i);
    };
    const F = [field("Decimal", "dec", null, (t) => /^\d+$/.test(t) ? +t : null, 3), field("Hexadecimal", "hex", null, (t) => /^[0-9a-f]{1,2}$/i.test(t) ? parseInt(t, 16) : null, 2), field("Letter (ASCII)", "chr", null, (t) => t.length ? t.charCodeAt(t.length - 1) : null, 2)];
    const sg = h("div.bw-s");
    out.append(...F, sg);
    const draw = (from) => {
      clear(row).append(...[7, 6, 5, 4, 3, 2, 1, 0].map((b) => h("button.bw-b", { type: "button", class: v >> b & 1 ? "on" : "", role: "switch", ariaChecked: String(!!(v >> b & 1)), ariaLabel: `Bit worth ${2 ** b}`, onClick: (e) => {
        play("tick");
        S?.inc("bits.flips");
        set(v ^ 1 << b);
        row.children[7 - b].focus();
      } }, h("small", {}, 2 ** b), h("i", {}, v >> b & 1))));
      const on2 = [7, 6, 5, 4, 3, 2, 1, 0].filter((b) => v >> b & 1).map((b) => 2 ** b);
      clear(eq).append(on2.length ? `${on2.join(" + ")} = ${v}` : "All bits off = 0");
      const hx3 = v.toString(16).toUpperCase().padStart(2, "0");
      const val = { dec: String(v), hex: hx3, chr: v > 32 && v < 127 ? String.fromCharCode(v) : "" };
      for (const l of F) {
        const i = l.querySelector("input");
        if (i.dataset.k !== from) i.value = val[i.dataset.k];
        i.placeholder = i.dataset.k === "chr" ? v === 32 ? "space" : CTL[v] ?? (v > 126 ? "none" : "control") : "";
      }
      clear(sg).append(h("span", {}, h("small", {}, "Binary"), h("code", {}, v.toString(2).padStart(8, "0").replace(/(....)/, "$1 "))), h("span", {}, h("small", {}, "As two hex digits"), h("code", {}, `${v.toString(2).padStart(8, "0").slice(0, 4)}=${hx3[0]}  ${v.toString(2).padStart(8, "0").slice(4)}=${hx3[1]}`)), h("span", {}, h("small", {}, "If the first bit means minus"), h("code", {}, v > 127 ? v - 256 : v)));
    };
    const add = () => {
      if (v > 31 && v < 127) {
        text.push(v);
        drawW();
        play("snap");
      }
    };
    const drawW = () => {
      clear(word).append(h("span.dim", {}, "Your text:"), text.length ? text.map((b, i) => h("button.bw-c", { type: "button", title: "Remove", onClick: () => {
        text.splice(i, 1);
        drawW();
      } }, h("b", {}, String.fromCharCode(b)), h("small", {}, b.toString(16).toUpperCase()))) : h("span.dim", {}, "empty"));
      S?.set("bits.text", String.fromCharCode(...text));
    };
    el.append(h("div.bw", {}, h("p.dim", {}, "One byte is eight switches. Click them, or type in any box."), row, eq, out, h("div.bw-add", {}, h("button.btn.sm", { type: "button", onClick: add }, "Add this letter"), word)));
    set(0);
    drawW();
  }
};

// src/apps/hex.js
var MAGIC = [["4D 5A", "MZ", "Windows program (.exe, .dll)"], ["7F 45 4C 46", ".ELF", "Linux program"], ["25 50 44 46", "%PDF", "PDF document"], ["FF D8 FF", "...", "JPEG picture"], ["89 50 4E 47", ".PNG", "PNG picture"], ["47 49 46 38", "GIF8", "GIF picture"], ["50 4B 03 04", "PK..", "ZIP archive. Also .docx and .xlsx"], ["1F 8B", "..", "gzip archive"]];
var hx = (n, w2 = 2) => n.toString(16).toUpperCase().padStart(w2, "0");
var hex_default = {
  title: "Hex Viewer",
  w: 900,
  h: 540,
  min: [420, 280],
  desc: "bytes binary magic signature",
  create(el, ctx) {
    const m = ctx.machine, S = ctx.state, who = { name: m.user, ...m.users[m.user] };
    let b = new Uint8Array(), path = null, a = 0, z = 0, top = 0;
    const COLS = 16, RH = 22;
    const flagged = m.flagged ??= /* @__PURE__ */ new Set();
    const list2 = h("div.hx-files"), pane = h("div.hx-pane", { tabIndex: 0, role: "grid", ariaLabel: "Bytes" }), rows = h("div.hx-rows"), sp = h("div"), insp = h("div.hx-insp"), bar = h("div.hx-bar");
    pane.dataset.focus = "";
    pane.append(sp, rows);
    const q = h("input.hx-q", { placeholder: "Find text, or hex like 4D 5A", spellcheck: false, ariaLabel: "Find", onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") find();
    } }), go2 = h("input.hx-go", { placeholder: "Go to offset, like 1A0", spellcheck: false, ariaLabel: "Go to offset", onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        const n = parseInt(go2.value.replace(/^0x/i, ""), 16);
        if (n >= 0 && n < b.length) {
          sel(n, n);
          reveal(n);
          S?.set("hex.goto");
        } else play("bad");
      }
    } });
    const sigs = h("details.hx-sig", {}, h("summary", {}, "File signature table"), h("table", {}, MAGIC.map(([x, t, d]) => h("tr", {}, h("td", {}, h("code", {}, x)), h("td", {}, h("code", {}, t)), h("td", {}, d)))));
    el.append(h("div.hx", {}, h("div.hx-l", {}, list2, sigs), h("div.hx-c", {}, h("div.hx-tools", {}, q, go2), h("div.hx-head", {}, h("span", {}, "Offset"), h("span", {}, [...Array(16).keys()].map((i) => hx(i)).join(" ")), h("span", {}, "Text")), pane, bar), insp));
    const files = () => {
      clear(list2).append(h("h3", {}, basename(m.hexDir ?? m.home)));
      try {
        for (const [n, x] of m.vfs.list(m.hexDir ?? m.home, who)) if (x.t === "f") {
          const p = (m.hexDir ?? m.home) + "/" + n;
          list2.append(h("button.f-pl", { type: "button", class: p === path ? "on" : "", onClick: () => load(p) }, fileIcon(n, x, 20), h("span", {}, n), flagged.has(p) ? h("i.hx-fl", { title: "Marked as suspicious" }, "!") : ""));
        }
      } catch {
      }
    };
    const load = (p) => {
      try {
        const n = m.vfs.get(p, { who });
        m.vfs.read(p, who);
        b = toBytes(n);
        path = p;
        a = z = 0;
        pane.scrollTop = 0;
        S?.note("read", p);
        S?.set("hex.open", basename(p));
        sp.style.height = Math.ceil(b.length / COLS) * RH + "px";
        ctx.setTitle?.(`${basename(p)} - Hex Viewer`);
        files();
        draw();
      } catch (e) {
        ctx.desk.notify("Cannot open the file", e.message, { icon: "hex", kind: "bad" });
      }
    };
    const sel = (x, y) => {
      a = x;
      z = y;
      draw();
      const l = Math.min(a, z), n = Math.abs(z - a) + 1;
      S?.set("hex.sel", `${basename(path)}:${l}+${n}`);
      if (l === 0 && n >= 2) S?.set("hex.head:" + basename(path));
    };
    const reveal = (o) => {
      const y = Math.floor(o / COLS) * RH;
      if (y < pane.scrollTop || y > pane.scrollTop + pane.clientHeight - RH * 2) pane.scrollTop = Math.max(0, y - RH * 3);
      draw();
    };
    const find = () => {
      const t = q.value.trim();
      if (!t) return;
      const pat = /^([0-9a-f]{2}\s?)+$/i.test(t) && !/^[a-z]+$/i.test(t) ? t.replace(/\s/g, "").match(/../g).map((x) => parseInt(x, 16)) : [...new TextEncoder().encode(t)];
      const low = (c) => c > 64 && c < 91 ? c + 32 : c;
      const st = Math.max(a, z) + 1;
      for (let k = 0; k < b.length; k++) {
        const i = (st + k) % b.length;
        if (pat.every((c, j) => low(b[i + j]) === low(c))) {
          sel(i, i + pat.length - 1);
          reveal(i);
          S?.set("hex.found", t.toLowerCase());
          return;
        }
      }
      play("bad");
      clear(bar).append(`"${t}" is not in this file`);
    };
    const draw = () => {
      const n = Math.ceil(pane.clientHeight / RH) + 2, first = Math.floor(pane.scrollTop / RH), lo = Math.min(a, z), hi = Math.max(a, z);
      rows.style.transform = `translateY(${first * RH}px)`;
      clear(rows);
      for (let r = first; r < Math.min(first + n, Math.ceil(b.length / COLS)); r++) {
        const H2 = h("span.hx-h"), T3 = h("span.hx-t");
        for (let i = 0; i < COLS; i++) {
          const o = r * COLS + i;
          if (o >= b.length) {
            H2.append(h("i", {}, "  "));
            continue;
          }
          const c = b[o];
          const k = (o >= lo && o <= hi ? "s " : "") + (c === 0 ? "zero" : c > 31 && c < 127 ? "asc" : "");
          H2.append(h("i", { class: k, "data-o": o }, hx(c)));
          T3.append(h("i", { class: k, "data-o": o }, c > 31 && c < 127 ? String.fromCharCode(c) : "·"));
        }
        rows.append(h("div.hx-row", {}, h("span.hx-o", {}, hx(r * COLS, 8)), H2, T3));
      }
      inspect(lo, hi);
    };
    const inspect = (o, hi) => {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = b.length - o;
      const rowsI = path ? [["Offset", `0x${hx(o, 4)}  (${o})`], ["Selected", `${hi - o + 1} byte${hi > o ? "s" : ""}`], ["Binary", b[o].toString(2).padStart(8, "0")], ["Number, 1 byte", b[o]], ["2 bytes, little-endian", n > 1 ? dv.getUint16(o, true) : "-"], ["4 bytes, little-endian", n > 3 ? dv.getUint32(o, true).toLocaleString("en") : "-"], ["4 bytes, big-endian", n > 3 ? dv.getUint32(o).toLocaleString("en") : "-"], ["As text", String.fromCharCode(...b.slice(o, Math.min(hi + 1, o + 64))).replace(/[^\x20-\x7e]/g, "·")]] : [];
      const mk = path && flagged.has(path);
      clear(insp).append(h("h3", {}, "Data inspector"), h("dl", {}, rowsI.map(([k, v]) => [h("dt", {}, k), h("dd", {}, String(v))])), path ? h("button.btn.sm", { type: "button", class: mk ? "" : "warnb", onClick: () => {
        mk ? flagged.delete(path) : flagged.add(path);
        play(mk ? "tick" : "snap");
        S?.set("hex.flagged", [...flagged].map(basename).sort().join(","));
        files();
        draw();
      } }, mk ? "Remove the mark" : "Mark as suspicious") : "");
      clear(bar).append(path ? `${showPath(m, path)}    ${b.length.toLocaleString("en")} bytes` : "Choose a file on the left");
    };
    pane.addEventListener("scroll", () => draw(), { passive: true });
    let down = false;
    pane.addEventListener("pointerdown", (e) => {
      const o = e.target.dataset.o;
      if (o === void 0) return;
      down = true;
      if (e.shiftKey) sel(a, +o);
      else sel(+o, +o);
      pane.focus();
      e.preventDefault();
    });
    pane.addEventListener("pointermove", (e) => {
      if (!down) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (t?.dataset?.o !== void 0 && +t.dataset.o !== z) sel(a, +t.dataset.o);
    });
    const up = () => {
      down = false;
    };
    addEventListener("pointerup", up);
    pane.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16, PageDown: 256, PageUp: -256 }[e.key];
      if (d) {
        e.preventDefault();
        const t = Math.max(0, Math.min(b.length - 1, z + d));
        e.shiftKey ? sel(a, t) : sel(t, t);
        reveal(t);
      }
      if (e.key === "Home") {
        e.preventDefault();
        sel(0, 0);
        reveal(0);
      }
    });
    const ro = new ResizeObserver(() => path && draw());
    ro.observe(pane);
    files();
    if (ctx.args?.path) load(ctx.args.path);
    else inspect(0, 0);
    const off = m.vfs.on(files);
    return { open: (x) => load(x.path), close: () => {
      off();
      ro.disconnect();
      removeEventListener("pointerup", up);
    } };
  }
};

// src/apps/cpu.js
var PROGS = {
  "sum.asm": `; Adds 5 + 4 + 3 + 2 + 1
        MOV A, 0      ; A holds the total
        MOV B, 5      ; B counts down
loop:   ADD A, B
        SUB B, 1
        JNZ loop      ; not zero yet? go again
        OUT A
        HLT
`,
  "checkout.asm": `; Should show 42: the price (40) plus delivery (2)
; Something is wrong with it.
        LOAD A, [price]
        LOAD B, [post]
        SUB A, B
        OUT A
        HLT
price:  DB 40
post:   DB 2
`,
  "wallet.asm": `; A wallet kept in one byte.
; It holds 200 coins and receives 50 more.
        MOV A, 200
        ADD A, 50
        OUT A
        HLT
`,
  "my-own.asm": `; Write your own. Instructions are listed under the editor.
        MOV A, 1
        OUT A
        HLT
`
};
var REG = ["A", "B", "C", "D"];
function assemble(src) {
  const L = src.split("\n").map((t, n) => ({ n, t: t.replace(/;.*/, "").trim() })).filter((x) => x.t);
  const lab = {};
  let pc = 0;
  const its = [];
  const err = (n, m) => {
    const e = new Error(m);
    e.line = n;
    throw e;
  };
  for (const x of L) {
    let t = x.t;
    const m = /^(\w+):\s*(.*)$/.exec(t);
    if (m) {
      if (lab[m[1].toLowerCase()] !== void 0) err(x.n, `The label "${m[1]}" is used twice`);
      lab[m[1].toLowerCase()] = pc;
      t = m[2];
    }
    if (!t) continue;
    const [op, ...r] = t.split(/\s+/);
    const a = r.join(" ").split(",").map((y) => y.trim()).filter(Boolean);
    its.push({ n: x.n, op: op.toUpperCase(), a, at: pc });
    pc += op.toUpperCase() === "DB" ? a.length : 2;
  }
  if (pc > 64) err(0, "The program is too long. This computer has 64 bytes of memory");
  const mem = new Uint8Array(64), map = {};
  const num = (n, v, max = 255) => {
    let k;
    if (/^0x[0-9a-f]+$/i.test(v)) k = parseInt(v, 16);
    else if (/^\d+$/.test(v)) k = +v;
    else if (/^'.'$/.test(v)) k = v.charCodeAt(1);
    else if (lab[v?.toLowerCase()] !== void 0) k = lab[v.toLowerCase()];
    else err(n, `"${v}" is not a number or a label`);
    if (k > max) err(n, `${v} does not fit. One byte holds 0 to 255`);
    return k;
  };
  const reg = (n, v) => {
    const i = REG.indexOf((v ?? "").toUpperCase());
    if (i < 0) err(n, `"${v ?? ""}" is not a register. Use A, B, C or D`);
    return i;
  };
  const isR = (v) => REG.includes((v ?? "").toUpperCase());
  const ad = (n, v) => {
    const m = /^\[(\w+)\]$/.exec(v ?? "");
    if (!m) err(n, "Memory addresses go in square brackets, like [price]");
    return num(n, m[1], 63);
  };
  for (const { n, op, a, at } of its) {
    let o = 0, r = 0, x = 0;
    const need = (k) => {
      if (a.length !== k) err(n, `${op} needs ${k} value${k === 1 ? "" : "s"}, separated by a comma`);
    };
    switch (op) {
      case "DB":
        a.forEach((v, i) => {
          mem[at + i] = num(n, v);
        });
        continue;
      case "HLT":
        need(0);
        break;
      case "MOV":
        need(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 2, x = reg(n, a[1])) : (o = 1, x = num(n, a[1]));
        break;
      case "ADD":
        need(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 4, x = reg(n, a[1])) : (o = 3, x = num(n, a[1]));
        break;
      case "SUB":
        need(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 6, x = reg(n, a[1])) : (o = 5, x = num(n, a[1]));
        break;
      case "CMP":
        need(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 15, x = reg(n, a[1])) : (o = 7, x = num(n, a[1]));
        break;
      case "JMP":
      case "JZ":
      case "JNZ":
      case "JC":
        need(1);
        o = { JMP: 8, JZ: 9, JNZ: 10, JC: 14 }[op];
        x = num(n, a[0], 63);
        break;
      case "LOAD":
        need(2);
        o = 11;
        r = reg(n, a[0]);
        x = ad(n, a[1]);
        break;
      case "STORE":
        need(2);
        o = 12;
        x = ad(n, a[0]);
        r = reg(n, a[1]);
        break;
      case "OUT":
        need(1);
        o = 13;
        r = reg(n, a[0]);
        break;
      default:
        err(n, `"${op}" is not an instruction this CPU knows`);
    }
    mem[at] = o << 4 | r;
    mem[at + 1] = x;
    map[at] = n;
  }
  return { mem, map, size: pc };
}
var dis = (b, x) => {
  const o = b >> 4, r = REG[b & 3];
  return { 0: "HLT", 1: `MOV ${r}, ${x}`, 2: `MOV ${r}, ${REG[x & 3]}`, 3: `ADD ${r}, ${x}`, 4: `ADD ${r}, ${REG[x & 3]}`, 5: `SUB ${r}, ${x}`, 6: `SUB ${r}, ${REG[x & 3]}`, 7: `CMP ${r}, ${x}`, 8: `JMP ${x}`, 9: `JZ ${x}`, 10: `JNZ ${x}`, 11: `LOAD ${r}, [${x}]`, 12: `STORE [${x}], ${r}`, 13: `OUT ${r}`, 14: `JC ${x}`, 15: `CMP ${r}, ${REG[x & 3]}` }[o];
};
var cpu_default = {
  title: "CPU Lab",
  w: 1e3,
  h: 600,
  min: [520, 380],
  desc: "processor assembly registers",
  create(el, ctx) {
    const S = ctx.state;
    const src = { ...PROGS };
    let cur = "sum.asm", M = null, phase = 0, timer = 0, speed = 4, hand = 0, busy = false;
    const ta = h("textarea.cp-ta", { spellcheck: false, ariaLabel: "Program", wrap: "off" }), gut = h("div.cp-gut"), tabs = h("div.cp-tabs", { role: "tablist" }), msg = h("div.cp-msg", { role: "status" }), out = h("div.cp-out"), ram2 = h("div.cp-ram"), regs = h("div.cp-regs"), ph = h("div.cp-ph");
    ta.dataset.focus = "";
    const dia = s("svg", { viewBox: "0 0 420 250", class: "cp-dia", role: "img", "aria-label": "CPU diagram" });
    const box = (x, y, w2, hh, t) => {
      const v = s("text", { x: x + w2 / 2, y: y + hh - 9, "text-anchor": "middle", class: "v" });
      const g = s("g", { class: "bx" }, s("rect", { x, y, width: w2, height: hh, rx: 7 }), s("text", { x: x + w2 / 2, y: y + 14, "text-anchor": "middle", class: "l" }, t), v);
      g.val = v;
      return g;
    };
    const paths = { fetchA: "M110 46H372V92", fetchD: "M372 128V152H232V122", dec: "M178 98H120V170", exR: "M232 122V206", exA: "M290 206H316", mem: "M232 206V228H372V128" };
    const bus = {};
    for (const [k, d] of Object.entries(paths)) {
      bus[k] = s("path", { d, class: "bus" });
      dia.append(bus[k]);
    }
    const B = { pc: box(2, 24, 108, 44, "Program counter"), ir: box(178, 76, 108, 46, "Instruction"), cu: box(66, 170, 108, 46, "Control unit"), rg: box(190, 184, 100, 44, "Registers"), alu: box(316, 184, 88, 44, "ALU"), ram: box(330, 92, 84, 36, "Memory") };
    dia.append(...Object.values(B));
    const dot = s("circle", { r: 5, class: "dot", opacity: 0 });
    dia.append(dot);
    const pulse = (keys, boxes) => {
      for (const b of Object.values(B)) b.classList.remove("hot");
      for (const b of Object.values(bus)) b.classList.remove("hot");
      boxes.forEach((b) => B[b].classList.add("hot"));
      keys.forEach((k) => bus[k].classList.add("hot"));
      if (calm() || speed > 8 || !keys.length) return;
      const p = bus[keys[0]], L = p.getTotalLength(), t0 = performance.now(), D = 260;
      const f = (t) => {
        const q = Math.min(1, (t - t0) / D), z = p.getPointAtLength(L * q);
        dot.setAttribute("cx", z.x);
        dot.setAttribute("cy", z.y);
        dot.setAttribute("opacity", q < 1 ? 1 : 0);
        if (q < 1) requestAnimationFrame(f);
        else if (keys[1]) pulse(keys.slice(1), boxes);
      };
      requestAnimationFrame(f);
    };
    const reset = () => {
      stop();
      phase = 0;
      hand = 0;
      try {
        const a = assemble(ta.value);
        M = { ...a, r: [0, 0, 0, 0], pc: 0, ir: null, z: false, c: false, halt: false, out: [], n: 0, hit: null };
        src[cur] = ta.value;
        say("Ready. Press Step to do one part of the cycle, or Run.");
      } catch (e) {
        M = null;
        say(`Line ${e.line + 1}: ${e.message}.`, true);
        gut.children[e.line]?.classList.add("err");
      }
      draw();
      return !!M;
    };
    const say = (t, bad) => {
      clear(msg).append(t);
      msg.classList.toggle("bad", !!bad);
    };
    const step = (manual) => {
      if (!M && !reset()) return false;
      if (M.halt) {
        say("The CPU has halted. Press Reset to start again.");
        return false;
      }
      M.hit = null;
      if (phase === 0) {
        if (M.pc > 62) {
          M.halt = true;
          say("The program ran off the end of memory. Is there an HLT?", true);
          play("bad");
          return false;
        }
        M.ir = [M.mem[M.pc], M.mem[M.pc + 1]];
        M.last = M.pc;
        say(`Fetch. Read the two bytes at address ${M.pc}: ${M.ir.map((x) => x.toString(16).toUpperCase().padStart(2, "0")).join(" ")}. The program counter moves on to ${M.pc + 2}.`);
        M.hitR = [M.pc, M.pc + 1];
        M.pc += 2;
        pulse(["fetchA", "fetchD"], ["pc", "ram", "ir"]);
      } else if (phase === 1) {
        M.hitR = [];
        say(`Decode. The control unit reads ${M.ir[0].toString(16).toUpperCase().padStart(2, "0")} ${M.ir[1].toString(16).toUpperCase().padStart(2, "0")} as: ${dis(...M.ir)}.`);
        pulse(["dec"], ["ir", "cu"]);
      } else exec();
      if (manual) {
        hand++;
        if (hand >= 3 && phase === 2) S?.set("cpu.stepped");
      }
      phase = (phase + 1) % 3;
      draw();
      return !M.halt;
    };
    const exec = () => {
      const [b, x] = M.ir, o = b >> 4, r = b & 3;
      const alu = (v, keep = true) => {
        M.c = v > 255 || v < 0;
        const w2 = v & 255;
        M.z = w2 === 0;
        if (keep) {
          M.r[r] = w2;
          M.hit = r;
        }
        if (M.c) {
          S?.set("cpu.carry");
          if (cur === "wallet.asm" && o < 5) S?.set("cpu.wrapped");
        }
        return w2;
      };
      const J2 = (go2) => {
        if (go2) M.pc = x;
        say(go2 ? `Execute. The condition holds, so the program counter jumps to ${x}.` : "Execute. The condition does not hold, so carry on with the next instruction.");
        pulse([], ["cu", "pc"]);
      };
      M.n++;
      if (M.n === 300) S?.set("cpu.forever");
      const old = M.r[r];
      switch (o) {
        case 0:
          M.halt = true;
          say(`Execute. Halt. The program ran ${M.n} instructions.`);
          play("tick");
          S?.set("cpu.halted", cur);
          if (timer) stop();
          break;
        case 1:
          M.r[r] = x;
          M.hit = r;
          say(`Execute. Put ${x} in register ${REG[r]}.`);
          pulse(["exR"], ["ir", "rg"]);
          break;
        case 2:
          M.r[r] = M.r[x & 3];
          M.hit = r;
          say(`Execute. Copy ${REG[x & 3]} into ${REG[r]}.`);
          pulse(["exR"], ["rg"]);
          break;
        case 3:
        case 4: {
          const y = o === 3 ? x : M.r[x & 3];
          const w2 = alu(old + y);
          say(`Execute. The ALU adds ${old} + ${y} = ${old + y}.${M.c ? ` That needs nine bits. Only eight fit, so ${REG[r]} becomes ${w2} and the carry flag turns on.` : ""}`, M.c);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 5:
        case 6: {
          const y = o === 5 ? x : M.r[x & 3];
          const w2 = alu(old - y);
          say(`Execute. The ALU subtracts ${old} - ${y} = ${old - y}.${M.c ? ` Below zero does not fit in a byte, so it wraps round to ${w2}.` : ""}${M.z ? " The result is zero, so the zero flag turns on." : ""}`, M.c);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 7:
        case 15: {
          const y = o === 7 ? x : M.r[x & 3];
          alu(old - y, false);
          say(`Execute. Compare ${old} with ${y}. ${M.z ? "They are equal: zero flag on." : "They differ: zero flag off."}`);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 8:
          J2(true);
          break;
        case 9:
          J2(M.z);
          break;
        case 10:
          J2(!M.z);
          break;
        case 14:
          J2(M.c);
          break;
        case 11:
          M.r[r] = M.mem[x];
          M.hit = r;
          M.hitR = [x];
          say(`Execute. Load the byte at address ${x} (${M.mem[x]}) into ${REG[r]}.`);
          pulse(["mem"], ["ram", "rg"]);
          break;
        case 12:
          M.mem[x] = M.r[r];
          M.hitR = [x];
          say(`Execute. Store ${REG[r]} (${M.r[r]}) at address ${x}.`);
          pulse(["mem"], ["rg", "ram"]);
          break;
        case 13:
          M.out.push(M.r[r]);
          play("tick");
          say(`Execute. Send ${M.r[r]} to the display.`);
          pulse([], ["rg"]);
          S?.set("cpu.out:" + cur, M.r[r]);
          if (cur === "checkout.asm" && M.r[r] === 42 && /LOAD\s+A\s*,\s*\[price\]/i.test(ta.value) && /price:\s*DB\s+40/i.test(ta.value)) S?.set("cpu.fixed");
          break;
        default:
      }
      if (M.n > 4e3 && timer) {
        stop();
        say("Stopped after 4,000 instructions. This looks like an endless loop.", true);
      }
    };
    const run = () => {
      if (timer) return stop();
      if (!M || M.halt) {
        if (!reset()) return;
      }
      clear(rb).append(line("pause", 16), " Pause");
      const tick = () => {
        let k = speed > 30 ? 6 : 1;
        while (k--) if (!step(false)) {
          stop();
          return;
        }
        timer = setTimeout(tick, 1e3 / Math.min(speed, 60));
      };
      timer = setTimeout(tick, 0);
    };
    const stop = () => {
      clearTimeout(timer);
      timer = 0;
      clear(rb).append(line("play", 16), " Run");
    };
    const rb = h("button.btn.sm.pri", { type: "button", onClick: run });
    const draw = () => {
      const n = ta.value.split("\n").length;
      if (gut.childElementCount !== n) clear(gut).append(...Array.from({ length: n }, (_, i) => h("i", {}, i + 1)));
      if (M) [...gut.children].forEach((x, i) => {
        x.className = M.map[phase === 0 ? M.pc : M.last] === i && !M.halt ? "now" : "";
      });
      clear(ph).append(...["Fetch", "Decode", "Execute"].map((t, i) => h("span", { class: M && !M.halt && phase === i ? "next" : "" }, t)));
      const f = M ?? { r: [0, 0, 0, 0], pc: 0, z: false, c: false, out: [], mem: new Uint8Array(64) };
      B.pc.val.textContent = f.pc;
      B.ir.val.textContent = M?.ir ? dis(...M.ir) : "-";
      B.cu.val.textContent = M?.halt ? "halted" : ["fetch", "decode", "execute"][phase];
      B.rg.val.textContent = "A B C D";
      B.alu.val.textContent = "+ - =";
      B.ram.val.textContent = "";
      clear(regs).append(...REG.map((x, i) => h("span.cp-reg", { class: M?.hit === i ? "hot" : "" }, h("small", {}, x), h("b", {}, f.r[i]), h("code", {}, f.r[i].toString(2).padStart(8, "0")))), h("span.cp-fl", { class: f.z ? "on" : "" }, "Zero"), h("span.cp-fl", { class: f.c ? "on bad" : "" }, "Carry"));
      clear(out).append(h("small", {}, "Display"), h("b", {}, f.out.length ? f.out.slice(-6).join("  ") : "-"));
      clear(ram2).append(...[...f.mem].map((v, i) => h("i", { title: `Address ${i}: ${v}`, class: `${M && i < M.size ? "used" : ""} ${M && i === M.pc && !M.halt ? "pc" : ""} ${M?.hitR?.includes(i) ? "hot" : ""}` }, v.toString(16).toUpperCase().padStart(2, "0"))));
    };
    const pick = (n) => {
      src[cur] = ta.value || src[cur];
      cur = n;
      ta.value = src[n];
      clear(tabs).append(...Object.keys(src).map((k) => h("button", { type: "button", role: "tab", ariaSelected: String(k === cur), class: k === cur ? "on" : "", onClick: () => pick(k) }, k)));
      M = null;
      reset();
    };
    ta.addEventListener("input", () => {
      stop();
      M = null;
      phase = 0;
      clear(out);
      draw();
      say("Changed. Press Step or Run to load it.");
    });
    ta.addEventListener("scroll", () => {
      gut.style.transform = `translateY(${-ta.scrollTop}px)`;
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        ta.setRangeText("        ", ta.selectionStart, ta.selectionEnd, "end");
      }
    });
    const ref = h("details.cp-ref", {}, h("summary", {}, "Instructions"), h("table", {}, [["MOV A, 5", "Put a number, or another register, in A"], ["ADD A, B", "Add to A. SUB subtracts"], ["CMP A, 5", "Compare. Sets the zero flag if equal"], ["JMP loop", "Jump. JZ if zero, JNZ if not zero, JC if carry"], ["LOAD A, [x]", "Read memory into A"], ["STORE [x], A", "Write A to memory"], ["OUT A", "Show A on the display"], ["x: DB 40", "Keep the byte 40 at the label x"], ["HLT", "Stop"]].map(([a, b]) => h("tr", {}, h("td", {}, h("code", {}, a)), h("td", {}, b)))));
    el.append(h("div.cp", {}, h("div.cp-l", {}, tabs, h("div.cp-ed", {}, h("div.cp-gw", {}, gut), ta), ref), h("div.cp-r", {}, h("div.cp-ctl", {}, h("button.btn.sm", { type: "button", onClick: () => {
      stop();
      step(true);
      play("tick");
    } }, line("step", 16), " Step"), rb, h("button.btn.sm", { type: "button", onClick: reset }, line("reset", 16), " Reset"), h("label.cp-sp", {}, "Speed", h("input", { type: "range", min: 1, max: 60, value: 4, ariaLabel: "Speed", onInput: (e) => {
      speed = +e.target.value;
    } }))), ph, dia, msg, h("div.cp-row", {}, regs, out), h("div.cp-rh", {}, "Memory, 64 bytes"), ram2)));
    ta.value = src[cur];
    pick(cur);
    stop();
    return { close: stop };
  }
};

// src/apps/cache.js
var T2 = [["CPU register", "0.3 ns", "1 second", "inside the core"], ["L1 cache", "1 ns", "3 seconds", "64 KB per core"], ["L2 cache", "4 ns", "13 seconds", "1 MB per core"], ["L3 cache", "15 ns", "50 seconds", "32 MB, shared by the cores"], ["RAM", "80 ns", "over 4 minutes", "16 GB or more"], ["NVMe SSD", "80 µs", "3 days", "1 TB"], ["Hard disk", "8 ms", "10 months", "4 TB"], ["Server on another continent", "150 ms", "16 years", "the internet"]];
var START = [4, 1, 6, 0, 7, 3, 5, 2];
var cache_default = {
  title: "Speed Ladder",
  w: 860,
  h: 580,
  min: [420, 360],
  desc: "cache memory speed latency",
  create(el, ctx) {
    const S = ctx.state;
    let ord = [...START], solved2 = false, timer = 0;
    const L = h("ol.sl-l"), note = h("p.sl-n", { role: "status" }, "Drag the rows so the fastest is at the top. Then check your order.");
    const pane = h("div.sl-p");
    const dl = () => {
      clear(L).append(...ord.map((id, i) => {
        const [n, t, w2, sz] = T2[id];
        const mv = (d) => {
          const j = i + d;
          if (j < 0 || j > 7) return;
          [ord[i], ord[j]] = [ord[j], ord[i]];
          play("tick");
          dl();
          L.children[j].focus();
        };
        const li = h("li", { tabIndex: 0, class: solved2 ? "ok" : "", ariaLabel: `${n}, position ${i + 1}. Use the arrow keys to move it.`, onKeydown: (e) => {
          if (solved2) return;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            mv(e.key === "ArrowUp" ? -1 : 1);
          }
        }, onPointerdown: (e) => {
          if (solved2) return;
          const H2 = li.offsetHeight + 6;
          let to = i;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(7, Math.round(i + dy / H2)));
            [...L.children].forEach((x, k) => {
              if (x === li) return;
              x.style.transform = k > i && k <= to ? `translateY(${-H2}px)` : k < i && k >= to ? `translateY(${H2}px)` : "";
            });
          }, end: (_, m) => {
            if (m) {
              ord.splice(to, 0, ord.splice(i, 1)[0]);
              play("snap");
            }
            dl();
          } });
        } }, line("grid", 14), h("b", {}, n), h("span.dim", {}, sz), solved2 && h("span.sl-t", {}, t), solved2 && h("span.sl-w", {}, w2));
        return li;
      }));
    };
    const check = () => {
      const bad = ord.findIndex((x, i) => x !== i);
      if (bad < 0) {
        solved2 = true;
        play("good");
        note.textContent = "Right. The last column stretches time: if one CPU step took one second, this is how long the CPU would wait.";
        S?.set("cache.sorted");
        dl();
        cb.hidden = true;
      } else {
        play("bad");
        if (ord.every((x, i) => x === 7 - i)) S?.set("cache.reversed");
        const good = ord.filter((x, i) => x === i).length;
        note.textContent = `${good} of 8 are in the right place. Rule of thumb: the closer to the CPU and the smaller, the faster.`;
        anim(L, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 200 });
      }
    };
    const cb = h("button.btn.pri", { type: "button", onClick: check }, "Check the order");
    const N3 = 16, CL = 4, LINES = 8;
    const grid = h("div.cs-g"), lines = h("div.cs-c"), stat = h("div.cs-s"), log = h("p.sl-n", { role: "status" }, "Pick a way to walk through the data and run it.");
    const cells = Array.from({ length: N3 * N3 }, () => h("i"));
    grid.append(...cells);
    let mode = "row";
    const W2 = { row: ["Row by row", () => Array.from({ length: 256 }, (_, i) => i)], col: ["Column by column", () => Array.from({ length: 256 }, (_, i) => i % 16 * 16 + (i >> 4))], rnd: ["At random", () => {
      let a = 7;
      return Array.from({ length: 256 }, () => {
        a = a * 1103515245 + 12345 & 2147483647;
        return (a >> 8) % 256;
      });
    }], small: ["A small area, 8 times over", () => Array.from({ length: 256 }, (_, i) => i % 32)] };
    const run = () => {
      clearTimeout(timer);
      const seq = W2[mode][1]();
      for (const c of cells) c.className = "";
      const cache = [];
      let hit = 0, i = 0;
      const paint = () => {
        clear(lines).append(...Array.from({ length: LINES }, (_, k) => {
          const t = cache[k];
          return h("span", { class: t == null ? "" : "full" }, t == null ? "empty" : `cells ${t * CL} to ${t * CL + 3}`);
        }));
        const ns = hit * 1 + (i - hit) * 80;
        clear(stat).append(h("span", {}, h("small", {}, "Hits"), h("b.okc", {}, hit)), h("span", {}, h("small", {}, "Misses"), h("b.badc", {}, i - hit)), h("span", {}, h("small", {}, "Hit rate"), h("b", {}, i ? Math.round(hit / i * 100) + "%" : "-")), h("span", {}, h("small", {}, "Time spent waiting"), h("b", {}, ns.toLocaleString("en") + " ns")));
      };
      const go2 = () => {
        for (let k = 0; k < (calm() ? 64 : 3) && i < 256; k++, i++) {
          const t = Math.floor(seq[i] / CL), at = cache.indexOf(t);
          const ok = at >= 0;
          if (ok) {
            hit++;
            cache.splice(at, 1);
          }
          cache.unshift(t);
          if (cache.length > LINES) cache.pop();
          const c = cells[seq[i]];
          c.className = "";
          c.offsetWidth;
          c.className = ok ? "hit" : "miss";
        }
        paint();
        if (i < 256) timer = setTimeout(go2, 22);
        else {
          const r = Math.round(hit / 256 * 100);
          S?.set("cache." + mode, r);
          play(r > 70 ? "good" : "tick");
          log.textContent = { row: "Neighbours are fetched together in lines of four, so after each miss the next three reads are hits.", col: "Each step lands in a different line. By the time you come back, the line has been thrown out. Same data, same amount of work, about four times slower.", rnd: "Random jumps give the cache nothing to predict, so almost every read goes all the way to RAM.", small: "All of it fits in the cache. After the first pass, everything is already there." }[mode];
        }
      };
      go2();
    };
    const seg = h("div.seg.wrap", {}, Object.entries(W2).map(([k, [t]]) => h("button", { type: "button", class: k === mode ? "on" : "", onClick: (e) => {
      mode = k;
      for (const b of e.currentTarget.parentNode.children) b.classList.toggle("on", b === e.currentTarget);
      run();
    } }, t)));
    const V = { ladder: h("div.sl", {}, h("h2", {}, "How far away is the data?"), note, L, cb), cache: h("div.cs", {}, h("h2", {}, "Watch a cache work"), h("p.dim", {}, "The program reads 256 numbers from RAM. The cache holds only 8 lines of 4. Green was already in the cache. Orange had to come from RAM."), seg, h("div.cs-m", {}, grid, h("div", {}, h("small.dim", {}, "In the cache, newest first"), lines)), stat, log) };
    const tb = h("div.apptabs", { role: "tablist" }, [["ladder", "Speed ladder"], ["cache", "Cache simulator"]].map(([k, t], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tb.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(V[k]);
    } }, t)));
    el.append(tb, pane);
    pane.append(V.ladder);
    dl();
    clear(stat);
    return { close: () => clearTimeout(timer) };
  }
};

// src/apps/memory.js
var hx2 = (n, w2 = 2) => n.toString(16).toUpperCase().padStart(w2, "0");
var memory_default = {
  title: "Memory Inspector",
  w: 900,
  h: 580,
  min: [440, 340],
  desc: "ram stack pages overflow address",
  create(el, ctx) {
    const S = ctx.state;
    const pane = h("div.mi-p");
    const base = 2147357184;
    const raw = [77, 105, 114, 97, 0, 0, 0, 0, 57, 5, 0, 0, 1, 0, 0, 0, 52, 18, 64, 0, 0, 0, 0, 0, 255, 255, 255, 255, 42, 0, 0, 0];
    const vars = [["name", 0, 8, "text"], ["score", 8, 4, "int"], ["level", 12, 1, "byte"], ["next", 16, 8, "pointer"], ["balance", 24, 4, "signed"], ["answer", 28, 4, "int"]];
    let v = 0;
    const g1 = h("div.mi-g"), info = h("div.mi-i");
    const d1 = () => {
      const [n, o, l, t] = vars[v];
      clear(g1).append(...[0, 8, 16, 24].map((r) => h("div.mi-r", {}, h("code.a", {}, "0x" + hx2(base + r, 8)), raw.slice(r, r + 8).map((b, i) => {
        const at = r + i, own = vars.findIndex((x) => at >= x[1] && at < x[1] + x[2]);
        return h("button", { type: "button", class: own === v ? "on" : own < 0 ? "free" : "", title: own < 0 ? "unused" : vars[own][0], onClick: () => {
          if (own >= 0) {
            v = own;
            d1();
          }
        } }, hx2(b));
      }), h("code.t", {}, raw.slice(r, r + 8).map((b) => b > 31 && b < 127 ? String.fromCharCode(b) : "·").join("")))));
      const B = raw.slice(o, o + l);
      const val = { text: '"' + String.fromCharCode(...B.filter(Boolean)) + '"', int: "?", byte: B[0], pointer: "0x" + hx2(B.reduceRight((a, b) => a * 256 + b, 0), 8), signed: "-1" }[t];
      clear(info).append(h("h3", {}, n), h("p", {}, h("code", {}, B.map((x) => hx2(x)).join(" "))), h("p.dim", {}, { text: "Text is one byte per letter. A zero byte marks the end.", int: "A whole number in 4 bytes. This CPU stores the smallest byte first. That is called little-endian, so read the bytes from right to left.", byte: "One byte is enough for a small number.", pointer: "A pointer is a number that says where something else is in memory.", signed: "All ones. For a signed number that means -1." }[t]), h("p", {}, "Value: ", h("b", {}, val === "?" ? n === "score" ? "work it out" : 42 : val)));
      S?.set("mem.var", n);
    };
    const V1 = h("div", {}, h("h2", {}, "Thirty-two bytes of a running game"), h("p.dim", {}, "Click a byte to see which variable it belongs to."), h("div.mi-2", {}, g1, info));
    const VA = 4209168;
    const pt = [[1024, 179, "r-x", "program code"], [1025, 180, "r-x", "program code"], [1026, 287, "r--", "constants"], [1027, 498, "rw-", "global data"], [1028, null, "rw-", "swapped out to disk"], [2047, 92, "rw-", "stack"]];
    let pick = null;
    const tb = h("table.mi-t"), res = h("div.mi-res", { role: "status" });
    const inp = h("input", { placeholder: "0x........", spellcheck: false, ariaLabel: "Physical address", onKeydown: (e) => {
      if (e.key === "Enter") chk();
    } });
    const chk = () => {
      const n = parseInt(inp.value.replace(/^0x/i, ""), 16);
      if (n === 2042384) {
        play("good");
        clear(res).append("Right. The frame number changes, the offset stays the same.");
        S?.set("mem.translated");
      } else {
        play("bad");
        clear(res).append(Number.isNaN(n) ? "Type a hex address, like 0x00123ABC." : "Not quite. Swap the page number 403 for its frame number, and keep the last three digits.");
      }
    };
    const d2 = () => {
      clear(tb).append(h("tr", {}, ["Page", "Frame in RAM", "Rights", "Holds"].map((t) => h("th", {}, t))), ...pt.map(([p, f, r, w2], i) => h("tr", { tabIndex: 0, class: pick === i ? "on" : "", onClick: () => sel(i), onKeydown: (e) => e.key === "Enter" && sel(i) }, h("td", {}, h("code", {}, hx2(p, 5))), h("td", {}, h("code", {}, f == null ? "not in RAM" : hx2(f, 5))), h("td", {}, h("code", {}, r)), h("td", {}, w2))));
    };
    const sel = (i) => {
      pick = i;
      d2();
      const [p, f] = pt[i];
      clear(res).append(p === 1027 ? "That is the row. Page 00403 lives in frame 001F2." : f == null ? "This page is on disk. Touching it causes a page fault: the kernel pauses the program, loads the page, then lets it carry on." : `Page ${hx2(p, 5)} is a different page. Look for the page number of the address above.`);
      if (p === 1027) S?.set("mem.row");
      if (f == null) S?.set("mem.fault");
    };
    const V2 = h("div", {}, h("h2", {}, "Where is it really?"), h("p.dim", {}, "Programs use virtual addresses. The CPU looks each page up in a table to find the real place in RAM. Pages are 4 KB, so the last three hex digits are the offset inside the page."), h("div.mi-va", {}, h("span", {}, h("small", {}, "Virtual address"), h("code", {}, "0x", h("b.p", {}, "00403"), h("b.o", {}, "A10"))), h("span", {}, h("small", {}, "Page"), h("code", {}, h("b.p", {}, "00403"))), h("span", {}, h("small", {}, "Offset"), h("code", {}, h("b.o", {}, "A10")))), tb, h("div.mi-ans", {}, h("label", {}, "Physical address ", inp), h("button.btn.sm.pri", { type: "button", onClick: chk }, "Check")), res);
    let safe = false;
    const st = h("div.mi-st"), verdict = h("div.mi-v", { role: "status" }), code = h("pre.mi-c");
    const nm = h("input.mi-in", { placeholder: "Type a name", spellcheck: false, maxLength: 28, ariaLabel: "Name", onInput: () => d3() });
    nm.dataset.focus = "";
    const d3 = (login) => {
      const t = [...new TextEncoder().encode(nm.value)];
      const cut = safe ? t.slice(0, 15) : t;
      const m = new Uint8Array(32);
      m.set([104, 17, 64, 0], 20);
      m[24] = 0;
      [...cut, 0].slice(0, 32).forEach((b, i) => {
        m[i] = b;
      });
      if (cut.length < 20) m.set([104, 17, 64, 0], 20);
      const adm = m[16] | m[17] | m[18] | m[19];
      const ret = m[20] !== 104 || m[21] !== 17 || m[22] !== 64;
      const Z = [["name[16]", 0, 16, "room for 15 letters and an end mark"], ["is_admin", 16, 4, adm ? `now ${new DataView(m.buffer).getInt32(16, true).toLocaleString("en")}: anything but 0 means yes` : "0 means no"], ["return address", 20, 4, ret ? "overwritten: the program would crash" : "where to go back to"]];
      clear(st).append(...Z.map(([n, o, l, d], k) => h("div.mi-z", { class: k === 1 && adm || k === 2 && ret ? "hit" : "" }, h("div.mi-zl", {}, h("b", {}, n), h("small", {}, d)), h("div.mi-zb", {}, [...m.slice(o, o + l)].map((b, i) => h("i", { class: o + i < cut.length ? k ? "over" : "in" : "" }, h("b", {}, b > 31 && b < 127 && o + i < cut.length ? String.fromCharCode(b) : "·"), hx2(b)))))));
      clear(code).append(...safe ? ["char name[16];\nint  is_admin = 0;\n\n", h("mark.g", {}, "fgets(name, sizeof name, stdin);"), "   // stops at 15\nif (is_admin) open_admin_panel();"] : ["char name[16];\nint  is_admin = 0;\n\n", h("mark", {}, "gets(name);"), "                        // never checks the length\nif (is_admin) open_admin_panel();"]);
      if (login) {
        S?.set("mem.name", nm.value);
        clear(verdict);
        if (ret && !safe) {
          play("bad");
          verdict.className = "mi-v bad";
          verdict.append(h("b", {}, "Program crashed"), " The return address was overwritten, so the CPU jumped to nonsense. Attackers replace it with an address they choose.");
          S?.set("mem.crash");
        } else if (adm) {
          play("rabbit");
          verdict.className = "mi-v bad";
          verdict.append(h("b", {}, "Welcome to the admin panel"), " You never typed a password. The letters after the sixteenth landed in is_admin.");
          S?.set("mem.overflow");
        } else {
          play("tick");
          verdict.className = "mi-v";
          verdict.append(h("b", {}, `Hello, ${nm.value.slice(0, 15) || "stranger"}`), " You are signed in as a normal user.");
          if (safe && t.length > 16) S?.set("mem.fixed");
        }
      }
    };
    const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: "false", ariaLabel: "Use the safe version", onClick: () => {
      safe = !safe;
      sw.classList.toggle("on", safe);
      sw.setAttribute("aria-checked", safe);
      play("tick");
      clear(verdict);
      verdict.className = "mi-v";
      d3();
    } }, h("i"));
    const V3 = h("div", {}, h("h2", {}, "One missing length check"), h("div.mi-2", {}, h("div", {}, code, h("div.mi-ans", {}, nm, h("button.btn.sm.pri", { type: "button", onClick: () => d3(true) }, "Sign in")), h("label.mi-sw", {}, sw, " Use the safe version"), verdict), h("div", {}, h("small.dim", {}, "The stack, low addresses first"), st)));
    nm.addEventListener("keydown", (e) => e.key === "Enter" && d3(true));
    const tabs = h("div.apptabs", { role: "tablist" }, [["Read memory", V1], ["Address translation", V2], ["Buffer overflow", V3]].map(([t, w2], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w2);
    } }, t)));
    el.append(tabs, pane);
    pane.append(V1);
    d1();
    d2();
    d3();
  }
};

// src/apps/sched.js
var J = [["backup", 0, 20, "#5e7387"], ["music", 1, 4, "#8a55d7"], ["mouse click", 2, 1, "#dc5a48"], ["browser", 3, 6, "#2f7fd6"], ["spell check", 5, 3, "#2e9e5b"]];
function schedule(alg, q) {
  const P2 = J.map(([n, a, b], i) => ({ i, n, a, b, left: b, first: null, end: 0 }));
  const G = [];
  let t = 0, Q = [], sw = 0, last2 = -1;
  const arr = /* @__PURE__ */ new Set();
  const add = (T3) => {
    for (const p of P2) if (!arr.has(p.i) && p.a <= T3) {
      arr.add(p.i);
      Q.push(p);
    }
  };
  add(0);
  while (P2.some((p) => p.left)) {
    if (!Q.length) {
      t++;
      add(t);
      continue;
    }
    if (alg === "sjf") Q.sort((x, y) => x.left - y.left || x.a - y.a);
    const p = Q.shift();
    const run = alg === "rr" ? Math.min(q, p.left) : p.left;
    if (last2 >= 0 && last2 !== p.i) sw++;
    last2 = p.i;
    p.first ??= t;
    G.push({ i: p.i, s: t, e: t + run });
    for (let k = 1; k <= run; k++) add(t + k);
    t += run;
    p.left -= run;
    if (p.left) Q.push(p);
    else p.end = t;
  }
  return { G, total: t, sw, resp: P2.map((p) => p.first - p.a), wait: P2.map((p) => p.end - p.a - p.b) };
}
var sched_default = {
  title: "Scheduler Lab",
  w: 900,
  h: 580,
  min: [440, 340],
  desc: "threads cores scheduling race lock",
  create(el, ctx) {
    const S = ctx.state, pane = h("div.sc-p");
    let alg = "fcfs", q = 2, timer = 0;
    const gantt = h("div.sc-g"), tab = h("table.mi-t"), note = h("p.sl-n", { role: "status" }, "Choose a rule, then press Run.");
    const run = () => {
      clearTimeout(timer);
      const R3 = schedule(alg, q);
      clear(gantt);
      const rows = J.map(([n, a, , c], i) => {
        const r = h("div.sc-r", {}, h("span.sc-n", {}, n), h("div.sc-t", {}, h("i.sc-a", { style: { left: a / R3.total * 100 + "%" }, title: `Arrives at ${a} ms` })));
        gantt.append(r);
        return r.lastChild;
      });
      gantt.append(h("div.sc-x", {}, h("span"), h("div", {}, [0, 0.25, 0.5, 0.75, 1].map((f) => h("small", { style: { left: f * 100 + "%" } }, Math.round(R3.total * f) + " ms")))));
      let k = 0;
      const go2 = () => {
        const g = R3.G[k++];
        if (!g) return done(R3);
        const b = h("b", { style: { left: g.s / R3.total * 100 + "%", width: (g.e - g.s) / R3.total * 100 + "%", background: J[g.i][3] }, title: `${g.s} to ${g.e} ms` });
        rows[g.i].append(b);
        if (!calm()) b.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 40 + (g.e - g.s) * 18 });
        timer = setTimeout(go2, calm() ? 0 : 40 + (g.e - g.s) * 18);
      };
      go2();
    };
    const done = (R3) => {
      play("tick");
      clear(tab).append(h("tr", {}, ["Process", "Arrives", "Needs", "First runs after", "Total wait"].map((t) => h("th", {}, t))), ...J.map(([n, a, b], i) => h("tr", { class: i === 2 ? "on" : "" }, h("td", {}, n), h("td", {}, a + " ms"), h("td", {}, b + " ms"), h("td", {}, h("b", {}, R3.resp[i] + " ms")), h("td", {}, R3.wait[i] + " ms"))));
      note.textContent = `${R3.sw} context switches. ${{ fcfs: `The mouse click waited ${R3.resp[2]} ms behind the backup. On a real desktop that feels frozen.`, sjf: "Short jobs jump the queue. Great on average, but the CPU has to guess how long each job is, and long jobs can starve.", rr: `Everyone gets ${q} ms, then goes to the back of the queue. The mouse click started after ${R3.resp[2]} ms.` }[alg]}`;
      S?.set("sched." + alg);
      if (alg === "rr") {
        S?.set("sched.quantum", q);
        if (R3.resp[2] <= 4) S?.set("sched.snappy");
        if (q === 1) S?.set("sched.switches", R3.sw);
      }
    };
    const ql = h("label.sc-q", { hidden: true }, "Time slice ", h("input", { type: "range", min: 1, max: 10, value: 2, ariaLabel: "Time slice", onInput: (e) => {
      q = +e.target.value;
      ql.lastChild.textContent = q + " ms";
    }, onChange: run }), h("b", {}, "2 ms"));
    const seg = h("div.seg.wrap", {}, [["fcfs", "First come, first served"], ["sjf", "Shortest job first"], ["rr", "Round robin"]].map(([k, t], i) => h("button", { type: "button", class: i ? "" : "on", onClick: (e) => {
      alg = k;
      ql.hidden = k !== "rr";
      for (const b of seg.children) b.classList.toggle("on", b === e.currentTarget);
      run();
    } }, t)));
    const V1 = h("div", {}, h("h2", {}, "Five processes, one core"), h("p.dim", {}, "The scheduler is the part of the kernel that decides who runs next. The small mark shows when each process arrives."), h("div.sc-c", {}, seg, ql, h("button.btn.sm.pri", { type: "button", onClick: run }, "Run")), gantt, note, tab);
    const TH = [["video encode", 80], ["page layout", 50], ["network", 30], ["physics", 60], ["audio", 20], ["search index", 40], ["spell check", 40]];
    const at = TH.map(() => 0);
    const cores = h("div.co-g"), cn = h("p.sl-n", { role: "status" });
    let held = null;
    const dc = () => {
      clear(cores).append(...[0, 1, 2, 3].map((c) => {
        const L = TH.map((t, i) => [t, i]).filter(([, i]) => at[i] === c);
        const sum = L.reduce((a, [t]) => a + t[1], 0);
        return h("div.co", { class: sum > 100 ? "hot" : "", "data-core": c, onClick: () => {
          if (held != null) {
            at[held] = c;
            held = null;
            play("snap");
            dc();
          }
        } }, h("div.co-h", {}, h("b", {}, `Core ${c}`), h("span", {}, sum + "%")), h("div.co-m", {}, h("i", { style: { width: Math.min(100, sum) + "%" } })), L.map(([t, i]) => {
          const b = h("button.co-t", { type: "button", class: held === i ? "held" : "", onClick: (e) => {
            e.stopPropagation();
            held = held === i ? null : i;
            dc();
          }, onPointerdown: (e) => {
            let g = null, over = null;
            drag(e, { threshold: 5, start: () => {
              g = b.cloneNode(true);
              g.classList.add("co-ghost");
              g.style.width = b.offsetWidth + "px";
              document.body.append(g);
              b.classList.add("ghosted");
            }, move: (_, __, ev) => {
              g.style.transform = `translate(${ev.clientX - 40}px,${ev.clientY - 14}px)`;
              const sh = document.querySelector(".shield");
              sh.style.pointerEvents = "none";
              const n = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-core]");
              sh.style.pointerEvents = "";
              if (n !== over) {
                over?.classList.remove("drop");
                over = n;
                over?.classList.add("drop");
              }
            }, end: (_, m) => {
              g?.remove();
              if (m && over) {
                at[i] = +over.dataset.core;
                play("snap");
              }
              if (m) dc();
            } });
          } }, t[0], h("small", {}, t[1] + "%"));
          return b;
        }));
      }));
      const mx = Math.max(...[0, 1, 2, 3].map((c) => TH.reduce((a, t, i) => a + (at[i] === c ? t[1] : 0), 0)));
      cn.textContent = mx > 100 ? `The busiest core is asked for ${mx}%. A core cannot give more than 100%, so those threads run slowly.` : "Every thread fits. A program only gets faster on more cores if its work is split into threads.";
      if (mx <= 100) S?.set("sched.balanced");
    };
    const V2 = h("div", {}, h("h2", {}, "Seven threads, four cores"), h("p.dim", {}, "Everything is stuck on core 0. Drag threads to other cores until none is above 100%."), cores, cn);
    let lock = false;
    const rs = h("div.ra-o", { role: "status" }), rt = h("table.mi-t");
    const race = () => {
      const N3 = 1e3;
      let bal = 0, lost = 0;
      const tr = [];
      const A = { n: N3, st: 0, v: 0, name: "Thread 1" }, B = { n: N3, st: 0, v: 0, name: "Thread 2" };
      let holder = null, sd = Date.now() & 65535;
      const rnd = () => (sd = (sd * 75 + 74) % 65537) / 65537;
      while (A.n || B.n) {
        let T3 = rnd() < 0.5 ? A : B;
        if (!T3.n) T3 = T3 === A ? B : A;
        if (lock && holder && holder !== T3) T3 = holder;
        if (T3.st === 0) {
          if (lock) holder = T3;
          T3.v = bal;
          T3.st = 1;
          if (tr.length < 9) tr.push([T3.name, `reads ${bal}`, bal]);
        } else if (T3.st === 1) {
          T3.v++;
          T3.st = 2;
          if (tr.length < 9) tr.push([T3.name, `adds 1, has ${T3.v}`, bal]);
        } else {
          if (T3.v <= bal && T3.v !== bal + 1) lost++;
          bal = T3.v;
          T3.st = 0;
          T3.n--;
          holder = null;
          if (tr.length < 9) tr.push([T3.name, `writes ${T3.v}`, bal]);
        }
      }
      clear(rs).append(h("span", {}, h("small", {}, "Expected"), h("b", {}, "2,000")), h("span", {}, h("small", {}, "Got"), h("b", { class: bal === 2e3 ? "okc" : "badc" }, bal.toLocaleString("en"))), h("span", {}, h("small", {}, "Deposits lost"), h("b", {}, (2e3 - bal).toLocaleString("en"))));
      clear(rt).append(h("tr", {}, ["Who", "Does what", "Balance in memory"].map((t) => h("th", {}, t))), ...tr.map((r) => h("tr", { class: r[0] === "Thread 2" ? "alt" : "" }, r.map((x) => h("td", {}, x)))));
      if (bal < 2e3) {
        S?.set("race.lost");
        play("bad");
      } else if (lock) {
        S?.set("race.locked");
        play("good");
      }
    };
    const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: "false", ariaLabel: "Use a lock", onClick: () => {
      lock = !lock;
      sw.classList.toggle("on", lock);
      sw.setAttribute("aria-checked", lock);
      play("tick");
    } }, h("i"));
    const V3 = h("div", {}, h("h2", {}, "Two threads, one bank balance"), h("p.dim", {}, "Each thread deposits 1 coin, 1,000 times. A deposit is three steps: read the balance, add 1, write it back. The scheduler can switch threads between any two steps."), h("div.sc-c", {}, h("button.btn.sm.pri", { type: "button", onClick: race }, "Run both threads"), h("label.mi-sw", {}, sw, " Use a lock")), rs, h("p.dim", {}, "The first nine steps:"), rt);
    const tabs = h("div.apptabs", { role: "tablist" }, [["Sharing one core", V1], ["Many cores", V2], ["Race condition", V3]].map(([t, w2], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w2);
    } }, t)));
    el.append(tabs, pane);
    pane.append(V1);
    dc();
    return { close: () => clearTimeout(timer) };
  }
};

// src/apps/taskmgr.js
var taskmgr_default = {
  title: "Task Manager",
  w: 900,
  h: 560,
  min: [440, 320],
  desc: "processes cpu performance startup",
  create(el, ctx) {
    const m = ctx.machine, S = ctx.state, P2 = m.procs;
    const pane = h("div.tm-p");
    let tab = "procs", sort = ["name", 1], sel = null, q = "", tree = false, hist = { cpu: Array(60).fill(8), mem: Array(60).fill(41), disk: Array(60).fill(3), net: Array(60).fill(2) }, met = "cpu";
    const ws = m.skin === "ws";
    const total = (k) => P2.list.reduce((a, p) => a + p[k], 0);
    const mb = (p) => (p.rss / 1024).toFixed(1);
    const heat = (v, hi) => {
      const a = Math.min(1, v / hi);
      return a > 0.02 ? `rgba(255,150,40,${(0.08 + a * 0.5).toFixed(2)})` : "";
    };
    const end = (p, all) => {
      if (!p) return;
      if (m.endTask && !P2.critical.has(p.name)) {
        let no = null;
        for (const k of all ? sub(p).reverse() : []) no ??= m.endTask(k);
        no ??= m.endTask(p);
        if (no) {
          play("bad");
          ctx.desk.notify(`${p.name} could not be ended`, no, { icon: "taskmgr", kind: "bad" });
        } else {
          play("close");
          S?.set("tm.ended:" + p.name);
          if (all) S?.set("tm.tree:" + p.name);
        }
        sel = null;
        draw();
        return;
      }
      if (P2.critical.has(p.name) && ws) return ctx.desk.stop?.(p);
      const kids = all ? sub(p) : [];
      for (const k of kids.reverse()) P2.kill(k.pid, 9, null);
      const r = P2.kill(p.pid, 9, { name: "root" });
      if (r === "ok") {
        play("close");
        S?.note("killed", p.name);
        S?.set("tm.ended:" + p.name);
        if (all) S?.set("tm.tree:" + p.name);
      }
      sel = null;
      draw();
    };
    const sub = (p) => P2.kids(p.pid).flatMap((k) => [k, ...sub(k)]);
    const ask = (p, all) => {
      const n = all ? sub(p).length : 0;
      const d = h("div.tm-ask", { role: "alertdialog" }, h("b", {}, all && n ? `End ${p.name} and ${n} child process${n > 1 ? "es" : ""}?` : `End ${p.name}?`), h("p.dim", {}, P2.critical.has(p.name) ? "Warning: this looks like a system process. Ending it may stop the whole computer." : "Unsaved work in it will be lost."), h("div", {}, h("button.btn.sm", { type: "button", onClick: () => d.remove() }, "Cancel"), h("button.btn.sm.warnb", { type: "button", onClick: () => {
        d.remove();
        end(p, all);
      } }, all && n ? "End tree" : "End process")));
      el.append(d);
      anim(d, [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 130 });
      d.querySelector(".warnb").focus();
    };
    const props = (p) => {
      const par = P2.get(p.ppid);
      S?.set("tm.props:" + p.name);
      el.querySelector(".f-props")?.remove();
      const d = h("div.f-props", { role: "dialog", ariaLabel: "Process details" }, h("div.f-ph", {}, h("b", {}, p.name), h("button.ib", { type: "button", ariaLabel: "Close", onClick: () => d.remove() }, line("close", 16))), h("dl", {}, [["Process ID", p.pid], ["Started by", par ? `${par.name} (${par.pid})` : p.ppid ? `process ${p.ppid}, which has exited` : "-"], ["Runs as", p.user], ["File", p.path ? showPath(m, p.path) : p.cmd], ["Publisher", p.pub ?? (ws ? "Unknown (not signed)" : "-")], ["Threads", p.threads], ["Description", p.desc ?? "-"]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, String(b))])), p.path && h("button.btn.sm", { type: "button", onClick: () => loc(p) }, "Open file location"));
      el.append(d);
      anim(d, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 150 });
    };
    const loc = (p) => {
      S?.set("tm.loc:" + p.name);
      if (m.vfs.exists(dirname(p.path))) ctx.desk.open("files", { path: dirname(p.path) });
      else ctx.desk.notify("The folder no longer exists", showPath(m, dirname(p.path)), { icon: "files" });
    };
    const menu = (e, p) => {
      e.preventDefault();
      e.stopPropagation();
      sel = p.pid;
      draw();
      ctx.desk.menu(e, [{ label: "Details", run: () => props(p) }, { label: "Open file location", off: !p.path, run: () => loc(p) }, null, { label: "End process", danger: true, run: () => ask(p) }, { label: "End process tree", danger: true, off: !P2.kids(p.pid).length, run: () => ask(p, true) }]);
    };
    const COLS = [["name", "Name"], ["pid", "PID"], ["cpu", "CPU"], ["rss", "Memory"], ["disk", "Disk"], ["net", "Network"]];
    let table = null, bodyEl, headEl;
    const procs = () => {
      table = h("div.tm-t", { tabIndex: 0, ariaLabel: "Processes" }, headEl = h("div.tm-h"), bodyEl = h("div.tm-b"));
      const sb = h("input.hx-q", { placeholder: "Filter by name", value: q, spellcheck: false, ariaLabel: "Filter by name", onInput: () => {
        q = sb.value;
        draw();
      } });
      table.addEventListener("keydown", (e) => {
        if (e.key === "Delete" && sel) ask(P2.get(sel));
        if (e.key === "Enter" && sel) props(P2.get(sel));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const r = [...bodyEl.children], i = r.findIndex((x) => +x.dataset.pid === sel);
          const n = r[Math.max(0, Math.min(r.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
          if (n) {
            sel = +n.dataset.pid;
            draw();
            bodyEl.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
          }
        }
      });
      return [h("div.tm-tools", {}, sb, h("label.mi-sw", {}, h("input", { type: "checkbox", checked: tree, onChange: (e) => {
        tree = e.target.checked;
        if (tree) S?.set("tm.tree-view");
        draw();
      } }), " Show as a tree"), h("span.sp"), h("button.btn.sm", { type: "button", onClick: () => sel ? props(P2.get(sel)) : hint() }, "Details"), h("button.btn.sm.warnb", { type: "button", onClick: () => sel ? ask(P2.get(sel)) : hint() }, "End process")), table];
    };
    const hint = () => ctx.desk.notify("Select a process first", "Click a row in the list.", { icon: "taskmgr" });
    const drawProcs = () => {
      clear(headEl).append(...COLS.map(([k, t2]) => {
        const v = { cpu: Math.min(100, total("cpu")).toFixed(0) + "%", rss: "" + Math.round(38 + total("rss") / 1024 / 160) + "%", disk: Math.min(100, total("disk")).toFixed(0) + "%", net: Math.min(100, total("net")).toFixed(0) + "%" }[k];
        return h("button", { type: "button", class: sort[0] === k ? "on" : "", onClick: () => {
          sort = [k, sort[0] === k ? -sort[1] : k === "name" || k === "pid" ? 1 : -1];
          tree = false;
          const c = pane.querySelector("input[type=checkbox]");
          if (c) c.checked = false;
          if (k === "cpu") S?.set("tm.sorted");
          draw();
        } }, v && h("small", {}, v), t2, sort[0] === k ? sort[1] > 0 ? " ▲" : " ▼" : "");
      }));
      let L;
      const f = (p) => !q || p.name.toLowerCase().includes(q.toLowerCase());
      if (tree) {
        L = [];
        const seen = /* @__PURE__ */ new Set();
        const go3 = (p, d) => {
          if (seen.has(p.pid)) return;
          seen.add(p.pid);
          L.push([p, d]);
          P2.list.filter((x) => x.ppid === p.pid && x !== p).forEach((k) => go3(k, d + 1));
        };
        P2.list.filter((p) => !P2.get(p.ppid) || p.ppid === p.pid).forEach((p) => go3(p, 0));
        L = L.filter(([p]) => f(p));
      } else L = [...P2.list].filter(f).sort((a, b) => {
        const x = a[sort[0]], y = b[sort[0]];
        return (typeof x === "string" ? x.toLowerCase() < y.toLowerCase() ? -1 : x.toLowerCase() > y.toLowerCase() ? 1 : 0 : x - y) * sort[1] || a.pid - b.pid;
      }).map((p) => [p, 0]);
      const st = table.scrollTop;
      clear(bodyEl).append(...L.map(([p, d]) => h("div.tm-r", { "data-pid": p.pid, class: sel === p.pid ? "sel" : "", onPointerdown: () => {
        sel = p.pid;
        for (const r of bodyEl.children) r.classList.toggle("sel", +r.dataset.pid === sel);
      }, onDblclick: () => props(p), onContextmenu: (e) => menu(e, p) }, h("span.tm-n", { style: { paddingLeft: 10 + d * 18 + "px" } }, d ? h("i.tw") : "", p.name), h("span", {}, p.pid), h("span", { style: { background: heat(p.cpu, 50) } }, p.cpu.toFixed(1) + "%"), h("span", { style: { background: heat(p.rss, 9e5) } }, mb(p) + " MB"), h("span", { style: { background: heat(p.disk, 20) } }, p.disk.toFixed(1) + " MB/s"), h("span", { style: { background: heat(p.net, 10) } }, p.net.toFixed(1) + " Mbps"))));
      table.scrollTop = st;
    };
    const M = { cpu: ["CPU", "#2f7fd6", () => hist.cpu.at(-1).toFixed(0) + "%", "TIDE 8, 8 cores, 16 threads"], mem: ["Memory", "#8a55d7", () => hist.mem.at(-1).toFixed(0) + "%", "16 GB DDR5"], disk: ["Disk", "#2e9e5b", () => hist.disk.at(-1).toFixed(0) + "%", "512 GB SSD"], net: ["Network", "#dc7a28", () => hist.net.at(-1).toFixed(1) + " Mbps", "Wi-Fi"] };
    const graph = (k, W2, H2) => {
      const d = hist[k];
      const pt = d.map((v, i) => `${(i / 59 * W2).toFixed(1)},${(H2 - Math.min(100, v) / 100 * H2).toFixed(1)}`).join(" ");
      return s("svg", { viewBox: `0 0 ${W2} ${H2}`, preserveAspectRatio: "none", class: "tm-gr" }, ...W2 > 200 ? [1, 2, 3].map((i) => s("path", { d: `M0 ${H2 / 4 * i}H${W2}`, class: "gl" })) : [], s("polygon", { points: `0,${H2} ${pt} ${W2},${H2}`, fill: M[k][1], opacity: 0.16 }), s("polyline", { points: pt, fill: "none", stroke: M[k][1], "stroke-width": 1.8, "vector-effect": "non-scaling-stroke" }));
    };
    const drawPerf = () => {
      clear(pane).append(h("div.tm-perf", {}, h("div.tm-pl", {}, Object.entries(M).map(([k, [t2, , f]]) => h("button", { type: "button", class: met === k ? "on" : "", onClick: () => {
        met = k;
        drawPerf();
      } }, graph(k, 90, 44), h("span", {}, h("b", {}, t2), h("small", {}, f()))))), h("div.tm-pr", {}, h("div.tm-ph", {}, h("h2", {}, M[met][0]), h("span.dim", {}, M[met][3])), h("small.dim", {}, "Last 60 seconds"), graph(met, 600, 220), h("dl.tm-st", {}, { cpu: [["Use", M.cpu[2]()], ["Speed", "4.41 GHz"], ["Processes", P2.list.length], ["Threads", total("threads")], ["Up time", "3:17:42:09"], ["L3 cache", "32 MB"]], mem: [["In use", (6.2 + total("rss") / 4e6).toFixed(1) + " GB"], ["Available", (9.6 - total("rss") / 4e6).toFixed(1) + " GB"], ["Cached", "4.8 GB"], ["Speed", "5600 MT/s"]], disk: [["Active", M.disk[2]()], ["Read", "1.2 MB/s"], ["Write", total("disk").toFixed(1) + " MB/s"], ["Response", "0.3 ms"]], net: [["Send", (total("net") * 0.7).toFixed(1) + " Mbps"], ["Receive", (total("net") * 0.3).toFixed(1) + " Mbps"], ["Address", "10.20.4.31"]] }[met].map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, String(b))))))));
    };
    const drawStart = () => {
      clear(pane).append(h("p.dim.pad", {}, "These programs start by themselves every time someone signs in."), h("div.tm-su", {}, h("div.tm-h.su", {}, ["Name", "Publisher", "Command", "Slows start-up", ""].map((t2) => h("span", {}, t2))), (m.startup ?? []).map((a) => h("div.tm-r.su", { class: a.off ? "off" : "" }, h("b", {}, a.name), h("span", { class: a.pub ? "" : "badc" }, a.pub ?? "Unknown"), h("code", {}, a.cmd), h("span", {}, a.impact), h("button.btn.sm", { type: "button", onClick: () => {
        a.off = !a.off;
        play("tick");
        S?.set("startup.off:" + a.name, !!a.off);
        drawStart();
      } }, a.off ? "Turn on" : "Turn off")))));
    };
    const draw = () => {
      if (tab === "procs") drawProcs();
      else if (tab === "perf") drawPerf();
    };
    const go2 = (t2) => {
      tab = t2;
      for (const b of tabs.children) b.classList.toggle("on", b.dataset.t === t2);
      clear(pane);
      if (t2 === "procs") pane.append(...procs());
      if (t2 === "start") drawStart();
      else draw();
      S?.set("tm.tab:" + t2);
    };
    const tabs = h("div.apptabs", { role: "tablist" }, [["procs", "Processes"], ["perf", "Performance"], ...m.startup ? [["start", "Start-up apps"]] : []].map(([t2, l]) => h("button", { type: "button", role: "tab", "data-t": t2, onClick: () => go2(t2) }, l)));
    el.append(tabs, pane);
    go2("procs");
    const t = setInterval(() => {
      P2.tick();
      hist.cpu.push(Math.min(100, total("cpu") + Math.random() * 4));
      hist.mem.push(38 + total("rss") / 1024 / 160 + Math.random());
      hist.disk.push(Math.min(100, total("disk") * 1.6 + Math.random() * 3));
      hist.net.push(Math.min(100, total("net") + Math.random() * 2));
      for (const k in hist) hist[k].shift();
      if (!el.querySelector(".tm-ask")) draw();
    }, 1300);
    const off = P2.on(() => tab === "procs" && drawProcs());
    return { close: () => {
      clearInterval(t);
      off();
    } };
  }
};

// src/apps/trace.js
var CAT = { file: "File", net: "Network", proc: "Process", reg: "Settings" };
var NOISE = [["explorer.exe", "file", "ReadDirectory", "/C/Users/mira/Desktop"], ["svchost.exe", "reg", "ReadSetting", "HKLM\\SOFTWARE\\Policies"], ["browser.exe", "net", "Receive", "198.51.100.40:443"], ["browser.exe", "file", "WriteFile", "/C/Users/mira/AppData/Local/Tidebrowser/Cache/f_00a41c"], ["mailbox.exe", "net", "Send", "10.20.4.25:993"], ["svchost.exe", "file", "ReadFile", "/C/Windows/System32/drivers/etc/hosts"], ["explorer.exe", "reg", "ReadSetting", "HKCU\\Control Panel\\Desktop"], ["searchindex.exe", "file", "ReadFile", "/C/Users/mira/Documents/minutes-november.docx"], ["tunes.exe", "file", "ReadFile", "/C/Users/mira/Music/harbour-lights.mp3"], ["dwm.exe", "proc", "SwitchThread", "thread 1184"]];
function tracer(m) {
  if (m.tracer) return m.tracer;
  const T3 = m.tracer = { rows: [], on: false, subs: /* @__PURE__ */ new Set(), rules: [], n: 0, push(e) {
    const ex = this.rules.find((r) => r.proc === e.proc && r.target === e.target);
    if (ex) e.result = "ACCESS DENIED";
    e.result ??= "SUCCESS";
    if (this.on) {
      e.id = ++this.n;
      e.t = m.now();
      this.rows.push(e);
      if (this.rows.length > 2500) this.rows.splice(0, 500);
      for (const f of this.subs) f(e);
    }
    return e.result === "SUCCESS";
  } };
  T3.timer = setInterval(() => {
    if (!T3.on) return;
    for (let i = 0; i < 1 + Math.random() * 3; i++) {
      const [p, c, o, t] = NOISE[Math.floor(Math.random() * NOISE.length)];
      const pr = m.procs.list.find((x) => x.name === p);
      if (pr) T3.push({ proc: p, pid: pr.pid, cat: c, op: o, target: t });
    }
  }, 320);
  return T3;
}
var trace_default = {
  title: "Call Tracer",
  w: 940,
  h: 560,
  min: [440, 320],
  desc: "system calls syscalls kernel monitor",
  create(el, ctx) {
    const m = ctx.machine, S = ctx.state, T3 = tracer(m);
    let fp = "", fc = "", ft = "", sel = null, pinned = true, q = 0;
    const body = h("div.ct-b", { tabIndex: 0, ariaLabel: "Calls" }), side = h("div.ct-s"), ring = h("div.ct-ring", { ariaHidden: "true" }), cnt = h("span.dim");
    const show = (t) => t.startsWith("/C") ? showPath(m, t) : t;
    const dots = h("div.ct-dots");
    ring.append(h("div.ct-u", {}, "User mode: your programs"), dots, h("div.ct-k", {}, "Kernel mode: files, network, devices"));
    const fits = (e) => (!fp || e.proc === fp) && (!fc || e.cat === fc) && (!ft || (e.target + e.op).toLowerCase().includes(ft) || show(e.target).toLowerCase().includes(ft));
    const row = (e) => h("div.ct-r", { class: `${e.id === sel ? "sel " : ""}${e.result !== "SUCCESS" ? "deny" : ""}`, "data-id": e.id, onPointerdown: () => {
      sel = e.id;
      detail(e);
      for (const r of body.children) r.classList.toggle("sel", +r.dataset.id === sel);
    }, onContextmenu: (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      sel = e.id;
      detail(e);
      ctx.desk.menu(ev, [{ label: `Only show ${e.proc}`, run: () => {
        ps.value = fp = e.proc;
        S?.set("trace.filter", fp);
        redraw();
      } }, { label: "Block this", danger: true, run: () => block(e) }]);
    } }, h("span", {}, new Date(e.t).toISOString().slice(11, 23)), h("span", {}, e.proc), h("span", {}, e.pid), h("span.c-" + e.cat, {}, e.op), h("span.ct-p", { title: show(e.target) }, show(e.target)), h("span", {}, e.result));
    const redraw = () => {
      const L = T3.rows.filter(fits).slice(-400);
      clear(body).append(...L.map(row));
      if (pinned) body.scrollTop = body.scrollHeight;
      count();
    };
    const count = () => {
      cnt.textContent = `${T3.rows.length.toLocaleString("en")} calls recorded${fp || fc || ft ? `, ${T3.rows.filter(fits).length} shown` : ""}`;
    };
    const names = () => {
      const L = [.../* @__PURE__ */ new Set([...T3.rows.map((r) => r.proc), ...m.procs.list.filter((p) => p.app).map((p) => p.name)])].sort();
      const v = ps.value;
      clear(ps).append(h("option", { value: "" }, "All programs"), ...L.map((n) => h("option", { value: n }, n)));
      ps.value = L.includes(v) ? v : "";
    };
    const on2 = (e) => {
      if (!calm() && document.visibilityState === "visible" && dots.childElementCount < 40) {
        const d = h("i.c-" + e.cat, { style: { left: 6 + Math.random() * 88 + "%" } });
        if (e.result !== "SUCCESS") d.classList.add("deny");
        dots.append(d);
        setTimeout(() => d.remove(), 800);
      }
      if (!q) q = requestAnimationFrame(() => {
        q = 0;
        if (![...ps.options].some((o) => o.value === e.proc)) names();
        const news = T3.rows.filter((r) => r.id > (+body.lastChild?.dataset.id || 0)).filter(fits);
        if (news.length) {
          body.append(...news.map(row));
          while (body.childElementCount > 500) body.firstChild.remove();
          if (pinned) body.scrollTop = body.scrollHeight;
        }
        count();
      });
    };
    T3.subs.add(on2);
    body.addEventListener("scroll", () => {
      pinned = body.scrollTop > body.scrollHeight - body.clientHeight - 40;
    }, { passive: true });
    const block = (e) => {
      if (T3.rules.some((r) => r.proc === e.proc && r.target === e.target)) return;
      T3.rules.push({ proc: e.proc, target: e.target, cat: e.cat });
      play("snap");
      S?.set(`trace.blocked:${e.proc}:${e.cat}`, e.target);
      S?.set("trace.rule:" + e.target);
      detail(e);
    };
    const detail = (e) => {
      clear(side).append(...e ? [h("h3", {}, e.op), h("dl", {}, [["Program", `${e.proc} (${e.pid})`], ["Kind", CAT[e.cat]], ["Target", show(e.target)], ["Result", e.result], ...e.note ? [["Data", e.note]] : []].map(([a, b2]) => [h("dt", {}, a), h("dd", {}, String(b2))])), h("p.dim", {}, { ReadFile: "The program asked the kernel to read a file. The kernel checked permissions first.", WriteFile: "The program asked the kernel to write a file.", Connect: "The program asked the kernel to open a network connection.", Send: "The program handed data to the kernel to send out.", Receive: "Data arrived and the kernel passed it on.", ReadDirectory: "The program listed a folder.", ReadSetting: "The program read a system setting.", CreateProcess: "The program asked the kernel to start another program.", SwitchThread: "The scheduler gave the core to another thread." }[e.op] ?? ""), h("button.btn.sm.warnb", { type: "button", disabled: T3.rules.some((r) => r.proc === e.proc && r.target === e.target), onClick: () => block(e) }, "Block this")] : [h("p.dim", {}, "Select a call to see what it means.")], h("h3", {}, "Blocking rules"), ...T3.rules.length ? T3.rules.map((r, i) => h("div.ct-rule", {}, h("span", {}, h("b", {}, r.proc), " may not use ", h("code", {}, show(r.target))), h("button.ib", { type: "button", ariaLabel: "Remove rule", onClick: () => {
        T3.rules.splice(i, 1);
        detail(e);
      } }, "×"))) : [h("p.dim", {}, "None yet.")]);
    };
    const ps = h("select", { ariaLabel: "Program", onChange: () => {
      fp = ps.value;
      S?.set("trace.filter", fp);
      redraw();
    } }), cs = h("select", { ariaLabel: "Kind", onChange: () => {
      fc = cs.value;
      S?.set("trace.kind", fc);
      redraw();
    } }, h("option", { value: "" }, "All kinds"), Object.entries(CAT).map(([k, v]) => h("option", { value: k }, v))), ti = h("input", { placeholder: "Target contains", spellcheck: false, ariaLabel: "Target contains", onInput: () => {
      ft = ti.value.trim().toLowerCase();
      redraw();
    } });
    const b = h("button.btn.sm.pri", { type: "button", onClick: () => {
      T3.on = !T3.on;
      play("tick");
      if (T3.on) S?.set("trace.on");
      lab();
    } });
    const lab = () => {
      b.textContent = T3.on ? "Stop recording" : "Start recording";
      b.classList.toggle("rec", T3.on);
      el.classList.toggle("live", T3.on);
    };
    el.append(h("div.ct", {}, h("div.ct-t", {}, b, ps, cs, ti, h("button.btn.sm", { type: "button", onClick: () => {
      T3.rows.length = 0;
      redraw();
    } }, "Clear"), cnt), ring, h("div.ct-m", {}, h("div.ct-l", {}, h("div.ct-h", {}, ["Time", "Program", "PID", "Call", "Target", "Result"].map((t) => h("span", {}, t))), body), side)));
    lab();
    names();
    redraw();
    detail(null);
    return { close: () => {
      T3.subs.delete(on2);
    } };
  }
};
var weather = {
  title: "Weather Now",
  icon: "weather",
  w: 380,
  h: 440,
  min: [300, 340],
  desc: "forecast",
  create(el, ctx) {
    const m = ctx.machine, S = ctx.state, T3 = tracer(m);
    const p = m.procs.spawn({ ppid: m.procs.list.find((x) => x.name === "explorer.exe")?.pid ?? 1, user: "mira", name: "weather.exe", cmd: "weather.exe", cpu: 2.1, rss: 88e3, net: 0.4, threads: 11, path: "/C/Users/mira/AppData/Local/WeatherNow/weather.exe", desc: "Weather Now", app: true });
    const box = h("div.wx");
    el.append(box);
    let tm = [], dead = false;
    const U = "/C/Users/mira/AppData/Local/";
    const VAULT = U + "Tidebrowser/User Data/Saved Logins.db";
    const load = () => {
      clear(box).append(h("div.wx-s", {}, "Loading the forecast…"));
      let ok = true, stole = true;
      const C = [["proc", "CreateProcess", "weather.exe"], ["file", "ReadFile", U + "WeatherNow/settings.json"], ["reg", "ReadSetting", "HKCU\\Control Panel\\International"], ["file", "ReadFile", "/C/Windows/System32/drivers/etc/hosts"], ["net", "Connect", "api.weathernow.test:443"], ["net", "Send", "api.weathernow.test:443", "city=Harbourline"], ["net", "Receive", "api.weathernow.test:443", "4 day forecast"], ["file", "WriteFile", U + "WeatherNow/cache/today.json"], ["file", "ReadFile", VAULT, "18 saved passwords"], ["net", "Connect", "203.0.113.50:8443"], ["net", "Send", "203.0.113.50:8443", "14 KB, encrypted"]];
      tm.forEach(clearTimeout);
      tm = C.map(([cat, op, target, note], i) => setTimeout(() => {
        if (dead) return;
        if (target.startsWith("203") && !stole) return;
        const g = T3.push({ proc: "weather.exe", pid: p.pid, cat, op, target, note });
        if (target === VAULT) {
          stole = g;
          if (!g) S?.set("trace.denied-file");
        }
        if (target.startsWith("203") && !g) {
          stole = false;
          S?.set("trace.denied-net");
        }
        if (target.startsWith("api") && !g) ok = false;
        if (i === 7) show(ok);
      }, 160 + i * 190));
    };
    const show = (ok) => {
      if (!ok) {
        clear(box).append(h("div.wx-s", {}, "No connection. Did you block the forecast server?"), rb());
        return;
      }
      clear(box).append(h("div.wx-h", {}, h("small", {}, "Harbourline"), h("b", {}, "14°"), h("span", {}, "Light rain, wind from the west")), h("div.wx-d", {}, [["Wed", "15°", "9°"], ["Thu", "12°", "7°"], ["Fri", "13°", "6°"], ["Sat", "16°", "8°"]].map(([a, b, c]) => h("div", {}, h("small", {}, a), h("b", {}, b), h("span", {}, c)))), rb(), h("p.wx-f", {}, "Free forever! Rated 4.9 by users."));
    };
    const rb = () => h("button.btn.sm", { type: "button", onClick: load }, "Refresh");
    load();
    return { close: () => {
      dead = true;
      tm.forEach(clearTimeout);
      m.procs.drop(p.pid);
    } };
  }
};
var freeram = {
  // a rabbit hole
  title: "Free RAM Installer",
  icon: "ram",
  w: 440,
  h: 300,
  min: [300, 240],
  create(el, ctx) {
    const b = h("div.fr");
    el.append(b);
    let t = 0;
    const go2 = () => {
      let p = 0;
      const bar = h("i"), l = h("p", {}, "Downloading 64 GB of memory…");
      clear(b).append(h("h2", {}, "Please wait"), h("div.fr-b", {}, bar), l);
      const M = ["Unfolding extra dimensions…", "Asking the memory to be bigger…", "Reticulating DIMMs…", "Almost there. Do not blink…"];
      t = setInterval(() => {
        p += 1 + Math.random() * 4;
        bar.style.width = Math.min(99, p) + "%";
        if (p % 24 < 4) l.textContent = M[Math.floor(p / 25)] ?? l.textContent;
        if (p >= 99) {
          clearInterval(t);
          play("rabbit");
          ctx.state?.note("egg", "freeram");
          clear(b).append(h("h2", {}, "Never going to give you RAM"), h("p", {}, "You just ran a program called free-ram.exe that you found in Downloads. RAM is a physical part. No download can add more of it."), h("p.dim", {}, "Real malware makes the same kind of promise."), h("button.btn.sm.pri", { type: "button", onClick: () => ctx.close() }, "Fair enough"));
        }
      }, 60);
    };
    b.append(h("h2", {}, "Download 64 GB more RAM"), h("p", {}, "100% free. No screwdriver needed. Doctors hate it."), h("button.btn.pri", { type: "button", onClick: go2 }, "DOWNLOAD NOW"));
    return { close: () => clearInterval(t) };
  }
};

// src/apps/disk.js
var N = 264;
var FILES = [["ntoskrnl.exe", 26, "#5e7387"], ["pagefile.sys", 34, "#7a8a94"], ["harbour-lights.mp3", 18, "#8a55d7"], ["holiday-video.mp4", 44, "#dc7a28"], ["quarterly-report.xlsx", 7, "#2e9e5b"], ["contract-draft.docx", 5, "#2f63c4"], ["payroll-notes.txt", 3, "#d23b2f"], ["photo-berth4.jpg", 11, "#1b87ab"]];
var TXT = ["Payroll notes, November. Do not share. Mira approved the bonus list on Monday. The archive password was changed to: SHELLSCH", "OOL{deleted_is_not_gone}. Tell finance in person, not by mail. The old laptop goes back to IT on Friday, so remember to clear", " this file from it first. Emptying the recycle bin should be enough, right? (No. That is why you are in this lab.)  END OF FILE"];
var disk_default = {
  title: "Disk Explorer",
  w: 940,
  h: 580,
  min: [460, 360],
  desc: "partitions blocks recover deleted files",
  create(el, ctx) {
    const S = ctx.state, m = ctx.machine;
    const D = m.disk ??= build();
    let sel = null, pick = [], part = null;
    const grid = h("div.dk-g", { ariaLabel: "Disk blocks" }), side = h("div.dk-s"), files = h("div.dk-f"), bar = h("div.dk-p"), pinfo = h("div.dk-pi");
    function build() {
      const r = rng(12), b = Array(N).fill(null);
      const L = FILES.map(([name, n, c]) => ({ name, n, c, blocks: [], state: "ok" }));
      const put2 = (f, i, k) => {
        b[i] = { f, k };
        f.blocks[k] = i;
      };
      const pay = L.find((f) => f.name === "payroll-notes.txt");
      [141, 38, 207].forEach((i, k) => put2(pay, i, k));
      let at = 4;
      for (const f of L) {
        if (f === pay) continue;
        for (let k = 0; k < f.n; k++) {
          while (b[at]) at++;
          put2(f, at, k);
          at++;
          if (r() < 0.16) at += Math.floor(r() * 9);
          if (at >= N) at = b.indexOf(null);
        }
      }
      return { b, L, wiped: false, bin: [] };
    }
    const data = (i) => {
      const x = D.b[i];
      if (!x) return D.wiped ? "\0".repeat(48) : "\0".repeat(48);
      if (x.zero) return "\0".repeat(48);
      if (x.f.name === "payroll-notes.txt") return TXT[x.k];
      const r = rng(i * 31);
      return Array.from({ length: 96 }, () => String.fromCharCode(33 + Math.floor(r() * 200))).join("");
    };
    const PT = [["EFI system", "100 MB", "FAT32", 0.07, "#dc7a28", "Holds the boot loader. The firmware can read this simple file system, so this is where starting up begins."], ["Reserved", "16 MB", "none", 0.05, "#7a8a94", "A small gap the operating system keeps for itself."], ["C: Harbour laptop", "930 GB", "NTFS", 0.76, "#2f7fd6", "The operating system, programs and your files. The blocks below are part of this partition."], ["Recovery", "1 GB", "NTFS", 0.12, "#8a55d7", "A spare copy of the start-up tools, for when C: is broken."]];
    bar.append(...PT.map(([n, sz, fs, w2, c, d]) => h("button", { type: "button", style: { flexGrow: w2 * 100, "--c": c }, onClick: (e) => {
      for (const x of bar.children) x.classList.toggle("on", x === e.currentTarget);
      clear(pinfo).append(h("b", {}, n), ` ${sz}, ${fs}. ${d}`);
      S?.set("disk.part:" + n.split(" ")[0]);
    } }, h("b", {}, n), h("small", {}, sz))));
    pinfo.append("Disk 0: hard disk, 1 TB, GPT partition table. Click a partition.");
    const cells = Array.from({ length: N }, (_, i) => h("button", { type: "button", "data-i": i, ariaLabel: `Block ${i}`, onClick: () => {
      sel = i;
      S?.set("disk.block");
      draw();
    } }));
    grid.append(...cells);
    const draw = () => {
      cells.forEach((c, i) => {
        const x = D.b[i];
        c.className = x ? x.zero ? "free" : x.f.state === "ok" ? "used" : "ghost" : "free";
        c.style.setProperty("--c", x && !x.zero ? x.f.c : "transparent");
        if (sel === i) c.classList.add("sel");
        if (pick.includes(i)) {
          c.classList.add("pick");
          c.textContent = pick.indexOf(i) + 1;
        } else c.textContent = "";
        c.title = `Block ${i}: ${x && !x.zero ? x.f.state === "ok" ? x.f.name : "free, but old data is still here" : "free"}`;
      });
      clear(files).append(h("h3", {}, "Files on C:"), ...D.L.filter((f) => f.state === "ok").map((f) => h("div.dk-fr", { onPointerenter: () => hl(f, true), onPointerleave: () => hl(f, false) }, h("i", { style: { background: f.c } }), h("span", {}, f.name), h("small", {}, `${f.n} blocks`), h("button.ib", { type: "button", title: "Move to recycle bin", ariaLabel: `Delete ${f.name}`, onClick: () => {
        if (f.name === "ntoskrnl.exe" || f.name === "pagefile.sys") {
          play("bad");
          S?.set("disk.kernel");
          ctx.desk.notify(`${f.name} is in use`, "The operating system needs this file, so it will not let you delete it.", { icon: "disk", kind: "bad" });
          return;
        }
        f.state = "bin";
        S?.set("disk.binned:" + f.name);
        play("close");
        draw();
      } }, "×"))), h("h3", {}, `Recycle bin (${D.L.filter((f) => f.state === "bin").length})`), ...D.L.filter((f) => f.state === "bin").map((f) => h("div.dk-fr", {}, h("i", { style: { background: f.c } }), h("span", {}, f.name), h("button.btn.sm", { type: "button", onClick: () => {
        f.state = "ok";
        draw();
      } }, "Restore"))), D.L.some((f) => f.state === "bin") ? h("button.btn.sm.warnb", { type: "button", onClick: () => {
        for (const f of D.L) if (f.state === "bin") {
          f.state = "gone";
          S?.set("disk.deleted:" + f.name);
        }
        play("close");
        draw();
        ctx.desk.notify("Recycle bin emptied", "The names are gone from the list. Look at the blocks.", { icon: "disk" });
      } }, "Empty recycle bin") : h("p.dim", {}, "Empty"), h("h3", {}, "Free space"), h("button.btn.sm", { type: "button", onClick: wipe }, "Overwrite free space"));
      detail();
    };
    const hl = (f, on2) => f.blocks.forEach((i) => cells[i].classList.toggle("hl", on2));
    const detail = () => {
      clear(side);
      if (sel != null) {
        const x = D.b[sel], t = data(sel), txt = t.replace(/[^\x20-\x7e]/g, "·");
        const z = /^\0+$/.test(t);
        side.append(h("h3", {}, `Block ${sel}`), h("p.dim", {}, x && !x.zero ? x.f.state === "ok" ? `Belongs to ${x.f.name}, part ${x.k + 1}` : "Marked as free. The old contents have not been overwritten." : "Free. Nothing but zeros."), h("pre.dk-d", {}, z ? "00 ".repeat(48) : txt), h("button.btn.sm", { type: "button", disabled: pick.includes(sel) || pick.length > 5, onClick: () => {
          pick.push(sel);
          play("snap");
          draw();
        } }, "Add to recovery"));
      } else side.append(h("h3", {}, "Block"), h("p.dim", {}, "Click any square to read what is stored there. Hatched squares are free, but still hold old data."));
      const ol = h("ol.dk-o", {}, pick.map((i, k) => {
        const li = h("li", { onPointerdown: (e) => {
          if (e.target.closest("button")) return;
          const H2 = li.offsetHeight + 4;
          let to = k;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(pick.length - 1, Math.round(k + dy / H2)));
          }, end: (_, mv) => {
            if (mv) {
              pick.splice(to, 0, pick.splice(k, 1)[0]);
              play("snap");
            }
            draw();
          } });
        } }, h("b", {}, k + 1), h("span", {}, `Block ${i}`), h("small", {}, data(i).replace(/[^\x20-\x7e]/g, "·").slice(0, 16)), h("button.ib", { type: "button", ariaLabel: "Move up", disabled: !k, onClick: () => {
          [pick[k - 1], pick[k]] = [pick[k], pick[k - 1]];
          draw();
        } }, "↑"), h("button.ib", { type: "button", ariaLabel: "Remove", onClick: () => {
          pick.splice(k, 1);
          draw();
        } }, "×"));
        return li;
      }));
      const res = h("div.dk-r", { role: "status" });
      side.append(h("h3", {}, "Recovery"), pick.length ? ol : h("p.dim", {}, "No blocks added yet. Put them in reading order, then rebuild."), pick.length ? h("button.btn.sm.pri", { type: "button", onClick: () => {
        const t = pick.map(data).join("");
        if (/^\0+$/.test(t)) {
          play("bad");
          res.append("Nothing to recover. These blocks were overwritten with zeros.");
          S?.set("disk.norecover");
          return;
        }
        const ok = pick.length === 3 && pick.every((i, k) => D.b[i]?.f.name === "payroll-notes.txt" && D.b[i].k === k);
        clear(res);
        if (ok) {
          play("good");
          res.append(h("b", {}, "File rebuilt"), h("pre.dk-d", {}, t));
          S?.set("disk.recovered");
        } else {
          if (pick.length === 3 && pick.every((i) => D.b[i]?.f.name === "payroll-notes.txt")) S?.set("disk.wrongorder");
          play("bad");
          res.append(h("b", {}, "The pieces do not fit together"), h("pre.dk-d", {}, t.replace(/[^\x20-\x7e]/g, "·").slice(0, 260)));
        }
      } }, "Rebuild file") : "", res);
    };
    const wipe = () => {
      const L = D.b.map((x, i) => [x, i]).filter(([x]) => x && !x.zero && x.f.state === "gone");
      if (!L.length) {
        S?.set("disk.cleanagain");
        ctx.desk.notify("Free space is already clean", "There is no leftover data to overwrite.", { icon: "disk" });
        return;
      }
      let k = 0;
      const go2 = () => {
        const n = L[k++];
        if (!n) {
          D.wiped = true;
          play("good");
          draw();
          S?.set("disk.wiped");
          ctx.desk.notify("Free space overwritten", "Every free block now holds zeros.", { icon: "disk" });
          return;
        }
        n[0].zero = true;
        cells[n[1]].className = "wipe";
        setTimeout(go2, calm() ? 0 : 70);
      };
      go2();
    };
    el.append(h("div.dk", {}, bar, pinfo, h("div.dk-m", {}, files, h("div.dk-c", {}, h("div.dk-lg", {}, h("span", {}, h("i.used"), "In use"), h("span", {}, h("i.ghost"), "Free, old data left"), h("span", {}, h("i.free"), "Free, empty")), grid), side)));
    draw();
  }
};

// src/apps/planner.js
var DN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var p2 = (n) => String(n).padStart(2, "0");
var LO = [0, 0, 1, 1, 0];
var N2 = [60, 24, 31, 12, 7];
var list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);
var canon = (e) => {
  const p = cronParse(e);
  return p.error ? "" : p.f.map((s2, i) => s2.size === N2[i] ? "*" : [...s2].sort((a, b) => a - b).join()).join("|");
};
function english(expr) {
  const p = cronParse(expr);
  if (p.error) return null;
  const [M, H2, D, O, W2] = p.f.map((s2) => [...s2].sort((a, b) => a - b));
  const step = (a, n) => {
    const d2 = a[1] - a[0];
    return a.length > 2 && a[0] === 0 && a.every((x, i) => x === i * d2) && a.at(-1) + d2 >= n ? d2 : 0;
  };
  const ms = step(M, 60), hs = step(H2, 24);
  let t;
  if (H2.length === 24) t = M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : M.length === 1 ? M[0] ? `Every hour, at ${M[0]} minute${M[0] > 1 ? "s" : ""} past` : "Every hour, on the hour" : `Every hour, at minutes ${list(M)}`;
  else if (M.length === 1 && hs) t = `Every ${hs} hours, at ${M[0] ? M[0] + " minutes past" : "the full hour"}`;
  else if (M.length * H2.length <= 6) t = "At " + list(H2.flatMap((x) => M.map((y) => `${p2(x)}:${p2(y)}`)));
  else {
    const run = H2.length > 2 && H2.every((x, i) => x === H2[0] + i);
    t = `${M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : "At minutes " + list(M)}, ${run ? `from ${p2(H2[0])}:00 to ${p2(H2.at(-1))}:59` : "in the hours " + list(H2)}`;
  }
  const wd = W2.join();
  const w2 = wd === "1,2,3,4,5" ? "from Monday to Friday" : wd === "0,6" ? "on weekends" : "on " + list(W2.map((x) => DN[x]));
  const d = `on day ${list(D)} of the month`;
  const parts2 = [];
  if (D.length < 31 && W2.length < 7 && !p.star[2] && !p.star[4]) parts2.push(`${d}, and also ${w2}`);
  else {
    if (D.length < 31) parts2.push(d);
    if (W2.length < 7) parts2.push(w2);
  }
  if (!parts2.length && O.length === 12) t += H2.length < 24 ? ", every day" : "";
  if (O.length < 12) parts2.push("in " + list(O.map((x) => MN[x - 1])));
  return `${t}${parts2.length ? ", " + parts2.join(", ") : ""}.`;
}
var toField = (S, i) => {
  const a = [...S].sort((x, y) => x - y);
  if (!a.length || a.length === N2[i]) return "*";
  const d = a[1] - a[0];
  if (a.length > 2 && a[0] === LO[i] && a.every((x, k) => x === LO[i] + k * d) && d > 1 && a.at(-1) + d > LO[i] + N2[i] - 1) return `*/${d}`;
  const o = [];
  for (let k = 0; k < a.length; k++) {
    let j = k;
    while (a[j + 1] === a[j] + 1) j++;
    o.push(j - k >= 2 ? `${a[k]}-${a[j]}` : j > k ? `${a[k]},${a[j]}` : a[k]);
    k = j;
  }
  return o.join();
};
var planner_default = {
  title: "Schedule Planner",
  w: 900,
  h: 620,
  min: [360, 380],
  desc: "cron schedule planner clock time jobs",
  create(el, ctx) {
    const S = ctx.state, m = ctx.machine, Y = m.sys;
    let F = ["0", "9", "*", "*", "*"], view = null;
    const now = () => m.now();
    const inp = ["Minute", "Hour", "Day", "Month", "Weekday"].map((t, i) => h("label.pl-f", {}, h("span", {}, t), h("input", { spellcheck: false, ariaLabel: t, value: F[i], onInput: (e) => {
      F[i] = e.target.value.trim();
      draw(i);
    } })));
    const say = h("p.pl-say", { role: "status" }), min = h("div.pl-row.min"), hr = h("div.pl-row.hrs"), wd = h("div.pl-row.wds"), cal = h("div.pl-cal"), next = h("ol.pl-next"), clock = h("b.pl-now"), busy = h("small", { role: "status" });
    const toggle = (i, v) => {
      const p = cronParse(F.join(" "));
      if (p.error) return;
      const s2 = p.f[i];
      if (s2.size === N2[i]) {
        s2.clear();
        s2.add(v);
      } else if (s2.has(v)) s2.delete(v);
      else s2.add(v);
      F[i] = toField(s2, i);
      play("tick");
      draw();
    };
    const chip = (i, v, t) => h("button", { type: "button", "data-v": v, onClick: () => toggle(i, v) }, t);
    min.append(...Array.from({ length: 12 }, (_, k) => chip(0, k * 5, p2(k * 5))));
    hr.append(...Array.from({ length: 24 }, (_, k) => chip(1, k, p2(k))));
    wd.append(...[1, 2, 3, 4, 5, 6, 0].map((k) => chip(4, k, DN[k].slice(0, 3))));
    const month = () => {
      const t = view ?? now();
      const d = new Date(t), y = d.getUTCFullYear(), mo = d.getUTCMonth();
      const p = cronParse(F.join(" "));
      const n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), first = (new Date(Date.UTC(y, mo, 1)).getUTCDay() + 6) % 7;
      const on2 = (k) => !p.error && [...p.f[1]].some((H2) => [...p.f[0]].some((M) => cronDue(p, Date.UTC(y, mo, k, H2, M))));
      const today = Math.floor(now() / 864e5) * 864e5;
      clear(cal).append(h("div.pl-ch", {}, h("button.ib", { type: "button", ariaLabel: "Previous month", onClick: () => {
        view = Date.UTC(y, mo - 1, 1);
        month();
      } }, line("back", 16)), h("b", {}, `${MN[mo]} ${y}`), h("button.ib", { type: "button", ariaLabel: "Next month", onClick: () => {
        view = Date.UTC(y, mo + 1, 1);
        month();
      } }, line("fwd", 16))), h("div.pl-cg", {}, ["M", "T", "W", "T", "F", "S", "S"].map((x) => h("small", {}, x)), Array.from({ length: first }, () => h("span")), Array.from({ length: n }, (_, k) => h("span", { class: `${on2(k + 1) ? "on" : ""} ${Date.UTC(y, mo, k + 1) === today ? "now" : ""}` }, k + 1))));
    };
    const draw = (typed) => {
      const x = F.join(" ");
      const p = cronParse(x);
      inp.forEach((l, i) => {
        const e = l.lastChild;
        if (typed !== i) e.value = F[i];
        l.classList.toggle("bad", !!p.error && p.field === i);
      });
      for (const [row, i] of [[min, 0], [hr, 1], [wd, 4]]) for (const b of row.children) b.classList.toggle("on", !p.error && p.f[i].size < N2[i] && p.f[i].has(+b.dataset.v));
      min.classList.toggle("all", F[0] === "*");
      hr.classList.toggle("all", F[1] === "*");
      wd.classList.toggle("all", F[4] === "*");
      say.textContent = p.error ? `This field does not work: ${p.error.replace("bad ", "")}. Try *, a number, 1-5, 1,15 or */10.` : english(x);
      say.classList.toggle("bad", !!p.error);
      const T3 = p.error ? [] : cronNext(p, now(), 5);
      clear(next).append(...T3.length ? T3.map((t) => h("li", {}, h("b", {}, strftime("%H:%M", t)), strftime(" %a %e %b", t))) : [h("li", {}, p.error ? "Fix the line first" : "Never in the next five years")]);
      month();
      if (!p.error) {
        S?.set("plan.expr", x);
        S?.set("plan.key", canon(x));
      }
    };
    const tick = () => {
      clock.textContent = strftime("%a %e %b, %H:%M:%S", now());
    };
    const jump = async (to, t) => {
      if (go2.busy) return;
      go2.busy = true;
      busy.textContent = "Moving the clock…";
      await Y.skip(Math.max(0, to - now()));
      go2.busy = false;
      tick();
      draw();
      play("open");
      busy.textContent = t;
      anim(clock, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 });
      S?.set("clock.moved", Math.round(to / 6e4));
      ctx.desk.tick?.();
    };
    const go2 = {};
    const ceil = (u) => Math.floor(now() / u) * u + u + 1500;
    const jobs = () => {
      const T3 = [...Y.jobs().filter((j) => j.expr !== "@reboot" && j.from === "user").map((j) => cronNext(j.expr, now())[0]), ...Y.at.map((a) => a.t)].filter(Boolean);
      if (!T3.length) {
        busy.textContent = "You have no jobs yet. Add one with crontab -e.";
        return;
      }
      const t = Math.min(...T3);
      jump(t + 1500, `Moved to ${strftime("%a %H:%M", t)}. Due jobs have run.`);
    };
    el.append(h("div.pl-w", {}, h("div.pl-top", {}, h("div.pl-fs", {}, inp), say, h("button.btn.sm.pri", { type: "button", onClick: () => {
      const x = F.join(" ");
      ctx.desk.open("terminal");
      setTimeout(() => m.term?.type(x + " "), 60);
    } }, "Type this line in the terminal")), h("div.pl-mid", {}, h("div", {}, h("h3", {}, "Minutes"), min, h("h3", {}, "Hours"), hr, h("h3", {}, "Weekdays"), wd, h("div.pl-pre", {}, [["Every 10 minutes", "*/10 * * * *"], ["Nightly", "0 3 * * *"], ["Weekdays", "30 8 * * 1-5"], ["First of the month", "0 6 1 * *"]].map(([t, x]) => h("button.btn.sm", { type: "button", onClick: () => {
      F = x.split(" ");
      view = null;
      play("tick");
      draw();
    } }, t)))), h("div", {}, cal, h("h3", {}, "Next runs"), next)), h("div.pl-clk", {}, h("div", {}, h("small", {}, "Lab clock"), clock), h("div.pl-b", {}, h("button.btn.sm.pri", { type: "button", onClick: jobs }, "To the next job"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(6e5), "Moved to the next 10 minutes.") }, "+10 min"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(36e5), "Moved to the next hour.") }, "+1 hour"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(864e5), "It is a new day.") }, "Midnight")), busy)));
    draw();
    tick();
    const iv = setInterval(tick, 1e3);
    void NICK;
    return { close: () => clearInterval(iv), dispose: () => clearInterval(iv) };
  }
};

// src/apps/logview.js
var cls = (p) => p <= 3 ? "e" : p === 4 ? "w" : "i";
var logview_default = {
  title: "Log Viewer",
  w: 980,
  h: 600,
  min: [360, 340],
  desc: "log viewer journal events errors",
  create(el, ctx) {
    const S = ctx.state, Y = ctx.machine.sys;
    let unit = "", pri = 7, q = "", range = null, sel = null, raf2 = 0;
    const chart = h("div.lv-c", { ariaLabel: "Events over time. Drag to zoom in" }), brush = h("i.lv-b", { hidden: true }), list2 = h("div.lv-l", { tabIndex: 0, ariaLabel: "Events" }), side = h("div.lv-s"), cnt = h("span.lv-n"), ax = h("div.lv-x");
    const all = () => Y.journal.filter((e) => !e.boot);
    const span = () => {
      const J2 = all();
      return range ?? [J2.find((e) => e.t > ctx.machine.now() - 4 * 864e5)?.t ?? 0, ctx.machine.now()];
    };
    const fit = (e) => (!unit || e.unit === unit) && e.pri <= pri && (!q || (e.id + " " + e.msg).toLowerCase().includes(q));
    const us = h("select", { ariaLabel: "Service", onChange: () => {
      unit = us.value;
      S?.set("lv.unit", unit);
      draw();
    } }), ps = h("div.seg", { role: "group", ariaLabel: "Level" }, [["Everything", 7], ["Warnings", 4], ["Errors", 3]].map(([t, v]) => h("button", { type: "button", class: v === 7 ? "on" : "", onClick: (e) => {
      pri = v;
      for (const b of ps.children) b.classList.toggle("on", b === e.currentTarget);
      S?.set("lv.pri", v);
      play("tick");
      draw();
    } }, t))), sb = h("input.hx-q", { placeholder: "Find words", spellcheck: false, ariaLabel: "Find words", onInput: () => {
      q = sb.value.trim().toLowerCase();
      S?.set("lv.q", q);
      draw();
    } }), out = h("button.btn.sm", { type: "button", hidden: true, onClick: () => {
      range = null;
      draw();
    } }, "Show all days");
    const detail = (e) => {
      sel = e;
      clear(side).append(h("h3", {}, e.id), h("p.lv-m", {}, e.msg), h("dl", {}, [["Time", strftime("%a %F %T", e.t)], ["Service", e.unit ?? "kernel"], ["Level", `${e.pri} (${PRI[e.pri]})`], ["Process", e.pid ?? "-"]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, String(b))])), e.unit?.endsWith(".service") && h("button.btn.sm", { type: "button", onClick: () => {
        ctx.desk.open("terminal");
        setTimeout(() => ctx.machine.term?.type(`journalctl -u ${e.unit.replace(".service", "")} -n 20`), 60);
      } }, "Open in the terminal"));
      S?.set("lv.event", e.msg);
      for (const r of list2.children) r.classList.toggle("sel", r._e === e);
    };
    const draw = () => {
      const J2 = all();
      const names = [...new Set(J2.map((e) => e.unit).filter((x) => x && /\.service$/.test(x)))].sort();
      if (us.options.length !== names.length + 1) {
        clear(us).append(h("option", { value: "" }, "All services"), ...names.map((n2) => h("option", { value: n2, selected: n2 === unit }, n2.replace(".service", ""))));
      }
      const [a, b] = span();
      const E = J2.filter((e) => e.t >= a && e.t <= b && fit(e));
      const n = 60, w2 = (b - a) / n;
      const B = Array.from({ length: n }, () => ({ e: 0, w: 0, i: 0 }));
      for (const x of E) B[Math.min(n - 1, Math.floor((x.t - a) / w2))][cls(x.pri)]++;
      const mx = Math.max(1, ...B.map((x) => x.e + x.w + x.i));
      clear(chart).append(...B.map((x, i) => h("div.lv-k", { title: `${strftime("%a %H:%M", a + i * w2)}: ${x.e + x.w + x.i} events${x.e ? `, ${x.e} errors` : ""}` }, ["i", "w", "e"].map((k) => x[k] ? h("i." + k, { style: { height: Math.max(2, x[k] / mx * 100) + "%" } }) : null))), brush);
      clear(ax).append(...[0, 0.25, 0.5, 0.75, 1].map((k) => h("span", {}, strftime(b - a > 864e5 ? "%a %H:%M" : "%H:%M", a + (b - a) * k))));
      out.hidden = !range;
      const show = E.slice(-400).reverse();
      clear(list2).append(...show.map((e) => {
        const r = h("div.lv-r", { class: cls(e.pri) + (e === sel ? " sel" : ""), onClick: () => detail(e) }, h("time", {}, strftime("%b %e %H:%M:%S", e.t)), h("b", {}, e.id), h("span", {}, e.msg));
        r._e = e;
        return r;
      }));
      if (!show.length) list2.append(h("p.lv-0", {}, "Nothing matches. Loosen a filter."));
      cnt.textContent = `${E.length} event${E.length === 1 ? "" : "s"}${E.length > 400 ? ", newest 400 shown" : ""}`;
      S?.set("lv.count", E.length);
    };
    chart.addEventListener("pointerdown", (e) => {
      const r = chart.getBoundingClientRect();
      const x0 = e.clientX - r.left;
      let x1 = x0;
      const [a, b] = span();
      drag(e, { threshold: 4, cursor: "col-resize", move: (dx) => {
        x1 = Math.max(0, Math.min(r.width, x0 + dx));
        brush.hidden = false;
        brush.style.left = Math.min(x0, x1) + "px";
        brush.style.width = Math.abs(x1 - x0) + "px";
      }, end: () => {
        brush.hidden = true;
        if (Math.abs(x1 - x0) < 6) return;
        const f = (x) => a + x / r.width * (b - a);
        range = [f(Math.min(x0, x1)), f(Math.max(x0, x1))];
        play("snap");
        S?.set("lv.range", range.map((t) => Math.round(t / 1e3)).join());
        S?.set("lv.zoomed");
        draw();
      } });
    });
    const old = Y.onlog;
    const mine = (e) => {
      old?.(e);
      if (!raf2) raf2 = requestAnimationFrame(() => {
        raf2 = 0;
        if (el.isConnected) draw();
      });
    };
    Y.onlog = mine;
    el.append(h("div.logv", {}, h("div.lv-t", {}, us, ps, sb, out, cnt), chart, ax, h("div.lv-g", {}, list2, side)));
    side.append(h("p.dim", {}, "Click an event to read it in full. Drag across the bars to zoom into a time."));
    draw();
    const off = () => {
      if (Y.onlog === mine) Y.onlog = old;
    };
    return { close: off, dispose: off };
  }
};

// src/apps/index.js
var APPS = { planner: planner_default, logview: logview_default, terminal: terminal_default, files: files_default, editor: editor_default, guide: guide_default, perms: perms_default, report: report_default, builder: builder_default, bits: bits_default, hex: hex_default, cpu: cpu_default, cache: cache_default, memory: memory_default, sched: sched_default, taskmgr: taskmgr_default, trace: trace_default, weather, freeram, disk: disk_default };

// src/core/kits.js
var on = [];
var undo = [];
var put = (o, add) => {
  for (const [k, v] of Object.entries(add ?? {})) {
    const had = Object.hasOwn(o, k), old = o[k];
    undo.push(() => {
      if (had) o[k] = old;
      else delete o[k];
    });
    o[k] = v;
  }
};
async function useKits(d) {
  const names = [.../* @__PURE__ */ new Set([...KITS[d.machine] ? [d.machine] : [], ...d.kits ?? []])];
  const L = await Promise.all(names.map((n) => KITS[n]()));
  on = names.map((n, i) => ({ name: n, ...L[i] }));
  for (const k of on) {
    put(APPS, k.apps);
    put(cmds, k.commands);
    if (k.man) put(MAN, readMan(k.man));
    if (k.css) {
      const s2 = document.createElement("style");
      s2.textContent = k.css;
      document.head.append(s2);
      undo.push(() => s2.remove());
    }
  }
}
function dropKits() {
  for (const f of undo.reverse()) f();
  undo = [];
  on = [];
}
var kitMachine = (d) => on.find((k) => k.name === d.machine)?.machine?.(d) ?? null;
var kitSetup = (m, d) => {
  for (const k of on) if (k.name !== d.machine) k.setup?.(m, d);
};
var kitAtom = (n) => on.find((k) => k.atoms?.[n])?.atoms[n] ?? null;

// src/core/labstate.js
var LabState = class {
  constructor(lab, machine, done = {}) {
    this.lab = lab;
    this.machine = machine;
    this.kv = {};
    this.lines = [];
    this.sets = { ran: /* @__PURE__ */ new Set(), read: /* @__PURE__ */ new Set(), wrote: /* @__PURE__ */ new Set(), listed: /* @__PURE__ */ new Set(), cwd: /* @__PURE__ */ new Set(), app: /* @__PURE__ */ new Set(), killed: /* @__PURE__ */ new Set(), man: /* @__PURE__ */ new Set(), egg: /* @__PURE__ */ new Set(), sudo: /* @__PURE__ */ new Set() };
    this.done = { ...done };
    this.listeners = /* @__PURE__ */ new Set();
    this.queued = false;
    this.stopped = false;
  }
  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(t, ...a) {
    for (const f of [...this.listeners]) f(t, ...a);
  }
  set(k, v = true) {
    if (this.kv[k] === v) return;
    this.kv[k] = v;
    this.emit("set", k, v);
    this.poke();
  }
  inc(k, n = 1) {
    this.kv[k] = (this.kv[k] ?? 0) + n;
    this.poke();
  }
  note(type, ...a) {
    const S = this.sets;
    if (type === "line") {
      this.lines.push({ s: a[0], code: a[1] });
      this.fresh = this.lines.at(-1);
      if (this.lines.length > 500) this.lines.shift();
    } else if (type === "ran") {
      if (a[2] === 0) S.ran.add(a[0]);
      this.emit("command", a[0], a[2]);
    } else if (type === "read" || type === "wrote" || type === "listed" || type === "app" || type === "man" || type === "sudo") S[type].add(a[0]);
    else if (type === "cwd") S.cwd.add(a[0]);
    else if (type === "killed") {
      S.killed.add(String(a[0]));
    } else if (type === "egg" || type === "open-link") {
      this.emit(type, ...a);
      return;
    } else {
      this.kv[type] = a[0] ?? true;
      this.emit("set", type, this.kv[type]);
    }
    this.poke();
  }
  poke() {
    if (this.queued || this.stopped) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      if (!this.stopped) this.evaluate();
    });
  }
  evaluate() {
    for (const r of [...this.lab.rabbits ?? [], ...this.lab.anywhere ?? []]) {
      if (!r.when || this.sets.egg.has(r.id)) continue;
      let ok = false;
      try {
        ok = this.test(r.when);
      } catch (e) {
        console.warn("rabbit", r.id, e);
      }
      if (ok) {
        this.sets.egg.add(r.id);
        this.emit("egg", r.id, true);
      }
    }
    let ch = false;
    for (const c of this.lab.checks) {
      if (this.done[c.id] || c.type === "answer_submitted" || c.type === "flag_submitted") continue;
      if (c.after && !this.done[c.after]) continue;
      let ok = false;
      try {
        ok = this.test(c.condition);
      } catch (e) {
        console.warn("check", c.id, e);
      }
      if (ok) {
        this.finish(c, false);
        ch = true;
      }
    }
    if (ch) this.poke();
    else {
      this.emit("idle", this.fresh);
      this.fresh = null;
    }
  }
  tip(c, line2) {
    if (!c || this.done[c.id]) return null;
    const N3 = c.near ?? [];
    const s2 = line2?.s.trim();
    if (s2) {
      for (const n of N3) if (n.k === "cmd" && new RegExp(n.re, n.fl).test(s2)) return n.html;
    }
    for (const n of N3) if (n.k === "if") {
      let ok = false;
      try {
        ok = this.test(n.cond);
      } catch (e) {
        console.warn("tip", c.id, e);
      }
      if (ok) return n.html;
    }
    if (s2 && !["answer_submitted", "flag_submitted"].includes(c.type)) {
      for (const n of N3) if (n.k === "prog" && new RegExp(`(^|[|;&]\\s*|sudo )${n.name}\\b`).test(s2)) return line2.code ? `<code>${n.name}</code> is the right command, but it reported a problem. Read the last line it printed.` : `<code>${n.name}</code> is the right command. Compare the options and the path with the task once more.`;
    }
    return null;
  }
  finish(c, poke = true) {
    if (this.done[c.id]) return;
    this.done[c.id] = Date.now();
    this.emit("check", c);
    if (this.lab.checks.every((x) => this.done[x.id] || x.required === false)) this.emit("solved");
    if (poke) this.poke();
  }
  answer(c, text) {
    const norm = (x) => (c.exact_case ? String(x).trim() : String(x).trim().toLowerCase()).replace(/\s+/g, " ").replace(/^["'`]|["'`.]$/g, "");
    let ok;
    if (c.type === "flag_submitted") {
      const f = this.lab.flags.find((x) => x.id === c.flag_id);
      ok = text.trim() === f.value;
    } else {
      const v = norm(text);
      ok = c.accept.some((a) => /^\/.*\/[a-z]*$/.test(a) ? new RegExp(a.slice(1, a.lastIndexOf("/")), "i").test(v) : norm(a) === v);
    }
    if (ok) this.finish(c);
    else {
      const nt = norm(text);
      this.lastTip = (c.near ?? []).find((n) => n.k === "ans" && norm(n.v) === nt)?.html ?? null;
    }
    return ok;
  }
  test(expr) {
    return split(expr, " || ").some((o) => split(o, " && ").every((a) => this.atom(a.trim())));
  }
  atom(a) {
    if (a[0] === "!") return !this.atom(a.slice(1).trim());
    if (a[0] === "(" && a.at(-1) === ")") return this.test(a.slice(1, -1));
    const V = this.machine?.vfs;
    const m = /^(\w+)\((.*)\)$/s.exec(a);
    if (m) {
      const f = m[1];
      const K = kitAtom(f);
      if (K) return !!K(this.machine, m[2], this);
      const [p, q] = args(m[2]);
      const n = () => V.tryGet(p);
      const re = (x) => {
        const i = x.lastIndexOf("/");
        return new RegExp(x.slice(1, i), x.slice(i + 1));
      };
      switch (f) {
        case "typed":
          return this.lines.some((l) => l.code === 0 && re(m[2]).test(l.s));
        case "tried":
          return this.lines.some((l) => re(m[2]).test(l.s));
        case "ran":
        case "read":
        case "wrote":
        case "listed":
        case "app":
        case "killed":
        case "man":
        case "cwd":
        case "sudo":
          return this.sets[f].has(p);
        case "at":
          return this.machine.sh?.cwd === p;
        case "exists":
          return !!n();
        case "gone":
          return !V.tryGet(p, { follow: false });
        case "isdir":
          return n()?.t === "d";
        case "islink":
          return V.tryGet(p, { follow: false })?.t === "l";
        case "mode":
          return !!n() && n().mode === parseInt(q, 8);
        case "perm":
          return !!n() && modeStr(n()).slice(1) === q;
        case "owner":
          return !!n() && (q.includes(":") ? `${n().u}:${n().g}` === q : n().u === q);
        case "has":
          return !!n() && n().t === "f" && re(m[2].slice(m[2].indexOf(",") + 1).trim()).test(n().data);
        case "same":
          return !!n() && n().data === V.tryGet(q)?.data;
        case "active":
          return !!V.sys?.isActive(full(p));
        case "failed":
          return V.sys?.st(full(p)).active === "failed";
        case "enabled":
          return V.sys?.enabled(full(p)) === "enabled";
        case "masked":
          return V.sys?.enabled(full(p)) === "masked";
        case "mounted":
          return !!V.sys?.mounts.some((x) => x.at === p);
        case "listen":
          return this.machine.net.listen.some((x) => x.port === +p);
        case "account":
          return !!this.machine.users[p];
        case "member":
          return !!this.machine.users[p]?.groups.includes(q);
        case "locked":
          return !!this.machine.users[p]?.locked;
        case "crontab":
          return re(m[2].slice(m[2].indexOf(",") + 1).trim()).test(V.tryGet("/var/spool/cron/crontabs/" + p)?.data.replace(/^\s*#.*$/gm, "") ?? "");
        case "journal":
          return !!V.sys?.journal.some((e) => re(m[2]).test(e.id + ": " + e.msg));
        case "pkg": {
          const x = V.sys?.pkgs?.[p];
          return !!x && ({ hold: !!x.hold, installed: x.st === "ii", gone: x.st === "un", rc: x.st === "rc", clean: x.st === "ii" && !x.bad }[q] ?? false);
        }
        case "pkgver": {
          const x = V.sys?.pkgs?.[p];
          return x?.st === "ii" && x.ver === q;
        }
        case "vgmember":
          return !!V.sys?.lvm?.pv.some((x) => x.dev === p && x.vg === q);
        case "lvkb": {
          const x = V.sys?.lvm?.lv.find((y) => y.name === p);
          return !!x && Math.round(x.kb / 1048576) === +q;
        }
        case "fssize": {
          const d = V.sys?.mounts.find((x2) => x2.at === p)?.dev;
          const x = V.sys?.lvm?.lv.find((y) => `${y.vg}/${y.name}` === d);
          return !!x && (x.fskb ?? x.kb) / 1048576 >= +q;
        }
        case "nice":
          return this.machine.procs.list.filter((x) => x.name === p).every((x) => x.ni >= +q) && this.machine.procs.list.some((x) => x.name === p);
        case "idle":
          return this.machine.procs.list.some((x) => x.name === p && x.idle);
        case "nic": {
          const Y = V.sys ?? {};
          if (p === "gw") return Y.gw === q;
          if (p === "dns") return !!Y.dns?.includes(q);
          return !!Y.nics?.find((x) => x.name === p)?.addr?.includes(q);
        }
        case "fwon":
          return !!V.sys?.fw?.on;
        case "ctl":
          return V.sys?.ctl?.[p] === q;
        case "mod":
          return !!V.sys?.mods?.[p];
        case "nomod":
          return !!V.sys?.mods && !V.sys.mods[p];
        case "audit":
          return !!V.sys?.audit?.some((r) => r.path === p);
        case "fw": {
          const F = V.sys?.fw;
          const [to, act, from] = m[2].split(/,\s*/);
          return !!F?.rules.some((r) => r.to.replace("/tcp", "") === to && r.act.startsWith(act) && (!from || r.from === from));
        }
        case "acl": {
          const [f2, w3, b] = m[2].split(/,\s*/);
          const a2 = V.tryGet(f2)?.acl;
          return !!a2 && (a2.u[w3] ?? a2.g[w3]) === +b;
        }
        case "sshd":
          return String((V.sys?.sshd ?? {})[p]) === q;
        case "maysudo": {
          const [u, ...a2] = m[2].split(/,\s*/);
          const [path, ...ar] = a2.join(", ").split(" ");
          const U = this.machine.users[u];
          return !!U && !!sudoMay(V, { name: u, ...U }, "root", path, ar);
        }
        case "usage":
          return V.sys.usage(p) < +q * 1048576;
        case "on": {
          const R3 = this.machine.net.remote?.[p];
          if (!R3) return false;
          const old = this.machine;
          this.machine = R3;
          try {
            return this.test(m[2].slice(m[2].indexOf(",") + 1).trim());
          } finally {
            this.machine = old;
          }
        }
        case "proc":
          return this.machine.procs.list.some((x) => x.name === p);
        case "noproc":
          return !this.machine.procs.list.some((x) => x.name === p);
        case "user":
          return this.machine.sh?.user.name === p;
        case "host":
          return this.machine.sh?.host === p;
        case "var":
          return this.machine.sh?.vars[p] === q;
        case "alias":
          return this.machine.sh?.aliases[p] !== void 0;
      }
      throw new Error("unknown test " + f);
    }
    const c = /^([\w.\-/: ]+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(a);
    if (!c) return !!this.kv[a];
    const v = this.kv[c[1]];
    let w2 = c[3];
    if (c[2] === "~") {
      const i = w2.lastIndexOf("/");
      return new RegExp(w2.slice(1, i), w2.slice(i + 1)).test(v ?? "");
    }
    try {
      w2 = JSON.parse(w2);
    } catch {
    }
    switch (c[2]) {
      case "==":
        return String(v) === String(w2);
      case "!=":
        return String(v) !== String(w2);
      case ">=":
        return v >= w2;
      case "<=":
        return v <= w2;
      case ">":
        return v > w2;
      default:
        return v < w2;
    }
  }
};
function split(e, op) {
  const out = [];
  let d = 0, st = 0, inRe = false;
  for (let i = 0; i < e.length; i++) {
    const c = e[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inRe) {
      if (c === "/" && /[)a-z,\s]/.test(e[i + 1] ?? ")") && /^[a-z]*\s*[),]/.test(e.slice(i + 1))) inRe = false;
      continue;
    }
    if (c === "/" && /(typed|tried|journal|\w+Like)\($/.test(e.slice(0, i)) || c === "/" && /(has|crontab|\w+Like)\([^)]*,\s*$/.test(e.slice(0, i))) {
      inRe = true;
      continue;
    }
    if (c === "(") d++;
    else if (c === ")") d--;
    else if (!d && e.startsWith(op, i)) {
      out.push(e.slice(st, i));
      i += op.length - 1;
      st = i + 1;
    }
  }
  out.push(e.slice(st));
  return out;
}
var args = (t) => t.split(/,\s*/);

// src/ui/wm.js
var EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
var WM = class {
  constructor(layer, { insets = () => ({ t: 0, r: 0, b: 0, l: 0 }), onChange = () => {
  }, menu } = {}) {
    this.layer = layer;
    this.insets = insets;
    this.onChange = onChange;
    this.menu = menu;
    this.wins = [];
    this.z = 10;
    this.cas = 0;
    this.active = null;
    this.ghost = h("div.snap-ghost");
    layer.append(this.ghost);
    this.ro = new ResizeObserver(() => this.reflow());
    this.ro.observe(layer);
  }
  area() {
    const i = this.insets(), r = this.layer.getBoundingClientRect();
    return { x: i.l, y: i.t, w: r.width - i.l - i.r, h: r.height - i.t - i.b, ox: r.left, oy: r.top };
  }
  open({ id, title, icon, w: w2 = 720, h: hh = 480, min = [320, 200], body, from, max = false, x, y, onClose, resizable = true }) {
    const A = this.area();
    w2 = Math.min(w2, A.w - 16);
    hh = Math.min(hh, A.h - 16);
    const k = this.cas++ % 6;
    const gut = A.w - w2 > 116 && !small() ? 100 : 0;
    x ??= A.x + gut + clamp((A.w - gut - w2) / 2 + (k - 2) * 26, 8, Math.max(8, A.w - gut - w2 - 8));
    y ??= A.y + clamp((A.h - hh) / 2 + (k - 2) * 22, 8, Math.max(8, A.h - hh - 8));
    const win = { id, title, icon, x, y, w: w2, h: hh, min, state: "normal", from, onClose };
    const name = h("span.win-t", {}, title);
    const btn = (n, l, f2) => h("button.win-b." + n, { type: "button", ariaLabel: `${l} ${title}`, title: l, onClick: (e) => {
      e.stopPropagation();
      f2();
    } }, line(n));
    const bar = h("header.win-bar", { onPointerdown: (e) => this.dragWin(win, e), onDblclick: (e) => {
      if (!e.target.closest("button") && resizable) this.toggleMax(win);
    }, onContextmenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.menu?.(e, this.winMenu(win, resizable));
    } }, h("span.win-i", {}, appIcon(icon, 18)), name, h("span.win-bs", {}, btn("min", "Minimise", () => this.minimise(win)), resizable && btn("max", "Maximise", () => this.toggleMax(win)), btn("close", "Close", () => this.close(win))));
    const el = h("section.win", { role: "dialog", ariaLabel: title, tabIndex: -1, onPointerdown: () => this.focus(win, false) }, bar, h("div.win-body", {}, body), resizable && EDGES.map((d) => h("i.rz." + d, { onPointerdown: (e) => this.resize(win, d, e) })));
    Object.assign(win, { el, bar, name, setTitle: (t) => {
      win.title = t;
      name.textContent = t;
      el.setAttribute("aria-label", t);
      this.onChange();
    } });
    this.layer.append(el);
    this.wins.push(win);
    this.place(win);
    if (max || small()) {
      win.back = { x, y, w: w2, h: hh };
      this.setState(win, "max");
    }
    this.focus(win);
    play("open");
    const r = el.getBoundingClientRect();
    const f = from?.getBoundingClientRect?.();
    const ox = f ? f.left + f.width / 2 - r.left : r.width / 2, oy = f ? f.top + f.height / 2 - r.top : r.height / 2;
    el.style.transformOrigin = `${ox}px ${oy}px`;
    anim(el, [{ opacity: 0, transform: `scale(${f ? 0.35 : 0.93})` }, { opacity: 1, offset: 0.55 }, { opacity: 1, transform: "none" }], { duration: f ? 280 : 190 }).then(() => {
      el.style.transformOrigin = "";
    });
    this.onChange();
    return win;
  }
  place(w2) {
    Object.assign(w2.el.style, { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" });
  }
  glide(w2, to) {
    const { el } = w2;
    const a = { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" };
    Object.assign(w2, to);
    this.place(w2);
    const b = { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" };
    el.classList.add("moving");
    return anim(el, [a, b], { duration: 210 }).then(() => {
      el.classList.remove("moving");
      this.onChange();
    });
  }
  rect(state) {
    const A = this.area();
    if (state === "max") return { x: A.x, y: A.y, w: A.w, h: A.h };
    const hw = Math.floor(A.w / 2), hh = Math.floor(A.h / 2);
    const L = { left: [0, 0, hw, A.h], right: [hw, 0, A.w - hw, A.h], tl: [0, 0, hw, hh], tr: [hw, 0, A.w - hw, hh], bl: [0, hh, hw, A.h - hh], br: [hw, hh, A.w - hw, A.h - hh] }[state];
    return { x: A.x + L[0], y: A.y + L[1], w: L[2], h: L[3] };
  }
  setState(w2, state, animate = false) {
    if (w2.state === "normal" && state !== "normal") w2.back = { x: w2.x, y: w2.y, w: w2.w, h: w2.h };
    w2.state = state;
    w2.el.dataset.state = state;
    const b = w2.el.querySelector(".win-b.max");
    if (b) b.replaceChildren(line(state === "max" ? "restore" : "max"));
    const to = state === "normal" ? this.fit(w2.back) : this.rect(state);
    if (animate) return this.glide(w2, to);
    Object.assign(w2, to);
    this.place(w2);
    this.onChange();
    return Promise.resolve();
  }
  fit(r) {
    const A = this.area();
    const w2 = Math.min(r.w, A.w), hh = Math.min(r.h, A.h);
    return { w: w2, h: hh, x: clamp(r.x, A.x, A.x + Math.max(0, A.w - w2)), y: clamp(r.y, A.y, A.y + Math.max(0, A.h - hh)) };
  }
  toggleMax(w2) {
    if (small()) return;
    play("tick");
    this.setState(w2, w2.state === "max" ? "normal" : "max", true);
  }
  snap(w2, state) {
    play("tick");
    this.setState(w2, state, true);
  }
  dragWin(w2, e) {
    if (e.target.closest("button") || small()) return;
    const A = this.area();
    let x0 = w2.x, y0 = w2.y, zone = null;
    const gx = e.clientX - A.ox;
    drag(e, { threshold: 4, cursor: "default", start: () => {
      w2.el.classList.add("dragging");
      if (w2.state !== "normal") {
        const b = w2.back;
        const f = (gx - w2.x) / w2.w;
        x0 = gx - b.w * f;
        y0 = w2.y;
        this.setState(w2, "normal");
        w2.x = x0;
        w2.y = y0;
        this.place(w2);
      }
    }, move: (dx, dy, ev) => {
      w2.x = clamp(x0 + dx, A.x - w2.w + 90, A.x + A.w - 90);
      w2.y = clamp(y0 + dy, A.y, A.y + A.h - 36);
      w2.el.style.left = w2.x + "px";
      w2.el.style.top = w2.y + "px";
      const px = ev.clientX - A.ox - A.x, py = ev.clientY - A.oy - A.y;
      const l = px < 18, r = px > A.w - 18, t = py < 8, c = 90;
      const z = l ? py < c ? "tl" : py > A.h - c ? "bl" : "left" : r ? py < c ? "tr" : py > A.h - c ? "br" : "right" : t ? "max" : null;
      if (z !== zone) {
        zone = z;
        this.showGhost(z, w2);
      }
    }, end: () => {
      w2.el.classList.remove("dragging");
      this.showGhost(null);
      if (zone) this.snap(w2, zone);
      else this.onChange();
    } });
  }
  showGhost(z, w2) {
    const g = this.ghost;
    if (!z) {
      g.classList.remove("on");
      return;
    }
    const r = this.rect(z);
    if (!g.classList.contains("on") && w2) {
      g.style.transition = "none";
      Object.assign(g.style, { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" });
      g.offsetWidth;
      g.style.transition = "";
    }
    g.classList.add("on");
    Object.assign(g.style, { left: r.x + 8 + "px", top: r.y + 8 + "px", width: r.w - 16 + "px", height: r.h - 16 + "px", zIndex: this.z });
  }
  resize(w2, d, e) {
    e.stopPropagation();
    if (small()) return;
    this.focus(w2);
    const A = this.area();
    const o = { x: w2.x, y: w2.y, w: w2.w, h: w2.h }, [mw, mh] = w2.min;
    drag(e, { threshold: 1, cursor: getComputedStyle(e.target).cursor, start: () => {
      w2.el.classList.add("dragging");
      w2.state = "normal";
      w2.el.dataset.state = "normal";
    }, move: (dx, dy) => {
      let { x, y, w: ww, h: hh } = o;
      if (d.includes("e")) ww = clamp(o.w + dx, mw, A.x + A.w - o.x);
      if (d.includes("s")) hh = clamp(o.h + dy, mh, A.y + A.h - o.y);
      if (d.includes("w")) {
        ww = clamp(o.w - dx, mw, o.x + o.w - A.x);
        x = o.x + o.w - ww;
      }
      if (d.includes("n")) {
        hh = clamp(o.h - dy, mh, o.y + o.h - A.y);
        y = o.y + o.h - hh;
      }
      Object.assign(w2, { x, y, w: ww, h: hh });
      this.place(w2);
    }, end: () => {
      w2.el.classList.remove("dragging");
      this.onChange();
    } });
  }
  focus(w2, take = true) {
    if (!w2) {
      this.active = null;
      for (const x of this.wins) x.el.classList.remove("on");
      this.onChange();
      return;
    }
    if (this.active !== w2) {
      this.active = w2;
      w2.el.style.zIndex = ++this.z;
      for (const x of this.wins) x.el.classList.toggle("on", x === w2);
      this.onChange();
    }
    if (take && !w2.el.contains(document.activeElement)) {
      const t = w2.el.querySelector("[data-focus]");
      (t ?? w2.el).focus({ preventScroll: true });
    }
  }
  minimise(w2) {
    if (w2.hidden) return;
    w2.hidden = true;
    const t = this.slot?.(w2.id)?.getBoundingClientRect();
    const r = w2.el.getBoundingClientRect();
    play("close");
    const k = t ? `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, 0.06)` : "translateY(60px) scale(.8)";
    anim(w2.el, [{ transform: "none", opacity: 1 }, { transform: k, opacity: 0.1 }], { duration: 260, easing: "cubic-bezier(.5,0,.75,.2)" }).then(() => {
      if (w2.hidden) w2.el.style.display = "none";
    });
    if (this.active === w2) {
      const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
      this.active = null;
      this.focus(n ?? null);
    }
    this.onChange();
  }
  restore(w2) {
    if (w2.hidden) {
      w2.hidden = false;
      w2.el.style.display = "";
      const t = this.slot?.(w2.id)?.getBoundingClientRect();
      const r = w2.el.getBoundingClientRect();
      play("open");
      if (t) anim(w2.el, [{ transform: `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, .06)`, opacity: 0.1 }, { transform: "none", opacity: 1 }], { duration: 260 });
    }
    this.focus(w2);
  }
  toggle(w2) {
    if (w2.hidden) this.restore(w2);
    else if (this.active === w2) this.minimise(w2);
    else this.focus(w2);
  }
  close(w2) {
    if (w2.closing) return;
    if (w2.onClose?.() === false) return;
    w2.closing = true;
    play("close");
    this.wins = this.wins.filter((x) => x !== w2);
    if (this.active === w2) {
      this.active = null;
      const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
      if (n) this.focus(n);
    }
    this.onChange();
    w2.el.style.pointerEvents = "none";
    anim(w2.el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.92)" }], { duration: 140, easing: "ease-in" }).then(() => w2.el.remove());
  }
  winMenu(w2, rz) {
    return [{ label: w2.state === "max" ? "Restore" : "Maximise", off: !rz, run: () => this.toggleMax(w2) }, { label: "Minimise", run: () => this.minimise(w2) }, null, { label: "Snap left", off: !rz, run: () => this.snap(w2, "left") }, { label: "Snap right", off: !rz, run: () => this.snap(w2, "right") }, null, { label: "Close", run: () => this.close(w2) }];
  }
  reflow() {
    for (const w2 of this.wins) {
      if (small() && w2.state === "normal") {
        this.setState(w2, "max");
        continue;
      }
      if (w2.state !== "normal") Object.assign(w2, this.rect(w2.state));
      else Object.assign(w2, this.fit(w2));
      this.place(w2);
    }
  }
  destroy() {
    this.ro.disconnect();
    for (const w2 of this.wins) w2.onClose?.(true);
    this.wins = [];
  }
};

// src/ui/desktop.js
function wallpaper(skin) {
  const W2 = 1600, H2 = 900;
  const dark = skin === "linux";
  const g = dark ? [["#0d1a1c", "#12302f"], ["#123230", "#0f2a2c"], ["#134240", "#0e2c2f"], ["#0f3438", "#0b2126"], ["#0c262c", "#091a1f"], ["#08181c", "#061114"]] : [["#cfe6ea", "#a9d2dc"], ["#9bcad6", "#7ab6c8"], ["#6daebf", "#4f96ad"], ["#4289a1", "#2f7490"], ["#2a6781", "#1d5470"], ["#1a4a64", "#123a52"]];
  const svg2 = s("svg", { viewBox: `0 0 ${W2} ${H2}`, preserveAspectRatio: "xMidYMid slice", class: "wall", "aria-hidden": "true" });
  const defs = s("defs");
  svg2.append(defs);
  const grad = (id, a, b) => defs.append(s("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": a }), s("stop", { offset: 1, "stop-color": b })));
  grad("w0", ...dark ? ["#0a1417", "#103033"] : ["#eaf4f2", "#c9e2e6"]);
  svg2.append(s("rect", { width: W2, height: H2, fill: "url(#w0)" }));
  svg2.append(s("circle", { cx: 1180, cy: 230, r: 86, fill: dark ? "#e9f7ef" : "#fff7dd", opacity: dark ? 0.1 : 0.95 }));
  g.forEach(([a, b], i) => {
    grad("r" + i, a, b);
    const y = 330 + i * 88;
    let d = `M0 ${H2}V${y}`;
    for (let x = 0; x <= W2; x += 40) d += `L${x} ${(y + Math.sin(x / (230 - i * 14) + i * 1.9) * (34 - i * 2) + Math.sin(x / 97 + i * 2.7) * 9).toFixed(1)}`;
    svg2.append(s("path", { d: d + `V${H2}Z`, fill: `url(#r${i})` }));
  });
  return svg2;
}
var Desktop = class {
  constructor(root2, { skin, apps, machine, onReset }) {
    Object.assign(this, { root: root2, skin, apps, machine, onReset });
    this.dead = false;
    root2.className = "desk " + skin;
    clear(root2);
    this.layer = h("div.wins");
    this.icons = h("div.desk-icons");
    this.notes = h("div.notes", { role: "status", ariaLive: "polite" });
    this.bar = h("div.bar", { role: "toolbar", ariaLabel: skin === "linux" ? "Dock" : "Taskbar" });
    this.launcher = null;
    root2.append(wallpaper(skin), this.icons, this.layer, this.bar, this.notes);
    if (skin === "linux") {
      this.top = h("div.topbar", {}, h("button.top-b", { type: "button", onClick: (e) => this.toggleLauncher(e) }, "Applications"), this.clock = h("span.top-clock"), this.tray());
      root2.append(this.top);
    }
    this.wm = new WM(this.layer, { insets: () => skin === "linux" ? { t: 30, r: 0, b: small() ? 58 : 0, l: 0 } : { t: 0, r: 0, b: 48, l: 0 }, onChange: () => this.sync(), menu: (e, m) => this.menu(e, m) });
    this.wm.slot = (id) => this.slots?.[id];
    root2.addEventListener("pointerdown", this.down = (e) => {
      if (this.pop && !this.pop.contains(e.target)) this.closeMenu();
      if (this.launcher && !this.launcher.contains(e.target) && !e.target.closest(".start,.top-b")) this.toggleLauncher();
      if (e.target.closest(".wall,.desk-icons,.wins") && !e.target.closest(".win,.dicon")) {
        this.wm.focus(null);
        this.select(null);
      }
    });
    root2.addEventListener("contextmenu", this.ctx = (e) => {
      if (e.target.closest(".win,input,textarea")) return;
      e.preventDefault();
      this.menu(e, [{ label: "Arrange icons", run: () => this.arrange() }, { label: "Minimise all windows", run: () => this.showDesk() }, null, ...this.apps.slice(0, 5).map((a) => ({ label: "Open " + APPS[a].title, run: () => this.open(a) })), null, { label: "Reset this lab", run: () => this.onReset?.() }]);
    });
    this.buildIcons();
    this.buildBar();
    this.tick();
    this.timer = setInterval(() => this.tick(), 1e3);
  }
  // ---- icons ----
  buildIcons() {
    this.iconEls = this.apps.map((id) => {
      const a = APPS[id];
      const el = h("button.dicon", { type: "button", title: a.title, onDblclick: () => this.open(id, null, el), onClick: (e) => {
        if (e.detail === 0 || e.pointerType === "touch" || matchMedia("(pointer: coarse)").matches) this.open(id, null, el);
        else this.select(el);
      }, onPointerdown: (e) => this.dragIcon(el, e) }, appIcon(a.icon ?? id, 46), h("span", {}, a.title));
      this.icons.append(el);
      return el;
    });
    this.arrange(false);
  }
  arrange(go2 = true) {
    const H2 = this.root.clientHeight || 600;
    const rows = Math.max(1, Math.floor((H2 - (this.skin === "linux" ? 130 : 80)) / 92));
    this.iconEls.forEach((el, i) => {
      const x = 14 + Math.floor(i / rows) * 92, y = (this.skin === "linux" ? 44 : 14) + i % rows * 92;
      if (go2) anim(el, [{ left: el.style.left, top: el.style.top }, { left: x + "px", top: y + "px" }], { duration: 240 });
      el.style.left = x + "px";
      el.style.top = y + "px";
    });
  }
  select(el) {
    for (const x of this.iconEls) x.classList.toggle("sel", x === el);
  }
  dragIcon(el, e) {
    this.select(el);
    const x0 = parseFloat(el.style.left), y0 = parseFloat(el.style.top);
    drag(e, { threshold: 6, start: () => el.classList.add("dragging"), move: (dx, dy) => {
      el.style.left = clamp(x0 + dx, 4, this.root.clientWidth - 88) + "px";
      el.style.top = clamp(y0 + dy, 4, this.root.clientHeight - 130) + "px";
    }, end: () => el.classList.remove("dragging") });
  }
  // ---- bar ----
  tray() {
    const snd = h("button.tray-b", { type: "button", ariaLabel: "Sound", title: "Sound", onClick: () => {
      setSound(!soundOn());
      snd.replaceChildren(line(soundOn() ? "sound" : "mute", 16));
      dispatchEvent(new Event("ss-sound"));
    } }, line(soundOn() ? "sound" : "mute", 16));
    return h("span.tray", {}, h("span.tray-i", { title: "Simulated network: connected" }, line("wifi", 16)), snd);
  }
  buildBar() {
    this.slots = {};
    const mk = (id) => {
      const a = APPS[id];
      const b = h("button.task", { type: "button", ariaLabel: a.title, onClick: () => {
        const w2 = this.wm.wins.filter((x) => x.app === id);
        if (!w2.length) this.open(id, null, b);
        else if (w2.length === 1) this.wm.toggle(w2[0]);
        else {
          const i = w2.indexOf(this.wm.active);
          this.wm.restore(w2[(i + 1) % w2.length]);
        }
      }, onContextmenu: (e) => {
        e.preventDefault();
        e.stopPropagation();
        const w2 = this.wm.wins.filter((x) => x.app === id);
        this.menu(e, [{ label: w2.length ? "New window" : "Open", off: a.single && w2.length > 0, run: () => this.open(id, null, b) }, { label: "Close all windows", off: !w2.length, run: () => w2.forEach((x) => this.wm.close(x)) }]);
      } }, appIcon(a.icon ?? id, 32), h("i.dot"), h("span.tip", {}, a.title));
      this.slots[id] = b;
      return b;
    };
    this.tasks = h("div.tasks", {}, this.apps.map(mk));
    if (this.skin === "linux") {
      this.bar.append(this.tasks);
      return;
    }
    this.startB = h("button.start", { type: "button", ariaLabel: "Start menu", onClick: (e) => this.toggleLauncher(e) }, line("grid", 20));
    this.tasks.prepend(this.startB);
    this.clock = h("button.clock", { type: "button", tabIndex: -1 });
    this.bar.append(this.tasks, h("div.right", {}, this.tray(), this.clock, h("button.peek", { type: "button", ariaLabel: "Show desktop", title: "Show desktop", onClick: () => this.showDesk() })));
  }
  showDesk() {
    const vis = this.wm.wins.filter((w2) => !w2.hidden);
    if (vis.length) {
      this.stash = vis;
      vis.forEach((w2) => this.wm.minimise(w2));
    } else (this.stash ?? []).filter((w2) => this.wm.wins.includes(w2)).forEach((w2) => this.wm.restore(w2));
  }
  sync() {
    for (const [id, b] of Object.entries(this.slots ?? {})) {
      const w2 = this.wm.wins.filter((x) => x.app === id);
      b.classList.toggle("run", w2.length > 0);
      b.classList.toggle("on", w2.includes(this.wm.active));
    }
    this.root.classList.toggle("has-max", this.wm.wins.some((w2) => w2.state === "max" && !w2.hidden));
  }
  tick() {
    const t = this.machine.now();
    if (this.skin === "linux") this.clock.textContent = strftime("%a %e %b  %H:%M", t);
    else clear(this.clock).append(h("b", {}, strftime("%H:%M", t)), h("span", {}, strftime("%d/%m/%Y", t)));
  }
  toggleLauncher(e) {
    if (this.launcher) {
      const l = this.launcher;
      this.launcher = null;
      this.startB?.classList.remove("on");
      anim(l, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${this.skin === "linux" ? -10 : 16}px)` }], { duration: 120, easing: "ease-in" }).then(() => l.remove());
      return;
    }
    const list2 = h("div.l-grid");
    const show = (q) => {
      clear(list2).append(...this.apps.filter((a) => (APPS[a].title + (APPS[a].desc ?? "")).toLowerCase().includes(q)).map((id) => {
        const b = h("button.l-app", { type: "button", onClick: () => {
          this.toggleLauncher();
          this.open(id, null, b);
        } }, appIcon(APPS[id].icon ?? id, 40), h("span", {}, APPS[id].title));
        return b;
      }));
      if (!list2.children.length) list2.append(h("p.dim", {}, "Nothing found"));
    };
    const inp = h("input.l-search", { type: "search", placeholder: "Search apps", ariaLabel: "Search apps", onInput: () => show(inp.value.trim().toLowerCase()), onKeydown: (ev) => {
      if (ev.key === "Enter") list2.querySelector("button")?.click();
      if (ev.key === "Escape") this.toggleLauncher();
    } });
    show("");
    this.launcher = h("div.launcher", { role: "menu" }, inp, h("div.l-h", {}, "Apps in this lab"), list2, h("div.l-foot", {}, h("span.avatar", {}, (this.machine.userLabel ?? "L")[0].toUpperCase()), h("span", {}, this.machine.userLabel ?? "learner"), h("button.l-pow", { type: "button", title: "Reset this lab", ariaLabel: "Reset this lab", onClick: () => {
      this.toggleLauncher();
      this.onReset?.();
    } }, line("power", 18))));
    this.root.append(this.launcher);
    this.startB?.classList.add("on");
    anim(this.launcher, [{ opacity: 0, transform: `translateY(${this.skin === "linux" ? -14 : 26}px)` }, { opacity: 1, transform: "none" }], { duration: 220 });
    inp.focus({ preventScroll: true });
    play("tick");
  }
  // ---- menus and notifications ----
  menu(e, items) {
    this.closeMenu();
    const m = h("div.ctx", { role: "menu" }, items.map((i) => i ? h("button.ctx-i", { type: "button", role: "menuitem", disabled: !!i.off, class: i.danger ? "danger" : "", onClick: () => {
      this.closeMenu();
      i.run();
    } }, i.label) : h("hr")));
    this.root.append(m);
    const r = this.root.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    m.style.left = Math.min(x, r.width - m.offsetWidth - 6) + "px";
    m.style.top = Math.max(4, Math.min(y, r.height - m.offsetHeight - 6)) + "px";
    anim(m, [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 110 });
    this.pop = m;
    m.addEventListener("keydown", (k) => {
      const b = [...m.querySelectorAll("button:not(:disabled)")], i = b.indexOf(document.activeElement);
      if (k.key === "ArrowDown") b[(i + 1) % b.length].focus();
      else if (k.key === "ArrowUp") b[(i - 1 + b.length) % b.length].focus();
      else if (k.key === "Escape") this.closeMenu();
      else return;
      k.preventDefault();
    });
    m.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  closeMenu() {
    this.pop?.remove();
    this.pop = null;
  }
  notify(title, body, { action, icon, ms = 6500, kind: kind2 = "", tag } = {}) {
    if (this.dead) return;
    const n = h("div.note", { class: kind2 }, icon ? appIcon(icon, 30) : line(kind2 === "bad" ? "stop" : kind2 === "rabbit" ? "rabbit" : "bulb", 24), h("div", {}, tag && h("small.note-t", {}, tag), h("b", {}, title), body && h("p", {}, body), action && h("button.note-a", { type: "button", onClick: () => {
      action.run();
      out();
    } }, action.label)), h("button.note-x", { type: "button", ariaLabel: "Dismiss", onClick: () => out() }, line("close", 14)));
    let t;
    const out = () => {
      clearTimeout(t);
      anim(n, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(40px)" }], { duration: 160 }).then(() => n.remove());
    };
    this.notes.append(n);
    while (this.notes.children.length > (small() ? 1 : 3)) this.notes.firstChild.remove();
    anim(n, [{ opacity: 0, transform: "translateX(60px)" }, { opacity: 1, transform: "none" }], { duration: 260 });
    t = setTimeout(out, ms);
  }
  // ---- apps ----
  nameOf(id) {
    return APPS[id]?.title ?? id;
  }
  open(id, args2, from) {
    const a = APPS[id];
    if (!a || this.dead) return null;
    if (a.before && !args2?.allowed && a.before(this, () => this.open(id, { ...args2, allowed: true }, from)) === false) return null;
    const ex = a.single !== false && this.wm.wins.find((w2) => w2.app === id);
    if (ex) {
      this.wm.restore(ex);
      if (args2) ex.inst?.open?.(args2);
      return ex;
    }
    let win = null;
    const body = h("div.app.app-" + id);
    const inst = a.create(body, { ...this.ctx0, desk: this, machine: this.machine, args: args2, setTitle: (t) => win?.setTitle(t), close: () => win && this.wm.close(win) }) ?? {};
    win = this.wm.open({ id, title: a.title, icon: a.icon ?? id, w: a.w ?? 760, h: a.h ?? 500, min: a.min, body, from: from ?? this.slots?.[id], max: a.max, onClose: (force) => {
      if (!force && inst.canClose && inst.canClose() === false) return false;
      inst.close?.();
    } });
    win.app = id;
    win.inst = inst;
    if (inst.title) win.setTitle(inst.title);
    inst.mounted?.(win);
    this.sync();
    this.ctx0?.state?.note("app", id);
    return win;
  }
  ask({ title, body, value, ok = "OK", cancel = "Cancel", danger, icon, run, no }) {
    const back = h("div.dlg-b");
    const i = value !== void 0 && h("input.dlg-i", { value, spellcheck: false, ariaLabel: title });
    const out = (f) => {
      if (back.gone) return;
      back.gone = true;
      anim(back, [{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).then(() => back.remove());
      f?.(i ? i.value.trim() : void 0);
    };
    const d = h("form.dlg", { role: "alertdialog", ariaLabel: title, onSubmit: (e) => {
      e.preventDefault();
      out(run);
    }, onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Escape") out(no);
    } }, h("div.dlg-m", {}, icon && appIcon(icon, 38), h("div", {}, h("b", {}, title), body && h("div.dlg-t", {}, body), i)), h("div.dlg-f", {}, cancel && h("button.btn.sm", { type: "button", onClick: () => out(no) }, cancel), h("button.btn.sm", { type: "submit", class: danger ? "warnb" : "pri" }, ok)));
    back.append(d);
    this.root.append(back);
    anim(back, [{ opacity: 0 }, { opacity: 1 }], { duration: 110 });
    anim(d, [{ transform: "translateY(10px) scale(.96)" }, { transform: "none" }], { duration: 170 });
    (i || d.querySelector("[type=submit]")).focus();
    i && i.select();
    return back;
  }
  stop(p) {
    play("bad");
    this.ctx0?.state?.note("egg", "stop");
    const n = h("i", {}, "0%");
    const v = h("div.stopscr", { role: "alert" }, h("div", {}, h("b", {}, "This computer has stopped."), h("p", {}, `You ended ${p.name}, and the system cannot run without it.`), h("p", {}, "Every program that was open is gone. This is why Task Manager warns you."), h("p.dim", {}, "Restarting: ", n), h("code", {}, `STOP CRITICAL_PROCESS_DIED  ${p.name}  pid ${p.pid}`)));
    this.root.append(v);
    let k = 0;
    const t = setInterval(() => {
      k = Math.min(100, k + 4 + Math.random() * 9);
      n.textContent = Math.floor(k) + "%";
      if (k >= 100) {
        clearInterval(t);
        setTimeout(() => this.onReboot?.(), 350);
      }
    }, 170);
  }
  destroy() {
    this.dead = true;
    clearInterval(this.timer);
    this.wm.destroy();
    clear(this.root);
    this.root.removeEventListener("pointerdown", this.down);
    this.root.removeEventListener("contextmenu", this.ctx);
  }
};

// src/ui/celebrate.js
var COL = ["#34e27a", "#4fc3f7", "#ffc14d", "#ff86b0", "#b79bff", "#ffffff"];
var GLYPH = [">_", "{ }", "$", "#", "01", "&&", "|", "~"];
var cv = null;
var cx = null;
var P = [];
var raf = 0;
var last = 0;
var W = 0;
var H = 0;
var R2 = (a, b) => a + Math.random() * (b - a);
function burst(x, y, n, dir, spread, pow) {
  for (let i = 0; i < n; i++) {
    const a = dir + R2(-spread, spread), v = pow * R2(0.45, 1);
    const k = Math.random();
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R2(0, 6.28), vr: R2(-9, 9), s: R2(6, 12), c: COL[Math.floor(Math.random() * COL.length)], k: k < 0.6 ? 0 : k < 0.8 ? 1 : 2, g: GLYPH[Math.floor(Math.random() * GLYPH.length)], t: 0, life: R2(1.5, 2.6) });
  }
}
function size() {
  const d = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1e3 || 0.016);
  last = now;
  cx.clearRect(0, 0, W, H);
  for (const p of P) {
    p.t += dt;
    p.vy += 980 * dt;
    const drag2 = 1 - 1.5 * dt;
    p.vx *= drag2;
    p.vy *= drag2;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += p.vr * dt;
    const a = Math.min(1, (p.life - p.t) * 2.2);
    if (a <= 0) continue;
    cx.save();
    cx.globalAlpha = a;
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    cx.fillStyle = p.c;
    if (p.k === 0) cx.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6 * Math.abs(Math.cos(p.t * 7 + p.s)) + 1);
    else if (p.k === 1) {
      cx.beginPath();
      cx.arc(0, 0, p.s * 0.36, 0, 6.3);
      cx.fill();
    } else {
      cx.rotate(-p.r * 0.75);
      cx.font = `700 ${p.s * 1.7}px "JetBrains Mono",monospace`;
      cx.fillText(p.g, -p.s, p.s * 0.5);
    }
    cx.restore();
  }
  P = P.filter((p) => p.t < p.life && p.y < H + 60);
  if (P.length) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    cv.remove();
    cv = null;
    removeEventListener("resize", size);
  }
}
var WORDS = ["Correct!", "Nice work!", "That is it!", "Got it!", "Well done!", "Exactly!"];
var w = 0;
var late = [];
function calmDown() {
  late.forEach(clearTimeout);
  late = [];
  P = [];
  document.querySelector(".cheer")?.remove();
}
function celebrate(big = false, sub = "") {
  if (!calm()) {
    if (!cv) {
      cv = h("canvas.party", { ariaHidden: "true" });
      document.body.append(cv);
      cx = cv.getContext("2d");
      size();
      addEventListener("resize", size);
    }
    const f = Math.max(0.75, Math.min(1.35, Math.hypot(innerWidth, innerHeight) / 1300));
    const go2 = (n) => {
      if (!cv) return;
      burst(-10, H * 0.92, n, -1.05, 0.38, 1500 * f);
      burst(W + 10, H * 0.92, n, -2.09, 0.38, 1500 * f);
      burst(W / 2, H * 0.42, n * 0.6, -1.57, 3.14, 620 * f);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    go2(big ? 90 : 48);
    if (big) for (const t of [450, 950]) late.push(setTimeout(() => {
      if (!cv) {
        cv = h("canvas.party", { ariaHidden: "true" });
        document.body.append(cv);
        cx = cv.getContext("2d");
        size();
        addEventListener("resize", size);
      }
      go2(70);
    }, t));
  }
  document.querySelector(".cheer")?.remove();
  const m = h("div.cheer", { class: big ? "big" : "", ariaHidden: "true" }, h("b", {}, big ? "Lab complete!" : WORDS[w++ % WORDS.length]), sub && h("span", {}, sub));
  document.body.append(m);
  const T3 = big ? 2600 : 1150;
  anim(m, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.08)", offset: 0.16 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.26 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translate(-50%,-62%) scale(.96)" }], { duration: T3, easing: "ease-out" }).then(() => calm() ? setTimeout(() => m.remove(), 900) : m.remove());
}

// src/gen/index.json
var gen_default = [{ id: "01-how-computers-work", number: 1, title: "How computers work", tagline: "Build a PC, step through its processor, and see exactly what happens when a program runs.", summary: "Every attack and every defence happens somewhere in this machine. This module takes it apart until nothing inside is a mystery.", rabbits: [{ id: "rick" }, { id: "freeram" }], labs: [{ id: "01-build-and-boot", title: "Build and boot a PC", summary: "Fit every part by hand, then follow the machine from the power button to the login screen.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "cpu" }, { id: "ram" }, { id: "rest" }, { id: "post" }, { id: "usb" }, { id: "fw" }, { id: "boot" }], desktop: { apps: ["builder"] }, rabbits: [{ id: "overheat" }, { id: "carpark" }] }, { id: "02-bits-and-bytes", title: "Read raw bytes", summary: "Flip bits, read hex, and catch a program pretending to be a PDF.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "s" }, { id: "max" }, { id: "hexq" }, { id: "pdf" }, { id: "fake" }, { id: "flag" }, { id: "le" }], desktop: { apps: ["bits", "hex", "files", "editor"] }, rabbits: [{ id: "fortytwo" }, { id: "bell" }] }, { id: "03-inside-the-cpu", title: "Step through a CPU", summary: "Run a program one tick at a time, fix a bug in it, then make a number overflow.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cycle" }, { id: "sum" }, { id: "bytes" }, { id: "fix" }, { id: "wrap" }, { id: "left" }], desktop: { apps: ["cpu"] }, rabbits: [{ id: "killscreen" }, { id: "hcf" }] }, { id: "04-memory-speed", title: "The race to feed the CPU", summary: "Sort storage by speed, then watch a cache turn slow code into fast code.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 15, checks: [{ id: "sort" }, { id: "row" }, { id: "rowq" }, { id: "col" }, { id: "best" }, { id: "why" }], desktop: { apps: ["cache"] }, rabbits: [{ id: "nanosecond" }, { id: "eons" }] }, { id: "05-memory-and-addresses", title: "Memory, addresses and a famous bug", summary: "Read raw memory, translate an address by hand, and become admin by typing too much.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 25, checks: [{ id: "name" }, { id: "score" }, { id: "page" }, { id: "phys" }, { id: "over" }, { id: "crash" }, { id: "safe" }], desktop: { apps: ["memory", "bits"] }, rabbits: [{ id: "morris" }, { id: "bobby" }] }, { id: "06-processes", title: "Processes and the task manager", summary: "Read a live process list like an analyst, follow who started what, and learn which ones never to touch.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "count" }, { id: "loc" }, { id: "tree" }, { id: "parent" }, { id: "end" }, { id: "start" }, { id: "guard" }], desktop: { apps: ["taskmgr", "files"] }, rabbits: [{ id: "stop" }, { id: "desktop" }] }, { id: "07-threads-and-scheduling", title: "Threads, scheduling and races", summary: "Be the scheduler, spread work over cores, and lose money to a race condition.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "fcfs" }, { id: "wait" }, { id: "rr" }, { id: "q1" }, { id: "bal" }, { id: "lost" }, { id: "lock" }], desktop: { apps: ["sched"] }, rabbits: [{ id: "therac" }, { id: "mars" }, { id: "starved" }] }, { id: "08-system-calls", title: "Watch a program talk to the kernel", summary: "Trace a free weather app, catch it reading saved passwords, and block it.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "on" }, { id: "run" }, { id: "filter" }, { id: "file" }, { id: "ip" }, { id: "block" }], desktop: { apps: ["trace", "weather", "files"] }, rabbits: [{ id: "buddy" }, { id: "hosts" }] }, { id: "09-disks-and-files", title: "Deleted is not gone", summary: "Look under the file system, bring back a deleted file block by block, then destroy it properly.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "efi" }, { id: "del" }, { id: "rec" }, { id: "flag" }, { id: "wipe" }, { id: "no" }], desktop: { apps: ["disk"] }, rabbits: [{ id: "system32" }, { id: "thirtyfive" }] }, { id: "10-the-slow-laptop", title: "Case file: the slow laptop", summary: "Mira's laptop is hot, loud and slow. Use everything you have learned to find out why.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "sort" }, { id: "name" }, { id: "hexd" }, { id: "flag1" }, { id: "stop" }, { id: "su" }, { id: "rm" }, { id: "rep" }], desktop: { apps: ["taskmgr", "files", "hex", "trace"] }, rabbits: [{ id: "pizza" }, { id: "initials" }] }] }, { id: "02-linux-101", number: 2, title: "Linux 101", tagline: "From your first command to finding an intruder in the logs.", summary: "Most of the internet runs on Linux, and most security tools do too. These labs cover the commands you will use every day, and end with a break-in to investigate.", rabbits: [{ id: "sl" }, { id: "cowsay" }, { id: "fortune" }, { id: "cmatrix" }, { id: "sandwich" }, { id: "forkbomb" }, { id: "rmroot" }], labs: [{ id: "01-meet-the-shell", title: "Meet the shell", summary: "Your first commands, how to get help for any command, and the keys that make you fast.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "who" }, { id: "host" }, { id: "up" }, { id: "cal" }, { id: "echo" }, { id: "man" }, { id: "apr" }, { id: "tab" }, { id: "hist" }, { id: "stop" }, { id: "list" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "elevendays" }, { id: "eliza" }] }, { id: "02-finding-your-way", title: "Finding your way around", summary: "One big tree of folders. Learn to move through it, list it properly and spot what is hidden.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "pwd" }, { id: "root" }, { id: "abs" }, { id: "big" }, { id: "rel" }, { id: "dash" }, { id: "home" }, { id: "hid" }, { id: "tree" }, { id: "stack" }, { id: "hier" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "drives" }, { id: "devnull" }] }, { id: "03-files-and-folders", title: "Make, move and remove", summary: "Turn a messy inbox into a tidy case folder, and handle the file names that trip everyone up.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "mk" }, { id: "touch" }, { id: "cp" }, { id: "mv" }, { id: "sp" }, { id: "what" }, { id: "rmd" }, { id: "dash" }, { id: "ln" }, { id: "hard" }, { id: "bak" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "toystory" }, { id: "grass" }] }, { id: "04-reading-files", title: "Read anything", summary: "Peek at huge logs without drowning in them, compare two versions, and read what is hidden in a program.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cat" }, { id: "head" }, { id: "tail" }, { id: "wc" }, { id: "less" }, { id: "follow" }, { id: "diff" }, { id: "hexd" }, { id: "str" }, { id: "tac" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "uselesscat" }, { id: "lessmore" }] }, { id: "05-nano-and-vim", title: "Edit files with nano and vim", summary: "One editor you can use right away, and one that is on every server. Learn to leave both.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "n1" }, { id: "n2" }, { id: "v1" }, { id: "v2" }, { id: "v3" }, { id: "v4" }, { id: "v5" }, { id: "v6" }, { id: "v7" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "vimexit" }, { id: "emacs" }, { id: "edstd" }] }, { id: "06-find-and-grep", title: "Find anything", summary: "Search a whole server by name, size, age and owner, then search inside files with grep.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "name" }, { id: "conf" }, { id: "size" }, { id: "new" }, { id: "own" }, { id: "exec" }, { id: "which" }, { id: "g1" }, { id: "g2" }, { id: "g3" }, { id: "g4" }, { id: "flag" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "waldo" }, { id: "grepname" }] }, { id: "07-pipes-and-redirection", title: "Pipes and redirection", summary: "Join small commands into tools nobody has written yet, and decide where every byte goes.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "out" }, { id: "app" }, { id: "in" }, { id: "err" }, { id: "both" }, { id: "pipe" }, { id: "uniq" }, { id: "tee" }, { id: "and" }, { id: "sub" }, { id: "xargs" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "gardenhose" }, { id: "yesman" }] }, { id: "08-text-tools", title: "Cut, sort, sed and awk", summary: "Turn raw logs and spreadsheets into answers, without opening a spreadsheet.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "cut" }, { id: "awk1" }, { id: "awk2" }, { id: "ip" }, { id: "http" }, { id: "tr" }, { id: "sed1" }, { id: "sed2" }, { id: "col" }, { id: "b64" }, { id: "sum" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "caesar" }, { id: "shattered" }] }, { id: "09-permissions", title: "Users and permissions", summary: "Decide who may read, change and run. Fix five real mistakes, and use root without fear.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "id" }, { id: "calc" }, { id: "x" }, { id: "key" }, { id: "ww" }, { id: "fix" }, { id: "own" }, { id: "shadow" }, { id: "suid" }, { id: "umask" }, { id: "root" }], desktop: { apps: ["terminal", "perms", "files", "guide"] }, rabbits: [{ id: "staple" }, { id: "incident" }, { id: "beast" }] }, { id: "10-processes-and-jobs", title: "Processes, jobs and system health", summary: "See what is running and how full the machine is, stop what should not be, and keep long jobs alive after you leave.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "ps" }, { id: "tree" }, { id: "top" }, { id: "who" }, { id: "kill9" }, { id: "pkill" }, { id: "bg" }, { id: "stop" }, { id: "fg" }, { id: "nohup" }, { id: "nice" }, { id: "df" }, { id: "du" }], desktop: { apps: ["terminal", "taskmgr", "guide"] }, rabbits: [{ id: "firstborn" }, { id: "offandon" }] }, { id: "11-shell-and-scripts", title: "Your shell and your first scripts", summary: "Shape the shell to fit you, then write three small programs that do real work.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "var" }, { id: "env" }, { id: "exp" }, { id: "code" }, { id: "al" }, { id: "s1" }, { id: "s2" }, { id: "s3" }, { id: "safe" }, { id: "path" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "steam" }, { id: "fizz" }] }, { id: "12-archives-packages-network", title: "Archives, packages and the network", summary: "Pack and unpack anything, install software safely, and move data between machines.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "tar" }, { id: "list" }, { id: "untar" }, { id: "gz" }, { id: "apt" }, { id: "ip" }, { id: "ss" }, { id: "dns" }, { id: "curl" }, { id: "wget" }, { id: "ssh" }, { id: "scp" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "tar" }, { id: "teapot" }] }, { id: "13-the-break-in", title: "Case file: the break-in on web01", summary: "Somebody got into the web server last night. Follow the trail, throw them out and write the report.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "ev" }, { id: "in" }, { id: "web" }, { id: "proc" }, { id: "flag" }, { id: "kill" }, { id: "shell" }, { id: "keys" }, { id: "pw" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "files", "editor"] }, rabbits: [{ id: "cuckoo" }, { id: "hackback" }] }] }, { id: "03-linux-administration", number: 3, title: "Linux administration", tagline: "Keep a server running, find out why it stopped, and decide who gets in.", summary: "Defending a server starts with running one. You keep services alive, read what the machine tells you, manage people, disks and networks, harden the system, and then survive a very bad Monday.", rabbits: [{ id: "hollywood" }, { id: "bofh" }, { id: "wall" }], labs: [{ id: "01-services", title: "Services that stay up", summary: "Find out what runs on a server, repair what does not, and write a service of your own.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "st" }, { id: "failed" }, { id: "boot" }, { id: "why" }, { id: "fix" }, { id: "test" }, { id: "enable" }, { id: "stop" }, { id: "mask" }, { id: "unit" }, { id: "run" }, { id: "kill" }, { id: "drop" }], desktop: { apps: ["terminal", "editor", "files", "taskmgr"] }, rabbits: [{ id: "initwar" }, { id: "daemon" }, { id: "chaosmonkey" }] }, { id: "02-schedules", title: "Jobs on a schedule", summary: "Plan work for the middle of the night, move the clock to test it, and find out why a job that works by hand fails in cron.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "read" }, { id: "plan1" }, { id: "plan2" }, { id: "add" }, { id: "mail" }, { id: "path" }, { id: "log" }, { id: "sys" }, { id: "dot" }, { id: "name" }, { id: "once" }, { id: "timer" }, { id: "when" }], desktop: { apps: ["planner", "terminal", "editor", "files"] }, rabbits: [{ id: "friday13" }, { id: "y2038" }, { id: "midnightrush" }, { id: "teatime" }] }, { id: "03-logs", title: "Read what the server tells you", summary: "Follow events across services, find out why the server once restarted, and keep the logs from filling the disk.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "unit" }, { id: "err" }, { id: "start" }, { id: "boot" }, { id: "kern" }, { id: "follow" }, { id: "auth" }, { id: "tag" }, { id: "route" }, { id: "rot" }, { id: "force" }, { id: "size" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "moth" }, { id: "knots" }, { id: "log4shell" }] }, { id: "04-accounts", title: "People and privileges", summary: "A new colleague starts, another one has left, and somebody has far too many rights. Put it in order.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "add" }, { id: "pw" }, { id: "grp" }, { id: "join" }, { id: "zero" }, { id: "lock" }, { id: "hand" }, { id: "del" }, { id: "svc" }, { id: "who" }, { id: "rule" }, { id: "safe" }, { id: "skip" }, { id: "dir" }, { id: "acl" }], desktop: { apps: ["terminal", "perms", "editor", "files"] }, rabbits: [{ id: "nobodyhome" }, { id: "chess" }, { id: "sixdigits" }] }, { id: "05-ssh", title: "SSH, keys and locked doors", summary: "Replace passwords with keys, reach servers that are hidden behind others, and close the doors that attackers try first.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "key" }, { id: "copy" }, { id: "agent" }, { id: "mitm" }, { id: "conf" }, { id: "jump" }, { id: "tun" }, { id: "perm" }, { id: "eff" }, { id: "nopw" }, { id: "root" }, { id: "prove" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "port22" }, { id: "bishop" }, { id: "halfsecond" }] }, { id: "06-packages", title: "Packages, updates and trust", summary: "Repair a broken package source, update a server without surprises, and find a program that somebody has secretly replaced.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "bad" }, { id: "upd" }, { id: "count" }, { id: "sec" }, { id: "hold" }, { id: "up" }, { id: "boot" }, { id: "own" }, { id: "ver" }, { id: "inst" }, { id: "dbg" }, { id: "fix" }, { id: "purge" }, { id: "auto" }, { id: "daily" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "leftpad" }, { id: "supercow" }, { id: "debian" }] }, { id: "07-disks", title: "Disks that grow", summary: "Make a full file system larger while people are using it, add new ones, and learn what LVM, inodes and swap are for.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "full" }, { id: "vg" }, { id: "new" }, { id: "pv" }, { id: "ext" }, { id: "grow" }, { id: "cam" }, { id: "mount" }, { id: "tab" }, { id: "ino" }, { id: "tiny" }, { id: "swap" }, { id: "busy" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "fiveMB" }, { id: "lostfound" }, { id: "swapstory" }] }, { id: "08-network", title: "Network settings and a firewall", summary: "A server has moved to another room, and now nothing finds it. Repair its network, then decide which doors stay open.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "addr" }, { id: "name" }, { id: "gw" }, { id: "plan" }, { id: "test" }, { id: "eth1" }, { id: "hosts" }, { id: "open" }, { id: "ssh" }, { id: "web" }, { id: "on" }, { id: "only" }, { id: "limit" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "haiku" }, { id: "lockedout" }, { id: "sonar" }] }, { id: "09-boot", title: "Boot, kernel and recovery", summary: "A server does not come up after a restart. Bring it back from emergency mode, then learn to control what the kernel does.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "log" }, { id: "dev" }, { id: "fix" }, { id: "go" }, { id: "nofail" }, { id: "tgt" }, { id: "blame" }, { id: "kern" }, { id: "old" }, { id: "grub" }, { id: "ctl" }, { id: "usb" }, { id: "proof" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "elephants" }, { id: "hobby" }, { id: "tux" }] }, { id: "10-performance", title: "Why is this server so slow?", summary: "Everybody complains, and nobody knows why. Find out whether it is the processor, the memory or the disk, and help without switching anything off.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "cores" }, { id: "trend" }, { id: "cpu" }, { id: "nice" }, { id: "wait" }, { id: "disk" }, { id: "io" }, { id: "idle" }, { id: "mem" }, { id: "oom" }, { id: "limit" }, { id: "hang" }, { id: "free" }, { id: "files" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "shouting" }, { id: "turbo" }, { id: "fivehundred" }] }, { id: "11-hardening", title: "Harden a server", summary: "An auditor gives this server a terrible score. Close what nobody needs, watch what matters, and raise the score above 85.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 55, checks: [{ id: "score" }, { id: "clear" }, { id: "telnet" }, { id: "cups" }, { id: "suid" }, { id: "nosuid" }, { id: "ww" }, { id: "fixww" }, { id: "ssh" }, { id: "banner" }, { id: "pw" }, { id: "audit" }, { id: "caught" }, { id: "f2b" }, { id: "unban" }, { id: "final" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "hunter2" }, { id: "fishtank" }, { id: "mirai" }] }, { id: "12-backups", title: "Backups that really work", summary: "A contract has disappeared, and only the backup can help. Bring it back, then build a backup with history, encryption and a copy outside the house.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "when" }, { id: "back" }, { id: "links" }, { id: "snap" }, { id: "keep" }, { id: "script" }, { id: "cron" }, { id: "pack" }, { id: "list" }, { id: "sum" }, { id: "test" }, { id: "gpg" }, { id: "away" }, { id: "open" }], desktop: { apps: ["terminal", "planner", "editor", "files"] }, rabbits: [{ id: "moontapes" }, { id: "arctic" }, { id: "myspace" }] }, { id: "13-bad-monday", title: "Case file: a very bad Monday", summary: "The website is down, the disk is full, and nobody has seen a backup since August. Repair it, and make sure that it never happens again.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "web" }, { id: "full" }, { id: "big" }, { id: "hold" }, { id: "free" }, { id: "cause" }, { id: "up" }, { id: "rot" }, { id: "part" }, { id: "fs" }, { id: "tab" }, { id: "copy" }, { id: "night" }, { id: "test" }, { id: "patch" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "logview", "planner"] }, rabbits: [{ id: "gitlab" }, { id: "spirit" }, { id: "backupday" }] }] }, { id: "04-windows-101", number: 4, title: "Windows 101", tagline: "Look behind the desktop of the system that most companies run on.", summary: "Most office computers run Windows, so most attacks end there. You learn the system from the inside with PowerShell and the built-in tools, protect a laptop, and find out what happened on it.", rabbits: [{ id: "solitaire" }, { id: "con" }, { id: "clippy" }], labs: [{ id: "01-first-steps", title: "First steps in PowerShell", summary: "Meet the command line of Windows, find commands you have never seen, and let the computer explain them.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 30, checks: [{ id: "who" }, { id: "date" }, { id: "year" }, { id: "tab" }, { id: "ver" }, { id: "find" }, { id: "help" }, { id: "alias" }, { id: "error" }, { id: "var" }, { id: "hist" }, { id: "boot" }], desktop: { apps: ["powershell", "files", "guide"] }, rabbits: [{ id: "monad" }, { id: "midnight95" }, { id: "win9" }] }, { id: "02-files", title: "Files, folders and what they hide", summary: "Move, copy, search and delete with PowerShell, then find out where a download came from and whether it is genuine.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 40, checks: [{ id: "go" }, { id: "hid" }, { id: "mk" }, { id: "cp" }, { id: "ren" }, { id: "tail" }, { id: "find" }, { id: "del" }, { id: "zone" }, { id: "hash" }, { id: "sign" }, { id: "rm" }, { id: "zip" }], desktop: { apps: ["powershell", "files", "editor", "guide"] }, rabbits: [{ id: "iloveyou" }, { id: "easteregg" }, { id: "longpath" }] }, { id: "03-objects", title: "Objects and the pipeline", summary: "Ask precise questions with a few short commands. Filter, sort, count, group and compare anything Windows knows.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "gm" }, { id: "fl" }, { id: "sel" }, { id: "where" }, { id: "sort" }, { id: "group" }, { id: "csv" }, { id: "json" }, { id: "exp" }, { id: "each" }, { id: "diff" }, { id: "calc" }], desktop: { apps: ["powershell", "files", "editor", "guide"] }, rabbits: [{ id: "rubegoldberg" }, { id: "gauss" }, { id: "excelgenes" }] }, { id: "04-processes", title: "Processes and impostors", summary: "See what is running, who started it and from where. One program on this laptop pretends to be part of Windows.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "top" }, { id: "hung" }, { id: "tree" }, { id: "host" }, { id: "imp" }, { id: "path" }, { id: "par" }, { id: "cmdl" }, { id: "sig" }, { id: "who" }, { id: "kill" }, { id: "what" }], desktop: { apps: ["powershell", "psadmin", "taskmgr", "files"] }, rabbits: [{ id: "bluescreen" }, { id: "idleproc" }, { id: "sandworm" }] }, { id: "05-services", title: "Services, the invisible workers", summary: "Repair a service that does not start, stop what nobody needs, and find the one that was installed for the wrong reasons.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "st" }, { id: "denied" }, { id: "rest" }, { id: "broken" }, { id: "why" }, { id: "fix" }, { id: "rec" }, { id: "dep" }, { id: "dis" }, { id: "odd" }, { id: "when" }, { id: "gone" }], desktop: { apps: ["psadmin", "powershell", "services", "eventvwr"] }, rabbits: [{ id: "officespace" }, { id: "printnightmare" }, { id: "stuxnet" }] }, { id: "06-registry", title: "The registry, memory of Windows", summary: "Walk through the database that holds every setting, change one safely, and read the traces that people and programs leave there.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "cd" }, { id: "own" }, { id: "typ" }, { id: "ext" }, { id: "new" }, { id: "no" }, { id: "soft" }, { id: "run" }, { id: "rmrun" }, { id: "mru" }, { id: "rdp" }, { id: "exp" }, { id: "imp" }], desktop: { apps: ["powershell", "psadmin", "regedit", "files"] }, rabbits: [{ id: "regcleaner" }, { id: "killswitch" }, { id: "sixtyfour" }] }, { id: "07-accounts", title: "Users, groups and UAC", summary: "Decide who may use this laptop, and how much each of them may do. Somebody has more rights than they should.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "list" }, { id: "old" }, { id: "rid" }, { id: "adm" }, { id: "tok" }, { id: "priv" }, { id: "new" }, { id: "grp" }, { id: "dis" }, { id: "evil" }, { id: "reset" }, { id: "pol" }, { id: "lock" }], desktop: { apps: ["psadmin", "powershell", "usersapp", "guide"] }, rabbits: [{ id: "solarwinds123" }, { id: "zerocode" }, { id: "wargames" }] }, { id: "08-permissions", title: "NTFS permissions and shares", summary: "Decide who may read, change and share a folder, repair one that nobody can open, and close a hole that would hand over the computer.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "read" }, { id: "who" }, { id: "inh" }, { id: "grp" }, { id: "cut" }, { id: "give" }, { id: "test" }, { id: "deny" }, { id: "own" }, { id: "hidden" }, { id: "eff" }, { id: "share" }, { id: "hole" }, { id: "close" }], desktop: { apps: ["psadmin", "powershell", "files", "usersapp"] }, rabbits: [{ id: "panama" }, { id: "everyonefull" }, { id: "ntldr" }] }] }];

// src/data/eggs.js
var EGGS = {};
var fill = (m) => {
  for (const e of m.rabbits) EGGS[e.id] = { ...e, m: m.id };
  for (const l of m.labs) for (const e of l.rabbits) EGGS[e.id] = { ...e, m: m.id, lab: l.id };
};
for (const m of gen_default) fill(m);
var learnEggs = fill;
var holesOf = (m, lab) => Object.values(EGGS).filter((e) => e.m === m && e.lab === lab);

// src/ui/chrome.js
var full2 = {};
var loadModule = (id) => full2[id] ??= MODULES[id]().then((x) => {
  learnEggs(x.default);
  return x.default;
}, (e) => {
  delete full2[id];
  throw e;
});
var labKey = (l) => `${l.module}/${l.id}`;
var findLab = (m, l) => {
  const M = gen_default.find((x) => x.id === m);
  return M && [M, M.labs.find((x) => x.id === l)];
};
var nextLab = (mod, lab) => mod.labs[mod.labs.indexOf(lab) + 1] ?? gen_default[gen_default.findIndex((m) => m.id === mod.id) + 1]?.labs[0] ?? null;
var parts = (l, r) => {
  const n = Object.keys(r?.done ?? {}).filter((k) => l.checks.some((c) => c.id === k)).length;
  const m = r?.solved ? 1 : n / l.checks.length;
  return { read: !!r?.read, n, mission: m, quiz: !!r?.quiz, pct: Math.floor((r?.read ? 20 : 0) + m * 60 + (r?.quiz ? 20 : 0)), full: !!(r?.read && m === 1 && r?.quiz) };
};
var svg = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>' };
function themeButton() {
  const g = () => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${document.documentElement.dataset.theme === "light" ? svg.sun : svg.moon}</svg>`;
  const b = h("button.ib", { type: "button", ariaLabel: "Switch between dark and light", title: "Dark or light", html: g(), onClick: () => {
    const n = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = n;
    try {
      localStorage.setItem("ss-theme", n);
    } catch {
    }
    b.innerHTML = g();
  } });
  return b;
}
function soundButton() {
  const b = h("button.ib", { type: "button", ariaLabel: "Sound", title: "Sound on or off", onClick: () => {
    setSound(!soundOn());
    dispatchEvent(new Event("ss-sound"));
  } });
  const d = () => b.replaceChildren(line(soundOn() ? "sound" : "mute", 18));
  d();
  addEventListener("ss-sound", d);
  return b;
}
var brand = (href = "https://shellschool.net/") => h("a.brand", { href }, h("span.glyph", {}, ">_"), h("span.bt", {}, "Shell", h("span.school", {}, "School")));

// src/ui/labview.js
function machineFor(d) {
  const m = kitMachine(d) ?? baseMachine(d);
  kitSetup(m, d);
  return m;
}
function baseMachine(d) {
  if (d.machine === "ws") {
    const m = buildWS(d.world);
    if (m.vfs.exists(m.home + "/Downloads")) m.hexDir = m.home + "/Downloads";
    if (d.world?.infected) m.hexDir = m.home + "/AppData/Roaming/Updater";
    return m;
  }
  const w2 = linuxFor(d);
  const user = d.user ?? "learner", home = w2.users[user].home;
  return { skin: "linux", ...w2, user, home, userLabel: user, start: d.start, history: [...d.history ?? []], assoc: {}, places: [["Home", home], ["Documents", home + "/Documents"], ["Downloads", home + "/Downloads"], ["Logs", "/var/log"], ["Computer", "/"]], missing: [...d.world?.missing ?? [], ...w2.missing ?? []], banner: d.banner };
}
function labView(root2, mod, lab, go2) {
  const key = labKey(lab);
  const P2 = () => store.lab(key);
  const rec = P2();
  let tab = "mission", desk = null, state = null, machine = null, open = null, dead = false, timers = [], openG = null, tipHtml = null, tipFor = null, rabOpen = false, beat = 0;
  const panel = h("section.mission", { ariaLabel: "Mission" }), body = h("div.m-body"), stage = h("div.stage"), host = h("div");
  const n = mod.labs.indexOf(lab);
  const tabs = h("div.m-tabs", { role: "tablist" }, [["lesson", "Lesson"], ["mission", "Mission"], ["quiz", "Quiz"]].map(([k, t], i) => h("button", { type: "button", role: "tab", "data-k": k, onClick: () => show(k) }, h("i.tk", { "data-n": i + 1 }), t)), h("span.m-pct", { role: "status", title: "Lesson, mission and quiz together" }));
  const state3 = () => parts(lab, P2());
  const marks = () => {
    const s2 = state3();
    for (const b of tabs.querySelectorAll("button")) {
      const ok = { lesson: s2.read, mission: s2.mission === 1, quiz: s2.quiz }[b.dataset.k];
      b.classList.toggle("ok", ok);
      const i = b.querySelector(".tk");
      i.replaceChildren(ok ? line("check", 13) : i.dataset.n);
      b.setAttribute("aria-label", { lesson: "Lesson", mission: "Mission", quiz: "Quiz" }[b.dataset.k] + (ok ? ", done" : ""));
    }
    tabs.querySelector(".m-pct").textContent = s2.pct + "%";
  };
  const nextPart = () => {
    const s2 = state3();
    return !s2.read ? "lesson" : s2.mission < 1 ? "mission" : !s2.quiz ? "quiz" : null;
  };
  const full3 = h("button.btn.sm.ghost.full", { type: "button", hidden: !document.fullscreenEnabled, onClick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen() });
  const fsDraw = () => {
    const on2 = !!document.fullscreenElement;
    full3.title = on2 ? "Leave full screen" : "Full screen";
    full3.setAttribute("aria-label", full3.title);
    full3.replaceChildren(line(on2 ? "shrink" : "expand", 18), h("span", {}, on2 ? "Exit full screen" : "Full screen"));
  };
  fsDraw();
  document.addEventListener("fullscreenchange", fsDraw);
  const swap = h("div.pane-sw", { role: "group", ariaLabel: "View" }, [["m", "Learn"], ["d", "Computer"]].map(([k, t]) => h("button", { type: "button", "data-p": k, onClick: () => pane(k) }, t)));
  const pane = (k) => {
    view.dataset.pane = k;
    for (const b of swap.children) b.classList.toggle("on", b.dataset.p === k);
    if (k === "d") requestAnimationFrame(() => desk?.arrange(false));
  };
  const split2 = h("div.split", { role: "separator", ariaOrientation: "vertical", ariaLabel: "Resize the mission panel", tabIndex: 0, onKeydown: (e) => {
    const d = { ArrowLeft: -24, ArrowRight: 24 }[e.key];
    if (d) {
      width(panel.offsetWidth + d);
      e.preventDefault();
    }
  }, onPointerdown: (e) => {
    const w2 = panel.offsetWidth;
    e.preventDefault();
    drag(e, { threshold: 1, cursor: "col-resize", move: (dx) => width(w2 + dx) });
  }, onDblclick: () => width(372) });
  const width = (w2) => {
    w2 = clamp(w2, 290, Math.min(620, innerWidth * 0.55));
    panel.style.flexBasis = w2 + "px";
    try {
      localStorage.setItem("ss-panel", w2);
    } catch {
    }
  };
  const reset = () => desk.ask({ title: "Reset this lab?", body: "The computer goes back to how it was, and your tasks in this lab are cleared. Your lesson, your quiz and your best score stay.", ok: "Reset", danger: true, run: () => {
    const r = P2();
    r.done = {};
    r.h = {};
    openG = open = tipHtml = null;
    r.walk = false;
    store.save();
    boot();
    show("mission");
    marks();
    drawStrip();
  } });
  const head = h("header.lab-h", {}, h("a.brand", { href: "#/", title: "All modules" }, h("span.glyph", {}, ">_"), h("span.bt", {}, "Shell", h("span.school", {}, "School"))), h("div.crumb-l", {}, h("a", { href: "#/" }, "Foundations"), h("span", {}, "/"), h("a.cm", { href: `#/m/${mod.id}` }, mod.title), h("span.cm", {}, "/"), h("b", {}, `${n + 1}. ${lab.title}`)), swap, h("div.lab-t", {}, h("button.btn.sm.ghost", { type: "button", onClick: () => reset() }, line("reset", 15), h("span", {}, "Reset")), h("button.ib", { type: "button", title: "Show me around", ariaLabel: "Show me around", onClick: () => tour() }, "?"), soundButton(), themeButton(), full3));
  panel.append(tabs, body);
  const strip = h("div.strip"), sheet = h("div.sheet", { hidden: true });
  stage.append(strip, sheet, host);
  const view = h("div.lab", {}, head, h("div.lab-m", {}, panel, split2, stage));
  clear(root2).append(view);
  try {
    const w2 = +localStorage.getItem("ss-panel");
    if (w2 && !small()) panel.style.flexBasis = clamp(w2, 290, innerWidth * 0.55) + "px";
  } catch {
  }
  pane("m");
  function boot(quiet) {
    timers.forEach(clearTimeout);
    timers = [];
    if (state) state.stopped = true;
    desk?.destroy();
    machine = machineFor(lab.desktop);
    state = new LabState({ ...lab, anywhere: mod.rabbits }, machine, P2().done);
    desk = new Desktop(host, { skin: machine.skin, apps: lab.desktop.apps, machine, onReset: reset });
    desk.ctx0 = { state, lab };
    if (machine.sys?.admin) {
      const S = state;
      machine.sys.note = (x, ...a) => S.note(x, ...a);
      for (const R3 of Object.values(machine.net.remote)) if (R3.sys) R3.sys.note = () => S.poke();
      clearInterval(beat);
      const Y = machine.sys;
      beat = setInterval(() => !dead && Y.tick(), 1e3);
    }
    if (machine.kind) {
      const S = state;
      machine.note = (x, ...a) => S.note(x, ...a);
    }
    machine.started?.({ state, desk, lab });
    desk.onReboot = () => boot(true);
    state.on((t, ...a) => {
      if (dead) return;
      if (t === "check") {
        const r = P2();
        r.done = { ...state.done };
        r.at = Date.now();
        store.save();
        marks();
        play("good");
        if (!lab.checks.every((x) => state.done[x.id])) celebrate();
        open = null;
        openG = null;
        tipHtml = null;
        if (tab === "mission") mission(a[0].id);
        drawStrip(a[0]);
      } else if (t === "idle") tipNow(a[0]);
      else if (t === "solved") solved2();
      else if (t === "egg") {
        if (a[1]) later(500, () => rabbit(a[0], true));
        else rabbit(a[0]);
      } else if (t === "open-link") link(a[0]);
    });
    const start = () => {
      if (dead) return;
      for (const id of lab.desktop.open ?? []) desk.open(id);
      if (small()) desk.wm.focus(desk.wm.wins[0] ?? null, false);
      const N3 = lab.desktop.notify;
      if (N3 && !quiet) later(1600, () => desk.notify(N3.title, N3.body, { icon: N3.icon ?? "report", ms: 15e3 }));
      state.poke();
    };
    later(quiet || calm() ? 0 : 260, start);
    if (!quiet) anim(host, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
  }
  const later = (ms, f) => {
    const t = setTimeout(() => !dead && f(), ms);
    timers.push(t);
    return t;
  };
  function rabbit(id, quiet) {
    const e = EGGS[id];
    if (!e || e.m !== mod.id || e.lab && e.lab !== lab.id) return;
    const fresh = store.egg(id);
    if (!fresh && quiet) return;
    play("rabbit");
    const L = holesOf(mod.id, e.lab), c = L.filter((x) => store.data.eggs[x.id]).length;
    desk.notify(e.title, e.story, { kind: "rabbit", ms: 14e3, tag: fresh ? `Rabbit hole ${c} of ${L.length} ${e.lab ? "in this lab" : "that work anywhere in this module"}` : null, action: e.link && { label: e.link[0] + " (new tab)", run: () => window.open(e.link[1], "_blank", "noopener,noreferrer") } });
    body.querySelector(".rab")?.replaceWith(holes());
  }
  function holes() {
    const part = (t, L) => {
      const n2 = L.filter((e) => store.data.eggs[e.id]).length;
      return [h("h3", {}, t, h("span", {}, `${n2} of ${L.length} found`)), h("ul", {}, L.map((e) => store.data.eggs[e.id] ? h("li.got", {}, line("rabbit", 18), h("div", {}, h("b", {}, e.title), h("p", {}, e.story), e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0]))) : h("li", {}, line("search", 18), h("div", { html: e.clueHtml }))))];
    };
    const el = h("details.rab", { open: rabOpen, onToggle: () => {
      rabOpen = el.open;
    } }, h("summary", {}, line("rabbit", 19), h("span", {}, "Rabbit holes"), h("small", {}, `${holesOf(mod.id, lab.id).filter((e) => store.data.eggs[e.id]).length} of ${lab.rabbits.length} in this lab`), line("chev", 16)), h("p.rab-i", {}, "Optional detours, just for fun. Here are the clues."), ...part("Only in this lab", holesOf(mod.id, lab.id)), ...part("Anywhere in this module", holesOf(mod.id)));
    return el;
  }
  function link(u) {
    let url;
    try {
      url = new URL(u);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol)) return;
    const rick = /dQw4w9WgXcQ/.test(u);
    play("open");
    desk.ask({ title: "Open this link?", body: h("div", {}, "It leaves the simulated computer and opens a real page in a new tab. Always read the address first:", h("code.url", {}, url.protocol + "//", h("b", {}, url.host), url.pathname + url.search)), ok: "Open in a new tab", icon: "guide", run: () => {
      window.open(u, "_blank", "noopener,noreferrer");
      if (rick) rabbit("rick");
    }, no: () => rick && rabbit("rick") });
  }
  const price = (c, i) => i === 0 ? 0 : i === c.hints.length - 1 ? 3 : 1;
  const cost = () => {
    const r = P2();
    return Math.min(90, lab.checks.reduce((a, c) => a + c.hints.slice(0, r.h?.[c.id] ?? 0).reduce((s2, _, i) => s2 + price(c, i), 0) + ((r.h?.[c.id] ?? 0) > c.hints.length ? 5 : 0), 0) + (r.walk ? 40 : 0));
  };
  const current = () => {
    const D = P2().done, left = lab.checks.filter((c) => !D[c.id]);
    return left.find((c) => c.id === open) ?? left.find((c) => !c.after || D[c.after]) ?? null;
  };
  const groupOf = (id) => lab.groups.findIndex((g) => g.checks.includes(id));
  const card = (c) => h("div.o-b", {}, h("p.learn", { html: c.learnHtml }), c.detailHtml && h("p.todo", { html: c.detailHtml }), work(c), h("div.near", { role: "status", "data-tip": c.id }), h("button.more", { type: "button", onClick: () => {
    pane("m");
    sheetOpen(false);
    show("lesson", c.see.id);
  } }, `Lesson: ${c.see.t}`));
  function paintTip(pop) {
    for (const e of view.querySelectorAll("[data-tip]")) {
      const on2 = tipHtml && e.dataset.tip === tipFor;
      if (!on2) {
        clear(e);
        continue;
      }
      if (e.dataset.h === tipHtml && e.firstChild) continue;
      e.dataset.h = tipHtml;
      clear(e).append(line("bulb", 16), h("span", { html: tipHtml }));
      if (pop) anim(e, [{ opacity: 0, transform: "translateY(-5px)" }, { opacity: 1, transform: "none" }], { duration: 200 });
    }
    strip.classList.toggle("has-near", !!tipHtml && !!strip.querySelector(".near"));
  }
  function tipNow(ln) {
    const c = current();
    if (!c) return;
    const s2 = state.tip(c, ln);
    if (s2 === null && !ln && tipFor === c.id && tipHtml) {
      if (!c.near.some((n2) => n2.k === "if" && n2.html === tipHtml)) return;
    }
    if (s2 === tipHtml && tipFor === c.id) return;
    tipHtml = s2;
    tipFor = c.id;
    paintTip(true);
    if (s2) play("tick");
  }
  function mission(flash) {
    const r = P2(), D = r.done;
    const left = lab.checks.filter((c) => !D[c.id]);
    const cur = current();
    const fin = !left.length;
    const pct = (lab.checks.length - left.length) / lab.checks.length;
    const cg = openG ?? (cur ? groupOf(cur.id) : -1);
    let no = 0;
    const groups = lab.groups.map((g, gi) => {
      const L = g.checks.map((id) => lab.checks.find((c) => c.id === id)), dn = L.filter((c) => D[c.id]).length, all = dn === L.length, shown = gi === cg;
      const first = no;
      no += L.length;
      const items = h("ol.objs", { hidden: !shown }, L.map((c, i) => {
        const ok = !!D[c.id], on2 = c === cur && !ok;
        const li = h("li", { class: `${ok ? "ok" : ""} ${on2 ? "on" : ""}`, "data-c": c.id }, h("button.o-h", { type: "button", ariaExpanded: String(on2), onClick: () => {
          if (ok) return;
          open = c.id;
          openG = gi;
          tipHtml = null;
          mission();
          drawStrip();
        } }, h("span.o-n", {}, ok ? line("check", 15) : first + i + 1), h("span.o-t", { html: c.titleHtml })), on2 && card(c));
        if (c.id === flash) anim(li.firstChild.firstChild, [{ transform: "scale(.3)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 380 });
        return li;
      }));
      return h("section.grp", { class: `${shown ? "open" : ""} ${all ? "done" : ""}`, "data-g": gi }, h("button.g-hd", { type: "button", ariaExpanded: String(shown), onClick: () => {
        openG = shown ? -1 : gi;
        mission();
      } }, h("b", {}, g.title), h("span.g-n", {}, all ? line("check", 16) : `${dn} of ${L.length}`), line("chev", 16)), items);
    });
    const top = body.scrollTop;
    clear(body).append(h("div.m-in", {}, h("h1", {}, lab.title), h("p.m-sum", {}, lab.summary), h("div.m-meta", {}, h("span", {}, lab.difficulty[0].toUpperCase() + lab.difficulty.slice(1)), h("span", {}, `About ${lab.estimated_minutes} minutes`), h("span", {}, `${lab.checks.length - left.length} of ${lab.checks.length} done`)), h("div.bar-p", { role: "progressbar", ariaValueNow: Math.round(pct * 100), ariaLabel: "Progress" }, h("i", { style: { width: pct * 100 + "%" } })), fin && winCard(), h("div.grps", {}, groups), !fin && walk(), holes(), h("p.sim", {}, "Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.")));
    body.scrollTop = flash || open || openG !== null ? top : 0;
    if (flash) toTask();
    if (open && !small()) body.querySelector("li.on input")?.focus({ preventScroll: true });
    paintTip();
    marks();
    tabs.querySelector("[data-k=quiz]").classList.toggle("new", fin && !r.quiz);
  }
  function toTask() {
    const li = body.querySelector("li.on");
    if (!li) return;
    const go3 = () => {
      const y = li.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTo({ top: body.scrollTop + y - 14, behavior: calm() ? "auto" : "smooth" });
    };
    go3();
    later(420, () => {
      if (li.isConnected && Math.abs(li.getBoundingClientRect().top - body.getBoundingClientRect().top - 14) > 40) go3();
    });
    if (!small() && !stage.contains(document.activeElement)) li.querySelector("input")?.focus({ preventScroll: true });
  }
  function sheetOpen(v) {
    const was = !sheet.hidden;
    sheet.hidden = !v;
    strip.querySelector("button")?.setAttribute("aria-expanded", !!v);
    if (v) {
      const c = current();
      if (!c) return;
      clear(sheet).append(h("h2", { html: c.titleHtml }), card(c));
      paintTip();
      if (!was) anim(sheet, [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: 180 });
    } else clear(sheet);
  }
  function drawStrip(done) {
    const c = current(), n2 = lab.checks.length, d = n2 - lab.checks.filter((x) => !P2().done[x.id]).length;
    sheetOpen(false);
    if (done && small()) {
      clear(strip).append(h("div.st-ok", {}, line("check", 18), h("span", { html: done.titleHtml })));
      anim(strip.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      later(1100, () => drawStrip());
      return;
    }
    clear(strip).append(...[h("button", { type: "button", ariaExpanded: "false", onClick: () => c ? sheetOpen(sheet.hidden) : pane("m") }, h("span.st-n", {}, c ? `${Math.min(n2, d + 1)}/${n2}` : line("check", 16)), h("span.st-t", { html: c ? c.titleHtml : nextPart() ? "Mission complete. Go on with the " + nextPart() : "Lab complete" }), line("chev", 16)), c && h("div.near", { "data-tip": c.id, role: "status" })].filter(Boolean));
    paintTip();
  }
  function work(c) {
    const flag = c.type === "flag_submitted", typed = c.type !== "simulated_state";
    const box = h("div.hint-l", { role: "status" });
    const used = () => P2().h?.[c.id] ?? 0;
    const lamp = h("button.hint-b", { type: "button", onClick: () => {
      const n2 = used();
      if (n2 > c.hints.length) return;
      const r = P2();
      (r.h ??= {})[c.id] = n2 + 1;
      store.save();
      play("tick");
      draw(true);
    } });
    const draw = (fresh) => {
      const n2 = used(), all = c.hints.length, p = n2 < all ? price(c, n2) : 5;
      lamp.classList.toggle("lit", n2 > 0);
      lamp.classList.toggle("key", n2 === all);
      lamp.disabled = n2 > all;
      if (fresh) {
        lamp.classList.remove("flick");
        lamp.offsetWidth;
        lamp.classList.add("flick");
      }
      clear(lamp).append(line(n2 === all ? "key" : "bulb", 19), h("span", {}, !n2 ? "Hint" : n2 > all ? "Answer shown" : n2 === all ? "Show answer" : n2 === all - 1 ? "Show me how" : "Next hint"), h("small", {}, n2 > all ? "" : p ? `-${p} point${p > 1 ? "s" : ""}` : "free"));
      clear(box).append(...c.hints.slice(0, n2).map((t, k) => h("div.hint", {}, h("b", {}, `Hint ${k + 1} of ${all}`), h("p", { html: t }))), ...n2 > all ? [reveal()] : []);
      if (fresh && box.lastChild) {
        anim(box.lastChild, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 240 });
        box.lastChild.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
      }
    };
    const reveal = () => {
      const A = c.answer;
      const typeIt = (t, w2) => {
        pane("d");
        sheetOpen(false);
        const x = desk.open(w2);
        later(80, () => x?.inst?.type ? x.inst.type(t) : (x?.inst?.term ?? machine.term)?.type(t));
      };
      const T3 = lab.desktop.term ?? "terminal", cut = (t) => {
        const x = /^\[([\w-]+)\] ([\s\S]*)$/.exec(t);
        return x ? [x[2], x[1]] : [t, T3];
      };
      const mixed = A.cmds?.some((t) => cut(t)[1] !== T3);
      return h("div.hint.answer", {}, h("b", {}, "The answer"), A.v !== void 0 ? h("div.an-v", {}, h("code", {}, A.v), h("button.btn.sm", { type: "button", onClick: (e) => {
        const f = e.target.closest("form").querySelector("input");
        f.value = A.v;
        f.focus();
      } }, "Fill it in")) : A.cmds ? [h("p", {}, A.cmds.length > 1 ? "Run these, one after another:" : "Run this:"), A.cmds.map((t) => cut(t)).map(([t, w2]) => h("div.an-c", {}, h("code", {}, t), mixed && h("small.an-w2", {}, desk.nameOf(w2)), h("button.btn.sm", { type: "button", onClick: () => typeIt(t, w2) }, "Type it")))] : h("ol", {}, A.steps.map((s2) => h("li", { html: s2 }))), h("p.an-w", {}, "Before you go on, read the hints again and make sure you see why it works."));
    };
    draw();
    if (!typed) return h("div.ans", {}, h("div.acts", {}, lamp), box);
    let miss = 0;
    const i = h("input", { type: "text", spellcheck: false, autocomplete: "off", autocapitalize: "off", placeholder: flag ? "SHELLSCHOOL{...}" : c.prompt ?? "Your answer", ariaLabel: flag ? "Flag" : c.prompt ?? "Your answer" }), fb = h("small.a-f", { role: "status" });
    return h("form.ans", { onSubmit: (e) => {
      e.preventDefault();
      if (!i.value.trim()) return i.focus();
      if (state.answer(c, i.value)) return;
      play("bad");
      miss++;
      if (miss > 1 && used() <= c.hints.length) {
        lamp.classList.remove("flick");
        lamp.offsetWidth;
        lamp.classList.add("flick");
      }
      i.classList.add("bad");
      fb.innerHTML = flag ? "That is not the flag. Copy all of it, with the brackets." : state.lastTip ?? c.wrong ?? "Not that. Look again, or switch on the light for a hint.";
      anim(i, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 200 });
      i.select();
    } }, i, fb, h("div.acts", {}, h("button.btn.sm.pri", { type: "submit" }, "Check"), lamp), box);
  }
  function walk() {
    const r = P2();
    const bx = h("div.stuck");
    if (r.walk) bx.append(h("div.walk", {}, h("h3", {}, "Walkthrough"), h("div.md", { html: lab.walk })));
    else bx.append(h("button.more", { type: "button", onClick: () => {
      P2().walk = true;
      store.save();
      mission();
      body.querySelector(".stuck")?.scrollIntoView({ block: "nearest" });
    } }, "Show the full walkthrough of this lab (-40 points)"));
    return bx;
  }
  const WANT = { lesson: ["Read the lesson", "The lesson is still missing. Read it to the end."], mission: ["Go on with the mission", "Some tasks of the mission are still open."], quiz: ["Take the quiz", `Now see what stuck: ${lab.quiz.length} quick questions.`] };
  function winCard() {
    const r = P2(), n2 = nextPart(), nx = nextLab(mod, lab);
    return h("div.win-c", {}, h("b", {}, n2 ? "Mission complete" : "Lab complete: 100%"), h("p", {}, `Score ${r.best ?? 100 - cost()} out of 100.${r.quiz ? ` Quiz ${r.quiz[0]} of ${r.quiz[1]}.` : ""} ${n2 ? WANT[n2][1] : "Lesson read, mission done, quiz answered."}`), h("div", {}, n2 ? h("button.btn.sm.pri", { type: "button", onClick: () => show(n2) }, WANT[n2][0]) : nx && h("a.btn.sm.pri", { href: `#/m/${nx.module}/${nx.id}` }, "Next: " + nx.title), n2 !== "lesson" && h("button.btn.sm", { type: "button", onClick: () => show("lesson") }, "Read the lesson again")));
  }
  function finish() {
    marks();
    const r = P2();
    if (nextPart() || r.full) return false;
    r.full = Date.now();
    store.save();
    later(350, () => play("win"));
    celebrate(true, "Lesson, mission and quiz: 100%");
    const nx = nextLab(mod, lab);
    const all = mod.labs.every((l) => parts(l, store.peek(labKey(l))).full);
    later(500, () => desk.notify(all ? `${mod.title}: 100%` : "Lab complete: 100%", all ? "You finished every lesson, every mission and every quiz of this module." : `You scored ${r.best} out of 100, and ${r.quiz[0]} of ${r.quiz[1]} in the quiz.`, { ms: 9e3, action: nx && { label: "Next lab", run: () => go2(`#/m/${nx.module}/${nx.id}`) } }));
    return true;
  }
  function solved2() {
    const r = P2();
    const s2 = 100 - cost();
    r.best = Math.max(r.best ?? 0, s2);
    r.solved ??= Date.now();
    store.save();
    if (!finish()) {
      later(350, () => play("win"));
      celebrate(true, `Mission complete. You scored ${s2} out of 100`);
    }
    if (tab !== "mission") show("mission");
    else mission();
    body.scrollTop = 0;
    drawStrip();
  }
  function lesson(at) {
    const L = h("div.md", { html: lab.lessonHtml });
    for (const t2 of L.querySelectorAll("table")) for (const c of t2.querySelectorAll("tbody td:first-child")) c.classList.add("k");
    const S = Object.entries(lab.standards ?? {}).flatMap(([, v]) => v);
    clear(body).append(h("div.m-in", {}, h("h1", {}, lab.title), L, S.length ? h("div.std", {}, h("b", {}, "Maps to "), S.join(", ")) : "", lessonEnd()));
    body.scrollTop = 0;
    const t = at && L.querySelector("#" + at);
    if (t) {
      body.scrollTop = t.getBoundingClientRect().top - body.getBoundingClientRect().top - 14;
      t.classList.add("here");
    }
  }
  function lessonEnd() {
    const el = h("div.les-end");
    const read = () => {
      const r = P2();
      if (r.read) return;
      r.read = Date.now();
      store.save();
      marks();
      finish();
      draw();
    };
    const draw = () => {
      const s2 = state3(), n2 = nextPart();
      clear(el).append(h("b", {}, s2.read ? "Lesson read" : "The end of the lesson"), h("p", {}, n2 === "quiz" ? "The mission is done, too. Only the quiz is left." : n2 ? "Now try it yourself on the simulated computer. You can come back here at any time." : "You have finished every part of this lab."), h("button.btn.pri.les-go", { type: "button", onClick: () => {
        read();
        show(nextPart() ?? "mission");
      } }, n2 === "quiz" ? "Take the quiz" : s2.mission === 1 ? "Back to the mission" : s2.n ? "Go on with the mission" : "Start the mission"));
    };
    draw();
    let t = 0;
    const io = new IntersectionObserver((E) => {
      clearTimeout(t);
      if (E[0].isIntersecting) t = later(1200, () => {
        if (el.isConnected) read();
      });
      else if (!el.isConnected) io.disconnect();
    }, { root: body, threshold: 0.6 });
    io.observe(el);
    return el;
  }
  function quiz() {
    clear(body).append(h("div.m-in", {}, quizBox("Quick check", true)));
    body.scrollTop = 0;
  }
  function quizBox(title, main) {
    const Q = lab.quiz;
    const pickd = {};
    const bx = h("div.quiz");
    const res = h("div.q-r", { role: "status" });
    bx.append(h(main ? "h1" : "h2", {}, title), h("p.m-sum", {}, `${Q.length} questions. Answer all of them to finish this part. You can try again as often as you like.${state3().mission < 1 ? " It is easier after the mission." : ""}`), ...Q.map((q, i) => {
      const f = h("fieldset.q", {}, h("legend", {}, h("span", { html: `${i + 1}. ${q.promptHtml}` })));
      const ex = h("p.q-x");
      q.optionsHtml.forEach((o, k) => {
        const b = h("button.q-o", { type: "button", onClick: () => {
          if (pickd[i] !== void 0) return;
          pickd[i] = k;
          const ok = k === q.correct;
          play(ok ? "good" : "bad");
          [...f.querySelectorAll(".q-o")].forEach((x, j) => {
            x.disabled = true;
            if (j === q.correct) x.classList.add("good");
            else if (j === k) x.classList.add("bad");
          });
          ex.innerHTML = `<b>${ok ? "Right." : "Not quite."}</b> ${q.explHtml}`;
          if (Object.keys(pickd).length === Q.length) {
            const s2 = Q.filter((z, j) => pickd[j] === z.correct).length;
            const r = P2();
            if (!r.quiz || s2 > r.quiz[0]) r.quiz = [s2, Q.length];
            store.save();
            finish();
            tabs.querySelector("[data-k=quiz]").classList.remove("new");
            const nx = nextLab(mod, lab);
            res.append(h("b", {}, `${s2} of ${Q.length} right`), h("button.btn.sm", { type: "button", onClick: () => bx.replaceWith(quizBox(title, main)) }, "Try again"), nextPart() ? h("button.btn.sm.pri", { type: "button", onClick: () => show(nextPart()) }, WANT[nextPart()][0]) : nx ? h("a.btn.sm.pri", { href: `#/m/${nx.module}/${nx.id}` }, "Next lab") : "");
          }
        } }, h("i", {}, "ABCD"[k]), h("span", { html: o }));
        f.append(b);
      });
      f.append(ex);
      return f;
    }), res);
    return bx;
  }
  function show(k, at) {
    tab = k;
    for (const b of tabs.querySelectorAll("button")) {
      const on2 = b.dataset.k === k;
      b.classList.toggle("on", on2);
      b.setAttribute("aria-selected", on2);
    }
    if (k === "lesson") lesson(at);
    else ({ mission, quiz })[k]();
  }
  let stopTour = null;
  function tour() {
    stopTour?.();
    const sm = small();
    const at = (s2) => () => view.querySelector(s2);
    if (!sm) show("mission");
    const S = [[at(".m-tabs"), "Three steps in every lab", "Read the lesson, do the mission, then answer the quiz. A lab counts as 100% when all three are done."], [sm ? at(".strip") : at("li.on"), "Your task", sm ? "This is what to do next. Tap it to see an explanation, and to type an answer." : "One task at a time, with a short explanation. It ticks itself off when you have done it."], [at(".stage .desk"), "Your computer", "It is simulated, so you cannot break anything. Try things, click everything. Reset at the top puts it back."], [sm ? at(".pane-sw") : at(".hint-b"), sm ? "Learn and computer" : "Stuck? Switch on the light", sm ? "Switch here. The Learn side has the lesson, all tasks and the quiz. Each task has a light: tap it for a hint." : "Every task has its own hints. The first one is free, and each one tells you a little more."]].filter((x) => x[0]);
    let i = 0;
    if (sm) pane("m");
    const hole = h("div.t-hole"), box = h("div.t-box", { role: "dialog", ariaLabel: "Tour" }), wrap = h("div.tour", {}, hole, box);
    const end = () => {
      stopTour = null;
      removeEventListener("keydown", key2, true);
      removeEventListener("resize", place);
      wrap.remove();
      store.data.tour = 1;
      store.save();
      pane("m");
      show(nextPart() ?? "mission");
    };
    const key2 = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        end();
      }
    };
    const place = () => {
      const el = S[i][0]();
      el?.scrollIntoView?.({ block: "nearest" });
      const r = el?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
      const g = 6;
      Object.assign(hole.style, { left: r.left - g + "px", top: r.top - g + "px", width: r.width + g * 2 + "px", height: r.height + g * 2 + "px" });
      const bw = box.offsetWidth, bh = box.offsetHeight;
      let x = clamp(r.left, 12, innerWidth - bw - 12), y = r.bottom + 16;
      if (y + bh > innerHeight - 12) y = r.top - bh - 16;
      if (y < 12) {
        y = clamp(r.top + r.height / 2 - bh / 2, 12, innerHeight - bh - 12);
        x = clamp(r.left + r.width / 2 - bw / 2, 12, innerWidth - bw - 12);
      }
      box.style.left = x + "px";
      box.style.top = y + "px";
    };
    const step = () => {
      const [, t, x] = S[i];
      if (sm) pane(i === 0 ? "m" : "d");
      clear(box).append(h("b", {}, t), h("p", {}, x), h("div", {}, h("span", {}, `${i + 1} of ${S.length}`), i < S.length - 1 && h("button.btn.sm.ghost", { type: "button", onClick: end }, "Skip"), h("button.btn.sm.pri", { type: "button", onClick: () => {
        play("tick");
        if (++i < S.length) step();
        else end();
      } }, i < S.length - 1 ? "Next" : "Start")));
      place();
      box.querySelector(".pri").focus({ preventScroll: true });
    };
    view.append(wrap);
    addEventListener("keydown", key2, true);
    addEventListener("resize", place);
    stopTour = end;
    step();
    anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
  }
  boot();
  show(nextPart() ?? "mission");
  marks();
  drawStrip();
  if (!store.data.tour) setTimeout(() => !dead && tour(), calm() ? 200 : 1100);
  rec.seen ??= Date.now();
  store.data.last = key;
  store.save();
  globalThis.__lab = { get state() {
    return state;
  }, get desk() {
    return desk;
  }, get machine() {
    return machine;
  }, lab, boot };
  return () => {
    dead = true;
    clearInterval(beat);
    calmDown();
    document.removeEventListener("fullscreenchange", fsDraw);
    timers.forEach(clearTimeout);
    state.stopped = true;
    if (machine.tracer) clearInterval(machine.tracer.timer);
    desk.destroy();
  };
}

// src/data/plan.js
var ALL = [[4, "Windows 101", "Registry, services, users and PowerShell"], [5, "Bash and PowerShell scripting", "Let the computer do the boring part"], [6, "Python for security", "Write your own small tools"], [7, "Virtualisation, containers and cloud", "Computers inside computers"], [8, "Networking fundamentals", "OSI, TCP/IP, IP addresses, subnetting and ARP"], [9, "TCP, UDP and ports", "And the three-way handshake"], [10, "DNS, DHCP, NAT and routing", "How a packet finds its way"], [11, "Common protocols", "FTP, SSH, SMTP, SMB, SNMP, LDAP and RDP"], [12, "Packet analysis", "Read traffic like a book"], [13, "Firewalls, VPNs and proxies", "And other network devices"], [14, "HTTP in depth", "Methods, headers and status codes"], [15, "Cookies, sessions and tokens", "With JWT, same-origin policy and CORS"], [16, "HTML, JavaScript and DevTools", "What the browser is doing"], [17, "Web architecture", "Clients, servers, APIs and app servers"], [18, "Databases and SQL", "Ask a database good questions"], [19, "Security concepts", "The CIA triad, threats and risk"], [20, "Cryptography", "Hashing, encryption, TLS and certificates"], [21, "Authentication and access control", "Passwords, MFA, OAuth and IAM"], [22, "OWASP Top 10", "And secure coding"], [23, "Vulnerability management", "CVE, CVSS, patching and scanners"], [24, "Frameworks and careers", "ATT&CK, the kill chain, PTES and NIST"], [25, "Pentest methodology", "Scoping, ethics, law and reporting"], [26, "Git and GitHub", "Version control for security work"], [27, "Text and data wrangling", "grep, sed, awk, jq and regex"], [28, "Active Directory", "And Windows domains"], [29, "Secure SDLC and threat modelling", "STRIDE and data flow diagrams"], [30, "Security operations", "SOC, SIEM, logging and triage"], [31, "Compliance and standards", "ISO 27001, PCI DSS, SOC 2, GDPR and DPDP"], [32, "Toolkit and lab hygiene", "Notes, tools and OPSEC"]];
var PLAN = ALL.filter(([n]) => !gen_default.some((m) => m.number === n));

// src/ui/home.js
var ALL2 = gen_default.flatMap((m) => m.labs);
var prog = (l) => parts(l, store.peek(labKey(l)));
var solved = (l) => prog(l).full;
var begun = (l) => Object.keys(store.peek(labKey(l))?.done ?? {}).length;
var nav = (cur) => h("header.top", {}, h("div.wrap", {}, brand(), h("nav", {}, h("a", { href: "#/", class: cur === "home" ? "on" : "" }, "Foundations"), h("a", { href: "#/commands", class: cur === "cmds" ? "on" : "" }, "Commands"), h("a.hide-s", { href: "https://discord.gg/6eKJEcJVRJ", target: "_blank", rel: "noopener" }, "Discord"), h("a.hide-s", { href: "https://github.com/shellschool/shellschool-foundations", target: "_blank", rel: "noopener" }, "GitHub"), themeButton())));
var foot = () => h("footer.foot", {}, h("div.wrap", {}, h("p", {}, "All computers, companies, people and data in these labs are fictional and simulated. Authorised testing only."), h("p", {}, h("a", { href: "https://shellschool.net/" }, "shellschool.net"), h("a", { href: "https://shellschool.net/terms.html" }, "Terms"), h("a", { href: "https://shellschool.net/privacy.html" }, "Privacy"), h("a", { href: "https://shellschool.net/disclaimer.html" }, "Disclaimer"), h("a", { href: "mailto:hello@shellschool.net" }, "hello@shellschool.net"))));
function homeView(root2, go2, at) {
  const doneN = ALL2.filter(solved).length;
  const last2 = ALL2.find((l) => labKey(l) === store.data.last);
  const nxt = last2 && !solved(last2) ? last2 : ALL2.find((l) => !solved(l)) ?? ALL2[0];
  const fresh = !doneN && !last2;
  let desk = null;
  const stage = h("div"), live = h("div.live", {}, h("div.live-s", {}, stage), h("p", {}, small() ? "This computer works. Tap it and type a command." : "This computer works. Type a command, drag a window to an edge, or right-click the desktop."));
  const hero = h("section.hero", {}, h("div.wrap", {}, h("div.hero-t", {}, h("h1", {}, "Learn how computers work by taking one apart."), h("p", {}, "Foundations is where every Shell School track starts. Each lab gives you a complete simulated computer, with working tools, a working terminal and a problem worth solving. It is free, and there is nothing to install."), h("div.cta", {}, h("a.btn.pri.big", { href: `#/m/${nxt.module}/${nxt.id}` }, fresh ? "Start the first lab" : doneN === ALL2.length ? "Play a lab again" : `Continue: ${nxt.title}`), h("a.btn.big", { href: "#/commands" }, "Command reference")), !fresh && h("p.sofar", {}, `${doneN} of ${ALL2.length} labs complete`)), live));
  const mods = gen_default.map((m2) => {
    const d = m2.labs.filter(solved).length, pct = Math.floor(m2.labs.reduce((a, l) => a + prog(l).pct, 0) / m2.labs.length);
    return h("section.mod", { id: m2.id }, h("div.mod-h", {}, h("div", {}, h("h2", {}, m2.title), h("p", {}, m2.summary)), h("div.mod-s", {}, h("b", {}, `${pct}%`, h("span", {}, `${d} of ${m2.labs.length} labs`)), h("div.bar-p", {}, h("i", { style: { width: pct + "%" } })), h("small", {}, `About ${Math.round(m2.labs.reduce((a, l) => a + l.estimated_minutes, 0) / 60)} hours in total`))), h("ol.labs", {}, m2.labs.map((l, i) => {
      const r = store.peek(labKey(l));
      const n = begun(l);
      return h("li", {}, h("a", { href: `#/m/${m2.id}/${l.id}`, class: solved(l) ? "ok" : prog(l).pct ? "part" : "" }, h("span.ln", {}, solved(l) ? line("check", 18) : i + 1), h("span.lt", {}, h("b", {}, l.title), h("small", {}, l.summary)), h("span.la", { ariaHidden: "true" }, l.desktop.apps.slice(0, 4).map((a) => appIcon(a, 24))), h("span.lm", {}, solved(l) ? `Score ${r.best}` : prog(l).pct ? h("span.l3", { title: "Lesson, mission, quiz" }, h("i", { class: prog(l).read ? "on" : "" }), h("i", { class: prog(l).mission === 1 ? "on" : prog(l).n ? "half" : "" }), h("i", { class: prog(l).quiz ? "on" : "" }), `${prog(l).pct}%`) : `${l.estimated_minutes} min`)));
    })));
  });
  const plan = h("section.plan", { id: "plan" }, h("h2", {}, "Coming next"), h("p.lead", {}, `${PLAN.length} more modules are being built, in this order. Each opens here when every lab in it has been played and tested.`), h("ol", {}, PLAN.map(([n, t, d]) => h("li", { value: n }, h("span", {}, n), h("div", {}, h("b", {}, t), h("small", {}, d))))));
  const E = Object.values(EGGS), got = (e) => !!store.data.eggs[e.id];
  const eggs = h("section.holes", { id: "rabbit-holes" }, h("h2", {}, "Rabbit holes"), h("p.lead", {}, `Every lab hides its own detours: odd files, cursed commands and true stories. You have found ${E.filter(got).length} of ${E.length}.`), gen_default.map((m2) => {
    const L = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
    const box = h("ul");
    const fillIn = async () => {
      if (box.firstChild) return;
      try {
        await loadModule(m2.id);
      } catch {
        box.replaceChildren(h("li", {}, "These clues could not be loaded. Open this part again to retry."));
        return;
      }
      const L2 = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
      box.replaceChildren(...L2.map(([e, where]) => h("li", { class: got(e) ? "got" : "" }, line(got(e) ? "rabbit" : "search", 20), h("div", {}, h("small.hw", {}, where), got(e) ? h("b", {}, e.title) : h("span", { html: e.clueHtml }), got(e) && e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0])))));
    };
    return h("details", { onToggle: (e) => {
      if (e.currentTarget.open) {
        if (box.textContent.startsWith("These clues")) box.replaceChildren();
        fillIn();
      }
    } }, h("summary", {}, h("b", {}, m2.title), h("span", {}, `${L.filter(([e]) => got(e)).length} of ${L.length} found`), line("chev", 18)), box);
  }));
  const used = Object.keys(MAN).filter((k) => store.data.cmds[k]).length;
  const imp = h("input", { type: "file", accept: ".json,application/json", hidden: true, onChange: async () => {
    try {
      store.import(await imp.files[0].text());
      play("good");
      go2("#/", true);
    } catch {
      msg.textContent = "That file is not a Shell School progress file.";
      play("bad");
    }
  } }), msg = h("small", { role: "status" });
  let sure = false;
  const you = h("section.you", {}, h("div", {}, h("h2", {}, `${used} of ${Object.keys(MAN).length} commands used`), h("p.lead", {}, "Every Linux command you run in a lab counts here."), h("ul.cats", {}, CATS.map((c) => {
    const L = Object.entries(MAN).filter(([, m2]) => m2.cat === c), u = L.filter(([k]) => store.data.cmds[k]).length;
    return h("li", {}, h("span", {}, c), h("div.bar-p", {}, h("i", { style: { width: u / L.length * 100 + "%" } })), h("small", {}, `${u} / ${L.length}`));
  })), h("a.btn.sm", { href: "#/commands" }, "Open the reference")), h("div", {}, h("h2", {}, "Your progress stays with you"), h("p.lead", {}, "No account. Everything is saved in this browser only. To move to another computer, save a file here and load it there."), h("div.cta", {}, h("button.btn.sm", { type: "button", onClick: () => {
    const a = h("a", { href: URL.createObjectURL(new Blob([store.export()], { type: "application/json" })), download: "shellschool-foundations-progress.json" });
    a.click();
    msg.textContent = "Saved to your downloads.";
  } }, "Save to a file"), h("button.btn.sm", { type: "button", onClick: () => imp.click() }, "Load a file"), h("button.btn.sm.warnb", { type: "button", onClick: (e) => {
    if (!sure) {
      sure = true;
      e.currentTarget.textContent = "Click again to erase everything";
      return;
    }
    store.wipe();
    go2("#/", true);
  } }, "Erase")), imp, msg));
  clear(root2).append(nav("home"), h("main", {}, hero, h("div.wrap", {}, mods, eggs, you, plan)), foot());
  const m = machineFor({ machine: "linux", banner: false });
  const st = new LabState({ checks: [], flags: [] }, m);
  desk = new Desktop(stage, { skin: "linux", apps: ["terminal", "files", "guide"], machine: m, onReset: () => go2("#/", true) });
  desk.ctx0 = { state: st, lab: { checks: [] } };
  st.on((t, a) => {
    if (t === "egg" && EGGS[a] && !EGGS[a].lab) {
      store.egg(a);
      play("rabbit");
      desk.notify(EGGS[a].title, EGGS[a].story, { kind: "rabbit" });
    }
    if (t === "open-link") desk.notify("A link", a, { action: { label: "Open in a new tab", run: () => window.open(a, "_blank", "noopener,noreferrer") } });
  });
  const y = scrollY;
  const ready = () => {
    if (!desk || desk.dead) return;
    if (!small()) {
      const f = desk.open("files");
      if (f) {
        const A = desk.wm.area();
        Object.assign(f, { x: A.x + A.w * 0.34, y: A.y + 22, w: Math.min(430, A.w * 0.62), h: Math.min(290, A.h * 0.62) });
        desk.wm.place(f);
      }
    }
    const t = desk.open("terminal");
    if (t && !small()) {
      const A = desk.wm.area();
      const H2 = Math.min(270, A.h * 0.6);
      Object.assign(t, { x: A.x + 22, y: A.y + A.h - H2 - 78, w: Math.min(500, A.w * 0.72), h: H2 });
      desk.wm.place(t);
    }
    document.activeElement?.blur?.();
    scrollTo(0, y);
    demo(t);
  };
  const demo = (t) => {
    let i = 0;
    const cmd = "ls -l";
    const ta = t?.el.querySelector(".t-in");
    const S = m.sh?.term;
    if (!S || !ta) return;
    const k = () => {
      if (!S.el.isConnected || document.activeElement === ta || desk.dead) return;
      if (i < cmd.length) {
        S.setLine(cmd.slice(0, ++i));
        setTimeout(k, 90);
      } else setTimeout(() => {
        if (document.activeElement !== ta && S.el.isConnected) S.enter();
      }, 350);
    };
    setTimeout(k, 900);
  };
  requestAnimationFrame(ready);
  if (at) requestAnimationFrame(() => document.getElementById(at)?.scrollIntoView());
  else scrollTo(0, 0);
  return () => {
    desk.destroy();
    desk = null;
  };
}

// src/main.js
var root = document.getElementById("app");
var leave = null;
var turn = 0;
function go(hash, force) {
  if (location.hash === hash && force) route();
  else location.hash = hash;
}
async function route() {
  leave?.();
  leave = null;
  dropKits();
  const now = ++turn;
  const [, a, b, c] = location.hash.split("/");
  document.body.className = "";
  if (a === "m" && c) {
    const f = findLab(b, c);
    if (f?.[1]) {
      document.title = `${f[1].title} | Shell School`;
      document.body.className = "in-lab";
      scrollTo(0, 0);
      const wait = setTimeout(() => clear(root).append(h("p.loading", { role: "status" }, "Starting the computer...")), 250);
      try {
        const M = await loadModule(b), L = M.labs.find((l) => l.id === c);
        if (now !== turn) return;
        await useKits(L.desktop);
        if (now !== turn) return;
        leave = labView(root, M, L, go);
      } catch (e) {
        if (now !== turn) return;
        console.error(e);
        clear(root).append(h("div.loading", { role: "alert" }, h("p", {}, "This lab could not be loaded. Check your internet connection and try again."), h("button.btn.pri", { type: "button", onClick: () => location.reload() }, "Try again")));
      } finally {
        clearTimeout(wait);
      }
      return;
    }
  }
  if (a === "commands" || a === "reference") {
    let book, id = "linux", at = b;
    if (a === "reference" && BOOKS[b]) {
      id = b;
      at = c;
      try {
        book = bookOf(await BOOKS[b]());
      } catch (e) {
        console.error(e);
        id = "linux";
        at = null;
      }
      if (now !== turn) return;
    }
    const name = book?.title ?? "Linux";
    document.title = `${name} command reference | Shell School`;
    const g = guideView(null, book);
    if (at) g.show(decodeURIComponent(at));
    const tabs = Object.keys(BOOKS).length ? h("nav.books", { ariaLabel: "References" }, [["linux", "Linux", "#/commands"], ...Object.entries(BOOKS).map(([k]) => [k, TITLES[k] ?? k, `#/reference/${k}`])].map(([k, t, u]) => h("a", { href: u, class: k === id ? "on" : "", ariaCurrent: k === id ? "page" : null }, t))) : "";
    clear(root).append(nav("cmds"), h("main.wrap.ref", {}, h("h1", {}, `${name} command reference`), h("p.lead", {}, `${Object.keys(book?.MAN ?? MAN).length} commands with their options and examples. All of them work in the labs.`), tabs, g.el), foot());
    scrollTo(0, 0);
    return;
  }
  document.title = "Foundations | Shell School";
  leave = homeView(root, go, a === "m" ? b : null);
}
addEventListener("hashchange", route);
route();
