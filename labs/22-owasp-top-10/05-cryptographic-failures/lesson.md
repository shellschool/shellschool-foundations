# A04: Cryptographic failures

## What you'll learn
- Why a password needs a slow hash with salt, and how to move old data there
- Why numbers from the module `random` protect nothing
- How to send every visitor to https, and keep him there
- Why the best secret is the one that you do not have

## Where secrets fail
Module 20 showed how cryptography works. This category is about its use: data that need protection and have none, or a bad one. It was number 2 of the OWASP Top 10 in 2021, and is number 4 in 2025.

Ask three questions about every application:

1. **Which data are sensitive?** Passwords, health, money, papers, private messages, keys.
2. **Where do they lie, and where do they travel?** Files, databases, backups, logs, the network.
3. **What protects them there?**

| Mistake | Better | CWE |
|---|---|---|
| Password with MD5, SHA-1 or SHA-256 | scrypt, Argon2id, bcrypt, PBKDF2 | CWE-916 |
| Hash without salt | a new salt for each user | CWE-759 |
| Codes from `random` or from the clock | `secrets` | CWE-338, CWE-337 |
| Pages over http | https for everything, HSTS | CWE-319 |
| Key in the code | a safe place, see lab 14 | CWE-321 |
| Own invention | a well-known library | CWE-327 |

## Passwords that are easy to guess
A hash cannot be calculated backwards. But an attacker with the file can guess forwards: hash a word, compare, next word. Two things decide how far he gets.

**Speed.** MD5 was made to be fast. One modern graphics card tries many billions of MD5 values per second. scrypt with the settings of Flask needs about a tenth of a second and 32 MB of memory for **one** guess.

**Salt.** Without it, the same password has the same hash everywhere. One look at the file shows who shares a password, and one guess is good for all users at once.

| Function | Made for | For passwords |
|---|---|---|
| MD5, SHA-1 | old checksums, both broken | no |
| SHA-256, SHA-512 | files, signatures | no, too fast |
| Argon2id, scrypt, bcrypt, PBKDF2 | passwords | yes |

## A slow hash with salt
In Python, Werkzeug brings what you need. Flask is built on it:
```python
from werkzeug.security import check_password_hash, generate_password_hash

stored = generate_password_hash("Lantern-Quay-7")
# scrypt:32768:8:1$LUVeJ166tuHgJHF1$37fb63dd...     method and costs $ salt $ hash
check_password_hash(stored, "Lantern-Quay-7")   # True
```
Never compare two results of `generate_password_hash`. Each one has another salt.

In JavaScript, Node.js has scrypt in its module `crypto`. Many projects use the package `argon2`:
```js
import argon2 from 'argon2';
const stored = await argon2.hash(password);
if (await argon2.verify(stored, password)) { /* welcome */ }
```

**How do old hashes move?** You do not know the passwords, so you cannot make new hashes. But at the next sign-in, the user brings the password:
```python
if is_old(users[name]["password"]):              # "$" not in stored
    users[name]["password"] = make_hash(password)
    save("users.json", users)
```
After some months, the accounts that never came back get a random password and a reset. If you cannot wait, put the old hash into the new one, `scrypt(md5(password))`, for all users in one night, and unwrap it at the sign-in.

## A code that can be calculated
A computer cannot invent numbers. The module `random` begins with a **seed** and calculates everything from it:
```python
random.seed(29850000)
random.randrange(1000000)     # the same on every computer in the world
```
If the seed is the time, a stranger tries the last few minutes. Even without a known seed, the next values of `random` can be calculated from the ones before. It is made for games and statistics. The first lines of its documentation say so.

## Real randomness
| Language | For codes, tokens, session numbers and keys |
|---|---|
| Python | `secrets.token_urlsafe(32)`, `secrets.token_hex(32)` |
| JavaScript, browser | `crypto.getRandomValues()`, `crypto.randomUUID()` |
| JavaScript, Node.js | `crypto.randomBytes(32)` |
| Terminal | `openssl rand -hex 32` |

`Math.random()` in JavaScript is like `random` in Python: not for secrets.

A reset code also needs rules: it is long, works once, ends after an hour, and is asked for only over https. In a strict system, the database holds only the hash of the code.

## Everything over https
A certificate alone is not enough. Old links and people who type the address without `https` still come over http. Three steps:

1. **Redirect** from http to https with status 301.
2. **HSTS**: `Strict-Transport-Security: max-age=31536000`. For one year, the browser uses https by itself.
3. **`Secure`** for cookies, so they never travel in plain text.

```python
@app.before_request
def only_https():
    if not request.is_secure:
        return redirect(request.url.replace("http://", "https://", 1), 301)
```
`request.is_secure` is right here because `ProxyFix` reads the header of nginx. In nginx itself it would be `return 301 https://$host$request_uri;` in the `server` block for port 80.

In 2010, a small browser add-on called Firesheep showed everybody in a café the open sessions of the others. At that time large sites used https only for the sign-in. After this, they moved to https for everything.

## Data that you do not have
Nobody can steal what is not there. Before you think about encryption:

- Do you need this field at all? Do not ask for it, or delete it.
- Who needs it? Send only the fields that this page uses. Name them one by one. `return load("users.json")` also sends the fields that somebody adds next year.
- How long? Set a date for deleting.
- `Cache-Control: no-store` keeps an answer out of caches and off the disk.

What must be kept and read again, for example passport numbers, is **encrypted**: AES-GCM or a similar method that also notices changes, with a key that lies somewhere else. Module 20 shows how.

## Walkthrough
1. Look at `data/users.json` and at `make_hash()`.
2. Sort the hashes, find the pair.
3. `python3 -m tools.guess`
4. `grep reset /var/log/nginx/crewroom.access.log`, compare the seconds.
5. Read `make_code()`.
6. Ask for a reset, calculate the code, set a new password.
7. `curl -i http://crewroom.harbourline.lab/login`
8. `generate_password_hash`, `check_password_hash`, and the change at the sign-in.
9. Sign in as mary, look at her line again.
10. `secrets.token_urlsafe(32)`
11. Redirect, HSTS, `SESSION_COOKIE_SECURE = True`.
12. Send only three fields, with `no-store`.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)
- [OWASP Cheat Sheet: Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Python: the module secrets](https://docs.python.org/3/library/secrets.html)
- [RFC 6797: HTTP Strict Transport Security](https://www.rfc-editor.org/rfc/rfc6797)
