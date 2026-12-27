# The wish list
## wish > The old way
Look at the address bar: you type the password at Harbour ID, not at Tidewatch. Then comes the page that matters. It is the only place where a person can say what is too much.
? Click `Connect with Harbour ID`, and sign in with `mary` and `Lantern-Quay-7`.
? Four wishes: who you are, see the ships, change the plans, keep the access. What does a message about a late ship need?
? Nobody has to change our plans for that. The scope is **ships.write**.
~ ans ships.read: This one it needs: without it, it cannot see that a ship is late.
~ ans offline_access: The messages come when you are away, so this one makes sense.
~ ans openid: It only tells who you are. Look for the wish that can do damage.
## no > The way of the code
No is also an answer, and it goes back the same way as a yes. An honest program understands it and asks for less. This one says on its page what it got.
? Press the button `No`.
? Read the page of Tidewatch, or the address in the address bar.
? The error is **access_denied**.
~ ans invalid_scope: That would be a scope that Tidewatch may never ask for. Here a person has said no.
~ ans no: This is your button. Which word does Tidewatch show?
# By hand
## pkce > PKCE
Before you make a secret of your own, calculate the example of the standard. If your command gives the same result as RFC 7636, then it is right.
? Hash the text with SHA-256, as bytes, then Base64, then the other signs.
? `printf '%s' dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '='`
? The challenge is **E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM**.
~ cmd /echo\s+(?!-n).*dBjft/: `echo` adds the end of the line, and the hash is another one. Use `printf '%s'`.
~ cmd /openssl dgst -sha256(?!.*-binary)/: Without `-binary` you get hex digits as text. You need the bytes.
~ ans E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw+cM=: Nearly. base64url has `-` in the place of `+`, and no `=` at the end.
## code > By hand
You begin like every app: a random verifier for yourself, and its hash for the server. Mary sees the same kind of page as before. This time the wishes are small, so she allows it.
? The lines for `V` and `C` are in the section "PKCE" of the lesson. Then print the address, and open it in Tidebrowser. Or take the way with curl.
? In the browser: sign in, `Allow`. The page cannot be shown, and that is right. The code stands in the address bar, behind `code=`.
? With curl: the three commands of "Or only with curl". At the end, the code is in `K`.
! V=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
! C=$(printf '%s' "$V" | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=')
! curl -s -c jar.txt -o /dev/null -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
! R=$(curl -s -b jar.txt -o /dev/null -w '%{redirect_url}' -d answer=allow -d response_type=code -d client_id=crew-app -d redirect_uri=http://127.0.0.1:8765/callback -d 'scope=openid ships.read offline_access' -d state=tide42 -d "code_challenge=$C" -d code_challenge_method=S256 https://id.harbourline.lab/oauth/consent)
! K=$(echo "$R" | grep -o 'code=[^&]*' | cut -d= -f2); echo $K
~ if rawLike(/oauth[\s\S]*code_challenge\+is\+missing/): The challenge was empty. Is `C` set? `echo $C` shows it.
~ if rawLike(/oauth[\s\S]*code_challenge\+must\+be\+43/): The challenge has the wrong length. It must be base64url without `=`.
~ if sentLike(/GET https:\/\/id\S+oauth\/authorize\S*crew-app\S* 200/): The consent page is open. Press `Allow`.
## thief > PKCE
You have seen the code over the shoulder of somebody, or in a log. You know the name of the app, it is no secret. That would have been enough in the early days of OAuth.
? A POST to `/oauth/token` with `grant_type`, `client_id`, `code` and `redirect_uri`.
? `curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback https://id.harbourline.lab/oauth/token`
? The answer: `code_verifier is missing`.
! curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback https://id.harbourline.lab/oauth/token
~ if rawLike(/oauth\/token[\s\S]*code is unknown/): Harbour ID does not know this code. Is `K` right? `echo $K`. It begins behind `code=` and ends before `&`.
~ if rawLike(/oauth\/token[\s\S]*code has expired/): 60 seconds are over. Get a new code with a new visit to the consent page.
~ prog curl
## token > By hand
The verifier has never left your terminal until now. The server hashes it and compares it with the challenge from the beginning. So it knows: the one who fetches the tokens is the one who has asked for them.
? The same command, with one more line: `-d "code_verifier=$V"`.
? Save the answer in a file, you need it: `> tokens.json`.
? If the code has expired, repeat the way of the last but one task, and be quicker.
! curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback -d "code_verifier=$V" https://id.harbourline.lab/oauth/token > tokens.json
! jq . tokens.json
~ if rawLike(/oauth\/token[\s\S]*does not fit the code_challenge/): `V` is not the text from which `C` was made. Did you make a new `V` in between? Begin again with both.
~ if rawLike(/oauth\/token[\s\S]*code has expired/): Too late. Get a new code, and send it at once.
~ if rawLike(/oauth\/token[\s\S]*redirect_uri is not the same/): Send exactly the same `redirect_uri` as before.
# The key and its limits
## ships > By hand
The API has never seen Mary, and it has no password of her. It checks the signature of the token, the end, the audience and the scope. That is enough.
? The access token is in the file. `T=$(jq -r .access_token tokens.json)`
? Send it in the header `Authorization`, with the word `Bearer`.
? `curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships`
! T=$(jq -r .access_token tokens.json)
! curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
~ if rawLike(/GET \/ships [\s\S]*this token is for \w/): This is the ID token. You need the field `access_token`.
~ if rawLike(/GET \/ships [\s\S]*token has expired/): The token lives for ten minutes. Get a new one.
~ prog curl
## limit > The old way
Mary has allowed to see the ships. So the token says `ships.read`, and nothing else. Whoever steals it can look for ten minutes, and that is all. With her password, he could have done everything.
? A POST to `/ships/tern` with `-d state=sunk` and the token.
? `curl -s -X POST -H "Authorization: Bearer $T" -d state=sunk https://ships.harbourline.lab/ships/tern`
? The error is **insufficient_scope**.
~ ans invalid_token: The token is wrong or too old. Take the access token from `tokens.json`, or get a new one.
~ ans 403: This is the status code. The task asks for the word behind `error`.
## twice > By hand
A code that comes twice is an alarm. Either the program has a fault, or a thief was here. The server cannot know which of the two was the real one. So it ends everything that came from this code.
? Send the command with the code and the verifier again.
? Then ask the API with the same token as before.
? The first answer: the code was used already. The second: this access was ended.
! curl -s -d grant_type=authorization_code -d client_id=crew-app -d "code=$K" -d redirect_uri=http://127.0.0.1:8765/callback -d "code_verifier=$V" https://id.harbourline.lab/oauth/token
! curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
~ if handLike(/^POST \/oauth\/token [\s\S]*code was used already/): The code is burnt. Now ask the API with your old token.
~ prog curl
# Where does the code go?
## loose > The address for the answer
The name of Tidewatch is right, and the consent page is real. Only the way back is another one: an old guestbook that shows every visitor, with the complete address. Look at the page at the end. The code of Mary stands there for everybody.
? Open the address of step 10 in the lesson in Tidebrowser. You are signed in as mary, or sign in now.
? `https://id.harbourline.lab/oauth/authorize?response_type=code&client_id=tidewatch&redirect_uri=https://old.tidewatch.example/guestbook&scope=ships.read`
? Then `Allow`.
~ if tide.url ~ /oauth\/authorize/: This is the consent page. Press `Allow`, and look at where you land.
~ if idset(OAUTH_EXACT_REDIRECT == True): The exact comparison is on already. To see the problem, switch it off for a moment.
## exact > The address for the answer
Two lines. After that, only the one registered address counts, letter by letter. And without PKCE, nobody gets a code at all. Try the address again: Harbour ID shows its own page and sends nobody on.
? `OAUTH_EXACT_REDIRECT = True` and `OAUTH_REQUIRE_PKCE = True`, then restart `harbour-id`.
? Then open the same address as in the last task.
? `sudo sed -i 's/^\(OAUTH_EXACT_REDIRECT\|OAUTH_REQUIRE_PKCE\) = False/\1 = True/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^OAUTH_EXACT_REDIRECT.*/OAUTH_EXACT_REDIRECT = True/; s/^OAUTH_REQUIRE_PKCE.*/OAUTH_REQUIRE_PKCE = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s 'https://id.harbourline.lab/oauth/authorize?response_type=code&client_id=tidewatch&redirect_uri=https://old.tidewatch.example/guestbook&scope=ships.read' | grep 'not registered'
~ if idset(OAUTH_EXACT_REDIRECT == True) && idset(OAUTH_REQUIRE_PKCE == True): Both are on. Now open the address with the guestbook once more.
~ if idset(OAUTH_EXACT_REDIRECT == True): The addresses are strict now. PKCE is still missing.
## back > The old way
Tidewatch still has the permission of Mary. A new password would not change that. There is one page where you see all programs that may act in your name. Every large service has it. Look at yours tonight.
? Open `https://id.harbourline.lab/apps`.
? In the line of Tidewatch: `Take it back`.
? If the list is empty, you have not allowed it: do the task with the guestbook first.
~ if tide.url ~ /\/login/: Sign in as mary, and then open `/apps` again.
~ if sentLike(/GET https:\/\/id\S+\/apps 200/): This is the page. Press `Take it back` in the line of Tidewatch.
## night > Without a person
At two in the morning, nobody presses `Allow`. This program acts for itself, so it shows its own name and its own secret. In the log stands `night-report` and not the name of a colleague.
? `curl -u name:secret` sends both. The body says `grant_type=client_credentials`.
? `T=$(curl -s -u night-report:nr-91be6d204f -d grant_type=client_credentials -d scope=ships.read https://id.harbourline.lab/oauth/token | jq -r .access_token)`
? Then the API as before: `curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships`
! T=$(curl -s -u night-report:nr-91be6d204f -d grant_type=client_credentials -d scope=ships.read https://id.harbourline.lab/oauth/token | jq -r .access_token)
! curl -s -H "Authorization: Bearer $T" https://ships.harbourline.lab/ships
~ if logLike(/event=token-given user=- client=night-report/): You have the token. Now ask the API for the ships with it.
~ if rawLike(/oauth\/token[\s\S]*may not use client_credentials/): This client may not do that. Take the name and the secret from `night-report.txt`.
~ prog curl
