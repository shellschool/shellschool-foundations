# Sessions on the server

## What you'll learn
- What a session is, and where its data lies
- What makes a session id good or bad
- How to see in a log that somebody guesses ids
- How to end one session, or all of them

## What a session is
You sign in once, and then you click around for an hour. The server must connect all these requests. It does it with a **session**: a small file or database line on the server, with everything that the server wants to remember about you.

1. You send your name and your password.
2. The server checks them. It makes a new session, with a new number: the **session id**.
3. It sends only this number: `Set-Cookie: bridge_sid=...`
4. With every request, your browser shows the number. The server looks up the session, and knows who you are.

Think of a cloakroom. You get a ticket with a number, and your coat stays there. The ticket says nothing about the coat. But whoever has the ticket gets the coat.

| | In the cookie | On the server |
|---|---|---|
| Holds | The id | User, role, start, last visit, cart |
| Who can change it | The visitor | Only the server |
| Who can end it | Both | The server, at any time |

A session on the portal looks like this:

```
$ sudo cat /var/lib/bridge/sessions/1036
{
  "user": "martin",
  "role": "staff",
  "started": "2026-11-18T08:22:06Z",
  "seen": "2026-11-18T09:08:06Z",
  "ip": "10.20.4.66",
  "agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Tidebrowser/9.2",
  "csrf": "6b2f..."
}
```

PHP does it nearly like this: one file per session, often in `/var/lib/php/sessions`. Other places are the memory of the program, a database, or a fast store such as **Redis**.

| Place | Good | Bad |
|---|---|---|
| Memory of the program | Very fast | Gone after a restart, and a second server does not know it |
| Files | Simple | Only for one server |
| Database or Redis | Shared by all servers | One more service to look after |

## What makes a good session id
The id replaces your password for an hour. So nobody may be able to guess it.

- **Random.** It must come from a generator that is made for secrets (a CSPRNG), for example `/dev/urandom`, `secrets.token_hex(16)` in Python, or `crypto.randomBytes(16)` in Node.js. A normal random function is made for games. Its next number can be calculated. (Python and Node.js cannot be started in this lab. `openssl rand -hex 16` works.)
- **Long.** OWASP asks for at least **64 bits** of real chance. 16 random bytes are 128 bits. In hex, each sign holds 4 bits, so this is a text of 32 signs.
- **Without meaning.** No user name, no time, no counter. A hash of the time only looks random.

How long would guessing take? Take 1,000 people who are signed in, and an attacker with 10,000 tries per second:

| Id | Time to the first hit, on average |
|---|---|
| A counter | Less than a second |
| 32 random bits | About 7 minutes |
| 64 random bits | About 58,000 years |
| 128 random bits | Forget it |

The best advice: do not invent an own scheme. Use the sessions of your framework.

## When somebody guesses
A person has one valid id. Somebody who guesses sends many wrong ones. A good portal writes this down:

```
2026-11-18 02:11:03 WARN event=unknown-session ip=203.0.113.50 session=8d0b... agent=python-requests/2.32.3
```

| Look for | Because |
|---|---|
| Many `unknown-session` from one address | Somebody tries numbers |
| `new-address`: a session continues from another address | Perhaps a phone on the way home, perhaps a thief |
| A program such as `python-requests` in the staff portal | People use browsers |

You see that the log does not hold the id itself, but only a **hash** of it. The id would be a key for everybody who can read the log. The hash is enough to see which lines belong together.

Useful commands:

```
grep unknown-session /var/log/bridge/app.log | grep -o ' ip=[0-9.]*' | sort | uniq -c
grep -c 'unknown-session ip=203.0.113.50 ' /var/log/bridge/app.log
```

## Ending sessions
If you delete the session on the server, it is over at once. The cookie in the browser stays, but it is a ticket for an empty hook.

| Whom | How, on this server |
|---|---|
| Everybody | `sudo rm /var/lib/bridge/sessions/*` |
| One person | `sudo grep -l '"user": "mary"' /var/lib/bridge/sessions/*` shows the files, then `sudo rm` |

Do it when somebody leaves the company, when a laptop is lost, when a password was stolen, and after you changed how the ids are made. This is a big advantage of sessions on the server. You will see in the lab "Access and refresh tokens" that it is much harder with tokens.

Everybody has to sign in again afterwards. So tell people before you do it.

## Walkthrough
1. Sign in, then `DevTools`, `Storage`, `Cookies`.
2. `sudo cat /var/lib/bridge/sessions/1040`
3. Run the command from the task two times, and compare the numbers behind `bridge_sid=`.
4. `curl -b 'bridge_sid=1040' https://bridge.harbourline.lab/me`
5. `grep unknown-session /var/log/bridge/app.log | grep -o ' ip=[0-9.]*' | sort | uniq -c`
6. `grep -c 'unknown-session ip=203.0.113.50 ' /var/log/bridge/app.log`
7. `grep new-address /var/log/bridge/app.log`
8. `sudo nano /srv/bridge/settings.py`: `SESSION_ID = "random"`. Then `sudo systemctl restart bridge`.
9. Count the signs behind `bridge_sid=`, and multiply by 4.
10. `sudo rm /var/lib/bridge/sessions/????`
11. The command of step 4 again.
12. Sign in with Tidebrowser. `sudo grep -l mary /var/lib/bridge/sessions/*`, then `sudo rm` with this file. Reload the page.

## Further reading
- [Session Management Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [NIST SP 800-63B, session management](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [secrets, random numbers for secrets in Python](https://docs.python.org/3/library/secrets.html)
