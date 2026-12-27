// How the tasks of module 31 are done in the windows. The same steps run in the browser (clicks) and in node (engine). The verbs of the kit "risk" come from module 19.
import { V as OLD } from './19-steps.mjs';
const app = (u, id) => u.p.locator(`.app-${id}`), back = async (A) => { const b = A.locator('.rk-back'); if (await b.isVisible().catch(() => false)) await b.click(); };
const rx = (v) => new RegExp('^\\s*' + v.replace(/[.*+?^${}()|[\]\\£/]/g, '\\$&')); const row = async (u, id, t) => { await u.app(id); const A = app(u, id); await back(A); await A.locator('.rk-mr', { has: u.p.locator('> b', { hasText: t }) }).first().click(); return A; };
const seg = (A, label, v) => A.locator(`[role=group][aria-label="${label}"] button`, { hasText: rx(v) }).first().click(); const need = (x, t) => x ?? (() => { throw new Error('not there: ' + t); })(); const K = (b) => b.m.desk31;
const clean = (t) => String(t).replace(/\*\*|`/g, '');
export const V = { ...OLD,
  ps: { ui: async (u, ...L) => { const { typeIn } = await import('../auto.mjs'); for (const l of L) await typeIn(u.p, 'psadmin', l); }, api: async (b, ...L) => { for (const l of L) await b.type(l); } },
  soa: { ui: async (u, id, use, why, state) => { await u.app('soadesk'); const A0 = app(u, 'soadesk'); await back(A0); await A0.locator('.rk-mr', { has: u.p.locator('code', { hasText: new RegExp('^' + id.replace('.', '\\.') + '$') }) }).first().click(); await seg(A0, 'Does this control apply?', use === 'yes' ? 'Yes' : 'No'); if (why) await A0.locator('select[aria-label="Reason"]').selectOption({ label: why }); if (state) await seg(A0, 'Is it in place?', state); }, api: (b, id, use, why, state) => { need(K(b).ctl(id), id); K(b).setSoa(id, 'use', use); if (why) { if (!K(b).d.soa.reasons.includes(why)) throw new Error('no reason ' + why); K(b).setSoa(id, 'why', why); } if (state) K(b).setSoa(id, 'state', state); } },
  soacheck: { ui: async (u) => { await u.app('soadesk'); await app(u, 'soadesk').locator('.cmp-top .btn').click(); }, api: (b) => K(b).checkSoa() },
  hand: { ui: async (u, ref, file, verdict = 'Accepted') => { const A = await row(u, 'evroom', ref); await A.locator('select[aria-label="Evidence file"]').selectOption({ label: file }); await A.locator('.rk-bs .btn').click(); const t = await A.locator('.cmp-reply').textContent(); if (!t.includes(verdict)) throw new Error(`${ref} ${file}: ${t}`); }, api: (b, ref, file, verdict = 'Accepted') => { const r = need(K(b).reqs.find((x) => `${x.ref}`.startsWith(ref)), ref), a = K(b).handIn(r.id, file); if (a.ok !== (verdict === 'Accepted')) throw new Error(`${ref} ${file}: ${a.text}\n${K(b).evText(file)?.slice(0, 700)}`); } },
  mark: { ui: async (u, doc, pen, ...L) => { const A = await row(u, 'reader', doc); if (pen) await A.locator('.cmp-pens button', { hasText: pen }).click(); for (const t of L) { if (!(await A.locator('.cmp-l.can', { hasText: t }).count())) { const n = await u.p.evaluate(([d, t]) => { const x = __lab.machine.desk31.docs.find((y) => y.name === d || y.name.startsWith(d)); return x.pages.findIndex((p) => p.lines.some((l) => l.text.replace(/\*\*|`/g, '').includes(t))); }, [doc, t]); await back(A); await A.locator('.cmp-toc button').nth(n).click(); if (pen) await A.locator('.cmp-pens button', { hasText: pen }).click(); } await A.locator('.cmp-l.can', { hasText: t }).first().click(); } }, api: (b, doc, pen, ...L) => { const x = need(K(b).docs.find((y) => y.name.startsWith(doc)), doc), P = K(b).d.reader.pens; if (pen) K(b).pen = need(P.find((p) => p.label.startsWith(pen)), pen).id; for (const t of L) K(b).mark(x.id, need(x.all.find((l) => clean(l.text).includes(t)), t).i); } },
  checkdoc: { ui: async (u, doc) => { const A = await row(u, 'reader', doc); await A.locator('.rk-bs .btn', { hasText: 'Check my marks' }).click(); }, api: (b, doc) => { const x = K(b).docs.find((y) => y.name.startsWith(doc)), r = K(b).checkDoc(x.id); if (r.right.length < r.need || r.wrong.length) throw new Error(`${doc}: ${r.right.length} of ${r.need}, wrong ${r.wrong.map((i) => x.all[i].text.slice(0, 50))}`); } },
  page: { ui: async (u, doc, n) => { const A = await row(u, 'reader', doc); await back(A); await A.locator('.cmp-toc button').nth(n - 1).click(); }, api: (b, doc, n) => K(b).openPage(K(b).docs.find((y) => y.name.startsWith(doc)).id, n - 1) },
  guess: { ui: async (u, n, v) => seg(await row(u, 'scopemap', n), 'Where does it belong?', v), api: (b, n, v) => { const r = K(b).setGuess(need(K(b).sys.find((x) => x.name.startsWith(n)), n).id, { 'With card data': 'cde', Connected: 'connected', 'Out of scope': 'out', Provider: 'provider' }[v]); if (!r.ok) throw new Error(`${n} is not ${v}: ${K(b).classes()[K(b).sys.find((x) => x.name.startsWith(n)).id]}`); } },
  link: { ui: async (u, n, what, act = 'Close') => (await row(u, 'scopemap', n)).locator(`button[aria-label="${act}: ${what}"]`).click(), api: (b, n, what, act = 'Close') => { const s = need(K(b).sys.find((x) => x.name.startsWith(n)), n); K(b).setLink(need(K(b).links.find((l) => l.what === what && (l.a === s.id || l.b === s.id)), what).id, act === 'Open'); } },
  move: { ui: async (u, n, z) => (await row(u, 'scopemap', n)).locator('select[aria-label="Network"]').selectOption({ label: z }), api: (b, n, z) => { const s = need(K(b).sys.find((x) => x.name.startsWith(n)), n), t = need(K(b).d.scope.zones.find((x) => x.name === z), z); if (!s.zones?.includes(t.id)) throw new Error('cannot move there'); K(b).moveSys(s.id, t.id); } },
  swap: { ui: async (u, n, w) => (await row(u, 'scopemap', n)).locator('.rk-opts button', { hasText: w }).click(), api: (b, n, w) => { const s = need(K(b).sys.find((x) => x.name.startsWith(n)), n); K(b).swapSys(s.id, need(s.swaps.find((x) => x.label.startsWith(w)), w).id); } },
  pol: { ui: async (u, topic, t) => { await u.app('polshop'); const A = app(u, 'polshop'); await A.locator('.apptabs button', { hasText: 'Wording' }).click(); await A.locator(`[role=group][aria-label="${topic}"] button`, { hasText: t }).first().click(); }, api: (b, topic, t) => { const c = need(K(b).d.policy.clauses.find((x) => x.topic === topic), topic); K(b).setPol(c.id, need(c.options.find((o) => clean(o.text).includes(t)), t).id); } },
  meta: { ui: async (u, l, v) => { await u.app('polshop'); const A = app(u, 'polshop'); await A.locator('.apptabs button', { hasText: 'Wording' }).click(); await A.locator(`select[aria-label="${l}"]`).selectOption({ label: v }); }, api: (b, l, v) => { const r = K(b).setMeta(need(K(b).d.policy.meta.find((x) => x.label === l), l).id, v); if (r && !r.ok) throw new Error(`${l}: ${v}`); } },
  month: { ui: async (u) => { await u.app('polshop'); const A = app(u, 'polshop'); await A.locator('.apptabs button', { hasText: 'Wording' }).click(); await A.locator('.rk-bs .btn', { hasText: 'Let people' }).click(); await A.locator('.rk-budget').waitFor({ timeout: 9000 }); }, api: (b) => K(b).tryPolicy() },
  fol: { ui: async (u, n, ...L) => { const A = await row(u, 'followup', n); for (const t of L) await A.locator('.rk-judge .rk-opts button', { hasText: rx(t) }).first().click(); }, api: (b, n, ...L) => { const x = need(K(b).fol.find((y) => `${y.ref ?? ''} ${y.name}`.includes(n)), n); for (const t of L) { const s = need(x.steps[x.at], n + ' has no more steps'), r = K(b).choose(x.id, need(s.options.find((o) => clean(o[1]).startsWith(t)), t)[0]); if (!r.ok) throw new Error(`${n}: ${t}: ${r.text}`); } } },
};
export const STEPS = {};
export const add = (lab, o) => { for (const [k, v] of Object.entries(o)) STEPS[`${lab}/${k}`] = v; };
// Each lab adds its own steps below.
const cells = (col, o) => Object.entries(o).map(([n, v]) => ['cell', n, col, v]);
add('01-law-standard-contract', {
  kinds: cells('Kind', { 'UK GDPR': 'Law', 'Card agreement with Harbour Bank': 'Contract', 'PCI DSS 4.0.1': 'Standard', 'ISO/IEC 27001': 'Standard', 'Contract with Northgate Foods': 'Contract', 'Password rules': 'Policy', HIPAA: 'Law', 'HAS-7 Harbour security': 'Standard' }),
  binds: cells('Why it counts for us', { 'UK GDPR': 'A law says so', 'Card agreement with Harbour Bank': 'We signed a contract', 'PCI DSS 4.0.1': 'We signed a contract', 'ISO/IEC 27001': 'It does not count for us', 'Contract with Northgate Foods': 'It does not count for us', 'Password rules': 'We decided it ourselves', HIPAA: 'It does not count for us', 'HAS-7 Harbour security': 'We decided it ourselves' }),
  contract: [['mark', 'Contract with', null, '4.1', '4.2', '4.3', '4.5', '5.1', '5.2'], ['checkdoc', 'Contract with']],
  claims: [['case', '"We are GDPR', 'Your answer', 'No, nobody has certified that'], ['case', '"Our data centre', 'Your answer', 'Only with the scope beside it'], ['case', '"We follow HAS-7', 'Your answer', 'Yes, this is true']],
});
const TASKS = ['Decide what belongs to the system', 'Mary signs the security policy', 'Write down how we rate risks, and set objectives', 'Train people, and keep the documents in order', 'Carry out the plan, and repeat the risk assessment when something changes', 'Internal audit, numbers, and the yearly review with Mary', 'Repair a mistake, and remove its cause'];
add('02-isms-and-scope', {
  clauses: ['4 Context', '5 Leadership', '6 Planning', '7 Support', '8 Operation', '9 Checking', '10 Improvement'].map((v, i) => ['cell', TASKS[i], 'Clause', v]),
  circle: ['Plan', 'Plan', 'Plan', 'Do', 'Do', 'Check', 'Act'].map((v, i) => ['cell', TASKS[i], 'Part of the circle', v]),
  drafts: [['case', 'Draft 1', 'The verdict', 'Too vague: nobody can see where it ends'], ['case', 'Draft 2', 'The verdict', 'Too small: the important part is missing'], ['case', 'Draft 3', 'The verdict', 'Good: clear, and it covers what matters']],
  mary: [['fol', 'Ten minutes', 'No. Clause 5', 'Approve the policy', 'It is real.', 'In about half']],
  goals: [['mark', 'Draft of the', 'Can be measured', '95 per cent', 'By 31 March', 'We restore'], ['mark', 'Draft of the', 'Only a wish', 'We become', 'All colleagues', 'Suppliers should'], ['checkdoc', 'Draft of the']],
});
const R1 = 'R1 stolen password', R2 = 'R2 ransomware', R3 = 'R3 hole in our service', R4 = 'R4 former colleague', LAW = 'Law: UK GDPR', CON = 'Contract with Northgate', GOOD = 'Good practice for everybody', NONE = 'We do not have this activity';
add('03-controls-and-soa', {
  treat: [['risk', 'Somebody signs in', 'Treatment', 'Reduce'], ['risk', 'Somebody signs in', 'How', 'A second factor'], ['risk', 'Ransomware locks', 'Treatment', 'Reduce'], ['risk', 'Ransomware locks', 'How', 'One copy of the backup'], ['risk', 'The cellar', 'Treatment', 'Avoid'], ['risk', 'The cellar', 'How', 'Move server'], ['risk', 'A colleague loses', 'Treatment', 'Accept']],
  org: [['soa', '5.15', 'yes', R1, 'Yes'], ['soa', '5.1', 'yes', GOOD, 'Partly'], ['soa', '5.19', 'yes', CON, 'Partly'], ['soa', '5.23', 'yes', CON, 'Not yet'], ['soa', '5.24', 'yes', CON, 'Yes']],
  people: [['soa', '6.3', 'yes', R1, 'Not yet'], ['soa', '6.5', 'yes', R4, 'Yes'], ['soa', '6.7', 'yes', R1, 'Partly']],
  places: [['soa', '7.2', 'yes', GOOD, 'Yes'], ['soa', '7.4', 'yes', GOOD, 'Yes'], ['soa', '7.6', 'no', NONE], ['soa', '7.10', 'yes', LAW, 'Not yet']],
  tech: [['soa', '8.5', 'yes', R1, 'Partly'], ['soa', '8.7', 'yes', R2, 'Yes'], ['soa', '8.8', 'yes', R3, 'Partly'], ['soa', '8.10', 'yes', LAW, 'Partly'], ['soa', '8.13', 'yes', R2, 'Partly'], ['soa', '8.15', 'yes', CON, 'Yes'], ['soa', '8.23', 'yes', R1, 'Yes'], ['soa', '8.24', 'yes', LAW, 'Yes'], ['soa', '8.28', 'yes', R3, 'Not yet'], ['soa', '8.30', 'no', NONE]],
  gaps: [['soacheck']], owner: [['fol', 'Who may say yes', 'Paige', 'With her name', 'Yes. Annex A']],
});
add('04-policies', {
  kinds: [['cell', '"Only people who need it get access to data of customers"', 'Kind', 'Policy'], ['cell', '"Passwords have at least 14 characters. TLS 1.2 or newer"', 'Kind', 'Standard'], ['cell', '"New colleague: 1. Lily opens a ticket. 2. Martin makes the account. 3. ..."', 'Kind', 'Procedure'], ['cell', '"Five ideas for a good password"', 'Kind', 'Guideline'], ['cell', '"How to restore the booking database"', 'Kind', 'Procedure'], ['cell', '"We protect the health data of our colleagues with special care"', 'Kind', 'Policy']],
  bad: [['mark', 'Password policy', 'Nobody can check', 'sufficiently strong', 'handled in a suitable', 'Violations will'], ['mark', 'Password policy', 'Nobody can keep', 'at least 24', 'every 30 days', 'must not be written down'], ['checkdoc', 'Password policy']],
  trial: [['month']],
  write: [['pol', 'How long is a password?', 'At least 14'], ['pol', 'When is it changed?', 'When somebody may'], ['pol', 'Where may I keep it?', 'In the password manager'], ['pol', 'May I give it to a colleague?', 'If somebody needs access'], ['pol', 'What if the rule does not fit?', 'Ask for an'], ['month']],
  head: [['meta', 'Owner of the policy', 'Martin Olson, IT'], ['meta', 'Approved by', 'Mary Oakley, management'], ['meta', 'Next review', 'In one year, or when something changes']],
  simon: [['fol', 'Simon wants', 'No extension', 'No data of customers', "Close it with today's date"]],
});
add('05-pci-scope', {
  sort: [...['File server', 'Front desk', 'Laptop of', 'Booking website', 'Payment server', 'Booking database', 'Backup server'].map((n) => ['guess', n, 'With card data']), ['guess', 'Computers in', 'Connected'], ['guess', 'Cameras', 'Out of scope'], ['guess', 'Harbour Bank', 'Provider'], ['guess', 'Coinpier', 'Provider']],
  smaller: [['link', 'File server', 'List of refunds'], ['swap', 'Front desk', 'Send the customer a payment link'], ['move', 'Booking database', 'Booking network, empty']],
  provider: [['swap', 'Booking website', 'Send the customer to'], ['swap', 'Payment server', 'Delete the card data']],
  bank: [['fol', 'Joan Barker', 'We fill in', 'We ask for', 'Yes. An approved']],
});
const cmd = (...L) => ['cmd', ...L];
add('06-pci-evidence', {
  fw: [cmd('sudo ufw status verbose > ~/evidence/firewall.txt'), ['hand', '1.2.7', 'firewall.txt']], leak: [['hand', '8.3.2', 'passwords-martin.txt', 'Returned']],
  hash: [cmd('rm ~/evidence/passwords-martin.txt', 'grep pam_unix.so /etc/pam.d/common-password > ~/evidence/passwords.txt'), ['hand', '8.3.2', 'passwords.txt']], time: [cmd('timedatectl > ~/evidence/time.txt'), ['hand', '10.6.1', 'time.txt']],
  lock: [cmd('cat /etc/security/faillock.conf > ~/evidence/lockout.txt'), ['hand', '8.3.4', 'lockout.txt', 'Returned'], cmd("sudo sed -i -e 's/^deny = .*/deny = 10/' -e 's/^unlock_time = .*/unlock_time = 1800/' /etc/security/faillock.conf", 'cat /etc/security/faillock.conf > ~/evidence/lockout.txt'), ['hand', '8.3.4', 'lockout.txt']],
  mfa: [cmd('cat /etc/ssh/sshd_config.d/10-pay.conf > ~/evidence/ssh.txt'), ['hand', '8.4.2', 'ssh.txt']],
  logs: [cmd('ls -l /var/log/pay > ~/evidence/logs.txt'), ['hand', '10.5.1', 'logs.txt', 'Returned'], cmd('sudo cp /var/backups/logs/pay-2026-03.log /var/log/pay/', 'ls -l /var/log/pay > ~/evidence/logs.txt'), ['hand', '10.5.1', 'logs.txt']],
  cards: [cmd('psql pay -c "SELECT * FROM payments LIMIT 5" > ~/evidence/cards.txt'), ['hand', '3.5.1', 'cards.txt']],
  idle: [cmd(`psql pay -c "UPDATE accounts SET active = false WHERE last_login < '2026-08-20'"`, 'psql pay -c "SELECT username, last_login FROM accounts WHERE active ORDER BY last_login" > ~/evidence/idle.txt'), ['hand', '8.2.6', 'idle.txt']],
  left: [cmd(`psql pay -c "SELECT username, person FROM accounts WHERE active" > ~/evidence/people.txt`), ['hand', '8.2.5', 'people.txt', 'Returned'], cmd(`psql pay -c "UPDATE accounts SET active = false WHERE username = 'neil'"`, `psql pay -c "SELECT username, person FROM accounts WHERE active" > ~/evidence/people.txt`), ['hand', '8.2.5', 'people.txt']],
  seal: [cmd('sha256sum ~/evidence/* > ~/evidence.sha256')],
});
const ask = (n, v, l = 'The right report') => ['case', n, l, v];
add('07-soc-2', {
  five: [['"Is the service', 'Availability'], ['"Can strangers', 'Security'], ['"Is the price', 'Processing integrity'], ['"Do my contracts', 'Confidentiality'], ['"What do you do', 'Privacy']].map(([n, v]) => ['cell', { '"Is the service': '"Is the service there when I need it?"', '"Can strangers': '"Can strangers get in?"', '"Is the price': '"Is the price on the invoice correct?"', '"Do my contracts': '"Do my contracts and price lists stay between us?"', '"What do you do': '"What do you do with the names and addresses of my people?"' }[n], 'Category', v]),
  which: [ask('The accountant', 'SOC 1'), ask('The website', 'SOC 3'), ask('A freight company', 'SOC 2 type 2'), ask('A small start-up', 'SOC 2 type 1')],
  exc: [['mark', 'Section 4', 'An exception', 'CC6.2', 'CC7.1', 'A1.3'], ['checkdoc', 'Section 4']],
  ours: [['mark', 'Section 3', 'Not covered', '3.2  The', '3.4  The'], ['mark', 'Section 3', 'Our own job', '3.6  The', '3.7  The', '3.8  The'], ['checkdoc', 'Section 3']],
  talks: [['fol', 'Mary: can I sign', 'No. One control', 'Proof that former', 'Three things'], ['fol', 'Blue Pier', 'An independent', 'Security, which', 'A type 1 report']],
});
const ACT = { book: 'Bookings of customers', pay: 'Salaries', news: 'Newsletter', visit: 'Visitor book', acc: 'Accident book', ship: 'Drivers of haulage firms, in ShipSync', fair: 'Trade fair with Quayside Cranes' }, act = (col, o) => Object.entries(o).map(([k, v]) => ['cell', ACT[k], col, v]);
add('08-gdpr-records', {
  roles: act('Our role', { book: 'Controller', pay: 'Controller', news: 'Controller', visit: 'Controller', acc: 'Controller', ship: 'Processor', fair: 'Joint controllers' }),
  basis: act('Lawful basis', { book: 'Contract', pay: 'Contract', news: 'Consent', visit: 'Legitimate interests', acc: 'Legal obligation', ship: 'The customer decides', fair: 'Consent' }),
  add: [['add', { Activity: 'Job applications', 'About whom': 'People who apply', 'Our role': 'Controller', 'Lawful basis': 'Contract' }]],
  where: act('Where the data goes', { book: 'Stays in', pay: 'Stays in', news: 'Needs a', visit: 'Stays in', acc: 'Stays in', ship: 'Stays in', fair: 'Stays in' }).map((x) => [...x.slice(0, 3), x[3] === 'Needs a' ? 'Needs a safeguard' : 'Stays in the UK or the EEA']),
  contract: [['mark', 'Contract with Postwave', 'Demanded', '2.  Postwave', '4.  All', '5.  Postwave', '7.  At', '8.  Postwave'], ['mark', 'Contract with Postwave', 'This must', '3.  Postwave', '6.  In'], ['checkdoc', 'Contract with Postwave']],
  camera: [['fol', 'A camera at', 'Notice break-ins', 'A better lock', 'Little: at night']],
  dpia: [ask('Cameras that', 'Yes, a high risk is likely', 'Impact assessment before we begin?'), ask('A new list', 'No, but write down why not', 'Impact assessment before we begin?'), ask('Where are the', 'Yes, a high risk is likely', 'Impact assessment before we begin?')],
});
add('09-gdpr-requests', {
  who: [['reply', 'What do you know about me', 'Thank you, you get it'], ['reply', 'Urgent!!!', 'Please confirm it']],
  rights: [['"My name is spelled wrong on every invoice"', 'Correction (16)'], ['"Send me my bookings as a file that my new carrier can read"', 'Portability (20)'], ['"Stop using my address for advertising"', 'Objection (21)'], ['"What have you written about me after my last call?"', 'Access (15)'], ['"The bill is wrong. Until this is clear, do not touch my data, but do not delete them either"', 'Restriction (18)'], ['"I am no customer any more. Take me out of your list for calls"', 'Deletion (17)']].map(([n, v]) => ['cell', n, 'The right', v]),
  decide: [ask('A letter from', 'No', 'Put it into the answer?'), ask('A note of', 'Yes', 'Put it into the answer?'), ask('The conversation', 'Yes, but without the data of others', 'Put it into the answer?')],
  tern: [['fol', 'Frank Dawson', 'Another firm could', 'You decide that', 'Now, because']],
});
add('10-dpdp-act', {
  words: Object.entries({ 'Data Fiduciary': 'Controller', 'Data Principal': 'Data subject', 'Data Processor': 'Processor', 'Data Protection Board of India': 'Supervisory authority', 'Consent Manager': 'Nothing like it' }).map(([n, v]) => ['cell', n, 'Nearest word in the GDPR', v]),
  waves: [ask('The Data Protection Board', 'Since 13 November 2025', 'In force since when?'), ask('Registration of', 'Since 13 November 2026', 'In force since when?'), ask('Consent, rights', 'Only from 13 May 2027', 'In force since when?')],
  scope: [ask('ShipSync for', 'Yes', 'Does the Act apply?'), ask('A paper list', 'No', 'Does the Act apply?')],
  notice: [['mark', 'Notice for', 'Demanded', '2.  We', '3.  What', '5.  You', '7.  How', '9.  You'], ['mark', 'Notice for', 'Must not', '4.  By', '6.  You', '8.  More'], ['checkdoc', 'Notice for']],
  plan: [['fol', 'Mary and Sarah', 'Look at each', 'Tell the person', 'Nothing extra', 'Repair the']],
});
const tf = (n, v) => ask(n, v, 'Is it true');
add('11-sector-rules', {
  who: Object.entries({ 'A hospital in Ohio': 'HIPAA', 'A savings bank in Lisbon': 'DORA', 'Quayside Cranes, Rotterdam': 'NIS2', 'The maker of a door lock with an app': 'Cyber Resilience Act', 'A water company in Yorkshire': 'UK NIS Regulations 2018', 'A haulage firm in Ghent': 'None of them directly', 'An insurance company in Vienna': 'DORA', 'A firm in Texas that writes bills for doctors': 'HIPAA' }).map(([n, v]) => ['cell', n, 'The rule for it', v]),
  ten: [['mark', 'Quayside and', null, 'c)  ', 'd)  ', 'f)  ', 'j)  '], ['checkdoc', 'Quayside and']],
  product: [ask('GateKey: the', 'No, this must change', 'May it be sold in the EU from December 2027?'), ask('GateKey: updates', 'Yes', 'May it be sold in the EU from December 2027?')],
  coffee: [tf('"HIPAA', 'Not true'), tf('"Makers', 'Not true'), tf('"In NIS2', 'True'), tf('"DORA is', 'Not true')],
  cust: [['fol', 'Oliver Grant', 'Not directly', 'Replace it by', 'Then we agree']],
});
add('12-internal-audit', {
  indep: [ask('Martin audits', 'No', 'Is he independent enough?'), ask('Lily audits', 'Yes', 'Is she independent enough?'), ask('The consultant', 'No', 'Is he independent enough?')],
  open: [['fol', 'The opening', '"I compare', '"What you tell', '"No. I change']], close: [['fol', 'The closing', '"R3:', '"R1 is kept', '"You get the report']],
});
add('13-findings-and-certificate', {
  grade: Object.entries({ 'Nobody has ever carried out a management review': 'Major nonconformity', 'One of 14 training records is not signed': 'Minor nonconformity', 'The list of assets could have a column for the date of purchase': 'Opportunity for improvement', 'In four of five samples, former colleagues still had access': 'Major nonconformity', 'In a sample of 40 changes from the first quarter, one had no approval': 'Minor nonconformity', 'The security policy is five months overdue for its review': 'Minor nonconformity' }).map(([n, v]) => ['cell', n, 'Grade', v]),
  write: [['mark', 'Finding NC-1', 'The rule', '1.  Rule'], ['mark', 'Finding NC-1', 'The fact', '3.  On', '4.  In'], ['mark', 'Finding NC-1', 'What it means', '6.  A'], ['mark', 'Finding NC-1', 'Take it out', '2.  The', '5.  In', '7.  Martin'], ['checkdoc', 'Finding NC-1']],
  nc1: [['fol', 'Former colleagues', "Lock Rose's account", 'Because nobody told', 'Because the list', "Lily's checklist", 'After three months']],
  nc2: [['fol', 'Two failed backups', 'Check that all', 'Nobody had read', 'Because the backup only', 'The program sends an alarm', 'We pull']],
  lock: [['ps', 'net accounts /lockoutthreshold:10 /lockoutduration:30', 'net accounts > C:\\Evidence\\lockout.txt'], ['hand', 'C-1', 'lockout.txt']],
  admin: [['ps', 'Get-LocalGroupMember Administrators > C:\\Evidence\\admins.txt'], ['hand', 'C-2', 'admins.txt', 'Returned'], ['ps', 'Remove-LocalGroupMember -Group Administrators -Member owen', 'Get-LocalGroupMember Administrators > C:\\Evidence\\admins.txt'], ['hand', 'C-2', 'admins.txt']],
  disk: [['ps', 'manage-bde -status C: > C:\\Evidence\\disk.txt'], ['hand', 'C-3', 'disk.txt']],
  visits: [ask('Ellen reads', 'Stage 1', 'What is this?'), ask('Ellen talks', 'Stage 2', 'What is this?'), ask('A year later', 'Surveillance audit', 'What is this?'), ask('After three', 'Recertification', 'What is this?')],
  ward: [['fol', 'Ellen Ward asks', 'You say nothing', '"I do not know', 'Look at it together']],
});
add('14-suppliers', {
  sheet: Object.entries({ 'Do new passwords have at least 12 characters?': 'Yes', 'Do all employees sign in with a second factor?': 'Partly', 'Did an independent firm carry out a penetration test in the last 12 months?': 'No', 'Do you have a valid ISO/IEC 27001 certificate?': 'No', 'Do you check software that other firms write for you?': 'Not applicable', 'Is the access of suppliers removed as soon as a contract ends?': 'No' }).map(([n, v]) => ['cell', n, 'Our answer', v]),
  simon: [['fol', 'Simon: ', '"A no with', '"Eight of fourteen']], keith: [['fol', 'Keith Hurst', '"Some of', '"What can they', '"We need something']],
  tiers: [ask('Tidewater Hosting', 'High: report, contract, a look every year', 'Which group?'), ask('Bean and Barrel', 'Low: nothing special', 'Which group?'), ask('Lantern Payroll', 'High: report, contract, a look every year', 'Which group?'), ask('Gull Cleaning', 'Medium: a short questionnaire', 'Which group?')],
  read: [['mark', 'Answers of', null, '3.  Who', '5.  How', '7.  When', '9.  Do', '11.  Do'], ['checkdoc', 'Answers of']],
  clauses: [['mark', 'New contract', null, '2.  Lantern', '5.  Lantern', '7.  Lantern'], ['checkdoc', 'New contract']],
});
const Q = (s) => `psql shipsync -c "${s}"`, NG = "customer = 'Northgate Foods'", MUST = 'Do we have to tell them?', WHEN = 'Until when?';
add('15-case-file', {
  acc: [cmd(Q(`SELECT person, second_factor FROM access WHERE active AND ${NG}`) + ' > ~/evidence/access.txt'), ['hand', '4.3', 'access.txt', 'Returned'], cmd(Q(`UPDATE access SET active = false WHERE ${NG} AND login IN ('rose', 'dylan')`), Q(`SELECT person, second_factor FROM access WHERE active AND ${NG}`) + ' > ~/evidence/access.txt'), ['hand', '4.3', 'access.txt']],
  logs: [cmd("sudo sed -i 's/rotate 3/rotate 12/' /etc/logrotate.d/shipsync", 'cat /etc/logrotate.d/shipsync > ~/evidence/logs.txt'), ['hand', '4.2', 'logs.txt']],
  pub: [cmd('ls -l /srv/www/public > ~/evidence/public.txt'), ['hand', 'Web', 'public.txt', 'Returned']],
  stop: [cmd('sudo rm /srv/www/public/export-2026-11.csv', 'ls -l /srv/www/public > ~/evidence/public.txt'), ['hand', 'Web', 'public.txt']],
  tell: [['cell', 'Harbour Bank', MUST, 'Yes'], ['cell', 'Harbour Bank', WHEN, 'At once'], ['cell', 'Northgate Foods', MUST, 'Yes'], ['cell', 'Northgate Foods', WHEN, '24 hours after we became aware'], ['cell', 'Information Commission', MUST, 'Yes'], ['cell', 'Information Commission', WHEN, '72 hours after we became aware'], ['cell', 'The 23 persons', MUST, 'Yes'], ['cell', 'The 23 persons', WHEN, 'At once'], ['cell', 'CERT-In', MUST, 'No'], ['cell', 'The reporting platform of the Cyber Resilience Act', MUST, 'No']],
  hugh: [['fol', 'Hugh Ferris', 'Go in', '"A file with 23', '"You get it']],
  cause: [['mail', 'Oh no'], ['fol', 'Why did it', 'Because she needed', 'Because nobody compares', 'Because the export', 'A safe way']],
  notice: [['reply', 'What do I send', 'What we know now']],
  report: [['form', [['Which file was public?', 'export-2026-11.csv'], ['Since when was it public?', '13 November 2026'], ['How many persons were in it?', '23'], ['How many full card numbers?', '4'], ['How many unknown addresses have downloaded it?', '2'], ['What was the cause?', 'There was no safe way to hand over large files, and nobody checked the public folder'], ['When does the time for the authority end?', '21 November 2026, 10:05']]]],
});
