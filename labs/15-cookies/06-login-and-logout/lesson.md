# Sign in, sign out, stolen

## What you'll learn
- How a session is stolen, and how one is planted
- What must happen at the sign-in and at the sign-out
- Which time limits a session needs, and why there are two
- How a user finds and ends a foreign session

## The life of a session

| Moment | What a good portal does |
|---|---|
| Before the sign-in | Perhaps a session without a name, for a cart or a form |
| **Sign-in** | A **new** id. The old one is deleted |
| During the visit | Writes down the last visit, and looks at the limits |
| More rights, or a new password | A new id again. The other sessions end |
| **Sign-out** | Deletes the session on the server, and the cookie |
| Nobody comes back | The limits end it |

The page `Devices` of Bridge shows all your open sessions. Many large services have such a page. It is a good place to look at once a month.

## Theft: somebody has your id
Taking over a session is called **session hijacking**. The thief does not need your password, and also not the second factor that you typed at the sign-in. Both were asked before. The ways to the id:

| Way | What stops it |
|---|---|
| Listening on the network | https and `Secure` |
| A foreign script in the page | `HttpOnly`, and repairing the hole |
| Guessing | 128 random bits |
| Malware on the computer, which copies the cookies of the browser | Short limits, signing out, a clean computer |
| A file for the support with all requests in it (HAR) | Take the cookies out before you send it |

The fourth way is a business. In April 2023, police from 17 countries closed Genesis Market, a shop that sold stolen cookies together with the fingerprint of the browser that they came from. The police action was called Operation Cookie Monster.

What can a portal notice? The same session suddenly comes from another address or with another browser. Bridge writes `new-address` into its log. It cannot end every such session, because phones change their address all day. But it can ask for the password again before something important, such as a new email address or a payment.

## Fixation: you have his id
**Session fixation** works the other way round. The thief does not take your id. He gives you one that he knows.

1. The thief thinks of an id, or gets one from the portal.
2. He brings it into your browser. In this lab with a link: `/login?sid=planted-by-a-stranger`.
3. You sign in. The portal connects your name with the id that is already there.
4. The thief uses the same id. He is you.

The cure is one rule: **a new id at every sign-in**. Then the planted id is worth nothing. Two more rules make the attack harder:

- Never read a session id from the address. Only from the cookie.
- Never accept an id that the server did not make. PHP calls this the *strict mode*.

| Setting in `/srv/bridge/settings.py` | Good value |
|---|---|
| `SESSION_NEW_ID_AT_LOGIN` | `True` |
| `SESSION_ID_FROM_URL` | `False` |
| `SESSION_ACCEPT_UNKNOWN_ID` | `False` |
| `SESSION_DELETE_AT_LOGOUT` | `True` |
| `SESSION_IDLE_SECONDS` | `900`, or `15 * 60` |
| `SESSION_MAX_SECONDS` | `28800`, or `8 * 60 * 60` |

Good frameworks do the first four by themselves. In PHP, you call `session_regenerate_id(true)` after the sign-in.

## The sign-out
A bad sign-out deletes only the cookie. The page looks right: you are out. But the session on the server lives on. Every copy of the id still works.

You test it like this:

```
curl -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
cp jar.txt copy.txt
curl -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout
curl -b copy.txt https://bridge.harbourline.lab/me
```

`-d ''` sends an empty POST. If the last command still shows your name, the sign-out is only decoration.

The sign-out must be a POST, not a link. Otherwise a picture on a foreign page could sign you out: `<img src="https://bridge.../logout">`.

## Two limits
| Limit | Helps against | Usual values, OWASP |
|---|---|---|
| **Idle**: time without a request | The computer in the library that nobody signed out | 2 to 5 minutes for a bank, 15 to 30 minutes for simple things |
| **Absolute**: time since the sign-in | A thief who keeps the session awake | 4 to 8 hours for a working day |

The server must check them. A `Max-Age` in the cookie is not enough, because the cookie belongs to the visitor. He can write a new date.

There is no perfect number. Short limits annoy people, and then they write their password on paper. A shop may let you look around for weeks, but asks for the password again before you pay.

In this lab you do not have to wait. The command `labclock +20m` moves the clock of the lab forward. It exists only here.

## Walkthrough
1. Sign in at `https://bridge.harbourline.lab/login`, and choose `Devices`.
2. Press `Sign out` in the line of the stranger.
3. Open the planted link, then `DevTools`, `Storage`.
4. Sign in as mary there. Then `curl -b 'bridge_sid=planted-by-a-stranger' https://bridge.harbourline.lab/me`
5. `SESSION_NEW_ID_AT_LOGIN = True`, then `sudo systemctl restart bridge`.
6. Steps 3 and 4 again.
7. `SESSION_ID_FROM_URL = False` and `SESSION_ACCEPT_UNKNOWN_ID = False`, restart.
8. The four commands from "The sign-out".
9. `SESSION_DELETE_AT_LOGOUT = True`, restart, the four commands again.
10. Sign in with `-c jar.txt`, `curl -b jar.txt .../me`, `labclock +3d`, and `/me` again.
11. `SESSION_IDLE_SECONDS = 900` and `SESSION_MAX_SECONDS = 28800`, restart.
12. Sign in, `labclock +20m`, `/me`.
13. Sign in, then `for i in $(seq 50); do labclock +10m; curl -s -b jar.txt https://bridge.harbourline.lab/me; done`

## Further reading
- [Session Management Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [CWE-384, Session Fixation](https://cwe.mitre.org/data/definitions/384.html)
- [Genesis Market, US Department of Justice, 2023](https://www.justice.gov/archives/opa/pr/criminal-marketplace-disrupted-international-cyber-operation)
