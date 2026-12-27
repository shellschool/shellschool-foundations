# Tired of saying yes

## What you'll learn
- Three ways around a second proof, and how they look in a log
- What a number on the screen and a limit change
- Why a false page can pass on codes, and what cannot be passed on
- What you do when the second proof was beaten

A second proof stops almost every simple attack on passwords. So attackers have changed. They no longer attack the mathematics. They attack the person, the phone company, or the way between.

## Push fatigue
With a **push**, the phone asks: "Is this you?" One tap is enough. It is so comfortable that people tap without reading.

An attacker who has the password signs in, and the phone rings. And again. And again, in the middle of the night. Sooner or later the person taps yes, because he is tired, or because he thinks it is a fault. This is called **push fatigue**, **push bombing** or **MFA fatigue**. Sometimes the attacker helps with a message: "This is the IT department. Please confirm, then it stops."

In September 2022 it happened to a contractor of Uber. The attacker had probably bought his password. The contractor refused the requests at first, but in the end he accepted one, and the attacker reached the internal systems of the company.

What helps:

| Setting in Harbour ID | Effect |
|---|---|
| `PUSH_NUMBER = True` | **Number matching.** The sign-in page shows a number, and the phone asks for it. A person in bed does not know the number |
| `PUSH_LIMIT = 3` | After three questions in an hour, no more are sent |
| The text of the question | It says from where and for what somebody signs in |

And one rule for people: **a question that you did not cause means that somebody has your password.** Say no, change the password, and tell the security team. Nobody is angry with somebody who reports it.

## The SIM swap
A code by SMS goes to a telephone number. The number does not belong to your phone. It belongs to a card, and the phone company can move it to another card in a minute. That is useful when your phone is lost. It is also useful for a thief who tells the same story in a shop or on the telephone. This is a **SIM swap**.

From that moment, the thief gets your calls and your codes. You only see that the network is gone.

In January 2024, strangers wrote a false message in the name of the American stock exchange authority, SEC, on its account at X. They had taken over the telephone number of the account with a SIM swap, and then asked for a new password. A second proof was not switched on at that moment.

SMS has more problems: messages can be read on the way inside the telephone network, and many phones show them on the locked screen. NIST calls this method "restricted". For the start it is better than nothing. For everything important, use something else.

## The page in the middle
The third attack beats codes, SMS and pushes, also with a number. It is called **adversary in the middle**, or a phishing proxy.

1. The victim opens a page that looks right, for example `id-harbourline.example`.
2. He types name and password. The page types the same into the real page, in the same second.
3. The real page asks for the second proof. The false page shows the same question.
4. The victim types the code, or chooses the number that the false page shows.
5. The false page passes it on. The real page opens a session, and **the stranger keeps it**.

The code was right, the number was right, the phone was the real one. Nobody lied, except the address in the address bar. The code does not know on which page it was typed.

What helps:

- Look at the address. A password manager does it better than you (lab 2).
- A proof that is bound to the address: a **passkey** or a security key. It answers only to the real page. The word for it is **phishing-resistant**. This is the next lab.
- A look at new sessions: the same person, another country.

This lab contains such a page, so that you see both sides. It works only against the simulated Harbour ID. Never build one for real people: this is fraud, also as a joke.

## Which method against what?

| Method | Leaked password | Fatigue | SIM swap | False page |
|---|---|---|---|---|
| Password only | no | - | - | no |
| SMS | yes | - | **no** | **no** |
| Push, yes or no | yes | **no** | yes | **no** |
| Push with number | yes | yes | yes | **no** |
| Code from an app | yes | - | yes | **no** |
| Passkey, security key | yes | - | yes | **yes** |

"Yes" means that the method stops the attack.

## When it has happened
The order from lab 3 is still right, with one more step. Attackers know that you will change the password. So the first thing they do is to **add a second proof of their own**, or a new email address.

1. End the sessions: `sudo hidctl end jason`. With an address, only the sessions from there: `sudo hidctl end mary 203.0.113.66`.
2. Look for methods that were added, and remove them: `sudo hidctl drop-method jason totp`.
3. Cancel the password: `sudo hidctl new-password jason`.
4. Look at what was done in between.

In the log, look for `push-sent`, `push-answer`, `sms-sent` and `method-added`:

```
grep 'user=jason' /var/log/harbour-id/auth.log | grep '2026-11-18'
```

## The loop of the stranger
With curl you can do what the stranger did. The first request signs in, the others ask for a push:

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
for i in 1 2 3 4; do curl -s -o /dev/null -w '%{redirect_url}\n' -b jar.txt -d '' https://id.harbourline.lab/second/push; done
```

When the limit is reached, the server sends you to `/second?full`, and the log says `push-limit`.

## Walkthrough
1. `grep 'push-sent user=jason' /var/log/harbour-id/auth.log | grep -c '2026-11-18'`
2. `grep 'user=jason answer=yes' /var/log/harbour-id/auth.log`
3. `grep 'method-added' /var/log/harbour-id/auth.log`
4. The three commands from "When it has happened", for jason.
5. Tidebrowser: mary, password, `Send a question to my phone`. Phone: `No`.
6. `PUSH_NUMBER = True`, `PUSH_LIMIT = 3`, restart.
7. The same again, `Yes, it is me`, and the number of the page.
8. The loop.
9. `grep 'pwd+sms' /var/log/harbour-id/auth.log`
10. `sudo hidctl end lily`, then `MFA_METHODS = ["totp", "push"]`, restart.
11. `https://id-harbourline.example/login`, password, then the phone.
12. The page `/panel`, then `sudo hidctl end mary 203.0.113.66`.
13. Push: until the person gives up. SMS: the phone number. App: false page. Robot: the file. Security key: none.

## Further reading
- [MITRE ATT&CK T1621, Multi-Factor Authentication Request Generation](https://attack.mitre.org/techniques/T1621/)
- [Uber about the attack of September 2022](https://www.uber.com/newsroom/security-update/)
- [Multi-factor authentication for online services, NCSC](https://www.ncsc.gov.uk/guidance/multi-factor-authentication-online-services)
- [NIST SP 800-63B-4, resistance against phishing](https://pages.nist.gov/800-63-4/sp800-63b.html)
