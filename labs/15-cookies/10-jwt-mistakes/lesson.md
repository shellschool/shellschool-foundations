# Four mistakes with JWT

## What you'll learn
- Which checks a service must make before it believes a token
- Why `none`, weak secrets, missing ends and a missing audience are dangerous
- How to test your own service for these mistakes
- What you can see in the logs, and what you cannot

You try everything here on our own test service, with permission. Never test the tokens of somebody else's service without a written yes.

## What a careful service checks
A token is a letter from the outside. Before the service believes one word of it, it has to answer six questions. **RFC 8725**, the collection of best practices for JWT, is about exactly these.

| Question | Setting in `/srv/fleet/settings.py` | Good value |
|---|---|---|
| Is the signature checked at all? | `JWT_VERIFY_SIGNATURE` | `True` |
| With a method that **we** allow? | `JWT_ALGORITHMS` | `["HS256"]` |
| With a secret that nobody can guess? | `JWT_SECRET` | 32 random bytes |
| Is it still valid? | `JWT_REQUIRE_EXP` | `True` |
| Is it meant for us? | `JWT_AUDIENCE` | `"fleet"` |
| Is it from somebody whom we trust? | The claim `iss` | A fixed list |

After each change: `sudo systemctl restart fleet`. If the service does not start again, `journalctl -u fleet -n 20` shows the line with the mistake.

## The algorithm none
The standard knows a method that is no method: `"alg":"none"`. Such a token has no signature. Behind the second dot, there is nothing.

```
eyJhbGciOiJub25lIn0.eyJzdWIiOiJtYXJ5Iiwicm9sZSI6ImFkbWluIn0.
```

The Token Lens reads such a token. `jwt decode` refuses it, because this program does not know the method `none`.

It was meant for systems that protect the token in another way. In 2015, a researcher, Tim McLean, showed that several libraries accepted such tokens, although a secret was set. They read the method out of the token, and did what it said. So the attacker decides how he is checked.

A cousin of this mistake: a service uses `RS256` with two keys. The attacker writes `HS256` into the header, and signs with the **public** key, which everybody knows. A careless library uses it as the secret.

The cure is the same for both. The service has a list of allowed methods, and never looks at the header to choose one.

There is an even simpler mistake: the program only **decodes** the token, and forgets to check it. Many libraries have two functions with similar names, `decode` and `verify`. Use the second one.

## A secret from a word list
Whoever has one valid token can try secrets **on his own computer**. He calculates the signature with each word, and compares. The server gets no request, so there is no log and no limit. Good programs try many millions of words in a second.

```
for w in $(cat common-words.txt); do jwt decode --secret $w $T >/dev/null 2>&1 && echo $w; done
```

With 25 words, this takes a second. If the secret is a word, a name with a year, or the example from the manual of the library, it falls. A random secret with 256 bits does not.

```
openssl rand -hex 32
```

The secret belongs into a file that only the service can read, or into a store for secrets. Never into the source code, and never into Git. If it has leaked: make a new one at once. All tokens become invalid, and everybody signs in again.

## A token without an end
A token with a good signature and without `exp` is valid for ever. It does not help that the user has left the company, or has a new password. Such tokens turn up in old tickets, in scripts and in backups.

So the service must **demand** `exp`, and not only check it if it is there. And the time between birth and end should be short: minutes for an access token, not months.

## A token for somebody else
A company often has one place for the secrets, and ten services. Mary is the admin of the canteen. Her canteen token says `"role":"admin"`, and the signature is genuine. If the fleet does not look at `aud`, she is an admin there as well.

The token says itself for whom it is: `"aud":"canteen"`. The service only has to read it. It is even better if every service has its own key.

## Tokens in the wrong place
| Place | Why it is bad |
|---|---|
| The address, `?token=...` | It stands in the log of the server, in the history, and perhaps in the `Referer` |
| The logs of the program | Everybody who may read logs can use it |
| `localStorage` | Every script on the page can read it, see the lab "Web storage" |
| Secrets inside the claims | Everybody can decode them |

If a log needs a trace of the token, write its `jti` or a hash of it.

## What the log shows
The fleet writes down each use of the admin list, with the number of the token:

```
2026-11-18 08:06:47 INFO event=admin-list sub=paige token=9d31c6b8-55 ip=10.20.4.52
2026-11-17 23:52:27 INFO event=admin-list sub=jason token=- ip=203.0.113.77
```

The second line is wrong in three ways: Jason is no admin, the token has no number, and the address is not ours. A rule that compares the role in the token with the role in the database would have rung a bell.

## Walkthrough
1. `grep admin-list /var/log/fleet/app.log`
2. Token Lens, `Encode`: algorithm `none`, payload `{"sub":"mary","role":"admin"}`. `Type T=... in the terminal`. Then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/admin/users`
3. `JWT_ALGORITHMS = ["HS256"]`, `sudo systemctl restart fleet`, the same curl command.
4. `curl -H "Authorization: Bearer $(cat jason-token.txt)" https://fleet.harbourline.lab/me`
5. `JWT_REQUIRE_EXP = True`, restart, the same command.
6. `C=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://canteen.harbourline.lab/login | grep access_token | cut -d'"' -f4)`, then `/admin/users` with `$C`.
7. `JWT_AUDIENCE = "fleet"`, restart, the same command.
8. Get a token of Mary from the fleet, then the loop from above.
9. `F=$(jwt encode --secret anchor -P sub=mary -P role=admin -a fleet -e=+15m)`, then `/admin/users` with `$F`.
10. `openssl rand -hex 32`, copy it into `JWT_SECRET`, restart.
11. `/admin/users` with `$F` again.
12. `grep token= /var/log/nginx/fleet.access.log`, then `jwt decode` with the token.

## Further reading
- [RFC 8725, JSON Web Token Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725.html)
- [JSON Web Token Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [Tim McLean: critical vulnerabilities in JWT libraries, 2015](https://auth0.com/blog/critical-vulnerabilities-in-json-web-token-libraries/)
