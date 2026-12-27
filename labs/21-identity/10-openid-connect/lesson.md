# Sign in with somebody else

## What you'll learn
- What OpenID Connect adds to OAuth
- How to read an ID token, and where the keys are
- Which checks an application must make
- Why a mail address is no good key for an account

## From "may" to "who"
In the last lab, OAuth gave a program some rights in the name of Mary. It did not say who Mary is. Early programs helped themselves: "Whoever brings an access token is signed in." That was wrong, and you will see why.

**OpenID Connect (OIDC)** is a thin layer on top of OAuth. The way is the same, with the code and PKCE. Three things are new:

| New | What it is |
|---|---|
| Scope `openid` | "I also want to know who it is" |
| **ID token** | A signed statement about the sign-in, for the client |
| `/oauth/userinfo` | More about the person, for the access token |

The provider is called **OpenID provider**, the application **relying party**. It is the same idea as in SAML, with JSON in place of XML.

## Where everything stands
Each provider has a public page at a fixed address. It lists all other addresses. This is the **discovery document**:

```
curl -s https://id.harbourline.lab/.well-known/openid-configuration | jq .
```

`jwks_uri` leads to the public keys, the **JSON Web Key Set**. The provider signs with RSA here (`RS256`). That is better than the shared secret of `HS256`, which you know from the module about tokens: applications can check a token, but not make one. Each key has a name, the `kid`. The header of a token says which key was used. When the provider changes its key, it shows the old and the new one for a while. So nobody has to copy a certificate by hand, as in the last but one lab.

## The ID token
It is a JWT. `./get-token.sh` gets one for Mary, with the way that you know. Look at it with `jwt decode "$(cat id.txt)"`, or in **Token Lens**.

| Claim | Meaning | Check |
|---|---|---|
| `iss` | Who made it | Exactly the provider that I asked |
| `sub` | The fixed number of the person at this provider | Together with `iss`, this is the key of the account |
| `aud` | For which client | **Me** |
| `exp`, `iat` | End, and birth | Not over |
| `nonce` | A random text from my first request | The same text |
| `auth_time`, `amr` | When and how the person signed in | If I need it: fresh, with a second proof |
| `email`, `email_verified` | The address, and whether the provider has checked it | Only for information |

`amr` means *authentication methods references*: `pwd`, `otp`, `hwk` for a key in hardware.

**The audience.** Tidewatch has ID tokens of all people who use it. They are real, signed by Harbour ID. If Roster does not look at `aud`, then everybody who gets hold of such a token can use it at Roster.

```
curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session
```

**The access token is no ID.** Its audience is the API, not your application. Every program that got one could show it to you and say: "I am Mary."

## State and nonce
Both are random texts, and people mix them up.

| | Travels in | Compared by | Stops |
|---|---|---|---|
| `state` | The address, there and back | The client, before it does anything | A way back that *this browser* has not begun |
| `nonce` | The first request, and inside the ID token | The client, after it has the token | An ID token from another sign-in |

Without `state`, a stranger can begin a sign-in with *his* account, stop before the end, and send you the last address. You click, and are signed in as him. You write your data into his account. This is the CSRF that you know, on a sign-in page.

## One person, two providers
Roster also takes accounts of Kelpmail. How does it find out that a person from Kelpmail is somebody that it knows? The tempting idea: the same mail address, so it is the same person. This idea is wrong:

- Not every provider checks the address. The claim `email_verified` says `false`, and somebody has to read it.
- Addresses change their owner.
- With some providers, the administrator of a customer can write any address into an account. In 2023, researchers showed that many applications could be entered in this way. They called it nOAuth.

The rule of the standard: **the key is `iss` together with `sub`.** If somebody wants to connect a second provider with an account, he must first sign in with the first one.

## Signing out
After the sign-in there are two sessions: one at Harbour ID and one at Roster. The button in Roster ends only the second one. One click on `Sign in`, and you are inside again without a password, because Harbour ID still knows you. On a strange computer, sign out at the provider as well. OIDC has extra ways to tell all applications about a sign-out, but not all of them listen.

## The settings of Roster
`/srv/roster/settings.py`, read at the start: `sudo systemctl restart roster`. The log is `/var/log/roster/app.log`.

| Setting | Good |
|---|---|
| `OIDC_CHECK_SIGNATURE`, `OIDC_CHECK_ISSUER`, `OIDC_CHECK_AUDIENCE` | `True` |
| `OIDC_CHECK_STATE`, `OIDC_CHECK_NONCE`, `OIDC_USE_PKCE` | `True` |
| `ACCOUNT_KEY` | `"sub"` |

In real programs, take a certified library, and look whether one of these checks was switched off "for a test".

## Walkthrough
1. The command from "Where everything stands".
2. `https://roster.harbourline.lab/`, `Sign in with Harbour ID`.
3. `state`, `nonce` and `code_challenge` are random. Only one of them is in the token.
4. `./get-token.sh`, `jwt decode "$(cat id.txt)"`
5. The first part of the same output, and `curl -s https://id.harbourline.lab/oauth/jwks`
6. `curl -s -H "Authorization: Bearer $(cat access.txt)" https://id.harbourline.lab/oauth/userinfo`
7. The command from "The ID token".
8. `OIDC_CHECK_AUDIENCE = True`, restart, the same command.
9. The same with `access.txt`.
10. Roster, `Sign out`, `Sign in with Kelpmail`, `paige@harbourline.lab`.
11. `ACCOUNT_KEY = "sub"`, restart, step 10 again.
12. `OIDC_CHECK_STATE = True`, restart, open the address of the task.
13. Sign in, sign out of Roster, sign in again. Then `https://id.harbourline.lab/`, `Sign out`.

## Further reading
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html), section 3.1.3.7 lists all checks
- [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)
- [nOAuth, Descope, 2023](https://www.descope.com/blog/post/noauth)
- [NIST SP 800-63C-4, federation](https://pages.nist.gov/800-63-4/sp800-63c.html)
