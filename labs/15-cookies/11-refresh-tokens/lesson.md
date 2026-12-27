# Access and refresh tokens

## What you'll learn
- Why many services give you two tokens
- How to get a new access token
- How rotation makes a theft visible
- Why a sign-out is difficult with JWT, and what you can do

## The problem
A JWT carries everything in itself. The service checks the signature and the end, and asks nobody. That is fast. But it has a price: **nobody can take the token back**. If it is stolen, it works until its end. If you sign out, it works until its end.

| The token lives | Good | Bad |
|---|---|---|
| 5 minutes | A stolen one is soon worthless | You sign in all day long |
| 30 days | Comfortable | A thief has a month |

## Two tokens
The answer is a pair:

| | **Access token** | **Refresh token** |
|---|---|---|
| What for | Shown to the service with every request | Only to get a new access token |
| Lives | Minutes | Days or weeks |
| Form | Often a JWT | Mostly **opaque**: a random text without meaning |
| Goes to | All services | Only one address of the sign-in server |
| Can be ended | Hardly | Yes. The server has a list of them |

```
POST /login            ->  access_token (15 min), refresh_token (14 days)
GET  /ships            ->  with the access token
...                        after 15 minutes: 401, token has expired
POST /token/refresh    ->  with the refresh token: a new access_token
GET  /ships            ->  with the new access token
```

The app does this in the background. You notice nothing. The server can say no at the refresh: if the user has left the company, or has signed out.

In the terminal:

```
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
T=$(echo "$A" | grep access_token | cut -d'"' -f4)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)

curl -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
```

These names come from OAuth 2.0, the standard for "sign in with ...". How OAuth itself works, you will see in the module "Authentication and access control".

## Rotation
The refresh token is the more valuable one. If somebody copies it, he can make access tokens for two weeks. So a good server uses **rotation**: a refresh token works exactly once. The answer brings a new one, and the old one is dead.

Now a theft becomes visible:

1. The thief has copied the token R1.
2. The thief uses R1. He gets R2. R1 is dead now.
3. The app of Mary knows nothing of this, and uses R1.
4. The server sees: R1 has been used before. **Two people have the same token.**
5. It cannot know which one is the thief. So it ends the whole family: R1, R2, and everything that came from this sign-in.

Mary has to sign in again. The thief cannot. It works the other way round, too, if Mary is faster than the thief. The best practice for OAuth, **RFC 9700** of 2025, asks for rotation or for tokens that are tied to one device.

The server stores only a hash of each refresh token. It treats them like passwords.

| Setting | Good value |
|---|---|
| `REFRESH_ROTATE` | `True` |
| `REFRESH_REUSE_ENDS_ALL` | `True` |
| `ACCESS_TOKEN_SECONDS` | `300` to `900` |
| `CHECK_REVOKED` | `True`, if a sign-out must work at once |

## Signing out
At the sign-out, the app throws both tokens away, and the server ends the refresh token. RFC 7009 calls this **revocation**. But a copy of the access token still works, until it is too old.

Three ways to deal with this:

| Way | Effect | Price |
|---|---|---|
| Short access tokens | The gap is a few minutes | More refreshes |
| A list of ended sign-ins (**denylist**) | Ended at once | Each request needs a look into the list |
| Change the secret | Everybody is out at once | Really everybody. Only for an emergency |

The number in the claim `jti` helps here: the list needs only the number, not the whole token. And an entry can be deleted when the token would have expired anyway.

So is JWT bad? No. It is good where many services must check without asking a central place, and where a few minutes do not matter. For one website with one server, a normal session is simpler, and it can be ended at any time.

## Where does the browser keep them?
- **Refresh token:** in a cookie with `HttpOnly`, `Secure`, `SameSite=Strict` and `Path=/token`. No script sees it, and it travels only to this one address.
- **Access token:** in a variable of the script. It is gone after a reload, and then the app gets a new one with the cookie.
- Even safer: the browser gets no token at all, only a session cookie. A small server behind it keeps the tokens. This is called **backend for frontend**.

## Walkthrough
1. Run the command from the task. Read the names in the answer.
2. The first three lines from "In the terminal", then `jwt decode $R`, and `echo $R`.
3. `grep REFRESH_TOKEN_SECONDS /srv/fleet/settings.py`
4. `labclock +20m`, then `A=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)`, `T=...` again, and `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`
5. `curl -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh`
6. `REFRESH_ROTATE = True`, `sudo systemctl restart fleet`. Sign in, and step 5 two times.
7. `REFRESH_REUSE_ENDS_ALL = True`, restart. Sign in. The thief: `B=$(curl -s -d "refresh_token=$R" .../token/refresh)`. Mary: the same with `$R`. The thief again, with the new token from `$B`.
8. `curl -d "refresh_token=$T" https://fleet.harbourline.lab/token/refresh`
9. Sign in. `curl -d "refresh_token=$R" https://fleet.harbourline.lab/logout`, then `/ships` with `$T`.
10. Look at `ACCESS_TOKEN_SECONDS`, and divide by 60.
11. `ACCESS_TOKEN_SECONDS = 300`, restart, sign in.
12. `CHECK_REVOKED = True`, restart, and step 9 again.

## Further reading
- [RFC 9700, Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)
- [RFC 7009, Token Revocation](https://www.rfc-editor.org/rfc/rfc7009.html)
- [JSON Web Token Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
