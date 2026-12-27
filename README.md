# Shell School: Foundations

Part of [Shell School](https://shellschool.net), free, hands-on cybersecurity training in the browser.

**Start here: [shellschool.net/foundations](https://shellschool.net/foundations/)**

Every lab opens a complete simulated computer: windows you can drag, snap and resize, a terminal, a file manager, and tools that all share the same files and processes. Nothing to install, no account, and progress stays in your browser.

## Modules

| # | Module | Labs | Status |
|---|--------|------|--------|
| 1 | How computers work | 10 | Ready |
| 2 | Linux 101 | 13 | Ready |
| 3 | Linux administration | 13 | Ready |
| 4 | Windows 101 | 14 | Ready |
| 5 | Bash and PowerShell scripting | 12 | Ready |
| 8 | Networking fundamentals | 16 | Ready |
| 14 | HTTP in depth | 16 | Ready |
| 6 | Python for security | | In build |
| 7 | Virtualisation, containers and cloud | | In build |
| 9 | TCP, UDP and ports | | In build |
| 10 | DNS, DHCP, NAT and routing | | In build |
| 11 | Common protocols | | In build |
| 12 | Packet analysis | | In build |
| 13 | Firewalls, VPNs and proxies | | In build |
| 15 | Cookies, sessions and tokens | | In build |
| 16 | HTML, JavaScript and DevTools | | In build |
| 17 | Web architecture | | In build |
| 18 | Databases and SQL | | In build |
| 19 | Security concepts | | In build |
| 20 | Cryptography | | In build |
| 21 | Authentication and access control | | In build |
| 22 | OWASP Top 10 | | In build |
| 23 | Vulnerability management | | In build |
| 24 | Frameworks and careers | | In build |
| 25 | Pentest methodology | | In build |
| 26 | Git and GitHub | | In build |
| 27 | Text and data wrangling | | In build |
| 28 | Active Directory | | In build |
| 29 | Secure SDLC and threat modelling | | In build |
| 30 | Security operations | | In build |
| 31 | Compliance and standards | | In build |
| 32 | Toolkit and lab hygiene | | In build |

## How a lab works

- **Mission** shows one task at a time, in small groups. Each task has a short explanation and a link to the right part of the lesson, and ticks itself off when you do the work.
- **Near misses get an answer.** Type something close, and the lab tells you what is missing.
- **Hints** sit beside each task: two to four, from a gentle nudge to the exact steps. After the last one, "Show answer" gives the answer itself and can fill it in or type it. `npm run answers` runs every one of them.
- **Lesson, mission, quiz**, in this order. A lab counts as 100% when the lesson is read, every task is done and every question is answered.
- **Write-ups** for every lab are in [writeups](./writeups/README.md). Try the lab first.
- **Rabbit holes**: 282 optional detours. Every lab keeps its own in `rabbits.yaml` (at least two, and the build refuses a repeated story, clue or link). Each module has one more `rabbits.yaml` for those that work anywhere in it.

The Linux terminal supports 239 commands, with pipes, redirection, variables, scripts, jobs, nano, vim, ssh and more.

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
