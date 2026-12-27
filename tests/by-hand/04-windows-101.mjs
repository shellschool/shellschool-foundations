// Tasks of Windows 101 that are not done by typing a command
import { report } from '../auto.mjs';
export default {
  '01-first-steps/tab': async (u, c, p) => { await p.focus('.app-powershell .t-in'); await p.keyboard.type('Get-Comp'); await p.keyboard.press('Tab'); await u.sleep(80); await p.keyboard.press('Enter'); await u.sleep(300); },
  '04-processes/tree': async (u, c, p) => { await u.app('taskmgr'); await p.locator('.app-taskmgr .tm-tools input[type=checkbox]').check(); },
  '09-event-logs/gui': async (u, c, p) => { await p.evaluate(() => __lab.desk.open('eventvwr')); await u.sleep(250); await p.click('.uac .pri'); await u.sleep(400); await p.locator('.app-eventvwr .w-nav button', { hasText: 'Security' }).first().click(); await p.click('.app-eventvwr .w-mb [data-m=Action]'); await p.locator('.ctx button', { hasText: 'Filter Current Log' }).click(); await p.fill('.app-eventvwr [aria-label="Event IDs"]', '4625'); await p.click('.app-eventvwr .w-dlg .pri'); await u.sleep(200); },
  '12-security/upd': async (u, c, p) => { await u.app('winsec'); await p.locator('.app-winsec .w-nav button', { hasText: 'Windows Update' }).click(); await p.locator('.app-winsec .btn', { hasText: 'Install now' }).click(); await u.sleep(200); await p.click('.uac .pri'); await u.sleep(300); },
  '14-break-in/rep': (u) => report(u, [['How did it begin?', 'A document with a macro'], ['Which file did Mira open?', 'invoice-7731.docm'], ['Which address did the attacker use?', '203.0.113.50'], ['Did data leave the company?', 'Yes, a zip file with documents'], ['What must happen with the passwords that Mira used on this laptop?', 'They must be changed, from another computer'], ['What would have stopped it earliest?', 'Blocking macros in files from the internet']]),
};
