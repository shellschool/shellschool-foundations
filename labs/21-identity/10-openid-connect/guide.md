# The statement
## disco > Where everything stands
A program that wants to use a provider needs only one address. Everything else stands on this page: where people sign in, where the tokens come from, which methods are offered, and where the public keys are.
? Fetch the page with curl, and make it readable with jq.
? `curl -s https://id.harbourline.lab/.well-known/openid-configuration | jq .`
? The keys are at **https://id.harbourline.lab/oauth/jwks**, in the field `jwks_uri`.
~ ans https://id.harbourline.lab: This is the issuer. Look for the field with `jwks`.
~ ans jwks_uri: This is the name of the field. The task asks for the address in it.
~ prog curl
## enter > From "may" to "who"
You know this way already: Roster, Harbour ID, and back. There is no question whether you allow it, because Roster belongs to the same company. Behind the page, Roster has just exchanged a code and read an ID token.
? `https://roster.harbourline.lab/`, then `Sign in with Harbour ID`.
? `mary`, `Lantern-Quay-7`.
? You are back in Roster, and it greets you by name.
~ if tide.url ~ /id\.harbourline\.lab/: Sign in here as mary. The browser goes back to Roster by itself.
## again > State and nonce
Roster has thrown a dice for this sign-in, and sent the number along. The provider writes it into the token. When the token comes back, Roster looks for its own number. So a token from another sign-in does not fit.
? `DevTools`, `Network`, tick `Keep log`. Sign out of Roster, and sign in again. Then choose the row with `/oauth/authorize`.
? The parameters stand in the address. Compare them with the table of the claims in the lesson.
? It is the **nonce**.
~ ans state: This one comes back in the address, not in the token.
~ ans code_challenge: This belongs to PKCE. The server compares it itself, it does not come back.
## sub > The ID token
Now you get an ID token into your own hands. The script does what you did in the last lab, with one more word in the list of the scopes: `openid`.
? `./get-token.sh`, then `jwt decode "$(cat id.txt)"`.
? Look at the claims, the second half.
? `sub` is **7f3a91c2**. You know this number from the first lab.
~ ans mary: This is `preferred_username`. It may change. Look for `sub`.
~ ans mary@harbourline.lab: This is the address. Look for `sub`.
~ prog jwt
## kid > Where everything stands
The provider has perhaps two or three keys. The token says which of them it needs. The application takes the public key with this name and checks the signature. Nobody had to copy a file.
? The name is in the header of the token, and in the list of the keys.
? `jwt decode "$(cat id.txt)"` shows the header at the top. `curl -s https://id.harbourline.lab/oauth/jwks` shows the list.
? The key is called **hid-2026-1**.
~ ans rs256: This is the method, `alg`. The name of the key is `kid`.
~ ans jwt: This is the type. Look for `kid`.
## info > From "may" to "who"
Two tokens, two purposes. The ID token is a letter to the application. The access token is a key for an API, and userinfo is such an API.
? The access token is in `access.txt`. It goes into the header `Authorization`.
? `curl -s -H "Authorization: Bearer $(cat access.txt)" https://id.harbourline.lab/oauth/userinfo`
? If it is refused, the token is too old. Run `./get-token.sh` again.
! ./get-token.sh
! curl -s -H "Authorization: Bearer $(cat access.txt)" https://id.harbourline.lab/oauth/userinfo
~ if rawLike(/GET \/oauth\/userinfo [\s\S]*invalid_token/): The token is not accepted. Did you take `access.txt`, and not `id.txt`? Tokens live for ten minutes: `./get-token.sh` makes new ones.
~ prog curl
# Become Paige
## foreign > The ID token
Tidewatch wrote its tokens into a log, and the log was found. This one is real: Paige signed in at Tidewatch, and Harbour ID signed it. Roster checks the signature, and is satisfied. It never asks for whom the token was made.
? A POST to `/api/session` with the field `id_token`.
? `curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session`
? The answer says `"signed_in": "paige"`, and she may change the plan.
! curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session
~ if rawLike(/POST \/api\/session [\s\S]*"signed_in": "mary"/): This was your own token. Take the one from `lost-token.txt`.
~ prog curl
## aud > The ID token
One line. From now on, Roster reads the address on the envelope before it opens the letter. This is the mistake that happened here on Tuesday night, when Paige was on holiday.
? `OIDC_CHECK_AUDIENCE = True` in `/srv/roster/settings.py`, then `sudo systemctl restart roster`.
? Then send the same token again.
? The answer: wrong audience, tidewatch.
! sudo sed -i 's/^OIDC_CHECK_AUDIENCE.*/OIDC_CHECK_AUDIENCE = True/' /srv/roster/settings.py
! sudo systemctl restart roster
! curl -s -d "id_token=$(cat lost-token.txt)" https://roster.harbourline.lab/api/session
~ if setting(roster, OIDC_CHECK_AUDIENCE == True): The check is on. Send the token of Paige again, and see that it is refused.
~ if has(/srv/roster/settings.py, /^OIDC_CHECK_AUDIENCE\s*=\s*True/m): The file has changed. Restart `roster`.
## access > The ID token
An access token travels through many hands: the app, the API, perhaps a log. If it were a proof of who you are, each of these hands could be you. Look at the audience in the answer: it was made for the API with the ships.
? The same command, with `access.txt`.
? `curl -s -d "id_token=$(cat access.txt)" https://roster.harbourline.lab/api/session`
? The answer: wrong audience, `https://ships.harbourline.lab`.
! curl -s -d "id_token=$(cat access.txt)" https://roster.harbourline.lab/api/session
~ if rawLike(/POST \/api\/session [\s\S]*token has expired/): Ten minutes are over. `./get-token.sh` makes a new one.
~ if setting(roster, OIDC_CHECK_AUDIENCE == False): The check of the audience is off, so Roster takes it. Switch it on first.
# An address is no person
## kelp > One person, two providers
Kelpmail is a friendly provider. You type an address and are inside, and the message to check it comes later. Roster gets an ID token, with a good signature and the right audience. In it stands the address of Paige, and `email_verified` says `false`. Roster does not read this word.
? In Roster: `Sign out`, then `Sign in with Kelpmail`.
? Type `paige@harbourline.lab`, and go on.
? Roster says: good morning, Paige Riley.
~ if tide.url ~ /kelpmail/: Type the address of Paige, not one of your own: `paige@harbourline.lab`.
~ if setting(roster, ACCOUNT_KEY == sub): The repair is already done. To see the problem, set `ACCOUNT_KEY = "email"` for a moment.
## key > One person, two providers
Person number 5 at Harbour ID and person number 5 at Kelpmail are two different people. Only issuer and number together are a key. After the repair, the stranger gets a new, empty account, and that is right: Roster has never seen him before.
? `ACCOUNT_KEY = "sub"`, then restart `roster`.
? Then sign out of Roster, and do the same with Kelpmail again.
? `sudo sed -i 's/^ACCOUNT_KEY.*/ACCOUNT_KEY = "sub"/' /srv/roster/settings.py`
~ if setting(roster, ACCOUNT_KEY == sub): The setting works. Sign out of Roster, and try Kelpmail once more with the address of Paige.
~ if has(/srv/roster/settings.py, /^ACCOUNT_KEY\s*=\s*"sub"/m): The file has changed. Restart `roster`.
~ if has(/srv/roster/settings.py, /^ACCOUNT_KEY\s*=\s*sub/m): The value is a text in quotes: `"sub"`.
## state > State and nonce
A stranger sends you a link that looks like the end of a sign-in. If Roster goes on, you land in an account that is not yours. With the state, it asks first: did this browser begin anything? And with which number?
? `OIDC_CHECK_STATE = True`, then restart `roster`.
? Then open the address from the task in Tidebrowser.
? The page says: the state is wrong, this browser did not begin this sign-in.
~ if setting(roster, OIDC_CHECK_STATE == True): The check is on. Now open `https://roster.harbourline.lab/callback?code=abc&state=xyz`.
~ if rawLike(/^GET \/callback\?code=\S+ [\s\S]*No ID token/): Roster went to Harbour ID with this code, without asking whether you had begun. Switch the check on, and open the address again.
## out > Signing out
Imagine a computer in a library. You press `Sign out` in Roster, stand up and go. The next person presses one button and is you. For single sign-on, signing out means: at the provider, too.
? Sign in with Harbour ID, then `Sign out` in Roster, then `Sign in with Harbour ID` again. No password.
? Then open `https://id.harbourline.lab/`, and press `Sign out` there.
? After that, Roster would send you to the sign-in page again.
~ if sentLike(/POST https:\/\/roster\S+\/logout 303/): You are signed out of Roster. Press `Sign in with Harbour ID`, and see. Then sign out at `https://id.harbourline.lab/`.
