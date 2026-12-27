# Lend a key, not your password

## What you'll learn
- What OAuth 2 is for, and who takes part
- How to read a consent page
- The authorization code flow with PKCE, step by step in the terminal
- The mistakes that give a code or a token to a stranger

## The old way
Some years ago, many programs asked: "Give us the password of your mailbox, and we will show you your appointments." The program could then do *everything*, for ever, and you could stop it only with a new password.

**OAuth 2** lets you give a program a small key instead: for some things, for some time, and you can take it back. It answers the question "what may this program do in my name?" So OAuth is about **authorisation**. Who the person is, is the subject of the next lab.

| Name | Here | Knows |
|---|---|---|
| **Resource owner** | Mary | Her password |
| **Client** | Tidewatch, the Crew App | Only tokens |
| **Authorization server** | Harbour ID | The password, the rights, all tokens |
| **Resource server** | The API `ships.harbourline.lab` | Which token is good for what |

A **scope** is the name of a right: `ships.read`, `ships.write`. `offline_access` means: also when you are away, with a refresh token. You know refresh tokens from the module about cookies and tokens.

The page on which you press `Allow` is the **consent page**. Read it. Attackers send people to *real* consent pages for *false* programs. No password is stolen, and still the attacker reads your mails. Changing the password does not end it. You must take the access back.

## The way of the code
1. The client sends the browser to `/oauth/authorize`, with its name, its wishes and an address for the answer (`redirect_uri`).
2. Mary signs in and presses `Allow`.
3. The browser comes back to the `redirect_uri` with a **code**. It lives for a minute and works once.
4. The client sends the code to `/oauth/token`, directly from program to program, and gets an **access token**.
5. With the token it asks the API.

Why not send the token at once in step 3? Because it would stand in the address of the browser: in the history, in logs, on the screen. A code that ends after 60 seconds is less valuable. An older way, the *implicit flow*, did just that, and nobody should use it any more.

| Parameter | Meaning |
|---|---|
| `response_type=code` | I want a code |
| `client_id` | My name |
| `redirect_uri` | Where the browser comes back. It must be registered |
| `scope` | My wishes, with spaces between them |
| `state` | A random text. It must come back unchanged. So the client knows that *this* browser has begun |
| `code_challenge`, `code_challenge_method=S256` | PKCE |

## PKCE
And if somebody reads the address and has the code? **PKCE** (say "pixy", RFC 7636) helps:

1. The client makes a long random text, the **verifier**. It tells it to nobody.
2. It sends only the SHA-256 of it, the **challenge**, with the first request.
3. With the code, it sends the verifier. The server hashes it and compares.

The thief has the code and has seen the challenge. From the challenge he cannot calculate the verifier.

```
V=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
C=$(printf '%s' "$V" | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=')
echo "$V  $C"
```

`tr` changes the signs of Base64 to those of base64url, and takes the `=` away. `printf '%s'` writes the text without the end of the line.

PKCE was made for apps that cannot keep a secret. Today it is recommended for all clients. RFC 9700 (2025) collects these rules. OAuth 2.1 will put them into one standard. At the end of 2026 it is still a draft.

## By hand
The Crew App runs on your own computer. Its registered address is `http://127.0.0.1:8765/callback`. No program listens there in this lab, so the browser shows an error. That does not matter: the code stands in the address bar.

**With the browser.** Print the address, copy it into Tidebrowser, sign in and press `Allow`:

```
echo "https://id.harbourline.lab/oauth/authorize?response_type=code&client_id=crew-app&redirect_uri=http://127.0.0.1:8765/callback&scope=openid%20ships.read%20offline_access&state=tide42&code_challenge=$C&code_challenge_method=S256"
```

**Or only with curl.** You sign in, and send the form of the consent page yourself. `%{redirect_url}` shows where the browser would go:

```
curl -s -c jar.txt -o /dev/null -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
R=$(curl -s -b jar.txt -o /dev/null -w '%{redirect_url}' -d answer=allow -d response_type=code -d client_id=crew-app -d redirect_uri=http://127.0.0.1:8765/callback -d 'scope=openid ships.read offline_access' -d state=tide42 -d "code_challenge=$C" -d code_challenge_method=S256 https://id.harbourline.lab/oauth/consent)
K=$(echo "$R" | grep -o 'code=[^&]*' | cut -d= -f2); echo $K
```

With the browser, type `K=` and the code from the address bar. Then change the code into tokens, and use them:

```
curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback -d "code_verifier=$V" https://id.harbourline.lab/oauth/token > tokens.json
T=$(jq -r .access_token tokens.json)
curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
```

The access token is a JWT here. Put it into **Token Lens**: `aud` says for which API it is, `scope` what it may do, `client_id` who got it.

If the same code comes a second time, somebody has a copy. The server refuses, and ends all tokens that came from this code.

## The address for the answer
The server must send the code **only to registered addresses, compared letter by letter**. Some servers accept every page of the same company. Then one old, forgotten page is enough: a guestbook that shows the last visitors, or a page that passes you on to any address. The code ends there, and everybody can read it.

| Setting of Harbour ID | Good |
|---|---|
| `OAUTH_EXACT_REDIRECT` | `True` |
| `OAUTH_REQUIRE_PKCE` | `True`, also for clients with a secret |
| `OAUTH_CODE_SECONDS` | `60` |

If the address is wrong, a good server does not send the browser there at all, not even with an error. It shows its own page.

## Without a person
Some programs work at night, for themselves. They use **client credentials**: the program shows its own name and its own secret, and gets a token for itself. There is no Mary and no consent page.

```
curl -s -u night-report:SECRET -d grant_type=client_credentials -d scope=ships.read https://id.harbourline.lab/oauth/token
```

This is better than the robot from lab 4, who signs in like a person: small rights, short tokens, its own name in the log. For devices without a keyboard, such as a television, there is one more way, the *device flow*: the device shows a code, and you type it in on your phone.

## Walkthrough
1. Tidewatch, `Connect with Harbour ID`, sign in, read the list.
2. `No`, and read the page of Tidewatch.
3. The second line of "PKCE", with the verifier of the task.
4. `V`, `C`, then one of the two ways of "By hand".
5. The command for `/oauth/token` without the line `code_verifier`.
6. The complete command.
7. `T=...`, then the API.
8. `curl -s -X POST -H "Authorization: Bearer $T" -d state=sunk https://ships.harbourline.lab/ships/tern`
9. The command from step 6 once more, then step 7 once more.
10. In the browser: `https://id.harbourline.lab/oauth/authorize?response_type=code&client_id=tidewatch&redirect_uri=https://old.tidewatch.example/guestbook&scope=ships.read`
11. Both settings to `True`, `sudo systemctl restart harbour-id`, and the address of step 10 again.
12. `https://id.harbourline.lab/apps`, `Take it back`.
13. The command from "Without a person", then the API.

## Further reading
- [RFC 6749, OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc6749)
- [RFC 7636, PKCE](https://datatracker.ietf.org/doc/html/rfc7636)
- [RFC 9700, best current practice for the security of OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc9700)
- [OAuth 2.0 Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html)
