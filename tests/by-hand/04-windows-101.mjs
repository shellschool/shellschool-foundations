// Tasks of Windows 101 that are not done by typing a command
export default {
  '01-first-steps/tab': async (u, c, p) => { await p.focus('.app-powershell .t-in'); await p.keyboard.type('Get-Comp'); await p.keyboard.press('Tab'); await u.sleep(80); await p.keyboard.press('Enter'); await u.sleep(300); },
};
