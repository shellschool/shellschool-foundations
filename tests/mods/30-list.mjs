// The steps of every task of module 30 that is not a typed answer or a typed command.
import { STEPS } from './30-steps.mjs';
const lab = (l, o) => { for (const [k, v] of Object.entries(o)) STEPS[`${l}/${k}`] = v; };
export { lab };
lab('01-the-watch', {
  roles: [['case', 'Who does it?', '1. A new alert', 'First line', '2. Strange programs on a laptop', 'Second line', '3. A rule that is wrong too often', 'Emma who writes rules', '4. The plan of the shifts', 'The shift lead', '5. Cut off the invoice server', 'Mary Oakley']],
  tools: [['case', 'Which tool?', 'Which program started which other program on the laptop of Tyler?', 'EDR', 'Has this address talked to any of our 28 computers in the last week?', 'SIEM', 'Look up each new address in three lists, without anybody pressing a key', 'SOAR', 'What did the night shift find out about case C-118?', 'Ticket system']],
  take: [['take', 'A-2033']], dig: [['dig', 'A-2033']], verdict: [['shut', 'A-2033', 'bp', 'Forgotten password after the weekend, new one from Martin at 08:21']],
  tell: [['reply', 'Grace?', 'What happened, why']], private: [['reply', 'A small favour', 'Refuse, and say why']],
});
lab('02-which-logs', {
  mean: [['case', 'A computer has gone silent', 'What do you know now?', 'I cannot say anything about this server since that night', 'What do you do first?', 'Call the owner of the server today, and check the server itself']],
  match: [['case', 'Which log knows it?', 'Who tried many passwords for the account of Mary?', 'Sign-in log', 'Did DocWriter start another program on the laptop of Tyler?', 'Process log', 'Which customers opened the page /prices yesterday?', 'Web server log', 'Which colleagues received the mail with the false invoice?', 'Mail gateway', 'How many gigabytes went from files01 to an unknown address?', 'Firewall', 'Which laptops looked for the name evil-site.example, also if they never reached it?', 'DNS log']],
  connect: [['connect', 'Started programs on dc01', 'Sign-ins to the mail', 'Audit log of Tallybook', 'Crane controller']],
  never: [['case', 'What must not be in a log?', 'Line 1', 'Good as it is', 'Line 2', 'Must be changed', 'Line 3', 'Must be changed', 'What does Lily write instead of a card number?', 'The order number, and at most the last four digits']],
});
lab('03-collecting', {
  see: [['search', 'host=quay01']], parse: [['parser', '\\|(?<level>\\w+)\\|(?<depot>\\w+)\\|job (?<job>\\d+) (?<message>.*)']], zone: [['zone', 'depot-east', -5]],
});
lab('04-search', { first: [['search', 'index=vpn']], save: [['search', 'index=vpn action=failure'], ['saves', 'Failed VPN sign-ins']] });
lab('05-statistics', { count: [['search', 'index=vpn action=failure | stats count by country', '-1d@d', '@d']], where: [['search', 'EventID=4625 | stats count by user | where count>4', '-7d@d']], chart: [['search', 'index=network action=blocked | timechart span=1d count by dest_port', '-7d@d']] });
lab('06-normal', {
  p1: [['search', 'index=web NOT src=10.20.4.5 | timechart span=1d count', '-7d@d'], ['panel', 'How many customers come each day?', 'column', 'My morning']],
  p2: [['search', 'EventID=4625 | stats count by user | sort -count', '-7d@d'], ['panel', 'Who types wrong passwords?', 'bar', 'My morning']],
  p3: [['search', 'index=vpn action=success NOT country=GB', '-7d@d'], ['panel', 'Sign-ins from abroad', 'number', 'My morning']],
});
lab('07-triage', {
  group: [['shut', 'A-2105', 'bp', 'Planned as HL-219, account was taken out again at 16:58']], who: [['intro', 'A-2104', '203.0.113.66']], case: [['sev', 'A-2104', 'critical'], ['tocase', 'A-2104', 'Stranger signed in as Peter after 14 requests', true]], stop: [['act', 'disable', 'peter']], join: [['tocase', 'A-2108', 'Stranger signed in']],
  hand: [['note', 'Stranger signed in', '14 push requests denied, the 15th approved at 03:12, from 203.0.113.66 (VN). 1.9 GB from files01 until 03:41. Account locked.'], ['cset', 'Stranger signed in', 'owner', 'Daniel Price']],
  paige: [['shut', 'A-2103', 'bp', 'Trade fair in Le Havre, address of a hotel there, one approval']], rest: [['shut', 'A-2101', 'bp', 'Own laptop, signed in at 07:56'], ['shut', 'A-2102', 'bp', 'Extra scan, announced as HL-222']], nc: [['shut', 'A-2107', 'fp', 'No tool, the letters nc are in the name of a document']], sql: [['sev', 'A-2106', 'low'], ['shut', 'A-2106', 'tp', 'Three attempts, all refused with status 400']],
});
lab('08-phishing-report', {
  case: [['newcase', 'False helpdesk mails, account of Simon used', 'high'], ['ioc', 'False helpdesk', 'harbourline-support.example', 'harbourline-help[.]example', '203.0.113.201']], stop: [['act', 'reset', 'simon'], ['act', 'disable', 'nancy']], block: [['act', 'block', '203.0.113.201']], purge: [['act', 'purge', 'harbourline-support.example'], ['act', 'purge', 'harbourline-help.example']],
  first: [['reply', 'What now?', 'Call the five partners']], thanks: [['reply', 'Is this really from us', 'Thank her']],
});
lab('09-password-attack', {
  quiet: [['search', 'index=vpn action=failure | stats count dc(user) as users by src | sort -users']], stop: [['actal', 'A-2202', 'disable', 'judy']],
  case: [['shut', 'A-2201', 'tp', 'Real attempts, not one success'], ['shut', 'A-2202', 'tp', 'Spraying from this address, her password fitted'], ['shut', 'A-2203', 'tp', 'The visitor with the account of Judy'], ['tocase', 'A-2202', 'Stranger with the account of Judy', true], ['tocase', 'A-2203', 'Stranger with']],
  find: [['search', 'index=vpn action=failure | stats count dc(user) as users by src | where users>=10'], ['saves', 'One address, many users']],
});
lab('10-suspicious-program', { iso: [['iso', 'ws-21']], save: [['collect', 'ws-21']], clean: [['iso', 'ws-34'], ['quar', 'ws-34', 'tide-update.exe'], ['deltask', 'ws-34'], ['deltask', 'ws-21']], door: [['newcase', 'Hidden program on ws-21 and ws-34', 'high'], ['act', 'block', 'cdn-sync.example']] });
lab('11-web-attack', { sev: [['sev', 'A-2301', 'critical'], ['tocase', 'A-2301', 'Customer data read through /track', true]], block: [['act', 'block', '203.0.113.180'], ['act', 'block', '198.51.100.77']], lily: [['reply', 'What do I need to know', 'Page, parameter, time']] });
const OFFICE = (more, cond) => `title: Office program starts a shell\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    ParentImage|endswith: \\docwriter.exe\n    Image|endswith:\n      - \\powershell.exe\n      - \\cmd.exe\n${more}  condition: ${cond}\nfalsepositives:\n  - form letters with another helper\nlevel: high\n`; const FILT = '  filter:\n    CommandLine|contains: \\addins\\merge.cmd\n';
const SPRAY = 'title: Any failed VPN sign-in\nname: vpn_failure\nlogsource:\n  category: vpn\ndetection:\n  selection:\n    action: failure\n  condition: selection\n---\ntitle: One address tries many users\ncorrelation:\n  type: value_count\n  rules:\n    - vpn_failure\n  group-by:\n    - src\n  timespan: 1h\n  condition:\n    field: user\n    gte: 10\nfalsepositives:\n  - a broken script\nlevel: high\n';
lab('12-detection-rules', {
  fix: [['rule', 'title: Program without a signature, started from Temp\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    Image|contains: \\AppData\\Local\\Temp\\\n    Signed: \'false\'\n  condition: selection\nfalsepositives:\n  - setup programs\nlevel: high\n', 'draft']],
  first: [['rule', OFFICE('', 'selection')]], filter: [['rule', OFFICE(FILT, 'selection and not filter')]], words: [['rule', OFFICE(FILT, 'selection and not filter') + 'tags:\n  - attack.execution\n  - attack.t1059.001\n']],
  nc: [['rule', "title: 'Tool for remote control: nc'\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    Image|endswith: \\nc.exe\n  condition: selection\nfalsepositives:\n  - none known\nlevel: high\n", 'nc']], corr: [['rule', SPRAY]],
  tune: [['rule', 'title: Several wrong passwords for one account\nlogsource:\n  product: windows\n  service: security\nname: wrong_password\ndetection:\n  selection:\n    EventID: 4625\n  condition: selection\nfalsepositives:\n  - somebody has forgotten a password\n---\ncorrelation:\n  type: event_count\n  rules: [wrong_password]\n  group-by: [user]\n  timespan: 10m\n  condition:\n    gte: 5\nlevel: medium\n', 'pw-many']],
});
lab('13-playbooks', {
  jack: [['book', 'Lock out'], ['try']], vpn: [['book', 'Lock out'], ['steps', 'src', 'user', 'approve', 'disable'], ['try']], live: [['book', 'Lock out'], ['turn']],
  block: [['newbook', 'Block known attackers', 'Many wrong passwords from the internet'], ['steps', 'src', 'if:known', 'block'], ['try']], scan: [['newbook', 'Our own scanner', 'One computer knocks at many ports'], ['steps', 'src', 'if:scanner', 'close'], ['try']], iso: [['newbook', 'Isolate laptops', 'Hidden program on a computer'], ['steps', 'if:high', 'if:laptop', 'isolate', 'case', 'tell'], ['try']],
  alone: [['case', 'May the machine do it alone?', 'Look up who owns an address', 'Alone', 'Block an address that five partners have reported today', 'Alone', 'Lock the account of the director at 3 in the morning', 'Ask a person first', 'Cut off the server with the customer portal', 'Ask a person first', 'Close alerts about the scan of sec01 on Thursday at 22:00', 'Alone', 'Set up a laptop again from scratch', 'Ask a person first']],
  gap: [['case', 'A playbook on paper', 'Which step is missing before the end?', 'Answer the person who reported it, and warn those who may be harmed outside', 'Step 5 says: lock. What must also stand there, so that it works at night?', 'Who may do it, and whom to call if it is the director', 'When is a playbook on paper good?', 'When a new colleague can follow it alone at 3 in the morning']],
});
lab('14-indicators', {
  add: [['intel', 'status-metrics[.]example', 'Coast Exchange 2026-41', 'high', '2027-02-18'], ['intel', '203.0.113[.]214', 'Coast Exchange 2026-41', 'high', '2026-12-18']], noise: [['look', '192.0.2.225'], ['shut', 'A-2401', 'fp', 'Shared address, 400 websites, one is the lunch menu']], tidy: [['idrop', '192.0.2.225'], ['ioff', 'tide-billing.example'], ['idrop', '10.20.4.17']], block: [['iblock', 'status-metrics.example']],
  pain: [['case', 'How much does it hurt him?', 'What does he change in a second?', 'The hash', 'What costs him the most?', 'His behaviour', 'A rule looks for a program that sends the same small message every five minutes, to any new domain. What does it look at?', 'His behaviour']], rule: [['search', 'sourcetype=proxy:web method=POST category="not yet rated" | stats count by src, domain | where count>=3', '-7d@d']], press: [['reply', 'Question from the newspaper', 'Say that you cannot share']],
});
lab('15-handover', {
  off: [['ron', 'nc']], mary: [['case', 'The report for Mary', 'Sentence 1, five million events', 'Leave it out', 'Sentence 2, noticed after 15 minutes', 'Into the report', 'Sentence 3, who has closed how many', 'Leave it out', 'Sentence 4, one bad rule', 'Into the report', 'Sentence 5, zero incidents', 'Leave it out']], close: [['cset', 'C-318', 'status', 'closed']],
  hand: [['hand', 'C-321', '/track is off, both addresses are blocked', 'Test the new page with a single quote, it must say no such booking', 'Jack, with Lily', '21:00'], ['hand', 'C-324', 'Both laptops are isolated, evidence is saved', 'Leave them isolated, Owen sets them up from scratch', 'Owen Clarke', 'tomorrow 07:30'], ['over', 'Look shortly after 02:00 whether the backup of all four servers comes, on Sunday it did not']],
});
lab('16-night-shift', {
  quiet: [['wait'], ['shut', 'A-2501', 'bp', 'Own laptop, he works late, signed in at 22:10']], iso: [['wait'], ['iso', 'ws-23'], ['collect', 'ws-23']], lock: [['actal', 'A-2502', 'disable', 'svc-backup']], hunt: [['hunt', 'berth-view.exe']], door: [['actal', 'A-2502', 'block', 'berth-plan.example'], ['actal', 'A-2502', 'purge', 'crane-servlce.example']],
  case: [['tocase', 'A-2502', 'Attack on the backups from ws-23', true], ['wait'], ['tocase', 'A-2503', 'Attack on the backups'], ['wait'], ['tocase', 'A-2504', 'Attack on the backups'], ['cset', 'Attack on the backups', 'sev', 'critical'], ['ioc', 'Attack on the backups', 'ws-23', 'svc-backup', 'berth-plan[.]example']],
  rest: [['wait'], ['shut', 'A-2505', 'tp', 'Two attempts, both refused with 400'], ['wait'], ['wait'], ['shut', 'A-2508', 'bp', 'She is in Boston, address of a hotel']], owen: [['shut', 'A-2507', 'bp', 'svc-backup is locked by us since the attack'], ['reply', 'Backup??', 'New password, run it by hand']],
  hand: [['hand', 'C-340', 'ws-23 isolated, svc-backup locked, domain blocked, evidence saved', 'Ask Owen whether the backup is complete, ws-23 stays isolated until he sets it up again', 'Daniel, with Owen', '08:00'], ['over', 'The backup runs by hand until 05:10']],
  rep: [['form', [['How did it begin?', 'A document in a mail'], ['Which computer was the first one?', 'ws-23'], ['At what time was the document opened? (UTC)', '22:29'], ['Which account did the attacker use after that?', 'svc-backup'], ['What did he try to do on backup01?', 'Delete the backups'], ['Did it work?', 'No, sudo refused the command'], ['How many minutes lay between the opened document and your first alert about it (A-2502)?', '64'], ['Which side effect did your work have?', 'The backup of the night did not run at 02:00'], ['What must change first?', 'No passwords of service accounts on laptops']]]],
});
