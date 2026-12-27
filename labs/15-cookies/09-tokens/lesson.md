# Tokens and JWT

## What you'll learn
- What a bearer token is, and how a program sends it
- What the three parts of a JWT are, and how to decode them by hand
- What the most important claims mean
- What a signature proves, and what it does not hide

## A token instead of a cookie
A cookie is a good thing for a browser. But an app on a phone, a script or another server has no cookie jar. They use a **token**: a text that proves that you may do something. The program gets it once, and shows it with every request:

```
GET /ships HTTP/2
Host: fleet.harbourline.lab
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOi...
```

**Bearer** means: the one who carries it. The server does not ask how you got it. Like a banknote, it works for everybody who holds it. So a token travels only over https, and it does not belong into addresses, logs, screenshots or support tickets.

There are two families:

| | Opaque token | JWT |
|---|---|---|
| Looks like | `tok-8f1c09e2...`, a random text | Three parts with dots, begins with `eyJ` |
| Where is the data? | On the server | In the token itself |
| How is it checked? | The server looks it up | The server checks the signature |
| Can it be ended early? | Yes, at once | Only with extra work |

The opaque token is the same idea as a session id. The JWT is new.

## Three parts
**JWT** stands for *JSON Web Token*. The standard, RFC 7519, says that you may pronounce it like the English word "jot".

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOiJtYXJ5Iiwicm9sZSI6InN0YWZmIn0 . 5rT0...
           header                                    payload                       signature
```

| Part | Holds | Decoded |
|---|---|---|
| **Header** | How it is signed | `{"alg":"HS256","typ":"JWT"}` |
| **Payload** | The **claims**: what the token says | `{"sub":"mary","role":"staff",...}` |
| **Signature** | The proof | Bytes, no text |

The first two parts are JSON, written in **base64url**. This is normal Base64 with two other signs, so that it fits into an address: `-` instead of `+`, and `_` instead of `/`. The `=` at the end is left out. Every JSON object begins with `{"`, and in Base64 this becomes `eyJ`. So you recognise a JWT at once.

By hand in the terminal:

```
T=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login | grep access_token | cut -d'"' -f4)
echo $T | cut -d. -f1 | base64 -d
echo $T | cut -d. -f2 | tr '_-' '/+' | base64 -d
```

The real `base64` then often complains about `invalid input`, because the `=` at the end is missing. The text is still right, and `2>/dev/null` hides the message. In this lab, the command does not complain.

**Decoding is not decrypting.** You needed no key. Whoever finds the token can read everything in it.

## The claims
Seven names are fixed by the standard. They are short, because the token travels with each request. None of them is required, but a good service demands most of them.

| Claim | Name | Means |
|---|---|---|
| `iss` | Issuer | Who made the token |
| `sub` | Subject | Whom it is about, mostly the user |
| `aud` | Audience | For which service it is meant |
| `exp` | Expiration time | Not valid from this moment on |
| `nbf` | Not before | Not valid until then |
| `iat` | Issued at | When it was made |
| `jti` | JWT ID | The number of this one token |

All times are seconds since 1 January 1970, UTC. `date -d @1794996846` turns such a number into a date. Other claims, such as `role`, are free. Do not put a password, an address or a date of birth into them.

## The signature
The server calculates the signature like this (HS256):

```
HMAC-SHA256( header + "." + payload , secret )
```

If one letter of the payload changes, the result is a completely different one. Only somebody with the secret can calculate a new one that fits. So the server believes the claims without looking anything up. You learn more about HMAC in the module "Cryptography".

| Name in `alg` | Keys | Who can check? |
|---|---|---|
| `HS256` | One secret for both | Only those who could also sign |
| `RS256`, `PS256` | RSA: private and public key | Everybody with the public key |
| `ES256` | Elliptic curve: private and public key | The same, with shorter signatures |

If only one service makes and checks the tokens, `HS256` is fine. If many services check the tokens of one sign-in server, take a method with two keys.

What the signature does **not** prove: that the sender is the owner, that the claims are still true, and that nobody has a copy.

## Tools
- **`jwt`** in the terminal: `jwt decode $T` shows header and claims. `--date` shows the times as dates. `--secret TEXT` checks the signature. `jwt encode --secret TEXT -P sub=mary -P role=staff -e=+15m` makes a token. This is the program jwt-cli. It is not installed on every computer.
- **Token Lens**: paste a token, and see the parts in colours. In `Encode` you make one.

There are websites that do the same. Never paste a real token there: you would give away your key.

## When the token is refused
RFC 6750 describes the answer:

```
HTTP/2 401
www-authenticate: Bearer realm="fleet", error="invalid_token", error_description="token has expired"
```

| Status | Means |
|---|---|
| 401 without `error` | There was no token |
| 401, `invalid_token` | Expired, changed, or for somebody else. Get a new one |
| 403, `insufficient_scope` | The token is good, but you may not do this |

## Walkthrough
1. `curl --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login`
2. The first line of "By hand in the terminal", then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`
3. `echo $T`
4. `echo $T | cut -d. -f1 | base64 -d`
5. `echo $T | cut -d. -f2 | tr '_-' '/+' | base64 -d`
6. Subtract `iat` from `exp`, and divide by 60.
7. Open the Token Lens. Copy the token out of the terminal, and paste it.
8. Read the table of the claims.
9. `Change it in Encode`, change the role, `Type T=... in the terminal`. Then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/admin/users`
10. `grep SECRET /srv/fleet/settings.py`. Then sign in again, and `jwt decode --secret THE_SECRET $T`
11. `F=$(jwt encode --secret THE_SECRET -P sub=mary -P role=admin -a fleet -e=+15m)`, then `/admin/users` with `$F`.
12. `labclock +20m`, then `curl -i -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`

## Further reading
- [RFC 7519, JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519.html)
- [RFC 6750, Bearer Token Usage](https://www.rfc-editor.org/rfc/rfc6750.html)
- [jwt-cli, the program behind the command jwt](https://github.com/mike-engel/jwt-cli)
