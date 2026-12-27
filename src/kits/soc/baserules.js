// The rules that every Watchroom has from the start. Written in Sigma, and they really run.
// A rule that counts has two documents: first names the events of the first one, title is the name of the correlation.
const R = (id, title, sev, n30, fp30, about, text, first) => ({ id, title, sev, n30, fp30, about, text: `title: ${first ?? title}\n${text.replace('\n---\n', `\n---\ntitle: ${title}\n`)}level: ${sev}\n` });
export const BASE = [
  R('pw-many', 'Several wrong passwords for one account', 'medium', 38, 84, 'Four wrong passwords within ten minutes', `logsource:
  product: windows
  service: security
name: wrong_password
detection:
  selection:
    EventID: 4625
  condition: selection
falsepositives:
  - somebody has forgotten a password
---
correlation:
  type: event_count
  rules: [wrong_password]
  group-by: [user]
  timespan: 10m
  condition:
    gte: 4
`, 'Any wrong Windows password'), R('scan', 'One computer knocks at many ports', 'low', 31, 13, 'Fifteen different ports within five minutes', `logsource:
  category: firewall
name: any_connection
detection:
  selection:
    dest: '*'
  condition: selection
falsepositives:
  - our own scanner sec01, every Thursday at 22:00
---
correlation:
  type: value_count
  rules: [any_connection]
  group-by: [src]
  timespan: 5m
  condition:
    field: dest_port
    gte: 15
`, 'Any connection through the firewall'), R('upload', 'Large upload to a file sharing site', 'high', 4, 75, 'More than 100 MB in one request', `logsource:
  category: proxy
detection:
  selection:
    category: file sharing
    bytes_out|gte: 100000000
  condition: selection
falsepositives:
  - photos for customers
`), R('admin-new', 'New member in the group Domain Admins', 'critical', 0, 0, 'Somebody becomes administrator of everything', `logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4728
    group: Domain Admins
  condition: selection
falsepositives:
  - planned work, with a ticket
`), R('locked', 'An administrator account was locked', 'high', 1, 0, 'Too many wrong passwords for an account that begins with adm-', `logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4740
    user|startswith: adm-
  condition: selection
falsepositives:
  - the administrator typed it wrong
`), R('vpn-country', 'Sign-in from another country', 'high', 3, 67, 'VPN sign-in that worked, and not from Great Britain', `logsource:
  category: vpn
detection:
  selection:
    action: success
  home:
    country: GB
  condition: selection and not home
falsepositives:
  - somebody travels
`), R('sql-web', 'SQL words in a web address', 'medium', 12, 8, 'UNION SELECT or a quote with OR/AND in a request', `logsource:
  category: webserver
detection:
  selection:
    uri|contains:
      - 'UNION%20SELECT'
      - '%27%20AND%20'
      - '%27%20OR%20'
  condition: selection
falsepositives:
  - our own tests of the portal
`), R('log-cleared', 'The security log was cleared', 'high', 0, 0, 'Event 1102', `logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 1102
  condition: selection
falsepositives:
  - unknown
`)];
