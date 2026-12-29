# Shell School: Foundations

Part of [Shell School](https://shellschool.net), free, hands-on cybersecurity training in the browser.

**Start here: [shellschool.net/tracks/foundations](https://shellschool.net/tracks/foundations/)**

Every lab opens a complete simulated computer: windows you can drag, snap and resize, a terminal, a file manager, and tools that all share the same files and processes. Nothing to install, no account, and progress stays in your browser.

## Modules

| # | Module | Labs | Status |
|---|--------|------|--------|
| 1 | How computers work | 10 | Ready |
| 2 | Linux 101 | 13 | Ready |
| 3 | Linux administration | 13 | Ready |
| 4 | Windows 101 | 14 | Ready |
| 5 | Bash and PowerShell scripting | 12 | Ready |
| 6 | Python for security | 16 | Ready |
| 7 | Virtualisation and cloud | 16 | Ready |
| 8 | Networking fundamentals | 16 | Ready |
| 9 | TCP, UDP and ports | 14 | Ready |
| 10 | DNS, DHCP, NAT and routing | 14 | Ready |
| 11 | Common protocols | 16 | Ready |
| 12 | Packet analysis | 17 | Ready |
| 13 | Firewalls, VPNs and proxies | 16 | Ready |
| 14 | HTTP in depth | 16 | Ready |
| 15 | Cookies, sessions and tokens | 14 | Ready |
| 16 | HTML, JavaScript and DevTools | 14 | Ready |
| 17 | Web architecture | 15 | Ready |
| 18 | Databases and SQL | 16 | Ready |
| 19 | Security concepts | 12 | Ready |
| 20 | Cryptography | 17 | Ready |
| 21 | Authentication and access control | 16 | Ready |
| 22 | OWASP Top 10 | 17 | Ready |
| 23 | Vulnerability management | 12 | Ready |
| 24 | Frameworks and careers | 15 | Ready |
| 25 | Pentest methodology | 13 | Ready |
| 26 | Git and GitHub | 15 | Ready |
| 27 | Text and data wrangling | 16 | Ready |
| 28 | Active Directory | 18 | Ready |
| 29 | Secure SDLC and threat modelling | 14 | Ready |
| 30 | Security operations | 16 | Ready |
| 31 | Compliance and standards | 15 | Ready |
| 32 | Toolkit and lab hygiene | 16 | Ready |

















## How a lab works

- **Mission** shows one task at a time, in small groups. Each task has a short explanation and a link to the right part of the lesson, and ticks itself off when you do the work.
- **Near misses get an answer.** Type something close, and the lab tells you what is missing.
- **Hints** sit beside each task: two to four, from a gentle nudge to the exact steps. After the last one, "Show answer" gives the answer itself and can fill it in or type it. `npm run answers` runs every one of them.
- **Lesson, mission, quiz**, in this order. A lab counts as 100% when the lesson is read, every task is done and every question is answered.
- **Write-ups** for every lab are in [writeups](./writeups/README.md). Try the lab first.

The Linux terminal supports 253 commands, with pipes, redirection, variables, scripts, jobs, nano, vim, ssh and more.

## Run it yourself

```
npm install
npm run build     # checks every lab, then writes the site to docs/
npm run serve     # http://localhost:8123
npm test          # shell tests, answers, odd input, and every lab played in Chrome
```

Labs are plain text: `labs/<module>/<lab>/` holds `lab.yaml` (tasks and checks), `guide.md` (explanations and replies to near misses) and `lesson.md`. See [COVERAGE.md](./COVERAGE.md) for standards and test results.

## Rules for content

All computers, companies, people and data are fictional. Addresses come from ranges reserved for documentation or private networks. Malware is described and simulated, never included. Authorised testing only.

## Licence

MIT, see [LICENSE](./LICENSE). Fonts are under the SIL Open Font Licence, see `public/fonts`.
