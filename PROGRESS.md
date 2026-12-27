# Module 15: cookies, sessions and tokens (branch m15-cookies)
Plan, 14 labs: 1 the-web-forgets, 2 set-cookie, 3 cookie-protection, 4 third-party-cookies, 5 server-sessions, 6 login-and-logout (timeout, fixation, theft), 7 csrf, 8 web-storage, 9 tokens (JWT taken apart), 10 jwt-mistakes, 11 refresh-tokens, 12 same-origin, 13 cors, 14 the-borrowed-session (case file)
## Done
- web kit: Storage panel like real DevTools (columns, add, edit, clock), "Not sent" with reasons in the Cookies tab of a request, third-party switch, Partitioned, "Close and reopen the browser" in the menu
## Next
- kit src/kits/cookies (sites, settings.py with service, jwt command, Token Lens), then lab by lab

## Decisions
- No rabbit holes (owner, 27 December). True stories only in lessons, short, with a source.
- Settings of the services stand in /srv/<name>/settings.py (names of Django), read at start. Play in a browser from a copy: /tmp/pl15
