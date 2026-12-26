// Text editor with line numbers, save and unsaved-changes protection.
import { h, clear } from '../ui/dom.js';
import { basename } from '../core/vfs.js';
import { showPath } from './files.js';
import { play } from '../ui/sound.js';
export default {
  title: 'Text Editor', w: 680, h: 460, min: [320, 220], single: false, desc: 'notes write',
  create(el, ctx) {
    const m = ctx.machine, who = ctx.args?.who ?? (m.token ? m.token(m.user, false) : { name: m.user, ...m.users[m.user] }); let path = ctx.args?.path ?? null, saved = ''; const ta = h('textarea.ed-t', { spellcheck: false, ariaLabel: 'Text', wrap: 'off' }), nums = h('div.ed-n'), st = h('div.ed-s'); ta.dataset.focus = '';
    const load = (p) => { path = p; try { saved = m.vfs.read(p, who); ctx.state?.note('read', p); } catch { saved = ''; } ta.value = saved; upd(); }; const dirty = () => ta.value !== saved;
    const save = () => { if (!path) { ctx.desk.ask({ title: 'Save as', body: `The file goes in ${showPath(m, m.home)}`, value: 'untitled.txt', ok: 'Save', icon: 'editor', run: (n) => { if (!n) return; path = n.startsWith('/') ? n : m.home + '/' + n; save(); } }); return false; } try { m.vfs.write(path, ta.value, who); saved = ta.value; ctx.state?.note('wrote', path); play('good'); upd(); return true; } catch (e) { play('bad'); ctx.desk.notify(`Could not save ${basename(path)}`, e.message + '.', { icon: 'editor', kind: 'bad' }); return false; } };
    const upd = () => { const n = ta.value.split('\n').length; if (nums.childElementCount !== n) clear(nums).append(...Array.from({ length: n }, (_, i) => h('i', {}, i + 1))); ctx.setTitle?.(`${dirty() ? '● ' : ''}${path ? basename(path) : 'Untitled'}`); pos(); }; const pos = () => { const b = ta.value.slice(0, ta.selectionStart).split('\n'); clear(st).append(h('span', {}, path ? showPath(m, path) : 'Not saved yet'), h('span', {}, `Line ${b.length}, column ${b.at(-1).length + 1}`)); };
    ta.addEventListener('input', upd); ta.addEventListener('keyup', pos); ta.addEventListener('click', pos); ta.addEventListener('scroll', () => { nums.style.transform = `translateY(${-ta.scrollTop}px)`; }); ta.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); upd(); } });
    el.append(h('div.ed-b', {}, h('button.btn.sm', { type: 'button', onClick: save }, 'Save'), h('span.dim', {}, 'Ctrl+S or ⌘S')), h('div.ed-m', {}, h('div.ed-g', {}, nums), ta), st); if (path) load(path); else upd(); return { open: (a) => load(a.path), canClose: () => { if (!dirty()) return true; ctx.desk.ask({ title: `Close ${path ? basename(path) : 'this file'} without saving?`, body: 'Your changes will be lost.', ok: 'Close without saving', danger: true, icon: 'editor', run: () => { saved = ta.value; ctx.close(); } }); return false; }, title: path ? basename(path) : 'Untitled', mounted: () => { ta.focus(); ta.setSelectionRange(0, 0); upd(); } };
  },
};
