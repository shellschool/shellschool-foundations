# Shell School: Foundations

Part of [Shell School](https://shellschool.net), free, hands-on cybersecurity training in the browser.

**Start here: [shellschool.net/shellschool-foundations](https://shellschool.net/shellschool-foundations/)**

Every lab opens a complete simulated computer: windows you can drag, snap and resize, a terminal, a file manager, and tools that all share the same files and processes. Nothing to install, no account, and progress stays in your browser.

## Modules

| # | Module | Labs | Status |
|---|--------|------|--------|
| 1 | How computers work | 10 | Ready |
| 2 | Linux 101 | 13 | Ready |
| 3 | Linux administration | | In build |
| 4 | Windows 101 | | In build |
| 5 | Bash and PowerShell scripting | | In build |
| 6 | Python for security | | In build |
| 7 | Virtualisation, containers and cloud | | In build |
| 8 | Networking fundamentals | | In build |
| 9 | TCP, UDP and ports | | In build |
| 10 | DNS, DHCP, NAT and routing | | In build |
| 11 | Common protocols | | In build |
| 12 | Packet analysis | | In build |
| 13 | Firewalls, VPNs and proxies | | In build |
| 14 | HTTP in depth | | In build |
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

- **Mission** lists the objectives. They tick themselves off when you do the work.
- **Hints** unlock over time and cost points. The last one leads to a full walkthrough.
- **Lesson** and **Quiz** sit beside the computer, so you can read and try at the same time.
- **Rabbit holes** are hidden in every module: 24 so far.

The Linux terminal supports 146 commands, with pipes, redirection, variables, scripts, jobs, nano, vim, ssh and more.

## Run it yourself

```
npm install
npm run build     # checks every lab, then writes the site to docs/
npm run serve     # http://localhost:8123
npm test          # shell tests, answers, odd input, and every lab played in Chrome
```

Labs are plain text: `labs/<module>/<lab>/lab.yaml` and `lesson.md`. See [COVERAGE.md](./COVERAGE.md) for standards and test results.

## Rules for content

All computers, companies, people and data are fictional. Addresses come from ranges reserved for documentation or private networks. Malware is described and simulated, never included. Authorised testing only.

## Licence

MIT, see [LICENSE](./LICENSE). Fonts are under the SIL Open Font Licence, see `public/fonts`.
