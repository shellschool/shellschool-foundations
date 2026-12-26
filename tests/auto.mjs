// Finishes any lab by typing the answers from its guide. A task that is not done with commands needs a line in BY_HAND.
const planner = async (u, ...f) => { await u.app('planner'); const L = ['Minute', 'Hour', 'Day', 'Month', 'Weekday']; for (let i = 0; i < 5; i++) await u.p.fill(`.app-planner [aria-label="${L[i]}"]`, f[i]); };
const nextJob = async (u) => { await u.app('planner'); await u.p.locator('.app-planner .btn', { hasText: 'To the next job' }).first().click(); await u.sleep(500); };
const report = async (u, F) => { await u.app('report'); for (const [l, v] of F) { const i = u.p.locator(`.report [aria-label="${l}"]`); if (await i.evaluate((x) => x.tagName === 'SELECT')) await i.selectOption({ label: v }); else await i.fill(v); } await u.p.click('.report .btn.pri'); };
export const BY_HAND = {
  '01-services/drop': async (u) => { await u.app('terminal'); await u.raw('sudo systemctl edit harbour-sync'); if (await u.asking()) { await u.type('shellschool'); await u.key('Enter'); await u.sleep(200); } await u.type('[Service]'); await u.key('Enter'); await u.type('RestartSec=30'); await u.key('Control+o', 'Enter'); await u.sleep(80); await u.key('Control+x'); await u.idle(false); },
  '02-schedules/plan1': (u) => planner(u, '30', '7', '*', '*', '1-5'), '02-schedules/plan2': (u) => planner(u, '*/15', '8-17', '*', '*', '*'),
  '02-schedules/mail': async (u, c) => { await nextJob(u); await u.app('terminal'); await u.ans('mail', c.answer.v); },
  '02-schedules/path': async (u) => { await u.app('terminal'); await u.t(`(echo 'PATH=/usr/local/bin:/usr/bin:/bin'; crontab -l) | crontab -`); await nextJob(u); await nextJob(u); },
  '02-schedules/once': async (u) => { await u.app('terminal'); await u.t('echo "touch ~/once.txt" | at now + 5 minutes'); await nextJob(u); await nextJob(u); },
  '03-logs/follow': async (u) => { await u.app('terminal'); await u.raw('journalctl -f'); await u.sleep(300); await u.key('Control+c'); await u.idle(false); },
  '13-bad-monday/part': async (u) => { await u.app('terminal'); await u.t('sudo fdisk /dev/vdc', 'g', 'n', '', '', '', 'w'); },
  '13-bad-monday/rep': (u) => report(u, [['What did the customers notice?', 'The website was down'], ['What was the technical cause?', 'The disk / was full'], ['Which file filled it?', '/var/log/gantry/debug.log'], ['Why did it grow so fast?', 'Someone set the log level to debug'], ['On which day was that changed?', '2026-11-15'], ['What will prevent it?', 'Log rotation, and an alarm at 80%']]),
};
export const reply = (s) => (/yes\/no/.test(s) ? 'yes' : /\[Y\/n\]|\(y\|n\)/i.test(s) ? 'y' : /[Nn]ew (UNIX )?password/.test(s) ? 'Quay-Lantern-42' : /\(empty for no|same passphrase|file in which|Full Name|Number|Phone|Other/i.test(s) ? '' : 'shellschool');
export const auto = async (u, p, L) => {
  for (const c of L.checks) {
    if (await u.done(c.id)) continue; const A = c.answer, H = BY_HAND[`${L.id}/${c.id}`]; if (H) { await H(u, c); await u.need(c.id); continue; }
    if (A.v !== undefined) { await u.ans(c.id, A.v); continue; } if (!A.cmds) throw new Error(`task "${c.id}" has no commands, add it to BY_HAND in tests/auto.mjs`);
    await u.app('terminal'); for (const line of A.cmds) { await p.focus('.app-terminal .t-in'); await p.keyboard.type(line); await p.keyboard.press('Enter'); for (let i = 0; i < 200; i++) { await p.waitForTimeout(30); const s = await p.evaluate(() => { const T = __lab.machine.term; return T.asking ? 'ask:' + T.asking.prompt.textContent : T.busy ? 'busy' : 'idle'; }); if (s === 'idle') break; if (s.startsWith('ask:')) { await p.keyboard.type(reply(s)); await p.keyboard.press('Enter'); } } } await u.need(c.id);
  }
};
