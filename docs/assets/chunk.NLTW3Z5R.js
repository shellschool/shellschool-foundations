import {
  NICK,
  PRI,
  anim,
  calm,
  clear,
  cronDue,
  cronNext,
  cronParse,
  drag,
  fileIcon,
  guide_default,
  h,
  line,
  play,
  rng,
  s,
  small,
  terminal_default
} from "./chunk.J4QVILYA.js";
import {
  FSErr,
  basename,
  dirname,
  fileType,
  human,
  modeStr,
  normalize,
  octal,
  strftime,
  toBytes
} from "./chunk.2IBW3SJL.js";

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
    const crumbs = h("div.f-crumbs"), list2 = h("div.f-list", { tabIndex: 0, "data-focus": "", role: "grid", ariaLabel: "Files" }), side = h("nav.f-side"), foot = h("div.f-foot");
    list2.dataset.focus = "";
    const nav = (n, l, f) => h("button.ib", { type: "button", ariaLabel: l, title: l, onClick: f }, line(n));
    const bB = nav("back", "Back", () => {
      if (back.length) {
        fwd.push(cwd);
        cwd = back.pop();
        draw();
      }
    }), bF = nav("fwd", "Forward", () => {
      if (fwd.length) {
        back.push(cwd);
        cwd = fwd.pop();
        draw();
      }
    }), bU = nav("up", "Up one folder", () => go(dirname(cwd)));
    el.append(h("div.f-top", {}, bB, bF, bU, crumbs, nav("grid", "Switch view", () => {
      view = view === "list" ? "grid" : "list";
      draw();
    }), (!ws || nt) && h("button.ib", { type: "button", title: "Show hidden files", ariaLabel: "Show hidden files", onClick: (e) => {
      hidden = !hidden;
      e.currentTarget.classList.toggle("on", hidden);
      S?.set("files.hidden");
      draw();
    } }, ".*")), h("div.f-main", {}, side, list2), foot);
    const fail = (e, what) => {
      play("bad");
      ctx.desk.notify(what, e instanceof FSErr ? e.message + "." : String(e), { icon: "files", kind: "bad" });
    };
    const go = (p) => {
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
      if (n.t === "d") return go(p);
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
        const on = r.dataset.n === n;
        r.classList.toggle("sel", on);
        r.setAttribute("aria-selected", on);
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
      clear(foot).append(h("span", {}, `${c} item${c === 1 ? "" : "s"}`), x ? h("span", {}, `${sel}${x.t === "f" ? "  " + human(vfs.size(x)) + (vfs.size(x) < 1024 ? " B" : "") : ""}`) : "", cwd === BIN && c ? h("button.btn.sm", { type: "button", onClick: () => {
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
      const parts = cwd.split("/").filter(Boolean);
      const cr = (t, p) => h("button.crumb", { type: "button", "data-drop": p, onClick: () => go(p) }, t);
      if (!ws) crumbs.append(cr("/", "/"));
      let acc = "";
      parts.forEach((x, i) => {
        acc += "/" + x;
        if (i || !ws) crumbs.append(i ? h("span.sep", {}, line("fwd", 12)) : "");
        crumbs.append(cr(ws && !i ? "C:" : cwd === BIN && i ? "Recycle Bin" : x, acc));
      });
      crumbs.scrollLeft = 1e4;
      clear(side).append(...(m.places ?? []).filter(([, p]) => p === BIN || vfs.exists(p)).map(([t, p]) => h("button.f-pl", { type: "button", class: p === cwd ? "on" : "", "data-drop": p, onClick: () => go(p) }, fileIcon("x", { t: "d", mode: 0 }, 18), t)));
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
      ctx.setTitle?.(cwd === BIN ? "Recycle Bin" : (parts.at(-1) === "C" ? "C:" : parts.at(-1)) ?? "Files");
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
      const K = { ArrowDown: () => pick(N3[Math.min(N3.length - 1, i + 1)]), ArrowUp: () => pick(N3[Math.max(0, i - 1)]), Enter: () => sel && open(sel), Delete: () => sel && act.del(sel), F2: () => sel && act.rename(sel), Backspace: () => !bU.disabled && go(dirname(cwd)) }[e.key];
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
    return { close: off, open: (a) => a.path && go(a.path) };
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
      who.forEach((w, i) => {
        const sh = (2 - i) * 3, v = mode >> sh & 7;
        grid.append(h("b.l", {}, w), ...bits.map(([l, n, b]) => h("button.pc-b", { type: "button", class: v & b ? "on" : "", ariaPressed: String(!!(v & b)), ariaLabel: `${w}: ${n}`, onClick: () => {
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
    const R2 = ctx.lab.report;
    const S = ctx.state;
    const F = R2.fields.map((f) => {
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
        res.append(h("div.r-ok", {}, line("check", 22), h("div", {}, h("b", {}, "Report accepted"), h("p", {}, R2.success), R2.flag && h("code.flag", {}, R2.flag))));
        anim(res, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
        S?.set("report.ok");
      } else {
        play("bad");
        res.append(h("p.r-no", {}, `${ok} of ${F.length} correct. Check the fields marked below against the evidence.`));
        el.querySelector(".bad")?.focus();
      }
    };
    el.append(h("form.report", { onSubmit: submit }, h("h2", {}, R2.title), h("p.dim", {}, R2.intro), res, F.map((x) => x.row), h("button.btn.pri", { type: "submit" }, "Submit report")));
  }
};

// src/apps/builder.js
var pins = (x, y, w, hh, gap, c, r = 1) => {
  const g = s("g", { fill: c });
  for (let i = x; i < x + w; i += gap) for (let j = y; j < y + hh; j += gap) g.append(s("rect", { x: i, y: j, width: r * 2, height: r * 2, rx: 0.4 }));
  return g;
};
var R = (x, y, w, hh, fill, o = {}) => s("rect", { x, y, width: w, height: hh, fill, ...o });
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
    const tray = h("div.pb-tray"), svg = s("svg", { viewBox: "0 0 720 540", class: "pb-board", role: "img", "aria-label": "Motherboard" }), info = h("div.pb-info", { role: "status" }), screen = h("div.pb-screen", { hidden: true });
    const pw = h("button.btn.pri", { type: "button", onClick: () => power() }, line("power", 16), " Power on");
    el.append(h("div.pb", {}, tray, h("div.pb-stage", {}, svg, screen), h("div.pb-foot", {}, info, pw)));
    const say = (t, bad) => {
      clear(info).append(t);
      info.classList.toggle("bad", !!bad);
    };
    const base = s("g");
    svg.append(base);
    base.append(R(20, 20, 670, 500, "#14312a", { rx: 14 }), R(20, 20, 670, 500, "none", { rx: 14, stroke: "#2a5a4c", "stroke-width": 2 }));
    svg.prepend(s("defs", {}, s("clipPath", { id: "pcb" }, R(22, 22, 666, 496, "#000", { rx: 12 }))));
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
    for (const id of ["cooler", "cpu", "A1", "A2", "B1", "B2", "m2", "pcie", "atx"]) svg.append(sg[id]);
    svg.append(ledG, layer);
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
      const k = svg.getScreenCTM().a;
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
    const near = (cx, cy, p) => {
      const M = svg.getScreenCTM(), x = (cx - M.e) / M.a, y = (cy - M.f) / M.d;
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
      svg.classList.remove("on");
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
      svg.classList.add("on");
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
      let go = true;
      const b = h("button.btn.sm", { type: "button", onClick: () => {
        go = false;
        stopAll();
        setup();
      } }, "Enter setup");
      show("fw", h("div.fw-logo", {}, "HARBOUR X8"), h("p", {}, `Memory: ${32 / (inst.A2 && inst.B2 ? 1 : ["A1", "A2", "B1", "B2"].filter((x) => inst[x]).length === 2 ? 1 : 2)} GB${inst.A2 && inst.B2 ? ", dual channel" : ", single channel (slower)"}`), h("p.dim", {}, "Press Del or F2 to enter firmware setup"), b);
      b.focus();
      const k = (e) => {
        if ((e.key === "Delete" || e.key === "F2") && go) {
          e.preventDefault();
          go = false;
          stopAll();
          setup();
        }
      };
      screen.onkeydown = k;
      screen.tabIndex = -1;
      wait(5200, () => go && boot());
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
            const H = li.offsetHeight + 6;
            let to = i;
            drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
              li.style.transform = `translateY(${dy}px)`;
              to = Math.max(0, Math.min(2, Math.round(i + dy / H)));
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
      const on = [7, 6, 5, 4, 3, 2, 1, 0].filter((b) => v >> b & 1).map((b) => 2 ** b);
      clear(eq).append(on.length ? `${on.join(" + ")} = ${v}` : "All bits off = 0");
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
var hx = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, "0");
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
    } }), go = h("input.hx-go", { placeholder: "Go to offset, like 1A0", spellcheck: false, ariaLabel: "Go to offset", onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        const n = parseInt(go.value.replace(/^0x/i, ""), 16);
        if (n >= 0 && n < b.length) {
          sel(n, n);
          reveal(n);
          S?.set("hex.goto");
        } else play("bad");
      }
    } });
    const sigs = h("details.hx-sig", {}, h("summary", {}, "File signature table"), h("table", {}, MAGIC.map(([x, t, d]) => h("tr", {}, h("td", {}, h("code", {}, x)), h("td", {}, h("code", {}, t)), h("td", {}, d)))));
    el.append(h("div.hx", {}, h("div.hx-l", {}, list2, sigs), h("div.hx-c", {}, h("div.hx-tools", {}, q, go), h("div.hx-head", {}, h("span", {}, "Offset"), h("span", {}, [...Array(16).keys()].map((i) => hx(i)).join(" ")), h("span", {}, "Text")), pane, bar), insp));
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
        const H = h("span.hx-h"), T3 = h("span.hx-t");
        for (let i = 0; i < COLS; i++) {
          const o = r * COLS + i;
          if (o >= b.length) {
            H.append(h("i", {}, "  "));
            continue;
          }
          const c = b[o];
          const k = (o >= lo && o <= hi ? "s " : "") + (c === 0 ? "zero" : c > 31 && c < 127 ? "asc" : "");
          H.append(h("i", { class: k, "data-o": o }, hx(c)));
          T3.append(h("i", { class: k, "data-o": o }, c > 31 && c < 127 ? String.fromCharCode(c) : "·"));
        }
        rows.append(h("div.hx-row", {}, h("span.hx-o", {}, hx(r * COLS, 8)), H, T3));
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
    const box = (x, y, w, hh, t) => {
      const v = s("text", { x: x + w / 2, y: y + hh - 9, "text-anchor": "middle", class: "v" });
      const g = s("g", { class: "bx" }, s("rect", { x, y, width: w, height: hh, rx: 7 }), s("text", { x: x + w / 2, y: y + 14, "text-anchor": "middle", class: "l" }, t), v);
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
        const w = v & 255;
        M.z = w === 0;
        if (keep) {
          M.r[r] = w;
          M.hit = r;
        }
        if (M.c) {
          S?.set("cpu.carry");
          if (cur === "wallet.asm" && o < 5) S?.set("cpu.wrapped");
        }
        return w;
      };
      const J2 = (go) => {
        if (go) M.pc = x;
        say(go ? `Execute. The condition holds, so the program counter jumps to ${x}.` : "Execute. The condition does not hold, so carry on with the next instruction.");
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
          const w = alu(old + y);
          say(`Execute. The ALU adds ${old} + ${y} = ${old + y}.${M.c ? ` That needs nine bits. Only eight fit, so ${REG[r]} becomes ${w} and the carry flag turns on.` : ""}`, M.c);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 5:
        case 6: {
          const y = o === 5 ? x : M.r[x & 3];
          const w = alu(old - y);
          say(`Execute. The ALU subtracts ${old} - ${y} = ${old - y}.${M.c ? ` Below zero does not fit in a byte, so it wraps round to ${w}.` : ""}${M.z ? " The result is zero, so the zero flag turns on." : ""}`, M.c);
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
    let ord = [...START], solved = false, timer = 0;
    const L = h("ol.sl-l"), note = h("p.sl-n", { role: "status" }, "Drag the rows so the fastest is at the top. Then check your order.");
    const pane = h("div.sl-p");
    const dl = () => {
      clear(L).append(...ord.map((id, i) => {
        const [n, t, w, sz] = T2[id];
        const mv = (d) => {
          const j = i + d;
          if (j < 0 || j > 7) return;
          [ord[i], ord[j]] = [ord[j], ord[i]];
          play("tick");
          dl();
          L.children[j].focus();
        };
        const li = h("li", { tabIndex: 0, class: solved ? "ok" : "", ariaLabel: `${n}, position ${i + 1}. Use the arrow keys to move it.`, onKeydown: (e) => {
          if (solved) return;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            mv(e.key === "ArrowUp" ? -1 : 1);
          }
        }, onPointerdown: (e) => {
          if (solved) return;
          const H = li.offsetHeight + 6;
          let to = i;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(7, Math.round(i + dy / H)));
            [...L.children].forEach((x, k) => {
              if (x === li) return;
              x.style.transform = k > i && k <= to ? `translateY(${-H}px)` : k < i && k >= to ? `translateY(${H}px)` : "";
            });
          }, end: (_, m) => {
            if (m) {
              ord.splice(to, 0, ord.splice(i, 1)[0]);
              play("snap");
            }
            dl();
          } });
        } }, line("grid", 14), h("b", {}, n), h("span.dim", {}, sz), solved && h("span.sl-t", {}, t), solved && h("span.sl-w", {}, w));
        return li;
      }));
    };
    const check = () => {
      const bad = ord.findIndex((x, i) => x !== i);
      if (bad < 0) {
        solved = true;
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
    const W = { row: ["Row by row", () => Array.from({ length: 256 }, (_, i) => i)], col: ["Column by column", () => Array.from({ length: 256 }, (_, i) => i % 16 * 16 + (i >> 4))], rnd: ["At random", () => {
      let a = 7;
      return Array.from({ length: 256 }, () => {
        a = a * 1103515245 + 12345 & 2147483647;
        return (a >> 8) % 256;
      });
    }], small: ["A small area, 8 times over", () => Array.from({ length: 256 }, (_, i) => i % 32)] };
    const run = () => {
      clearTimeout(timer);
      const seq = W[mode][1]();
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
      const go = () => {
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
        if (i < 256) timer = setTimeout(go, 22);
        else {
          const r = Math.round(hit / 256 * 100);
          S?.set("cache." + mode, r);
          play(r > 70 ? "good" : "tick");
          log.textContent = { row: "Neighbours are fetched together in lines of four, so after each miss the next three reads are hits.", col: "Each step lands in a different line. By the time you come back, the line has been thrown out. Same data, same amount of work, about four times slower.", rnd: "Random jumps give the cache nothing to predict, so almost every read goes all the way to RAM.", small: "All of it fits in the cache. After the first pass, everything is already there." }[mode];
        }
      };
      go();
    };
    const seg = h("div.seg.wrap", {}, Object.entries(W).map(([k, [t]]) => h("button", { type: "button", class: k === mode ? "on" : "", onClick: (e) => {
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
var hx2 = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, "0");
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
      clear(tb).append(h("tr", {}, ["Page", "Frame in RAM", "Rights", "Holds"].map((t) => h("th", {}, t))), ...pt.map(([p, f, r, w], i) => h("tr", { tabIndex: 0, class: pick === i ? "on" : "", onClick: () => sel(i), onKeydown: (e) => e.key === "Enter" && sel(i) }, h("td", {}, h("code", {}, hx2(p, 5))), h("td", {}, h("code", {}, f == null ? "not in RAM" : hx2(f, 5))), h("td", {}, h("code", {}, r)), h("td", {}, w))));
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
    const tabs = h("div.apptabs", { role: "tablist" }, [["Read memory", V1], ["Address translation", V2], ["Buffer overflow", V3]].map(([t, w], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w);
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
  const P = J.map(([n, a, b], i) => ({ i, n, a, b, left: b, first: null, end: 0 }));
  const G = [];
  let t = 0, Q = [], sw = 0, last = -1;
  const arr = /* @__PURE__ */ new Set();
  const add = (T3) => {
    for (const p of P) if (!arr.has(p.i) && p.a <= T3) {
      arr.add(p.i);
      Q.push(p);
    }
  };
  add(0);
  while (P.some((p) => p.left)) {
    if (!Q.length) {
      t++;
      add(t);
      continue;
    }
    if (alg === "sjf") Q.sort((x, y) => x.left - y.left || x.a - y.a);
    const p = Q.shift();
    const run = alg === "rr" ? Math.min(q, p.left) : p.left;
    if (last >= 0 && last !== p.i) sw++;
    last = p.i;
    p.first ??= t;
    G.push({ i: p.i, s: t, e: t + run });
    for (let k = 1; k <= run; k++) add(t + k);
    t += run;
    p.left -= run;
    if (p.left) Q.push(p);
    else p.end = t;
  }
  return { G, total: t, sw, resp: P.map((p) => p.first - p.a), wait: P.map((p) => p.end - p.a - p.b) };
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
      const R2 = schedule(alg, q);
      clear(gantt);
      const rows = J.map(([n, a, , c], i) => {
        const r = h("div.sc-r", {}, h("span.sc-n", {}, n), h("div.sc-t", {}, h("i.sc-a", { style: { left: a / R2.total * 100 + "%" }, title: `Arrives at ${a} ms` })));
        gantt.append(r);
        return r.lastChild;
      });
      gantt.append(h("div.sc-x", {}, h("span"), h("div", {}, [0, 0.25, 0.5, 0.75, 1].map((f) => h("small", { style: { left: f * 100 + "%" } }, Math.round(R2.total * f) + " ms")))));
      let k = 0;
      const go = () => {
        const g = R2.G[k++];
        if (!g) return done(R2);
        const b = h("b", { style: { left: g.s / R2.total * 100 + "%", width: (g.e - g.s) / R2.total * 100 + "%", background: J[g.i][3] }, title: `${g.s} to ${g.e} ms` });
        rows[g.i].append(b);
        if (!calm()) b.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 40 + (g.e - g.s) * 18 });
        timer = setTimeout(go, calm() ? 0 : 40 + (g.e - g.s) * 18);
      };
      go();
    };
    const done = (R2) => {
      play("tick");
      clear(tab).append(h("tr", {}, ["Process", "Arrives", "Needs", "First runs after", "Total wait"].map((t) => h("th", {}, t))), ...J.map(([n, a, b], i) => h("tr", { class: i === 2 ? "on" : "" }, h("td", {}, n), h("td", {}, a + " ms"), h("td", {}, b + " ms"), h("td", {}, h("b", {}, R2.resp[i] + " ms")), h("td", {}, R2.wait[i] + " ms"))));
      note.textContent = `${R2.sw} context switches. ${{ fcfs: `The mouse click waited ${R2.resp[2]} ms behind the backup. On a real desktop that feels frozen.`, sjf: "Short jobs jump the queue. Great on average, but the CPU has to guess how long each job is, and long jobs can starve.", rr: `Everyone gets ${q} ms, then goes to the back of the queue. The mouse click started after ${R2.resp[2]} ms.` }[alg]}`;
      S?.set("sched." + alg);
      if (alg === "rr") {
        S?.set("sched.quantum", q);
        if (R2.resp[2] <= 4) S?.set("sched.snappy");
        if (q === 1) S?.set("sched.switches", R2.sw);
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
    const tabs = h("div.apptabs", { role: "tablist" }, [["Sharing one core", V1], ["Many cores", V2], ["Race condition", V3]].map(([t, w], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w);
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
    const m = ctx.machine, S = ctx.state, P = m.procs;
    const pane = h("div.tm-p");
    let tab = "procs", sort = ["name", 1], sel = null, q = "", tree = false, hist = { cpu: Array(60).fill(8), mem: Array(60).fill(41), disk: Array(60).fill(3), net: Array(60).fill(2) }, met = "cpu";
    const ws = m.skin === "ws";
    const total = (k) => P.list.reduce((a, p) => a + p[k], 0);
    const mb = (p) => (p.rss / 1024).toFixed(1);
    const heat = (v, hi) => {
      const a = Math.min(1, v / hi);
      return a > 0.02 ? `rgba(255,150,40,${(0.08 + a * 0.5).toFixed(2)})` : "";
    };
    const end = (p, all) => {
      if (!p) return;
      if (m.endTask && !P.critical.has(p.name)) {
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
      if (P.critical.has(p.name) && ws) return ctx.desk.stop?.(p);
      const kids = all ? sub(p) : [];
      for (const k of kids.reverse()) P.kill(k.pid, 9, null);
      const r = P.kill(p.pid, 9, { name: "root" });
      if (r === "ok") {
        play("close");
        S?.note("killed", p.name);
        S?.set("tm.ended:" + p.name);
        if (all) S?.set("tm.tree:" + p.name);
      }
      sel = null;
      draw();
    };
    const sub = (p) => P.kids(p.pid).flatMap((k) => [k, ...sub(k)]);
    const ask = (p, all) => {
      const n = all ? sub(p).length : 0;
      const d = h("div.tm-ask", { role: "alertdialog" }, h("b", {}, all && n ? `End ${p.name} and ${n} child process${n > 1 ? "es" : ""}?` : `End ${p.name}?`), h("p.dim", {}, P.critical.has(p.name) ? "Warning: this looks like a system process. Ending it may stop the whole computer." : "Unsaved work in it will be lost."), h("div", {}, h("button.btn.sm", { type: "button", onClick: () => d.remove() }, "Cancel"), h("button.btn.sm.warnb", { type: "button", onClick: () => {
        d.remove();
        end(p, all);
      } }, all && n ? "End tree" : "End process")));
      el.append(d);
      anim(d, [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 130 });
      d.querySelector(".warnb").focus();
    };
    const props = (p) => {
      const par = P.get(p.ppid);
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
      ctx.desk.menu(e, [{ label: "Details", run: () => props(p) }, { label: "Open file location", off: !p.path, run: () => loc(p) }, null, { label: "End process", danger: true, run: () => ask(p) }, { label: "End process tree", danger: true, off: !P.kids(p.pid).length, run: () => ask(p, true) }]);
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
        if (e.key === "Delete" && sel) ask(P.get(sel));
        if (e.key === "Enter" && sel) props(P.get(sel));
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
      } }), " Show as a tree"), h("span.sp"), h("button.btn.sm", { type: "button", onClick: () => sel ? props(P.get(sel)) : hint() }, "Details"), h("button.btn.sm.warnb", { type: "button", onClick: () => sel ? ask(P.get(sel)) : hint() }, "End process")), table];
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
        const go2 = (p, d) => {
          if (seen.has(p.pid)) return;
          seen.add(p.pid);
          L.push([p, d]);
          P.list.filter((x) => x.ppid === p.pid && x !== p).forEach((k) => go2(k, d + 1));
        };
        P.list.filter((p) => !P.get(p.ppid) || p.ppid === p.pid).forEach((p) => go2(p, 0));
        L = L.filter(([p]) => f(p));
      } else L = [...P.list].filter(f).sort((a, b) => {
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
    const graph = (k, W, H) => {
      const d = hist[k];
      const pt = d.map((v, i) => `${(i / 59 * W).toFixed(1)},${(H - Math.min(100, v) / 100 * H).toFixed(1)}`).join(" ");
      return s("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", class: "tm-gr" }, ...W > 200 ? [1, 2, 3].map((i) => s("path", { d: `M0 ${H / 4 * i}H${W}`, class: "gl" })) : [], s("polygon", { points: `0,${H} ${pt} ${W},${H}`, fill: M[k][1], opacity: 0.16 }), s("polyline", { points: pt, fill: "none", stroke: M[k][1], "stroke-width": 1.8, "vector-effect": "non-scaling-stroke" }));
    };
    const drawPerf = () => {
      clear(pane).append(h("div.tm-perf", {}, h("div.tm-pl", {}, Object.entries(M).map(([k, [t2, , f]]) => h("button", { type: "button", class: met === k ? "on" : "", onClick: () => {
        met = k;
        drawPerf();
      } }, graph(k, 90, 44), h("span", {}, h("b", {}, t2), h("small", {}, f()))))), h("div.tm-pr", {}, h("div.tm-ph", {}, h("h2", {}, M[met][0]), h("span.dim", {}, M[met][3])), h("small.dim", {}, "Last 60 seconds"), graph(met, 600, 220), h("dl.tm-st", {}, { cpu: [["Use", M.cpu[2]()], ["Speed", "4.41 GHz"], ["Processes", P.list.length], ["Threads", total("threads")], ["Up time", "3:17:42:09"], ["L3 cache", "32 MB"]], mem: [["In use", (6.2 + total("rss") / 4e6).toFixed(1) + " GB"], ["Available", (9.6 - total("rss") / 4e6).toFixed(1) + " GB"], ["Cached", "4.8 GB"], ["Speed", "5600 MT/s"]], disk: [["Active", M.disk[2]()], ["Read", "1.2 MB/s"], ["Write", total("disk").toFixed(1) + " MB/s"], ["Response", "0.3 ms"]], net: [["Send", (total("net") * 0.7).toFixed(1) + " Mbps"], ["Receive", (total("net") * 0.3).toFixed(1) + " Mbps"], ["Address", "10.20.4.31"]] }[met].map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, String(b))))))));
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
    const go = (t2) => {
      tab = t2;
      for (const b of tabs.children) b.classList.toggle("on", b.dataset.t === t2);
      clear(pane);
      if (t2 === "procs") pane.append(...procs());
      if (t2 === "start") drawStart();
      else draw();
      S?.set("tm.tab:" + t2);
    };
    const tabs = h("div.apptabs", { role: "tablist" }, [["procs", "Processes"], ["perf", "Performance"], ...m.startup ? [["start", "Start-up apps"]] : []].map(([t2, l]) => h("button", { type: "button", role: "tab", "data-t": t2, onClick: () => go(t2) }, l)));
    el.append(tabs, pane);
    go("procs");
    const t = setInterval(() => {
      P.tick();
      hist.cpu.push(Math.min(100, total("cpu") + Math.random() * 4));
      hist.mem.push(38 + total("rss") / 1024 / 160 + Math.random());
      hist.disk.push(Math.min(100, total("disk") * 1.6 + Math.random() * 3));
      hist.net.push(Math.min(100, total("net") + Math.random() * 2));
      for (const k in hist) hist[k].shift();
      if (!el.querySelector(".tm-ask")) draw();
    }, 1300);
    const off = P.on(() => tab === "procs" && drawProcs());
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
    const on = (e) => {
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
    T3.subs.add(on);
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
      T3.subs.delete(on);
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
    const go = () => {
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
    b.append(h("h2", {}, "Download 64 GB more RAM"), h("p", {}, "100% free. No screwdriver needed. Doctors hate it."), h("button.btn.pri", { type: "button", onClick: go }, "DOWNLOAD NOW"));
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
      const put = (f, i, k) => {
        b[i] = { f, k };
        f.blocks[k] = i;
      };
      const pay = L.find((f) => f.name === "payroll-notes.txt");
      [141, 38, 207].forEach((i, k) => put(pay, i, k));
      let at = 4;
      for (const f of L) {
        if (f === pay) continue;
        for (let k = 0; k < f.n; k++) {
          while (b[at]) at++;
          put(f, at, k);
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
    bar.append(...PT.map(([n, sz, fs, w, c, d]) => h("button", { type: "button", style: { flexGrow: w * 100, "--c": c }, onClick: (e) => {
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
    const hl = (f, on) => f.blocks.forEach((i) => cells[i].classList.toggle("hl", on));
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
          const H = li.offsetHeight + 4;
          let to = k;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(pick.length - 1, Math.round(k + dy / H)));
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
      const go = () => {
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
        setTimeout(go, calm() ? 0 : 70);
      };
      go();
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
  const [M, H, D, O, W] = p.f.map((s2) => [...s2].sort((a, b) => a - b));
  const step = (a, n) => {
    const d2 = a[1] - a[0];
    return a.length > 2 && a[0] === 0 && a.every((x, i) => x === i * d2) && a.at(-1) + d2 >= n ? d2 : 0;
  };
  const ms = step(M, 60), hs = step(H, 24);
  let t;
  if (H.length === 24) t = M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : M.length === 1 ? M[0] ? `Every hour, at ${M[0]} minute${M[0] > 1 ? "s" : ""} past` : "Every hour, on the hour" : `Every hour, at minutes ${list(M)}`;
  else if (M.length === 1 && hs) t = `Every ${hs} hours, at ${M[0] ? M[0] + " minutes past" : "the full hour"}`;
  else if (M.length * H.length <= 6) t = "At " + list(H.flatMap((x) => M.map((y) => `${p2(x)}:${p2(y)}`)));
  else {
    const run = H.length > 2 && H.every((x, i) => x === H[0] + i);
    t = `${M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : "At minutes " + list(M)}, ${run ? `from ${p2(H[0])}:00 to ${p2(H.at(-1))}:59` : "in the hours " + list(H)}`;
  }
  const wd = W.join();
  const w = wd === "1,2,3,4,5" ? "from Monday to Friday" : wd === "0,6" ? "on weekends" : "on " + list(W.map((x) => DN[x]));
  const d = `on day ${list(D)} of the month`;
  const parts = [];
  if (D.length < 31 && W.length < 7 && !p.star[2] && !p.star[4]) parts.push(`${d}, and also ${w}`);
  else {
    if (D.length < 31) parts.push(d);
    if (W.length < 7) parts.push(w);
  }
  if (!parts.length && O.length === 12) t += H.length < 24 ? ", every day" : "";
  if (O.length < 12) parts.push("in " + list(O.map((x) => MN[x - 1])));
  return `${t}${parts.length ? ", " + parts.join(", ") : ""}.`;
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
      const on = (k) => !p.error && [...p.f[1]].some((H) => [...p.f[0]].some((M) => cronDue(p, Date.UTC(y, mo, k, H, M))));
      const today = Math.floor(now() / 864e5) * 864e5;
      clear(cal).append(h("div.pl-ch", {}, h("button.ib", { type: "button", ariaLabel: "Previous month", onClick: () => {
        view = Date.UTC(y, mo - 1, 1);
        month();
      } }, line("back", 16)), h("b", {}, `${MN[mo]} ${y}`), h("button.ib", { type: "button", ariaLabel: "Next month", onClick: () => {
        view = Date.UTC(y, mo + 1, 1);
        month();
      } }, line("fwd", 16))), h("div.pl-cg", {}, ["M", "T", "W", "T", "F", "S", "S"].map((x) => h("small", {}, x)), Array.from({ length: first }, () => h("span")), Array.from({ length: n }, (_, k) => h("span", { class: `${on(k + 1) ? "on" : ""} ${Date.UTC(y, mo, k + 1) === today ? "now" : ""}` }, k + 1))));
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
      if (go.busy) return;
      go.busy = true;
      busy.textContent = "Moving the clock…";
      await Y.skip(Math.max(0, to - now()));
      go.busy = false;
      tick();
      draw();
      play("open");
      busy.textContent = t;
      anim(clock, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 });
      S?.set("clock.moved", Math.round(to / 6e4));
      ctx.desk.tick?.();
    };
    const go = {};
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
    let unit = "", pri = 7, q = "", range = null, sel = null, raf = 0;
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
      const n = 60, w = (b - a) / n;
      const B = Array.from({ length: n }, () => ({ e: 0, w: 0, i: 0 }));
      for (const x of E) B[Math.min(n - 1, Math.floor((x.t - a) / w))][cls(x.pri)]++;
      const mx = Math.max(1, ...B.map((x) => x.e + x.w + x.i));
      clear(chart).append(...B.map((x, i) => h("div.lv-k", { title: `${strftime("%a %H:%M", a + i * w)}: ${x.e + x.w + x.i} events${x.e ? `, ${x.e} errors` : ""}` }, ["i", "w", "e"].map((k) => x[k] ? h("i." + k, { style: { height: Math.max(2, x[k] / mx * 100) + "%" } }) : null))), brush);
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
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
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

export {
  APPS
};
