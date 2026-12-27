# Get it and use it
## login > A token instead of a cookie
The API has no page with a form. You send your name and password as JSON, once. The answer is JSON, too. No cookie comes, only a long text.
? The option `--json` of curl sends JSON, with the right headers.
? The JSON stands in single quotes, because it contains double quotes.
? `curl --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login`
! curl --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login
~ if handLike(/^POST \/login [\s\S]*=>\nHTTP\/\S+ 401/): The name or the password did not arrive correctly. Compare the JSON letter by letter.
~ prog curl
## use > A token instead of a cookie
From now on, the token is your ticket. Nobody wants to type 300 letters, so put it into a variable. The program `grep` finds the line, `cut` takes the text between the quotes.
? `T=$(...)` stores what a command prints. The command stands in the lesson, under "Three parts".
? Then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`. Double quotes, so that bash replaces `$T`.
? If `echo $T` prints a text that begins with `eyJ`, the first step was right.
! T=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login | grep access_token | cut -d'"' -f4)
! curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
~ cmd /-H '[^']*\$T/: In single quotes, bash does not replace `$T`. Use double quotes.
~ cmd /Bearer: /: No colon behind `Bearer`, only a space.
~ if handLike(/^GET \/ships [\s\S]*token has expired/): This token is older than 15 minutes. Sign in again, and store the new one in `T`.
~ if handLike(/^GET \/ships [\s\S]*=>\nHTTP\/\S+ 401/): The token did not arrive. Look at it with `echo $T`.
~ prog curl
# Take it apart
## parts > Three parts
Look at the long text. It is not one piece. Two signs in it are no letters and no digits, and they cut it.
? `echo $T`
? Look for the dots.
? Two dots make **3** pieces: header, payload and signature.
~ ans 2: There are two dots. How many pieces do they make?
## alg > Three parts
The first piece says how the token was made. `cut -d.` cuts at the dots, `-f1` takes the first piece, `base64 -d` decodes it. You need no key for this.
? `echo $T | cut -d. -f1`
? Behind it: `| base64 -d`
? It says `"alg":"HS256"`. The method is **HS256**.
~ ans jwt: This is the type, `typ`. The method stands at `alg`.
~ ans base64: That is only the way of writing. Read the value of `alg`.
## role > Three parts
The second piece is the interesting one: the claims. Two signs of this alphabet are different from normal Base64, so `tr` changes them back first.
? The same as before, with `-f2`.
? `echo $T | cut -d. -f2 | tr '_-' '/+' | base64 -d`
? You see `"role":"staff"`. The role is **staff**.
~ ans mary: This is the subject, `sub`. What stands at `role`?
~ ans admin: Not yet! Read the claim `role`.
## minutes > The claims
Two numbers in the claims are very large. They are times, counted in seconds since 1970. Their difference is the life of the token.
? `jwt decode $T` prints the claims in lines. Take `exp` and `iat`.
? Subtract, and divide by 60. `echo $(( (EXP - IAT) / 60 ))`, with the numbers.
? 900 seconds are **15** minutes.
~ ans 900: These are the seconds. Divide by 60.
~ ans 0.25: That are the hours. The question is about minutes.
## lens > Tools
Now with a tool. The Token Lens shows the three parts in three colours, explains the claims, and turns the numbers into dates. It works only on your computer, and nothing is sent away.
? Print the token with `echo $T`, mark it with the mouse, and copy it.
? Open `Token Lens`, and paste it into the field `Encoded`.
? The payload on the right shows `"sub": "mary"`.
~ if tokens.state == broken: There is something missing or too much. A token has three parts and two dots. Copy the whole line.
~ if app(tokens): Paste the whole token into the field `Encoded`.
## aud > The claims
A company has many services. A token for the canteen should not open the gate of the harbour. So one claim names the service that shall accept it. The table in the Token Lens explains each name.
? It is called audience.
? `aud`
? The value is **fleet**.
~ ans aud: This is the name of the claim. What is its value?
~ ans https://fleet.harbourline.lab: This is `iss`, who made it. Look at `aud`.
# The signature
## change > The signature
You can read everything. Can you also change it? The Token Lens lets you write any claims you like. What it cannot do is make the right signature, because it does not know the secret.
? In the Token Lens, `Change it in Encode`. Change `"staff"` into `"admin"` in the payload.
? Press `Type T=... in the terminal`, and then Enter in the terminal.
? `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/admin/users`. The server says: signature verification failed.
~ if handLike(/^GET \/admin\/users [\s\S]*=>\nHTTP\/\S+ 403/): This was the real token, with the role staff. Send the changed one.
~ if tokens.made: The new token is ready. Bring it into the terminal, and send it to `/admin/users`.
~ prog curl
## secret > The signature
The server does the same calculation again, with its secret, and compares. If you know the secret, you can do it, too. On this server you are the administrator, so you may look. In a real company, very few people may.
? `grep SECRET /srv/fleet/settings.py`
? Sign in again first, so that `$T` is the real token of Mary: press the arrow key up until you find the line with `T=$(curl`.
? `jwt decode --secret $S $T`, with `S=$(grep JWT_SECRET /srv/fleet/settings.py | cut -d'"' -f2)`. If the signature is good, you see the claims.
! T=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login | grep access_token | cut -d'"' -f4)
! S=$(grep JWT_SECRET /srv/fleet/settings.py | cut -d'"' -f2)
! jwt decode --secret $S $T
~ cmd /^jwt decode [^-]*$/: Without `--secret`, it shows the claims, but it does not check anything.
~ if tokens.state == invalid: The signature does not fit. Is this the real token of Mary, or the one that you have changed?
~ prog jwt
## forge > The signature
This is the most important sentence of the lab: the secret makes the tokens. Whoever gets it does not need any password. He writes himself a token for every user, with every role, and the server cannot see a difference.
? `jwt encode --secret $S`, and then the claims: `-P sub=mary -P role=admin`, `-a fleet` for the audience, `-e=+15m` for the end.
? `F=$(jwt encode --secret $S -P sub=mary -P role=admin -a fleet -e=+15m)`
? Then `curl -H "Authorization: Bearer $F" https://fleet.harbourline.lab/admin/users`
! F=$(jwt encode --secret $S -P sub=mary -P role=admin -a fleet -e=+15m)
! curl -H "Authorization: Bearer $F" https://fleet.harbourline.lab/admin/users
~ if handLike(/^GET \/admin\/users [\s\S]*claim aud is missing/): The token needs the audience: `-a fleet`.
~ if handLike(/^GET \/admin\/users [\s\S]*claim exp is missing/): The token needs an end: `-e=+15m`.
~ if handLike(/^GET \/admin\/users [\s\S]*signature verification failed/): The secret is not right. Look at it with `echo $S`.
~ prog jwt
## old > When the token is refused
The claims also hold the end. The server looks at its clock, and that is all. It does not have to store or delete anything. Do not wait for a quarter of an hour, move the clock of the lab.
? `labclock +20m`
? `curl -i -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`. The option `-i` shows the headers.
? Behind `error=` stands **invalid_token**, and then the reason: token has expired.
~ ans token has expired: This is the description. What stands behind `error=`?
~ ans 401: This is the status. Look into the header `www-authenticate`.
