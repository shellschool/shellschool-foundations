# Lend a key, not your password

A partner wants to read the positions of our ships, in the name of Mary. Give it a small key with a time limit instead of her password. Then walk through OAuth 2 by hand, step by step, calculate PKCE, and stop somebody who has stolen the code.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/09-oauth) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The wish list

### 1. Press `Connect with Harbour ID`, and sign in as mary. Harbour ID lists what Tidewatch wants. Which **scope** does it not need for messages about late ships?

Look at the address bar: you type the password at Harbour ID, not at Tidewatch. Then comes the page that matters. It is the only place where a person can say what is too much.

- Click `Connect with Harbour ID`, and sign in with `mary` and `Lantern-Quay-7`.
- Four wishes: who you are, see the ships, change the plans, keep the access. What does a message about a late ship need?

**Answer:** `ships.write`

### 2. So press `No`. Tidewatch gets an answer all the same. Which word does it get as the `error`?

No is also an answer, and it goes back the same way as a yes. An honest program understands it and asks for less. This one says on its page what it got.

- Press the button `No`.
- Read the page of Tidewatch, or the address in the address bar.

**Answer:** `access_denied`

## By hand

### 3. Now build it yourself. The standard has an example for PKCE. Its verifier is `dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`. Calculate the challenge

Before you make a secret of your own, calculate the example of the standard. If your command gives the same result as RFC 7636, then it is right.

- Hash the text with SHA-256, as bytes, then Base64, then the other signs.
- `printf '%s' dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '='`

**Answer:** `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM`

### 4. You are the program `crew-app` now. Make a verifier `V` and a challenge `C`, send Mary to `/oauth/authorize`, and let her allow it. The browser comes back with a `code`

You begin like every app: a random verifier for yourself, and its hash for the server. Mary sees the same kind of page as before. This time the wishes are small, so she allows it.

```
V=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
C=$(printf '%s' "$V" | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=')
curl -s -c jar.txt -o /dev/null -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
R=$(curl -s -b jar.txt -o /dev/null -w '%{redirect_url}' -d answer=allow -d response_type=code -d client_id=crew-app -d redirect_uri=http://127.0.0.1:8765/callback -d 'scope=openid ships.read offline_access' -d state=tide42 -d "code_challenge=$C" -d code_challenge_method=S256 https://id.harbourline.lab/oauth/consent)
K=$(echo "$R" | grep -o 'code=[^&]*' | cut -d= -f2); echo $K
```

### 5. Somebody has read the address, and has the code. Be this thief: exchange the code at `/oauth/token` **without** a `code_verifier`

You have seen the code over the shoulder of somebody, or in a log. You know the name of the app, it is no secret. That would have been enough in the early days of OAuth.

```
curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback https://id.harbourline.lab/oauth/token
```

### 6. Now the real program. Send the code together with the verifier, and get the tokens. Be quick, the code lives for 60 seconds

The verifier has never left your terminal until now. The server hashes it and compares it with the challenge from the beginning. So it knows: the one who fetches the tokens is the one who has asked for them.

```
curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback -d "code_verifier=$V" https://id.harbourline.lab/oauth/token > tokens.json
jq . tokens.json
```

## The key and its limits

### 7. Use the access token: ask `https://ships.harbourline.lab/ships` with it

The API has never seen Mary, and it has no password of her. It checks the signature of the token, the end, the audience and the scope. That is enough.

```
T=$(jq -r .access_token tokens.json)
curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
```

### 8. Try more than Mary has allowed: set the `state` of the ship `tern` with a POST to `/ships/tern`. Which error comes back?

Mary has allowed to see the ships. So the token says `ships.read`, and nothing else. Whoever steals it can look for ten minutes, and that is all. With her password, he could have done everything.

- A POST to `/ships/tern` with `-d state=sunk` and the token.
- `curl -s -X POST -H "Authorization: Bearer $T" -d state=sunk https://ships.harbourline.lab/ships/tern`

**Answer:** `insufficient_scope`

### 9. Exchange the same code a second time. Then ask for the ships again with your token. What has happened to it?

A code that comes twice is an alarm. Either the program has a fault, or a thief was here. The server cannot know which of the two was the real one. So it ends everything that came from this code.

```
curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback -d "code_verifier=$V" https://id.harbourline.lab/oauth/token
curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
```

## Where does the code go?

### 10. The server is too friendly with addresses. Ask for a code for `tidewatch`, but with the `redirect_uri` `https://old.tidewatch.example/guestbook`, and allow it. Look at where the code ends

The name of Tidewatch is right, and the consent page is real. Only the way back is another one: an old guestbook that shows every visitor, with the complete address. Look at the page at the end. The code of Mary stands there for everybody.

- Then `Allow`.

### 11. Repair it: only registered addresses, and PKCE for everybody. Then try the guestbook again

Two lines. After that, only the one registered address counts, letter by letter. And without PKCE, nobody gets a code at all. Try the address again: Harbour ID shows its own page and sends nobody on.

```
sudo sed -i 's/^OAUTH_EXACT_REDIRECT.*/OAUTH_EXACT_REDIRECT = True/; s/^OAUTH_REQUIRE_PKCE.*/OAUTH_REQUIRE_PKCE = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s 'https://id.harbourline.lab/oauth/authorize?response_type=code&client_id=tidewatch&redirect_uri=https://old.tidewatch.example/guestbook&scope=ships.read' | grep 'not registered'
```

### 12. Mary has allowed Tidewatch in the last step but one. Take it back: `https://id.harbourline.lab/apps`

Tidewatch still has the permission of Mary. A new password would not change that. There is one page where you see all programs that may act in your name. Every large service has it. Look at yours tonight.

- If the list is empty, you have not allowed it: do the task with the guestbook first.

### 13. The last one has no person at all. Get a token for the program in `night-report.txt`, with `client_credentials`, and ask for the ships

At two in the morning, nobody presses `Allow`. This program acts for itself, so it shows its own name and its own secret. In the log stands `night-report` and not the name of a colleague.

```
T=$(curl -s -u night-report:nr-91be6d204f -d grant_type=client_credentials -d scope=ships.read https://id.harbourline.lab/oauth/token | jq -r .access_token)
curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
```
