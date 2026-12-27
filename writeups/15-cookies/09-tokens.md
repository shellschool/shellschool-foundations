# Tokens and JWT

Our ships have an API, and it asks for a token instead of a cookie. Get one, use it, and take it apart by hand until only three small pieces are left. Then find out why everybody can read it, but nobody can change it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/09-tokens) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Get it and use it

### 1. Sign in at the API: send the JSON `{"user":"mary","password":"Lantern-Quay-7"}` to `https://fleet.harbourline.lab/login`

The API has no page with a form. You send your name and password as JSON, once. The answer is JSON, too. No cookie comes, only a long text.

```
curl --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login
```

### 2. Keep the token in the variable `T`, and ask for `/ships` with it

From now on, the token is your ticket. Nobody wants to type 300 letters, so put it into a variable. The program `grep` finds the line, `cut` takes the text between the quotes.

```
T=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login | grep access_token | cut -d'"' -f4)
curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
```

## Take it apart

### 3. Look at the token: `echo $T`. Dots cut it into pieces. How many pieces are there?

Look at the long text. It is not one piece. Two signs in it are no letters and no digits, and they cut it.

- `echo $T`
- Look for the dots.

**Answer:** `3`

### 4. Decode the **first** piece by hand, with `cut` and `base64 -d`. Which method signs this token?

The first piece says how the token was made. `cut -d.` cuts at the dots, `-f1` takes the first piece, `base64 -d` decodes it. You need no key for this.

- `echo $T | cut -d. -f1`
- Behind it: `| base64 -d`

**Answer:** `HS256`

### 5. Now the **second** piece. Which `role` does Mary have?

The second piece is the interesting one: the claims. Two signs of this alphabet are different from normal Base64, so `tr` changes them back first.

- The same as before, with `-f2`.
- `echo $T | cut -d. -f2 | tr '_-' '/+' | base64 -d`

**Answer:** `staff`

### 6. `iat` is the moment of birth, `exp` the end, both in seconds since 1970. How many **minutes** does this token live?

Two numbers in the claims are very large. They are times, counted in seconds since 1970. Their difference is the life of the token.

- `jwt decode $T` prints the claims in lines. Take `exp` and `iat`.
- Subtract, and divide by 60. `echo $(( (EXP - IAT) / 60 ))`, with the numbers.

**Answer:** `15`

### 7. By hand is good for understanding, a tool is good for every day. Open the **Token Lens**, and paste your token there

Now with a tool. The Token Lens shows the three parts in three colours, explains the claims, and turns the numbers into dates. It works only on your computer, and nothing is sent away.

- The payload on the right shows `"sub": "mary"`.

### 8. One claim says **for which service** the token is meant. What is its value?

A company has many services. A token for the canteen should not open the gate of the harbour. So one claim names the service that shall accept it. The table in the Token Lens explains each name.

- It is called audience.
- `aud`

**Answer:** `fleet`

## The signature

### 9. Promote yourself: press `Change it in Encode`, write `admin` as the role, and send the new token to `/admin/users`. Read why the server refuses it

You can read everything. Can you also change it? The Token Lens lets you write any claims you like. What it cannot do is make the right signature, because it does not know the secret.

- `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/admin/users`.
- The server says: signature verification failed.

### 10. The server can check the signature, because it knows a secret: `JWT_SECRET` in `/srv/fleet/settings.py`. Use it to check the token of Mary yourself, in the Token Lens or with `jwt decode --secret`

The server does the same calculation again, with its secret, and compares. If you know the secret, you can do it, too. On this server you are the administrator, so you may look. In a real company, very few people may.

```
T=$(curl -s --json '{"user":"mary","password":"Lantern-Quay-7"}' https://fleet.harbourline.lab/login | grep access_token | cut -d'"' -f4)
S=$(grep JWT_SECRET /srv/fleet/settings.py | cut -d'"' -f2)
jwt decode --secret $S $T
```

### 11. Whoever has this secret can write any token. Prove it: make a token with the role `admin`, sign it with the secret, and open `/admin/users`

This is the most important sentence of the lab: the secret makes the tokens. Whoever gets it does not need any password. He writes himself a token for every user, with every role, and the server cannot see a difference.

```
F=$(jwt encode --secret $S -P sub=mary -P role=admin -a fleet -e=+15m)
curl -H "Authorization: Bearer $F" https://fleet.harbourline.lab/admin/users
```

### 12. Move the clock with `labclock +20m`, and use the token `T` again. Which value has `error` in the header `WWW-Authenticate`?

The claims also hold the end. The server looks at its clock, and that is all. It does not have to store or delete anything. Do not wait for a quarter of an hour, move the clock of the lab.

- `labclock +20m`
- `curl -i -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`. The option `-i` shows the headers.

**Answer:** `invalid_token`
