# Three ways to guess

## What you'll learn
- Brute force, credential stuffing and password spraying: how each of them looks in a log
- How a sign-in page tells strangers who has an account
- What a limit does, and why a lock is a dangerous tool
- What to do when one of the guesses was right

## Online is not offline
In the module Cryptography, attackers had stolen the list of hashes. They guessed at home, billions of times in a second. That is **offline** guessing.

Here they have nothing but the sign-in page. Every guess is a request to your server. That is **online** guessing. It is slow, it leaves traces, and you decide how many tries they get. So online, even a medium password can hold, if the server defends itself.

## Three attacks
| | Accounts | Passwords for each | What the attacker has |
|---|---|---|---|
| **Brute force** | One, or a few | Hundreds or millions | Patience, and a list of common passwords |
| **Credential stuffing** | Many, most do not exist here | One | A list of pairs, stolen from another website |
| **Password spraying** | All of your people | One or two, then a long break | The names of your staff, and `Summer2026!` |

**Brute force** is loud. One account, one wrong password after the other. It works only against very weak passwords.

**Credential stuffing** is the reason for the rule "never use a password twice". The robbed website may be a shop for ropes. The list goes around the world, and programs try every pair at thousands of sign-in pages. Usually far less than one in a hundred works. With a million pairs, that is still a lot of open doors.

**Password spraying** is the quiet one. The attacker takes one password that somebody in every company uses, and tries it on all accounts, one after the other. Each person has only one wrong try, and that looks like a typing error. Often every try comes from another address, because the attacker has rented thousands of them. You see it only when you look at *all* accounts together.

In January 2024 Microsoft reported exactly this: attackers had sprayed passwords, slowly and from many addresses, until an old test account without a second proof opened. From there they reached the mailboxes of senior people.

## Reading the log
A log becomes readable when you count. These small programs you know from Linux 101:

```
grep login-failed auth.log | grep -o 'ip=.*' | sort | uniq -c | sort -rn | head
```

From left to right: the failed ones, only the address, equal ones together, count them, the largest first.

| Question | Command |
|---|---|
| Which names did one address try? | `grep 203.0.113.88 auth.log \| grep -o 'user=[^ ]*' \| sort -u` |
| How many are that? | the same, and `\| wc -l` |
| Did it get in? | `grep 203.0.113.88 auth.log \| grep 'event=login '` |
| What happened after 22:00? | `grep '2026-11-17 22' auth.log` |

Mind the space in `'event=login '`. Without it, you also get `event=login-failed`.

The most important line is never the 354th failure. It is the first success after them.

## Your page talks too much
Try two sign-ins with a wrong password, one for a real name and one for an invented one:

```
curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login
curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login
```

If the answers are different, everybody can find out who works here. This is called **user enumeration**. The good answer is the same for both: "The name or the password is wrong."

The difference can also hide in the time. A server that knows the name calculates a slow hash. For an unknown name it answers at once. Good servers calculate in both cases. The pages "Forgotten your password?" and "Create an account" need the same care.

## Limits and locks
| Method | Setting in Harbour ID | Good | Bad |
|---|---|---|---|
| **Limit for an address** (rate limiting) | `LIMIT_PER_ADDRESS` | Hits the attacker, not the victim | Does not see an attack from a thousand addresses. A whole office may share one address |
| **Lock the account** (lockout) | `LOCK_AFTER`, `LOCK_SECONDS` | Stops brute force on one account | Strangers can lock out your people on purpose. Does not see spraying |
| **Known devices** | `TRUST_KNOWN_DEVICES` | A browser that was here before is not hit by the lock of strangers | Needs a cookie |
| **List of leaked passwords** | `PASSWORD_BLOCKLIST` | Takes away what spraying lives on | Works only when a password is chosen |
| **Second proof** | `MFA` | Makes a right guess worthless | Next lab |

The answer to too many requests is the status code **429 Too Many Requests**. Harbour ID uses **423 Locked** for a locked account. Many pages show the normal error text instead, so that attackers do not learn that the account exists.

A short lock after three wrong passwords sounds strict. But think as an attacker who wants to do damage: three wrong passwords for each name on the website of the company, every 15 minutes. Nobody can work. This is a **denial of service**, and it needs no skill at all. NIST SP 800-63B-4 allows up to 100 wrong tries in a row for an account. That is enough to stop a long attack, and nobody reaches it by typing errors.

No single method stops everything. Use a limit for the address, a high limit for the account, the list of leaked passwords, and a second proof.

## When somebody got in
A right guess is no longer an attack, it is an intruder. The order:

1. **End the sessions.** A new password alone does not throw anybody out, if the session goes on.
2. **Cancel the password.** The person chooses a new one, and changes it everywhere else, too.
3. **Look at what was done** between the sign-in and now.
4. **Talk to the person.** It is not a crime to be on a stolen list.

On id01 there is the command `hidctl`, the administration of Harbour ID. Every real service has something like it.

```
sudo hidctl sessions
sudo hidctl end tyler
sudo hidctl new-password tyler
```

## Test only what is yours
You may send wrong passwords to the account `mary`, because Mary and Paige allowed it. Doing the same with a real website is an attack, also if you only try a hundred. Companies order such tests in writing, with a list of accounts and a time.

A loop for the test. `$(seq 12)` counts from 1 to 12:

```
for i in $(seq 12); do curl -s -o /dev/null -w '%{http_code}\n' -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done
```

`labclock +10m` moves the clock of this lab, so that you do not have to wait until a limit is over.

## Walkthrough
1. The first command from "Reading the log".
2. `grep 198.51.100.23 /var/log/harbour-id/auth.log | grep -o 'user=[^ ]*' | sort -u`
3. The same for `203.0.113.88`, and `wc -l`.
4. `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep 'event=login '`
5. `grep '2026-11-17 22' /var/log/harbour-id/auth.log | grep 'event=login '`
6. `sudo hidctl end tyler`, `sudo hidctl new-password tyler`, and both for owen.
7. The two commands from "Your page talks too much".
8. `LOGIN_SAME_ANSWER = True`, restart, the two commands again.
9. `LIMIT_PER_ADDRESS = 10`, restart, the loop from above.
10. `LOCK_AFTER = 3`, restart, `labclock +10m`, three wrong passwords.
11. The right password, with `-w '%{http_code}'`.
12. `LOCK_AFTER = None`, restart, the right password again.
13. `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep -v unknown-user`

## Further reading
- [Credential Stuffing Prevention Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
- [MITRE ATT&CK T1110, Brute Force](https://attack.mitre.org/techniques/T1110/)
- [The attack of January 2024, Microsoft](https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/)
- [NIST SP 800-63B-4, limits for wrong tries](https://pages.nist.gov/800-63-4/sp800-63b.html#throttle)
