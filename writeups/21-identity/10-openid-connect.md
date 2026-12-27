# Sign in with somebody else

The button `Sign in with ...` is everywhere. Behind it is OpenID Connect, a thin layer on top of OAuth. Read the discovery document and an ID token, become Paige with a token that was made for another application, and once more with a mail address that nobody has checked. Then close both ways.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/10-openid-connect) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The statement

### 1. Every OpenID provider has a public page that describes it: `/.well-known/openid-configuration`. Under which address does Harbour ID publish its keys?

A program that wants to use a provider needs only one address. Everything else stands on this page: where people sign in, where the tokens come from, which methods are offered, and where the public keys are.

- Fetch the page with curl, and make it readable with jq.
- `curl -s https://id.harbourline.lab/.well-known/openid-configuration | jq .`

**Answer:** `https://id.harbourline.lab/oauth/jwks`

### 2. Open Roster, and sign in with Harbour ID as mary

You know this way already: Roster, Harbour ID, and back. There is no question whether you allow it, because Roster belongs to the same company. Behind the page, Roster has just exchanged a code and read an ID token.

- You are back in Roster, and it greets you by name.

### 3. In `DevTools`, `Network`, with `Keep log`, look at the request to `/oauth/authorize`. Which random parameter will come back **inside** the ID token?

Roster has thrown a dice for this sign-in, and sent the number along. The provider writes it into the token. When the token comes back, Roster looks for its own number. So a token from another sign-in does not fit.

- `DevTools`, `Network`, tick `Keep log`. Sign out of Roster, and sign in again. Then choose the row with `/oauth/authorize`.
- The parameters stand in the address. Compare them with the table of the claims in the lesson.

**Answer:** `nonce`

### 4. Now a token of your own: `./get-token.sh`. Decode `id.txt` with `jwt decode`. Which `sub` does Mary have?

Now you get an ID token into your own hands. The script does what you did in the last lab, with one more word in the list of the scopes: `openid`.

- `./get-token.sh`, then `jwt decode "$(cat id.txt)"`.
- Look at the claims, the second half.

**Answer:** `7f3a91c2`

### 5. The header of the token names the key that signed it. Compare it with the page from the first task. What is its `kid`?

The provider has perhaps two or three keys. The token says which of them it needs. The application takes the public key with this name and checks the signature. Nobody had to copy a file.

- The name is in the header of the token, and in the list of the keys.
- `jwt decode "$(cat id.txt)"` shows the header at the top. `curl -s https://id.harbourline.lab/oauth/jwks` shows the list.

**Answer:** `hid-2026-1`

### 6. With the **access** token, the Crew App may ask for more about Mary. Do it at `/oauth/userinfo`

Two tokens, two purposes. The ID token is a letter to the application. The access token is a key for an API, and userinfo is such an API.

```
./get-token.sh
curl -s -H "Authorization: Bearer $(cat access.txt)" https://id.harbourline.lab/oauth/userinfo
```

## Become Paige

### 7. Roster has an address for its phone app: `POST /api/session` with an `id_token`. Send the token from `lost-token.txt`. Who are you now?

Tidewatch wrote its tokens into a log, and the log was found. This one is real: Paige signed in at Tidewatch, and Harbour ID signed it. Roster checks the signature, and is satisfied. It never asks for whom the token was made.

```
curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session
```

### 8. The token is real, but it was made for Tidewatch. Let Roster check the audience, and send the token again

One line. From now on, Roster reads the address on the envelope before it opens the letter. This is the mistake that happened here on Tuesday night, when Paige was on holiday.

```
sudo sed -i 's/^OIDC_CHECK_AUDIENCE.*/OIDC_CHECK_AUDIENCE = True/' /srv/roster/settings.py
sudo systemctl restart roster
curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session
```

### 9. Some programs take an **access** token as a proof that somebody has signed in. Send `access.txt` to `/api/session`. For whom was it made?

An access token travels through many hands: the app, the API, perhaps a log. If it were a proof of who you are, each of these hands could be you. Look at the audience in the answer: it was made for the API with the ships.

```
curl -s -d "id_token=$(cat access.txt)" https://roster.harbourline.lab/api/session
```

## An address is no person

### 10. Now the other button. Sign out of Roster, choose `Sign in with Kelpmail`, and type an address that does not belong to you: `paige@harbourline.lab`

Kelpmail is a friendly provider. You type an address and are inside, and the message to check it comes later. Roster gets an ID token, with a good signature and the right audience. In it stands the address of Paige, and `email_verified` says `false`. Roster does not read this word.

- Roster says: good morning, Paige Riley.

### 11. Kelpmail has never checked this address. Let Roster recognise people by issuer and `sub`, and not by the mail address. Then try the same trick again

Person number 5 at Harbour ID and person number 5 at Kelpmail are two different people. Only issuer and number together are a key. After the repair, the stranger gets a new, empty account, and that is right: Roster has never seen him before.

- `sudo sed -i 's/^ACCOUNT_KEY.*/ACCOUNT_KEY = "sub"/' /srv/roster/settings.py`

### 12. One check is still off: `OIDC_CHECK_STATE`. Switch it on. Then play the stranger, and open a way back that nobody has begun: `https://roster.harbourline.lab/callback?code=abc&state=xyz`

A stranger sends you a link that looks like the end of a sign-in. If Roster goes on, you land in an account that is not yours. With the state, it asks first: did this browser begin anything? And with which number?

- The page says: the state is wrong, this browser did not begin this sign-in.

### 13. Sign in with Harbour ID again, then sign out of Roster, and press `Sign in with Harbour ID` once more. Nobody asks for a password! End the session at Harbour ID, too

Imagine a computer in a library. You press `Sign out` in Roster, stand up and go. The next person presses one button and is you. For single sign-on, signing out means: at the provider, too.

- After that, Roster would send you to the sign-in page again.
