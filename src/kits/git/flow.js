// Lines of work: switch, checkout, branch, merge and stash.
import { normalize } from '../../core/vfs.js';
import { SUB, USE, opt, Usage, usage, track, badRef, takeFiles, signer, clean, pick, longStatus, headName } from './cmd.js';
import * as W from './work.js'; import * as S from './show.js';
import { GitErr, die, Z, cmp, lines, subject, Index } from './repo.js';
export const treeMap = (R, id) => (id ? R.files(R.commit(id).tree) : new Map());
export const full = (n) => 'refs/heads/' + n;
export const others = (g) => { // the main folder and every extra worktree
  const R = g.R, out = [{ path: R.cd.replace(/\/\.git$/, ''), gd: R.cd }];
  for (const [n, x] of g.vfs.tryGet(R.cd + '/worktrees')?.c ?? []) { const f = x.c?.get('gitdir')?.data; if (f) out.push({ path: f.trim().replace(/\/\.git$/, ''), gd: `${R.cd}/worktrees/${n}`, name: n }); }
  const bare = /^\s*bare\s*=\s*true/m.test(g.vfs.tryGet(R.cd + '/config')?.data ?? '');
  return out.map((w) => { const h = g.vfs.tryGet(w.gd + '/HEAD')?.data.trim() ?? ''; return { ...w, bare: bare && w.gd === R.cd, branch: h.startsWith('ref: refs/heads/') ? h.slice(16) : null, head: h.startsWith('ref: ') ? R.ref(h.slice(5)) : h }; });
};
export const inUse = (g, b, self = true) => others(g).find((w) => !w.bare && w.branch === b && (self || w.gd !== g.R.gd));
const raw = (t, code = 1) => { const e = new GitErr('', code); e.raw = t; return e; };

// ---------- moving HEAD ----------
const DETACHED = (n) => `Note: switching to '${n}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nOr undo this operation with:\n\n  git switch -\n\nTurn off this advice by setting config variable advice.detachedHead to false\n\n`;
function leave(g, to) { // what Git says when you walk away from commits that no branch knows
  const R = g.R, h = R.head(); if (R.branch() || !h) return;
  const T = [...R.refs()].filter(([k]) => !/^refs\/(stash|bisect)/.test(k)).map(([, v]) => R.peel(v)).filter(Boolean);
  const L = R.walk([h], { not: [...T, to].filter(Boolean) }), n = L.length;
  if (!n) { if (h !== to) g.err(`Previous HEAD position was ${g.one(h)}\n`); return; }
  g.err(`Warning: you are leaving ${n} commit${n > 1 ? 's' : ''} behind, not connected to\nany of your branches:\n\n${L.slice(0, 4).map((c) => `  ${g.one(c.id)}\n`).join('')}${n > 4 ? ` ... and ${n - 4} more.\n` : ''}\n${g.advice('detachedHead') ? `If you want to keep ${n > 1 ? 'them' : 'it'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${R.ab(h)}\n\n` : ''}`);
  g.sh.note('git-left-behind', h);
}
function localChanges(g, id) { const st = W.status(g.R, { renames: false, head: id }), M = new Map(); for (const e of st.staged) M.set(e.p, e.st); for (const e of st.work) M.set(e.p, M.get(e.p) === 'A' ? 'A' : e.st); g.out([...M].sort((a, b) => cmp(a[0], b[0])).map(([p, s]) => `${s}\t${p}\n`).join('')); }
export async function go(g, { id, branch, name, make, reset, force, quiet, detach }) { // to a branch or to a commit
  const R = g.R, was = R.head(), from = R.branch() ?? was ?? ''; const x = R.index();
  if (x.U.size && !force) throw raw([...x.U.keys()].sort(cmp).map((p) => `${p}: needs merge\n`).join('') + 'error: you need to resolve your current index first\n');
  if (id) W.moveTo(R, treeMap(R, was), treeMap(R, id), { force });
  if (!quiet && !force && id) localChanges(g, id);
  if (branch) {
    if (id) leave(g, id);
    if ((make || reset) && id) R.setRef(full(branch), id, `branch: ${R.ref(full(branch)) ? 'Reset to' : 'Created from'} ${name}`);
    R.setHead(full(branch), `checkout: moving from ${from} to ${branch}`, was);
  } else {
    if (!R.branch()) leave(g, id); else if (!quiet && !detach && g.advice('detachedHead')) g.err(DETACHED(name));
    R.setHead(id, `checkout: moving from ${from} to ${name}`, was); if (!quiet) g.err(`HEAD is now at ${g.one(id)}\n`);
  }
  g.sh.note('git-switch', branch ?? 'detached'); await g.hook('post-checkout', [was ?? Z, id ?? Z, '1']);
}
export function setUp(g, b, r) { // remember which remote branch belongs to b
  const R = g.R, m = /^refs\/remotes\/([^/]+)\/(.+)$/.exec(r); R.setConf(`branch.${b}.remote`, m ? m[1] : '.'); R.setConf(`branch.${b}.merge`, m ? full(m[2]) : r);
  if (m && R.yes('branch.autosetuprebase')) R.setConf(`branch.${b}.rebase`, 'true');
  return `branch '${b}' set up to track '${R.shortRef(r)}'.\n`;
}
export const guess = (R, n) => { const L = [...R.refs('refs/remotes/').keys()].filter((k) => k.split('/').slice(3).join('/') === n && n !== 'HEAD'); return L.length === 1 ? L[0] : null; };
function busy(g) { const R = g.R; const w = [['MERGE_HEAD', 'merging', 'merge'], ['rebase-merge', 'rebasing', 'rebase'], ['CHERRY_PICK_HEAD', 'cherry-picking', 'cherry-pick'], ['REVERT_HEAD', 'reverting', 'revert']].find(([f]) => R.exists(f)); if (w) die(`cannot switch branch while ${w[1]}\nConsider "git ${w[2]} --quit" or "git worktree add".`); }
async function toBranch(g, n, o) {
  const R = g.R, w = inUse(g, n, false); if (w && !o['ignore-other-worktrees']) die(`'${n}' is already used by worktree at '${w.path}'`);
  if (R.branch() === n && !o.force) { localChanges(g); if (!o.quiet) g.err(`Already on '${n}'\n`); }
  else { await go(g, { id: R.ref(full(n)), branch: n, force: o.force, quiet: o.quiet }); if (!o.quiet) g.err(`Switched to branch '${n}'\n`); }
  if (!o.quiet) g.out(track(g, n));
}
export async function create(g, n, start, o, reset) {
  const R = g.R; if (badRef(n)) die(`'${n}' is not a valid branch name`); if (R.ref(full(n)) && !reset) die(`a branch named '${n}' already exists`);
  if (!R.head() && !start) { R.setHead(full(n)); g.err(`Switched to a new branch '${n}'\n`); g.sh.note('git-switch', n); return 0; }
  const x = R.rev(start ?? 'HEAD', { cwd: g.cwd }); if (!x) die(o.sw ? `invalid reference: ${start}` : `'${start}' is not a commit and a branch '${n}' cannot be created from it`);
  const id = R.peel(x) ?? die(`Cannot switch branch to a non-commit '${start}'`), had = !!R.ref(full(n));
  await go(g, { id, branch: n, name: start ?? 'HEAD', make: true, force: o.force, quiet: o.quiet });
  const r = start && R.dwim(start)[0]; if (o.track !== false && r && (r.startsWith('refs/remotes/') || (o.track && r.startsWith('refs/')))) g.out(setUp(g, n, r));
  if (!o.quiet) g.err(had ? `Switched to and reset branch '${n}'\n` : `Switched to a new branch '${n}'\n`); return 0;
}
function orphan(g, n, empty) { const R = g.R; if (R.ref(full(n))) die(`a branch named '${n}' already exists`); if (empty) { for (const p of R.index().E.keys()) W.drop(R, p); R.saveIndex(new Index()); } R.setHead(full(n)); g.err(`Switched to a new branch '${n}'\n`); return 0; }
const back = (R, n) => (n === '-' ? R.prev(1) ?? die('invalid reference: @{-1}') : n);
USE.switch = 'switch [<options>] [<branch>]';
SUB.switch = async (g) => {
  const [o, r] = opt(g, 'c create=; C force-create=; d detach; f force; discard-changes; t track; guess; q quiet; orphan=; m merge; ignore-other-worktrees; progress'); const R = g.need(); o.force ||= o['discard-changes']; o.sw = true;
  if (o.orphan) return orphan(g, o.orphan, true); busy(g); if (o.create) return create(g, o.create, r[0], o); if (o['force-create']) return create(g, o['force-create'], r[0], o, true);
  if (r.length > 1) die('only one reference expected'); let n = r[0] ?? (o.detach ? 'HEAD' : die('missing branch or commit argument')); n = back(R, n);
  if (!o.detach && R.ref(full(n))) return toBranch(g, n, o); const kind = R.dwim(n)[0];
  if (o.track && kind?.startsWith('refs/remotes/')) return create(g, kind.split('/').slice(3).join('/'), n, o);
  if (!o.detach && o.guess !== false) { const u = guess(R, n); if (u) return create(g, n, R.shortRef(u), o); }
  const id = R.rev(n, { cwd: g.cwd }); if (!id) die(`invalid reference: ${n}`);
  if (!o.detach) { const e = new GitErr(`a branch is expected, got ${kind?.startsWith('refs/tags/') ? 'tag' : kind?.startsWith('refs/remotes/') ? 'remote branch' : 'commit'} '${n}'`); if (g.advice('suggestDetachingHead')) e.after = 'hint: If you want to detach HEAD at the commit, try again with the --detach option.\n'; throw e; }
  return go(g, { id: R.peel(id), name: n, detach: true, force: o.force, quiet: o.quiet });
};
USE.checkout = 'checkout [<options>] <branch>\ncheckout [<options>] [<branch>] -- <file>...';
SUB.checkout = async (g) => {
  const [o, r, dd] = opt(g, 'b=; B=; f force; d detach; t track; guess; q quiet; orphan=; ours; theirs; 2 ours; 3 theirs; p patch; m merge; conflict=; l; ignore-other-worktrees; progress; overlay'); const R = g.need();
  if (o.patch) return pick(g, 'discard', [...r, ...(dd ?? [])]); if (o.orphan) return orphan(g, o.orphan); if (o.b || o.B) { busy(g); return create(g, o.b ?? o.B, r[0], o, !!o.B); }
  const files = (P, src, label) => { const quiet = o.quiet || !!dd; const n = takeFiles(g, P, { src, staged: !!src, work: true, side: o.ours ? 1 : o.theirs ? 2 : 0 }); if (!quiet) g.err(`Updated ${n} path${n === 1 ? '' : 's'} from ${label}\n`); g.sh.note('git-restore', P[0]); return 0; };
  const from = (e) => { const x = g.rev(e); return [R.files(R.peel(x, 'tree')), R.ab(R.peel(x) ?? x)]; };
  if (dd?.length) { if (r.length > 1) die('only one reference expected, 2 given.'); return r.length ? files(dd, ...from(r[0])) : files(dd, null, 'the index'); }
  if (!r.length && !o.detach) { localChanges(g); if (R.branch()) g.out(track(g, R.branch())); return 0; }
  const n = back(R, r[0] ?? 'HEAD'), on = g.vfs.tryGet(normalize(n, g.cwd), { follow: false }), id = R.rev(n, { cwd: g.cwd });
  if (r.length > 1) return id && !on ? files(r.slice(1), ...from(n)) : files(r, null, 'the index'); if (!id && on) return files(r, null, 'the index'); busy(g);
  if (!o.detach && R.ref(full(n))) return toBranch(g, n, o); const kind = R.dwim(n)[0];
  if (id) { if (o.track && kind?.startsWith('refs/remotes/')) return create(g, kind.split('/').slice(3).join('/'), n, o); return go(g, { id: R.peel(id) ?? die(`Cannot switch branch to a non-commit '${n}'`), name: n, force: o.force, quiet: o.quiet, detach: o.detach }); }
  if (!on && o.guess !== false) { const u = guess(R, n); if (u) return create(g, n, R.shortRef(u), o); } return files(r, null, 'the index');
};

// ---------- branch ----------
USE.branch = 'branch [<options>] [-r | -a] [--merged] [--no-merged]\nbranch [<options>] [-f] [--recurse-submodules] <branch-name> [<start-point>]\nbranch [<options>] [-l] [<pattern>...]\nbranch [<options>] [-r] (-d | -D) <branch-name>...\nbranch [<options>] (-m | -M) [<old-branch>] <new-branch>\nbranch [<options>] (-c | -C) [<old-branch>] <new-branch>\nbranch [<options>] [-r | -a] [--points-at]\nbranch [<options>] [-r | -a] [--format]';
function branchDelete(g, r, o) {
  const R = g.R; let code = 0; if (!r.length) die('branch name required');
  for (const n of r) {
    const f = o.remotes ? 'refs/remotes/' + n : full(n), id = R.ref(f), no = (t) => { g.err(t); code = 1; };
    const w = !o.remotes && inUse(g, n); if (w) { no(`error: Cannot delete branch '${n}' checked out at '${w.path}'\n`); continue; }
    if (!id) { no(`error: ${o.remotes ? 'remote-tracking ' : ''}branch '${n}' not found\n`); continue; }
    const u = !o.remotes && R.upstream(n), base = (u && R.ref(u)) || R.head();
    if (!o.D && !o.force && !o.remotes) { if (!R.isAnc(id, base)) { no(`error: the branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'\n`); g.sh.note('git-not-merged', n); continue; } if (u && R.ref(u) && R.head() && !R.isAnc(id, R.head())) g.err(`warning: deleting branch '${n}' that has been merged to\n         '${u}', but not yet merged to HEAD\n`); }
    R.delRef(f); if (!o.remotes) for (const k of ['remote', 'merge', 'rebase', 'description']) R.setConf(`branch.${n}.${k}`, null, { all: true });
    if (!o.quiet) g.out(`Deleted ${o.remotes ? 'remote-tracking ' : ''}branch ${n} (was ${R.ab(id)}).\n`); g.sh.note('git-branch-deleted', n);
  } return code;
}
function branchMove(g, r, o) {
  const R = g.R, cur = R.branch(), cp = o.copy || o.C, [a, b] = r.length > 1 ? r : [cur, r[0]]; if (!b) die('branch name required'); if (!a) die(`cannot ${cp ? 'copy' : 'rename'} the current branch while not on any`); if (badRef(b)) die(`invalid branch name: '${b}'`);
  const id = R.ref(full(a)); if (!id && a !== cur) die(`no branch named '${a}'`); if (R.ref(full(b)) && a !== b && !o.M && !o.C && !o.force) die(`a branch named '${b}' already exists`); if (!id) { R.setHead(full(b)); return 0; }
  const log = R.read('logs/' + full(a)), cf = ['remote', 'merge', 'rebase'].map((k) => [k, R.conf(`branch.${a}.${k}`)]); if (!cp && a !== b) { R.delRef(full(a)); for (const [k] of cf) R.setConf(`branch.${a}.${k}`, null, { all: true }); }
  R.write(full(b), id + '\n'); if (log) R.write('logs/' + full(b), log); for (const [k, v] of cf) if (v) R.setConf(`branch.${b}.${k}`, v); R.log_(full(b), id, id, `Branch: ${cp ? 'copied' : 'renamed'} ${full(a)} to ${full(b)}`);
  if (!cp) for (const w of others(g)) if (w.branch === a) { g.vfs.write(w.gd + '/HEAD', `ref: ${full(b)}\n`, g.who); if (w.gd === R.gd) { const m = `Branch: renamed ${full(a)} to ${full(b)}`; R.log_('HEAD', id, Z, m); R.log_('HEAD', Z, id, m); } } g.sh.note('git-branch-renamed', b); return 0;
}
SUB.branch = (g) => {
  const [o, r] = opt(g, 'a all; r remotes; v verbose; d delete; D; m move; M; c copy; C; f force; l list; show-current; u set-upstream-to=; unset-upstream; t track=?; merged=?; no-merged=?; contains=?; no-contains=?; points-at=; sort=; format=; q quiet; column=?; color=?; i ignore-case; abbrev=');
  const R = g.R, cur = R.branch(), vv = g.args.some((a) => /^-[a-z]*v[a-z]*v/.test(a)) || g.args.filter((a) => a === '-v' || a === '--verbose').length > 1;
  for (const k of ['merged', 'no-merged', 'contains', 'no-contains']) if (o[k] === true) { const i = g.args.findIndex((a) => a === '--' + k); const v = g.args[i + 1]; if (v && v[0] !== '-' && r.includes(v)) { o[k] = v; r.splice(r.indexOf(v), 1); } }
  if (o['show-current']) { g.out(cur ? cur + '\n' : ''); return 0; }
  if (o['set-upstream-to']) { const b = r[0] ?? cur, u = o['set-upstream-to'], x = R.dwim(u)[0]; if (!b) die(`could not set upstream of HEAD to ${u} when it does not point to any branch.`); if (!R.ref(full(b))) die(`branch '${b}' does not exist`); if (!x || !/^refs\/(remotes|heads)\//.test(x)) { const e = new GitErr(`the requested upstream branch '${u}' does not exist`); e.after = 'hint: \nhint: If you are planning on basing your work on an upstream\nhint: branch that already exists at the remote, you may need to\nhint: run "git fetch" to retrieve it.\nhint: \nhint: If you are planning to push out a new local branch that\nhint: will track its remote counterpart, you may want to use\nhint: "git push -u" to set the upstream config as you push.\nhint: Disable this message with "git config advice.setUpstreamFailure false"\n'; throw e; } g.out(setUp(g, b, x)); return 0; }
  if (o['unset-upstream']) { const b = r[0] ?? cur; if (!R.conf(`branch.${b}.merge`)) die(`Branch '${b}' has no upstream information`); for (const k of ['remote', 'merge']) R.setConf(`branch.${b}.${k}`, null, { all: true }); return 0; }
  if (o.delete || o.D) return branchDelete(g, r, o); if (o.move || o.M || o.copy || o.C) return branchMove(g, r, o);
  const flt = o.merged || o['no-merged'] || o.contains || o['no-contains'] || o['points-at'];
  if (r.length && !o.list && !flt && !o.all && !o.remotes) { // a new branch
    const [n, st] = r; if (r.length > 2) throw new Usage(usage('branch')); if (badRef(n)) die(`'${n}' is not a valid branch name`); if (R.ref(full(n)) && !o.force) die(`a branch named '${n}' already exists`); const w = o.force && inUse(g, n); if (w) die(`cannot force update the branch '${n}' used by worktree at '${w.path}'`);
    const id = R.peel(R.rev(st ?? 'HEAD', { cwd: g.cwd }) ?? die(`not a valid object name: '${st ?? cur ?? 'HEAD'}'`)) ?? die(`not a valid branch point: '${st}'`); R.setRef(full(n), id, `branch: ${R.ref(full(n)) ? 'Reset to' : 'Created from'} ${st ?? cur ?? 'HEAD'}`); const rr = st && R.dwim(st)[0]; if (o.track !== false && rr && (rr.startsWith('refs/remotes/') || o.track)) g.out(setUp(g, n, rr)); g.sh.note('git-branch', n); return 0;
  }
  g.setColor(o.color); const L = [], cid = (v) => (v === true ? R.head() : R.needCommit(v)); const ok = (x) => (!o.merged || R.isAnc(x, cid(o.merged))) && (!o['no-merged'] || !R.isAnc(x, cid(o['no-merged']))) && (!o.contains || R.isAnc(cid(o.contains), x)) && (!o['no-contains'] || !R.isAnc(cid(o['no-contains']), x)) && (!o['points-at'] || x === cid(o['points-at']));
  const pat = r.map((p) => W.globRe(p, false)), m = (n) => !pat.length || pat.some((p) => p?.test(n)); const used = new Map(others(g).filter((w) => !w.bare).map((w) => [w.branch, w]));
  if (!o.remotes) { if (!cur && R.head() && !pat.length && ok(R.head())) L.push({ s: '*', n: R.exists('rebase-merge') ? `(no branch, rebasing ${(R.read('rebase-merge/head-name') ?? '').trim().replace('refs/heads/', '')})` : R.exists('BISECT_LOG') ? `(no branch, bisect started on ${R.read('BISECT_START').trim()})` : `(${headName(R)})`, id: R.head(), c: 'green' }); for (const [k, v] of R.refs('refs/heads/')) { const n = k.slice(11); if (m(n) && ok(v)) L.push({ s: n === cur ? '*' : used.has(n) ? '+' : ' ', n, id: v, c: n === cur ? 'green' : used.has(n) ? 'cyan' : null, b: n, ref: k }); } }
  if (o.all || o.remotes) for (const [k, v] of R.refs('refs/remotes/')) { const n = k.slice(13); if (m(n) && ok(v)) L.push({ s: ' ', n: (o.all ? 'remotes/' : '') + n, id: v, c: 'red', to: R.sym(k)?.replace('refs/remotes/', ''), ref: k }); }
  if (o.sort) { const d = o.sort[0] === '-' ? -1 : 1, k = o.sort.replace(/^-/, ''); if (/date$/.test(k)) L.sort((a, b) => (R.commit(a.id).committer.t - R.commit(b.id).committer.t) * d); else if (k === 'refname') L.sort((a, b) => cmp(a.n, b.n) * d); else die(`unknown field name: ${k}`); }
  if (o.format) { for (const l of L) g.out(refFmt(g, o.format, { name: l.ref ?? 'HEAD', id: l.id }) + '\n'); return 0; }
  g.page(); const w = Math.max(0, ...L.map((l) => l.n.length)); for (const l of L) {
    let t = `${l.s} ${l.c ? g.k(l.c, l.n) : l.n}`; if (l.to) t += (o.verbose ? ' '.repeat(w - l.n.length) : '') + ` -> ${l.to}`;
    else if (o.verbose) { const u = l.b && R.upstream(l.b); let a = ''; if (u) { const i = R.ref(u); let d = 'gone'; if (i) { const [x, y] = R.count(l.id, i); d = [x && `ahead ${x}`, y && `behind ${y}`].filter(Boolean).join(', '); } a = vv ? `[${g.k('blue', R.shortRef(u))}${d ? ': ' + d : ''}] ` : d ? `[${d}] ` : ''; } t += ' '.repeat(w - l.n.length) + ` ${R.ab(l.id)} ${vv && l.s === '+' ? `(${g.k('cyan', used.get(l.b).path)}) ` : ''}${a}${R.commit(l.id).subject}`; } g.out(t + '\n');
  } g.sh.note('git-branches');
};
export function refFmt(g, f, { name, id }) { // --format='%(refname:short) %(subject)'
  const R = g.R, o = R.get(id), pc = R.peel(id), c = pc && R.commit(pc), t = o.type === 'tag' ? R.tag(id) : null, P = { committer: t ? null : c?.committer, author: t ? null : c?.author, tagger: t?.tagger, creator: t?.tagger ?? c?.committer };
  return f.replace(/%\(([^)]*)\)/g, (_, k) => {
    const i = k.indexOf(':'), n = i < 0 ? k : k.slice(0, i), a = i < 0 ? '' : k.slice(i + 1); const d = /^(committer|author|tagger|creator)(date|name|email)?$/.exec(n);
    if (d) { const p = P[d[1]]; return !p ? '' : d[2] === 'date' ? S.fmtDate(p, a || 'default', g.now) : d[2] === 'name' ? p.name : d[2] === 'email' ? `<${p.email}>` : `${p.name} <${p.email}>`; }
    const msg = t?.msg ?? c?.msg ?? ''; switch (n) { case 'refname': return a === 'short' ? R.shortRef(name) : name; case 'objectname': return a.startsWith('short') ? R.ab(id) : id; case '*objectname': return t?.object ?? ''; case 'objecttype': return o.type; case '*objecttype': return t?.type ?? ''; case 'subject': return subject(msg); case 'contents': return a === 'subject' ? subject(msg) : msg; case 'upstream': { const u = name.startsWith('refs/heads/') && R.upstream(name.slice(11)); if (!u) return ''; if (a === 'short') return R.shortRef(u); if (!a.startsWith('track')) return u; const z = R.ref(u); if (!z) return '[gone]'; const [x, y] = R.count(id, z); return x || y ? `[${[x && `ahead ${x}`, y && `behind ${y}`].filter(Boolean).join(', ')}]` : ''; } case 'HEAD': return R.headRef() === name ? '*' : ' '; case 'color': return ''; default: return die(`unknown field name: ${k}`); }
  });
}
USE['for-each-ref'] = 'for-each-ref [<options>] [<pattern>]';
SUB['for-each-ref'] = (g) => { const [o, r] = opt(g, 'format=; sort=; count=; points-at='); const R = g.R; let L = [...R.refs()].filter(([k]) => !r.length || r.some((p) => k === p || k.startsWith(p.replace(/\/$/, '') + '/') || W.globRe(p)?.test(k))).map(([name, id]) => ({ name, id })); if (/date$/.test(o.sort ?? '')) { const d = o.sort[0] === '-' ? -1 : 1, t = (x) => R.commit(R.peel(x.id)).committer.t; L.sort((a, b) => (t(a) - t(b)) * d); } if (o.count) L = L.slice(0, +o.count); for (const x of L) g.out((o.format ? refFmt(g, o.format, x) : `${x.id} ${R.get(x.id).type}\t${x.name}`) + '\n'); };

// ---------- merge ----------
export const tidy = (R) => ['MERGE_HEAD', 'MERGE_MSG', 'MERGE_MODE', 'SQUASH_MSG', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'AUTO_MERGE'].forEach((f) => R.rm(f));
export function changes(g, a, b) { const D = S.compare(g.R, treeMap(g.R, a), treeMap(g.R, b)); return S.statText(D, { width: g.width, color: g.color }) + S.summary(D); }
export const conflictNote = (m) => '\n# Conflicts:\n' + [...m.U.keys()].sort(cmp).map((p) => `#\t${p}\n`).join('');
function mergeName(R, e) { const f = R.dwim(e).filter((x) => x !== 'HEAD')[0]; return f?.startsWith('refs/heads/') ? `branch '${e}'` : f?.startsWith('refs/remotes/') ? `remote-tracking branch '${R.shortRef(f)}'` : f?.startsWith('refs/tags/') ? `tag '${e}'` : `commit '${e}'`; }
export const intoText = (R) => { const b = R.branch(); return !b ? ' into HEAD' : b === (R.conf('merge.suppressdest') ?? R.conf('init.defaultbranch') ?? 'master') ? '' : ` into ${b}`; };
export async function doMerge(g, ids, o, { msg, names, verb = 'merge', title: ttl } = {}) { // ids: commits to join with HEAD
  const R = g.R, head = R.head(), id = ids[0], name = names[0], act = `${verb} ${name}`;
  if (!head) { W.moveTo(R, new Map(), treeMap(R, id), { verb: 'merge' }); R.setRef('HEAD', id, 'initial pull'); return 0; }
  if (ids.length > 1) return octopus(g, ids, names, msg); if (R.isAnc(id, head)) { g.out('Already up to date.\n'); g.sh.note('git-merge', 'up to date'); return 0; }
  if (!R.bases(head, id).length && !o['allow-unrelated-histories']) die('refusing to merge unrelated histories');
  const ff = R.isAnc(head, id), cfg = o.ff === undefined && !o['ff-only'] ? R.conf('merge.ff') : null, noff = o.ff === false || cfg === 'false', only = o['ff-only'] || cfg === 'only'; const range = `Updating ${R.ab(head)}..${R.ab(id)}\n`;
  if (ff && !noff) { if (!o.quiet) g.out(range); W.moveTo(R, treeMap(R, head), treeMap(R, id), { verb: 'merge' }); if (!o.quiet) g.out(`Fast-forward\n${o.squash ? 'Squash commit -- not updating HEAD\n' : ''}` + (o.stat === false ? '' : changes(g, head, id))); if (o.squash) { squashMsg(g, id, head); return 0; } R.write('ORIG_HEAD', head + '\n'); R.setRef('HEAD', id, `${act}: Fast-forward`); g.sh.note('git-merge', 'ff'); await g.hook('post-merge', ['0']); return 0; }
  if (only) { g.hint('diverging', "Diverging branches can't be fast-forwarded, you need to either:\n\n\tgit merge --no-ff\n\nor:\n\n\tgit rebase\n\nDisable this message with \"git config advice.diverging false\""); die('Not possible to fast-forward, aborting.'); }
  const X = o['strategy-option'] ?? [], b = W.mergeBase(R, head, id), H = treeMap(R, head), x0 = R.index(); const m = o.strategy === 'ours' ? { files: H, U: new Map(), work: new Map(), msgs: [], clean: true } : W.mergeTrees(R, b.tree, R.commit(head).tree, R.commit(id).tree, { names: ['HEAD', name], baseName: b.name, favor: X.includes('ours') ? 1 : X.includes('theirs') ? 2 : 0 });
  const dirty = [...new Set([...x0.E.keys(), ...H.keys()])].filter((p) => !W.same(x0.E.get(p), H.get(p))).sort(cmp); if (dirty.length) throw raw(`error: Your local changes to the following files would be overwritten by merge:\n  ${dirty.join('\n  ')}\n`, 2);
  try { W.applyMerge(R, m); } catch (e) { if (e.raw) { e.code = 2; e.raw += 'Merge with strategy ort failed.\n'; } throw e; } for (const t of m.msgs) g.out(t + '\n');
  const failed = 'Automatic merge failed; fix conflicts and then commit the result.\n', held = 'Automatic merge went well; stopped before committing as requested\n';
  if (o.squash) { squashMsg(g, id, head); g.out('Squash commit -- not updating HEAD\n' + (m.clean ? held : failed)); if (!m.clean) { R.write('SQUASH_MSG', R.read('SQUASH_MSG') + conflictNote(m)); return 1; } return 0; }
  const title = msg ?? `Merge ${ttl ?? mergeName(R, name)}${intoText(R)}\n`; R.write('ORIG_HEAD', head + '\n'); const open = (t) => { R.write('MERGE_HEAD', id + '\n'); R.write('MERGE_MODE', noff ? 'no-ff' : ''); R.write('MERGE_MSG', t); };
  if (!m.clean) { open(title + conflictNote(m)); g.out(failed); g.sh.note('git-conflict', [...m.U.keys()][0]); return 1; } if (o.commit === false) { open(title); g.out(held); return 0; } if (await g.hook('pre-merge-commit')) { open(title); return 1; }
  let text = title; if (o.edit ?? (!msg && g.tty && g.env.GIT_MERGE_AUTOEDIT !== 'no')) { open(title + "# Please enter a commit message to explain why this merge is necessary,\n# especially if it merges an updated upstream into a topic branch.\n#\n# Lines starting with '#' will be ignored, and an empty message aborts\n# the commit.\n"); await g.editor(R.p('MERGE_MSG')); text = clean(R.read('MERGE_MSG') ?? ''); if (!text) { g.err("error: Empty commit message.\nNot committing merge; use 'git commit' to complete the merge.\n"); return 1; } }
  const c = R.makeCommit({ tree: R.putTree(m.files), parents: [head, id], author: R.me('author'), committer: R.me('committer'), msg: clean(text, { strip: false }), sign: await signer(g, o['gpg-sign'] ?? R.yes('commit.gpgsign')) }), how = `Merge made by the '${o.strategy ?? 'ort'}' strategy.`; R.setRef('HEAD', c, `${act}: ${how}`); tidy(R); if (!o.quiet) g.out(how + '\n' + (o.stat === false ? '' : changes(g, head, c))); g.sh.note('git-merge', 'commit'); await g.hook('post-merge', ['0']); return 0;
}
function squashMsg(g, id, head) { const R = g.R; R.write('SQUASH_MSG', 'Squashed commit of the following:\n' + R.walk([id], { not: [head] }).map((c) => `\ncommit ${c.id}\nAuthor: ${c.author.name} <${c.author.email}>\nDate:   ${S.fmtDate(c.author, 'default', g.now)}\n\n${lines(c.msg).map((l) => (l ? '    ' + l : '')).join('\n')}\n`).join('')); g.sh.note('git-merge', 'squash'); }
async function octopus(g, ids, names, msg) {
  const R = g.R, head = R.head(), T = ids.filter((i) => !R.isAnc(i, head)); let cur = R.commit(head).tree, first = true; if (!T.length) { g.out('Already up to date.\n'); return 0; }
  for (const [i, id] of ids.entries()) { if (!T.includes(id)) { g.out(`Already up to date with ${names[i]}\n`); continue; } const b = W.mergeBase(R, head, id); if (first && b.id === head) { g.out(`Fast-forwarding to: ${names[i]}\n`); cur = R.commit(id).tree; first = false; continue; } first = false; g.out(`Trying simple merge with ${names[i]}\n`); const m = W.mergeTrees(R, b.tree, cur, R.commit(id).tree); if (!m.clean) { g.err('Automated merge did not work.\nShould not be doing an octopus.\nMerge with strategy octopus failed.\n'); return 2; } cur = R.putTree(m.files); }
  W.moveTo(R, treeMap(R, head), R.files(cur), { verb: 'merge' }); const ns = names.map((n) => `'${n}'`), c = R.makeCommit({ tree: cur, parents: [head, ...T], author: R.me('author'), committer: R.me('committer'), msg: msg ?? `Merge branches ${ns.slice(0, -1).join(', ')} and ${ns.at(-1)}${intoText(R)}\n` }); R.setRef('HEAD', c, `merge ${names.join(' ')}: Merge made by the 'octopus' strategy.`); g.out("Merge made by the 'octopus' strategy.\n" + changes(g, head, c)); return 0;
}
export function resetMerge(R) { // back to HEAD, but files that have nothing to do with it keep their changes
  const H = treeMap(R, R.head()), x = R.index(), T = W.scan(R); for (const p of new Set([...x.E.keys(), ...x.U.keys(), ...H.keys()])) { const h = H.get(p), e = x.E.get(p); if (e && W.same(e, h)) continue; x.U.delete(p); if (h) x.E.set(p, W.stat(h, W.put(R, p, h), R.who)); else { x.E.delete(p); if (T.has(p)) W.drop(R, p); } } R.saveIndex(x); }
const UNMERGED = (v) => `error: ${v} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\n`; export { UNMERGED };
USE.merge = 'merge [<options>] [<commit>...]\nmerge --abort\nmerge --continue';
SUB.merge = async (g) => {
  const [o, r] = opt(g, 'm message=*; F file=; ff; ff-only; commit; squash; abort; continue; quit; e edit; X strategy-option=*; s strategy=; allow-unrelated-histories; stat; n; q quiet; v verbose; S gpg-sign=?; log=?; signoff; autostash; progress; verify; verify-signatures; overwrite-ignore'); const R = g.need(); if (o.n) o.stat = false;
  if (o.abort || o.quit) { if (R.read('MERGE_HEAD') === null) die('There is no merge to abort (MERGE_HEAD missing).'); if (o.abort) resetMerge(R); tidy(R); g.sh.note('git-merge', 'abort'); return 0; } if (o.continue) { if (R.read('MERGE_HEAD') === null) die('There is no merge in progress (MERGE_HEAD missing).'); g.args = []; return SUB.commit(g); }
  if (R.index().U.size) { const e = new GitErr('Exiting because of an unresolved conflict.'); e.before = UNMERGED('Merging'); throw e; } for (const [f, w] of [['MERGE_HEAD', 'merge'], ['CHERRY_PICK_HEAD', 'cherry-pick']]) if (R.exists(f)) die(`You have not concluded your ${w} (${f} exists).\nPlease, commit your changes before you merge.`); if (o.squash && o.ff === false) die("options '--squash' and '--no-ff.' cannot be used together");
  let N = r; if (!N.length) { const u = R.upstream(R.branch()); if (!u) die(R.branch() ? 'No remote for the current branch.' : 'No current branch.'); N = [R.shortRef(u)]; } N = N.map((n) => back(R, n)); const ids = N.map((n) => { const id = R.peel(R.rev(n, { cwd: g.cwd }) ?? ''); if (id) return id; const u = guess(R, n); throw raw(`merge: ${n} - not something we can merge\n${u ? `\nDid you mean this?\n\t${R.shortRef(u)}\n` : ''}`); });
  if (o['verify-signatures']) { const s = await import('./sign.js'); for (const id of ids) { const v = s.verify(g, id); if (v.st !== 'G') die(v.st === 'N' ? `Commit ${R.ab(id)} does not have a GPG signature.` : `Commit ${R.ab(id)} has a bad GPG signature allegedly by ${v.who ?? 'unknown'}.`); g.out(`Commit ${R.ab(id)} has a good GPG signature by ${v.who}\n`); } }
  return doMerge(g, ids, o, { msg: o.message ? o.message.join('\n\n') + '\n' : o.file ? g.vfs.read(normalize(o.file, g.cwd), g.who) : undefined, names: N });
};

// ---------- stash ----------
export const storeStash = (R, id, msg) => { const old = R.ref('refs/stash') ?? Z; R.write('refs/stash', id + '\n'); if (!R.exists('logs/refs/stash')) R.write('logs/refs/stash', ''); R.log_('refs/stash', old, id, msg); };
export function makeStash(g, { message, untracked, all, spec, picked } = {}) { // commits for the staging area, the folder and new files
  const R = g.R, head = R.head(); if (!head) throw raw('You do not have the initial commit yet\n'); const st = W.status(R, { all: true, renames: false, spec }); if (st.unmerged.length) throw raw(st.unmerged.map((u) => `${u.p}: needs merge\n`).join('') + 'error: could not write index\n');
  const un = all ? [...st.W.keys()].filter((p) => !st.x.E.has(p)) : untracked ? st.untracked : []; if (!st.staged.length && !st.work.length && !un.length) return null; const br = R.branch() ?? '(no branch)', at = `${br}: ${g.one(head)}`, me = R.me('author', true), co = R.me('committer', true), H = treeMap(R, head); const mk = (T, parents, msg) => R.makeCommit({ tree: R.putTree(T), parents, author: me, committer: co, msg });
  const I = new Map([...st.x.E].filter(([, e]) => !e.ita)), ix = mk(I, [head], `index on ${at}\n`); let T = new Map(I); if (picked) { T = new Map(H); for (const { e, data } of picked) T.set(e.p, { mode: e.b?.mode ?? e.a.mode, id: R.put('blob', data(false)) }); } else { for (const e of st.work) if (e.b) T.set(e.p, { mode: e.b.mode, id: R.put('blob', W.bytesOf(st.W.get(e.p))) }); else T.delete(e.p); if (spec) for (const p of new Set([...T.keys(), ...H.keys()])) if (!spec.test(p)) { if (H.has(p)) T.set(p, H.get(p)); else T.delete(p); } }
  const P = [head, ix]; if (un.length) P.push(mk(new Map(un.map((p) => [p, { mode: W.nodeMode(st.W.get(p)), id: R.put('blob', W.bytesOf(st.W.get(p))) }])), [], `untracked files on ${at}\n`)); const msg = message ? `On ${br}: ${message}` : `WIP on ${at}`; return { id: mk(T, P, msg), msg, un, H };
}
export async function applyStash(g, id, { index, quiet } = {}) {
  const R = g.R, c = R.commit(id), x = R.index(); if (x.U.size) throw raw([...x.U.keys()].sort(cmp).map((p) => `${p}: needs merge\n`).join('') + 'error: could not write index\n'); const cur = new Map([...x.E].filter(([, e]) => !e.ita)), base = R.commit(c.parents[0]).tree, m = W.mergeTrees(R, base, R.putTree(cur), c.tree, { names: ['Updated upstream', 'Stashed changes'], baseName: 'Stash base' }), T = W.scan(R), Hm = treeMap(R, R.head()), U = c.parents[2] ? treeMap(R, c.parents[2]) : new Map();
  const bad = []; for (const p of new Set([...m.files.keys(), ...cur.keys(), ...m.work.keys()])) { if (W.same(m.files.get(p), cur.get(p)) && !m.work.has(p)) continue; const n = T.get(p), i = cur.get(p); if (i ? n && !W.same(W.entryOf(R, n), i) : n && !W.same(W.entryOf(R, n), m.files.get(p))) bad.push(p); } if (bad.length) throw W.lost('merge', bad, []); const there = [...U.keys()].filter((p) => T.has(p)); if (there.length) throw raw(there.map((p) => `${p} already exists, no checkout\n`).join('') + 'error: could not restore untracked files from stash\n');
  const y = new Index(); for (const p of cur.keys()) if (!m.files.has(p) && !m.work.has(p)) W.drop(R, p); for (const [p, e] of m.files) { const keep = W.same(e, cur.get(p)) && T.has(p); const n = keep ? T.get(p) : W.put(R, p, e); if (m.clean && Hm.has(p)) y.E.set(p, cur.get(p) ?? Hm.get(p)); else y.E.set(p, W.stat(e, n, R.who)); } if (m.clean) for (const [p, e] of cur) if (!y.E.has(p)) y.E.set(p, e); for (const [p, w] of m.work) W.put(R, p, w, w.data); for (const [p, v] of m.U) { y.E.delete(p); y.U.set(p, v); }
  if (index && m.clean) { const I = treeMap(R, c.parents[1]), B = R.files(base); for (const [p, e] of I) if (!W.same(e, B.get(p))) y.E.set(p, { mode: e.mode, id: e.id }); for (const p of B.keys()) if (!I.has(p)) y.E.delete(p); } R.saveIndex(y); for (const [p, e] of U) W.put(R, p, e); for (const t of m.msgs) g.out(t + '\n'); if (!quiet) g.out(longStatus(g, {})); return m.clean;
}
USE.stash = 'stash list [<log-options>]\nstash show [-u | --include-untracked | --only-untracked] [<diff-options>] [<stash>]\nstash drop [-q | --quiet] [<stash>]\nstash pop [--index] [-q | --quiet] [<stash>]\nstash apply [--index] [-q | --quiet] [<stash>]\nstash branch <branchname> [<stash>]\nstash [push [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-q | --quiet]\n          [-u | --include-untracked] [-a | --all] [(-m | --message) <message>]\n          [--] [<pathspec>...]]\nstash save [-p | --patch] [-S | --staged] [-k | --[no-]keep-index] [-q | --quiet]\n          [-u | --include-untracked] [-a | --all] [<message>]\nstash clear';
SUB.stash = async (g) => {
  const sub = g.args[0] && g.args[0][0] !== '-' ? g.args.shift() : 'push', R = g.need(), L = R.reflog('refs/stash');
  const ref = (a) => { if (!L.length && (a === undefined || /^(stash@\{\d|\d+$)/.test(a))) throw raw('No stash entries found.\n'); const n = a === undefined ? '0' : /^\d+$/.test(a) ? a : /^stash@\{(\d+)\}$/.exec(a)?.[1]; if (n === undefined) { const id = R.peel(R.rev(a) ?? ''); if (id && R.commit(id).parents.length > 1) return { id, n: null }; throw raw(`fatal: '${a}' is not a stash-like commit\n`, 128); } if (!L[+n]) throw raw(`fatal: log for 'stash' only has ${L.length} entries\n`, 128); return { id: L[+n].id, n: +n, t: `refs/stash@{${n}}` }; };
  const drop = (s, q) => { const left = L.filter((_, i) => i !== s.n).reverse(); if (!left.length) R.delRef('refs/stash'); else { let prev = Z; R.write('logs/refs/stash', left.map((e) => { const l = `${prev} ${e.id} ${e.by.name} <${e.by.email}> ${e.by.t} +0000\t${e.msg}\n`; prev = e.id; return l; }).join('')); R.write('refs/stash', left.at(-1).id + '\n'); } if (!q) g.out(`Dropped ${s.t} (${s.id})\n`); };
  if (sub === 'push' || sub === 'save') {
    const [o, r, dd] = opt(g, 'm message=; u include-untracked; a all; k keep-index; p patch; q quiet; S staged'); if (sub === 'save' && r.length) { o.message = r.join(' '); r.length = 0; } const P = [...r, ...(dd ?? [])]; let spec, picked;
    if (P.length) { spec = g.spec(P); for (const p of R.index().E.keys()) spec.test(p); if (o['include-untracked'] || o.all) for (const p of W.scan(R).keys()) spec.test(p); const ms = spec.missed(); if (ms.length) throw raw(ms.map((a) => `error: pathspec ':(prefix:0)${a.a}' did not match any file(s) known to git\n`).join('') + "Did you forget to 'git add'?\n"); }
    if (o.patch) { picked = (await pick(g, 'stash', P)).picked; if (!picked.length) return 1; } const head0 = R.head(); const s = makeStash(g, { message: o.message, untracked: o['include-untracked'], all: o.all, spec, picked }); if (!s) { g.out('No local changes to save\n'); return 0; } storeStash(R, s.id, s.msg); const x = R.index();
    if (picked) for (const { e, data } of picked) W.put(R, e.p, { mode: e.a.mode }, data(true)); else { for (const p of new Set([...x.E.keys(), ...s.H.keys()])) { if (spec && !spec.test(p)) continue; const t = o['keep-index'] ? x.E.get(p) : s.H.get(p), n = W.nodeAt(R, p); if (!t) { x.E.delete(p); W.drop(R, p); } else x.E.set(p, W.stat({ mode: t.mode, id: t.id }, n && W.same(W.entryOf(R, n), t) ? n : W.put(R, p, t), R.who)); } R.saveIndex(x); for (const p of s.un) W.drop(R, p); if (!spec) R.setRef('HEAD', head0, 'reset: moving to HEAD'); }
    if (!o.quiet) g.out(`Saved working directory and index state ${s.msg}\n`); g.sh.note('git-stash', 'push'); return 0;
  }
  if (sub === 'list') { g.page(); L.forEach((e, i) => g.out(`stash@{${i}}: ${e.msg}\n`)); g.sh.note('git-stash', 'list'); return 0; } if (sub === 'clear') { if (L.length) R.delRef('refs/stash'); return 0; }
  if (sub === 'show') { const [o, r] = opt(g, 'p patch; stat; name-only; name-status; numstat; shortstat; u include-untracked; only-untracked; U unified=; color=?'); const c = R.commit(ref(r[0]).id); g.setColor(o.color); const A = o['only-untracked'] ? [] : S.compare(R, treeMap(R, c.parents[0]), R.files(c.tree)); if ((o['include-untracked'] || o['only-untracked']) && c.parents[2]) A.push(...S.compare(R, new Map(), treeMap(R, c.parents[2]))); A.sort((a, b) => cmp(a.p, b.p)); const F = ['patch', 'stat', 'name-only', 'name-status', 'numstat', 'shortstat'].filter((k) => o[k]); g.page(); g.out(S.render(R, A, { formats: F.length ? F : ['stat'], color: g.color, width: g.width, ctx: +(o.unified ?? 3) })); g.sh.note('git-stash', 'show'); return 0; }
  if (sub === 'drop') { const [o, r] = opt(g, 'q quiet'); const s = ref(r[0]); if (s.n === null) throw raw(`error: '${r[0]}' is not a stash reference\n`); drop(s, o.quiet); return 0; }
  if (sub === 'pop' || sub === 'apply') { const [o, r] = opt(g, 'index; q quiet'); const s = ref(r[0]); const ok = await applyStash(g, s.id, { index: o.index, quiet: o.quiet }); g.sh.note('git-stash', sub); if (sub === 'pop') { if (ok) drop(s, o.quiet); else g.out('The stash entry is kept in case you need it again.\n'); } return ok ? 0 : 1; }
  if (sub === 'branch') { const [n, a] = g.args; if (!n) throw raw('No branch name specified\n', 129); const s = ref(a); await create(g, n, R.commit(s.id).parents[0], {}); await applyStash(g, s.id, { index: true }); if (s.n !== null) drop(s); return 0; } if (sub === 'create') { const s = makeStash(g, {}); if (s) g.out(s.id + '\n'); return 0; } if (sub === 'store') { const [o, r] = opt(g, 'm message=; q quiet'); storeStash(R, R.needCommit(r[0]), o.message ?? 'Created via "git stash store".'); return 0; }
  g.err(`error: unknown subcommand: \`${sub}'\n${usage('stash')}`); return 129;
};
