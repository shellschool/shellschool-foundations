# A07: Authentication failures

## What you'll learn
- What a sign-in page must not tell a stranger
- How to stop endless guessing without locking honest people out
- Which rules for passwords help, and which ones do harm
- Why a password in the code is a back door, and how a session really ends

## How do they come in?
**Authentication** answers the question "who are you?". **Authentication failures** are all the ways in which the program believes the wrong person. The category is number 7 of the OWASP Top 10, in 2021 and in 2025.

| Way in | What was missing | CWE |
|---|---|---|
| Guess the password | a limit, and good passwords | CWE-307, CWE-521 |
| Use passwords that leaked somewhere else (**credential stuffing**) | a second factor, a check against leaked lists | CWE-1391 |
| Collect names first | one answer for all cases | CWE-204 |
| Use a password that stands in the code | nothing like it should exist | CWE-798 |
| Use a stolen or old session | an end on the server | CWE-613 |

Module 21 shows one-time codes and passkeys. A second factor stops most of these ways at once. Here you repair the program behind the first factor.

The best advice stands at the beginning: do not build a sign-in yourself if you can use a good ready one, from your framework or from a central service of the company.

## What the door tells strangers
| Answer | A stranger learns |
|---|---|
| "There is no user called sophie." | this name does not exist |
| "The password is wrong." | this name exists |
| "Name or password is wrong." | nothing |

The same holds for "forgotten password" ("If this address is known, we have sent a mail") and for the registration. Even the **time** talks: if the program calculates a slow hash only for real names, real names answer later. Careful programs calculate a hash for unknown names, too.

For you the difference is useful, so write it into the log. Use `%r` for text that comes from outside. It puts the name in quotes and shows line ends as `\n`. So nobody can invent a line of the log. Lab 10 has more about this.

## Guessing without an end
Count the failures on the server, for each account, with their time:
```python
recent = [t for t in failures.get(name, []) if t > time.time() - 900]
if len(recent) >= 5:
    return render_template("login.html", error="Too many tries. Please wait 15 minutes."), 429
```
`429` means Too Many Requests. Some details decide whether it works:

- **Ask before you look at the password.** Otherwise the guesser still finds it, he only gets a strange answer.
- **Do not count in the session or in a cookie.** The visitor throws them away.
- **Let it end by itself.** A lock without an end lets anybody lock anybody out.
- **Count addresses, too.** Some attackers try one password with 1,000 names. This is called **password spraying**. It stays below the limit of each account.

In JavaScript, the package `express-rate-limit` counts by address: `app.use('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }))`. Also nginx can do it, with `limit_req`. With several servers, the counter belongs into a common place such as Redis or the database.

## Rules for new passwords
The standard of the US government, NIST SP 800-63B, was renewed in 2025. It says for passwords that are the only factor:

| Do | Do not |
|---|---|
| at least **15** signs | rules like "one capital letter, one digit" |
| allow at least 64 signs, spaces and all letters | cut long passwords off |
| compare with a **list** of common and leaked ones | force a change every 30 days |
| allow to paste, so that password managers work | ask for the name of the first pet |

People answer strange rules with `Password1!`, and a forced change with `Password2!`. A change is right when there is a reason: the password may have leaked.

```python
if len(new) < 15:
    ...
if new.lower() in COMMON:
    ...
```
The service "Have I Been Pwned" offers a list of leaked passwords. A program sends it only the first five signs of a SHA-1 hash, and compares the rest at home. So the password never leaves the house.

## A second key
A password in the code is called **hard-coded**. It is worse than a weak password of one person. It opens all accounts, everybody with a copy of the code knows it, and to change it you need a new version on every server.

You find it by reading, by searching for words such as `password ==`, `secret`, `admin`, `support`, `debug`, and with a scanner (lab 15). Clean ways for the support: a role of its own, a name in the log for every use, and a reset like for everybody else.

## The end of a session
Flask puts the content of `session` into a cookie and signs it. Nobody can change it. But the server has **no list**. `session.clear()` gives this browser an empty cookie. An older copy still has a correct signature and works until its time is over. JSON Web Tokens have the same weakness.

The cure is a list on the server:
```python
open_sessions = set()

session["sid"] = secrets.token_urlsafe(24)       # at the sign-in
open_sessions.add(session["sid"])

if session.get("sid") not in open_sessions:      # at every request
    return None

open_sessions.discard(session.get("sid"))        # at the sign-out
```
In the lab, the list lives in the memory of the program, so a restart signs everybody out. Real programs keep it in a database or in Redis, with the time of the last use. Then they can also end a session after some hours, and end **all** sessions of a user after a new password. In Express, `express-session` works with such a list from the start.

## Prove it
Test the honest people as carefully as the attackers: two typing errors and then the right password, a colleague who works while somebody attacks another account, a second device. A limit that annoys people is switched off by Friday.

Guess only at your own applications. To try passwords at the account of somebody else is a crime in most countries, even if none of them fits.

## Walkthrough
1. Compare the answers for `paige` and `sophie`, then loop over `tools/names.txt`.
2. `grep 'login failed' /var/log/gatehouse/app.log | grep -c '203.0.113.7'`
3. `grep 'user=martin' /var/log/gatehouse/app.log`
4. `grep -n -B1 support app.py`
5. Sign in with a jar, copy it, sign out, ask for `/me` with the copy.
6. One text for both cases, and a log line for unknown names.
7. `failures`, 5 tries in 15 minutes, `429`.
8. Guess for `lily` until the server refuses.
9. 15 signs, and not in the list.
10. Delete the password of the support.
11. `open_sessions`: add, ask, discard.
12. The test of step 5 again.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)
- [NIST SP 800-63B-4: passwords](https://pages.nist.gov/800-63-4/sp800-63b/authenticators/)
- [OWASP Cheat Sheet: Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Cheat Sheet: Credential Stuffing Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
