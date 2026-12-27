# Case file: the borrowed session

## What you'll learn
- How to recognise a stolen session in a log
- Where session ids escape, although nothing was hacked
- In which order you stop, repair and prove
- How to write down such a case

This is the last lab of the module. Everything in it you have seen before. The new thing is to use it together, with a real question: what has happened here?

## The picture of a stolen session
Somebody who guesses a password leaves many failed sign-ins. Somebody who steals a session leaves nothing of that kind. Look for these signs:

| Sign | In this log |
|---|---|
| The same session goes on at another address | `event=new-address`, with `was=` and `ip=` |
| Actions from an address that has never signed in | `email-changed`, without a `login` before it |
| Another program in the middle of a session | The field `agent` changes |
| Activity after the sign-out | A line behind the `logout` of the same `session` |

An alarm is only a question. Phones change their address when they leave the building. So compare three things: the time, the program, and what was done.

Useful commands:

```
grep 'user=lily' /var/log/bridge/app.log
grep 'ip=203.0.113.140' /var/log/bridge/app.log
grep 'event=login' /var/log/bridge/app.log | grep -c 203.0.113.140
```

The field `session` holds a hash. All lines with the same hash belong to one session.

## Where session ids escape
| Way | Example |
|---|---|
| A recording for the support | A **HAR file** |
| Malware on the computer | It copies the cookies of the browser |
| A foreign script | If `HttpOnly` is missing |
| Logs and addresses | `?sid=...`, or a log with the whole `Cookie` header |

**HAR** stands for *HTTP archive*. It is a JSON file with every request and every answer that the browser has seen. You make one in the panel `Network` of the DevTools, and support teams often ask for it. It is very useful, and it can hold everything: cookies, tokens, form fields with passwords.

This happened to a large company. In autumn 2023, attackers got into the support system of **Okta**, a provider for sign-ins. They read HAR files that customers had uploaded, and used the session tokens inside them to take over the sessions of five customers. Several of these customers noticed it themselves, from strange activity in their logs.

Since then, Chrome leaves out sensitive headers when it saves a HAR file, unless you ask for them. Do not rely on it. Look into the file before you send it.

## First stop, then repair
The order matters:

1. **Stop.** End the sessions of the person on the server. This takes seconds.
2. **See what was done.** Which data was read, which was changed? What did it open for him? A changed email address is a key to more: links for a new password go there.
3. **Repair the cause.** Here: a sign-out that did not end the session, and no limits.
4. **Prove it.** Repeat the attack. It must fail now.
5. **Clean up.** Take the secrets out of all copies.
6. **Write it down**, and tell the people whose data it was.

The settings for step 3 stand in `/srv/bridge/settings.py`. All of them are from the labs before:

| Setting | Value |
|---|---|
| `SESSION_DELETE_AT_LOGOUT` | `True` |
| `SESSION_COOKIE_SAMESITE` | `"Lax"` |
| `SESSION_IDLE_SECONDS` | `1800` |
| `SESSION_MAX_SECONDS` | `28800` |

## The proxy as a witness
**Sluice** stands between the browser and the server, and writes down everything. You know it from the module "HTTP in depth". Open it, and press `Connect Tidebrowser`. Then sign in. In the `History`, click the line `POST /login`, and read the header `Set-Cookie` of the answer. Compare it with the best line for a session cookie:

```
Set-Cookie: __Host-id=...; Path=/; Secure; HttpOnly; SameSite=Lax
```

A proxy like this sees every session of the person who uses it. So its history is as secret as a HAR file.

## Taking a secret out of a file

```
sed -i 's/bridge_sid=[0-9a-f]*/bridge_sid=REMOVED/g' ~/evidence/lily-problem.har
```

The `g` at the end is important: all places, not only the first one in each line. Afterwards, look for the old value with `grep`. The HAR file of a real browser holds each cookie a second time, in a list called `cookies`, as `"name": "bridge_sid"` and `"value": "..."`. So search for the value itself, not only for `bridge_sid=`. In a real case, you first make a safe copy of the original evidence for those who investigate, in a place that only they can read.

## Walkthrough
1. `grep new-address /var/log/bridge/app.log`
2. Read `ip=` in the same line.
3. `grep 'event=login' /var/log/bridge/app.log | grep -c 203.0.113.140`
4. `grep 'event=logout user=lily' /var/log/bridge/app.log`
5. `grep email-changed /var/log/bridge/app.log`
6. `cat ~/evidence/mail.txt`
7. `less ~/evidence/lily-problem.har`, or `grep -B1 bridge_sid ~/evidence/lily-problem.har`
8. `curl -b "$(grep -o 'bridge_sid=[0-9a-f]*' ~/evidence/lily-problem.har | head -1)" https://bridge.harbourline.lab/me`
9. `sudo rm $(sudo grep -l lily /var/lib/bridge/sessions/*)`
10. Sluice, `Connect Tidebrowser`. Sign in as mary. `History`, `POST /login`.
11. Change the four settings, then `sudo systemctl restart bridge`.
12. Sign in with `-c jar.txt`, then `cp jar.txt copy.txt`. The sign-out form has a token now: `C=$(curl -s -b jar.txt https://bridge.harbourline.lab/ | grep -o 'value="[0-9a-f]*"' | cut -d'"' -f2)`, then `curl -b jar.txt -d "csrf_token=$C" https://bridge.harbourline.lab/logout`, then `curl -b copy.txt https://bridge.harbourline.lab/me`
13. The `sed` command from above.
14. Open the app Incident Report.

## Further reading
- [Okta: root cause of the breach of the support system, 2023](https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/)
- [Steal Web Session Cookie, MITRE ATT&CK T1539](https://attack.mitre.org/techniques/T1539/)
- [NIST SP 800-61r3, Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
