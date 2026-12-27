# The side door

## What you'll learn
- Why the way back into an account is a favourite of attackers
- What a good reset link looks like, and four ways to do it badly
- What must happen after the password was changed
- How a service desk helps people without helping thieves

## A second entrance
Every website with passwords needs a way for people who have forgotten theirs. This way is called **account recovery**. It gives you a new password *without* the old one. So it is a complete second entrance, and an account is only as safe as the weaker of its two entrances.

A long password and a security key do not help Tyler, if a stranger can answer a question about his first ship.

## Questions are no proof
"Your first pet?" "The maiden name of your mother?" "Your first ship?" These are **security questions**. The answers are

- known to friends, family and everybody who reads your posts,
- in old leaks, together with your name,
- easy to guess: there are not many names for dogs,
- impossible to change.

NIST SP 800-63B-4 forbids them. If a website still insists on such a question, lie. Let your password manager make a random answer and store it.

## A good link
The usual way is a link by email. It proves that you can read the mailbox. The link holds a **token**, a secret for one use:

```
https://id.harbourline.lab/reset/new?token=9f0c...e7
```

| Property | Setting | Bad | Good |
|---|---|---|---|
| **Cannot be guessed** | `RESET_TOKEN` | The time, a counter, the name | `"random"`: 32 random bytes |
| **Short life** | `RESET_SECONDS` | A week | `900`, that is 15 minutes |
| **One use** | `RESET_ONLY_ONCE` | Works again and again | `True` |
| **Right address** | `RESET_LINK_HOST` | Taken from the request | A fixed name |
| **Silent** | `RESET_SAME_ANSWER` | "There is no such account" | The same text for all |

The server should store only a hash of the token, as for a password. Then a thief of the database cannot use the open links.

**A token that can be calculated.** In this lab the token is the time in seconds since 1970. You know this number from the lab about codes. A stranger asks for a link for Mary, looks at his clock, and tries the last few seconds:

```
curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset; T=$(date +%s)
for t in $((T-2)) $((T-1)) $T; do curl -s "https://id.harbourline.lab/reset/new?token=$t" | grep 'A new password'; done
```

The mail goes to Mary, and he does not need it.

**The address from the request.** The server must write its own name into the link. Lazy programs take it from the request, from the header `Host` or `X-Forwarded-Host`. The visitor can write anything into these headers:

```
curl -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset
```

Now Mary gets a real mail from the real service. But the link leads to the stranger. If she clicks, he has the token. This is called **password reset poisoning**. The cure: a fixed name in the settings.

## After the change
A new password is often a sign of trouble. So a good server does more than store it:

1. **End all sessions** of this account (`RESET_ENDS_SESSIONS`). Otherwise a thief who is already inside stays inside.
2. **Tell the owner** (`RESET_TELLS_OWNER`), in a message without a link. If it was not him, he can act.
3. **Keep the second proof.** A new password must not switch it off.
4. **Write it into the log**, with the way: `by=link`.

If somebody has lost *everything*, password, phone and mailbox, a program cannot decide any more. Then people must do it.

## The telephone
In the spring of 2025, attackers brought several large British shops to a standstill. The NCSC then asked all organisations to look at one thing in particular: how the **service desk** checks who is calling before it gives out a new password, above all for administrators. The attackers had been friendly, well prepared, and in a hurry.

Rules that work:

- **Call back**, on the number from your own staff list. Never on the number that the caller gives you.
- Staff number, birthday and the name of the boss are no proofs. They can be found.
- A voice is no proof either. Computers can copy it.
- **Nobody ever needs the code from your phone.** Whoever asks for it is an attacker.
- The more rights an account has, the stricter the check: in person, with a second colleague.
- The person at the desk must be allowed to say no, also to the boss.

## Mail in the terminal
The mailbox of Mary is open for this test, as a page and as JSON:

```
curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body'
```

`.[0]` is the newest message. You know `jq` from the module Text and data wrangling. To set a new password with curl, send the token and the password: `-d "token=$T&password=..."` to `/reset/new`.

## Walkthrough
1. `grep 'user=tyler' /var/log/harbour-id/auth.log | tail`
2. `cat newsletter.txt`
3. `sudo hidctl end tyler`, `sudo hidctl new-password tyler`, then `RESET_BY_QUESTION = False` and a restart.
4. `https://id.harbourline.lab/reset`, `mary`. Then `https://mail.harbourline.lab/`, the link, a new password with 15 characters or more.
5. Compare the token with `date +%s`.
6. The two lines from "A good link".
7. `RESET_TOKEN = "random"`, `RESET_SECONDS = 900`, `RESET_ONLY_ONCE = True`, restart.
8. Ask again, use the link, then open it again.
9. The command with `X-Forwarded-Host`, then the mailbox.
10. `RESET_LINK_HOST = "id.harbourline.lab"`, restart, the same command.
11. `RESET_SAME_ANSWER = True`, restart, `curl -d 'user=nobody' https://id.harbourline.lab/reset`
12. `RESET_ENDS_SESSIONS = True`, `RESET_TELLS_OWNER = True`, restart, one more reset for Mary.
13. Owen: call back. Grace: the link. IT: refuse. Paige: refuse.

## Further reading
- [Forgot Password Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- [Incidents impacting retailers, NCSC, 2025](https://www.ncsc.gov.uk/blog-post/incidents-impacting-retailers)
- [CWE-640, weak password recovery](https://cwe.mitre.org/data/definitions/640.html)
- [NIST SP 800-63B-4, account recovery](https://pages.nist.gov/800-63-4/sp800-63b.html)
