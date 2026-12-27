# A09: Security logging and alerting failures

## What you'll learn
- Which events belong into the log of an application, and with which fields
- What must never stand there
- How a visitor can forge lines, and how JSON stops it
- How to write a rule for an alarm that people believe

## Why this is a weakness
A missing log line hurts nobody. That is why this category is hard to find in tests, and why professionals voted it into the list. It is number 9 in 2021 and in 2025. The new name has the word **alerting** in it: a log that nobody reads does not help.

Without good logs, these questions stay open after an attack: How did they get in? What have they seen? Since when? Are they still here? In 2013 the US shop Target lost the data of 40 million cards. The alarm system had seen it and sent messages. Nobody acted in time.

| Failure | CWE |
|---|---|
| Important events are not logged | CWE-778 |
| Secrets stand in the log | CWE-532 |
| Visitors can forge lines | CWE-117 |
| Nobody is told | the "alerting" in the name |

## What belongs into a log
The web server knows requests: address, time, status. Only your application knows **who** was signed in and **what** he did. Write a line for:

| Event | Why |
|---|---|
| sign-in, sign-out, failed sign-in | who was here, who tries |
| refused access (401, 403) | somebody looks for open doors |
| changes of important data: bank account, password, role, price | what was done |
| refused input that no honest person sends | attacks |
| start, stop, changes of settings | when did it begin |

Each line answers: **when, who, from where, what, with which result**. Use UTC for the time, with the date, in one form everywhere: `2026-11-18T09:14:00Z`. Otherwise you cannot put two logs side by side.

Decide the words for the events once, and write them down. `login-failed` in one program and `LoginError` in the next one make every search twice as long.

## What must not be in a log
Logs are read by many people and copied to many places. They live longer than the data in the application. Never write:

- passwords, also not the wrong ones. A wrong one is often the right one with a typing error,
- session cookies, tokens, keys, reset codes,
- whole card numbers and bank accounts, health data. If you need it, take the last four digits.

The most common mistake is one short line that takes everything:
```python
note("login", form=request.form.to_dict())     # and with it the password
```
Name the fields one by one. If a secret is in the log already: stop it, cut it out of the old files and backups, and **change the secret**. In 2018, both GitHub and Twitter asked users to change their passwords, because they had found them in internal logs.

```bash
sed -i "s/ form=.*//" app.log      # cut the end of the lines, keep the rest
```

## Lines that nobody can forge
```python
file.write(f"{now} help name={name}\n")
```
If `name` contains a line end, the visitor writes the second line himself. This is **log injection**. He can blame others, hide his own traces, or attack the program that shows the log.

The cure is an encoding, as with every injection. Write one JSON object for each line:
```python
file.write(json.dumps({"time": now, "event": event, **fields}) + "\n")
```
```json
{"time": "2026-11-18T09:14:12Z", "event": "help", "name": "Jason\n2026-11-18 login", "ip": "192.0.2.5"}
```
The line end is now two signs, `\` and `n`. And programs can read it without guessing:
```bash
jq -c 'select(.event == "login-failed")' app.log
jq -r 'select(.event == "login-failed") | .ip' app.log | sort | uniq -c | sort -nr
```
With Python's module `logging`, `%r` in place of `%s` does the same for one value. In JavaScript, `JSON.stringify` or a package like `pino` writes such lines.

## An alarm that people believe
A person cannot watch thousands of lines. A program can, with **rules**. A good rule has a number, a time and a reason:

> 10 or more `login-failed` from one address within 5 minutes.

Why these numbers? Honest people need two or three tries. A program needs hundreds. Between them there is room. Too strict, and the phone rings for each typing error, until nobody looks at it any more. This is called **alert fatigue**. Too loose, and it never rings.

To count in a moving window of time, keep the times of the last failures for each address:
```python
recent = [t for t in times.get(ip, []) if t > when(event) - 300] + [when(event)]
times[ip] = recent
if len(recent) == 10:
    alerts.append(...)
```
`== 10` in place of `>= 10` gives one alert for one attack. A better program also remembers when it has rung the last time.

Other rules need no counting, because the event itself is strange: a new bank account from outside, a new administrator at night, a sign-in for an account that nobody uses. Such a trap is called a **honeytoken**: nobody honest ever touches it, so every touch is an alarm.

Each alarm needs a **person** who gets it, and a page that says what to do: whom to call, what to lock, what to save.

## Keep the logs safe
- Send them to a second computer at once. Whoever takes over a server likes to delete his traces.
- Only few people may read them, and the application may only add lines.
- Keep them long enough. Intruders are often found only after weeks. Laws on data protection also set an upper limit, so decide on a number and write it down.
- The clocks of all computers must agree (NTP).

Products that collect logs from everywhere and apply rules to them are called **SIEM**. The work with them is a job of its own, in a **SOC**, a security operations centre.

## Test it
Nobody notices a broken alarm. So test it regularly: ten wrong passwords, and the phone must ring. In the lab, `python3 -m tools.alert` is the program that a timer would start every five minutes.

## Walkthrough
1. `grep -c bank /var/log/wages/app.log`
2. `grep 'POST /bank' /var/log/nginx/wages.access.log`
3. Count the lines of this address with 401.
4. `grep martin /var/log/wages/app.log`
5. Send a name with `%0a` to `/help`, then `tail` the log.
6. `json.dumps({"time": now, "event": event, **fields})` in `note()`.
7. Take the form out of the call in `login()`.
8. `sed -i "s/ form=.*//"` for the old lines.
9. Add `login-failed`, `denied` and `bank-changed`.
10. Write both rules in `tools/alert.py`.
11. Ten wrong passwords, then `python3 -m tools.alert`.
12. `retest`

## Further reading
- [OWASP Top 10:2025, A09 Security Logging and Alerting Failures](https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/)
- [OWASP Cheat Sheet: Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [OWASP Cheat Sheet: Logging Vocabulary](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html)
- [NIST SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
