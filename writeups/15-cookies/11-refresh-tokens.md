# Access and refresh tokens

A token should die young, but nobody wants to sign in every quarter of an hour. So there are two of them. Use the pair, steal the long one, let the server notice the theft, and find out why a sign-out is not so easy with tokens.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/11-refresh-tokens) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A pair of tokens

### 1. Sign in: `curl -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login`. Beside the access token comes a second one. What is its name in the answer?

The sign-in looks as before, but the answer is longer. Read the names on the left side. One token you know already. The other one is the answer to Martin's wish to type his password only once.

- Run the command from the task.
- The answer has four fields. Two of them are tokens.

**Answer:** `refresh_token`

### 2. Try `jwt decode` with the second token. It does not work, because it is an **opaque** text. With which three signs do all of them begin?

You can take the access token apart. The other one has nothing inside. It is a random text, and only the server knows what it stands for. Exactly like a session id.

- Store the answer in variables. The three lines stand in the lesson, under "Two tokens".
- `jwt decode $R` says: The JWT provided is invalid. It has no three parts. `echo $R` shows it.

**Answer:** `rt_`

### 3. Look into `/srv/fleet/settings.py`. How many **days** does the second token live?

Such a token must live long, otherwise it would be useless. How long, stands in the settings of the service. The number is written as a calculation, so that people can read it.

- `grep REFRESH /srv/fleet/settings.py`
- `14 * 86400`. A day has 86400 seconds.

**Answer:** `14`

### 4. Move the clock with `labclock +20m`, so that the access token is too old. Then get a new one at `/token/refresh`, and ask for `/ships` with it

Now the normal life of an app. The access token has expired, the service says 401. The app does not ask you. It shows the refresh token, gets a new access token, and tries again.

```
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
labclock +20m
A=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)
T=$(echo "$A" | grep access_token | cut -d'"' -f4)
curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
```

## The long one is stolen

### 5. Be a thief who has copied the refresh token of Mary. Send the **same** one to `/token/refresh` again. It works once more, and it would work for 14 days

The app has used the refresh token, and still has it. So a copy still works. Imagine that somebody has read it from the backup of a phone. Nobody would ever notice.

```
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
```

### 6. First defence, rotation: each refresh token works only once, and brings a new one. Set `REFRESH_ROTATE` to `True`, restart `fleet`, sign in, and use one refresh token twice

A ticket that works only once is much harder to steal. Each refresh brings two new tokens, and the old refresh token is dead. The app must remember the new one each time.

```
sudo sed -i 's/^REFRESH_ROTATE.*/REFRESH_ROTATE = True/' /srv/fleet/settings.py
sudo systemctl restart fleet
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
```

### 7. Second defence: if an old refresh token comes back, two people have it. Set `REFRESH_REUSE_ENDS_ALL` to `True`, and play it: the thief is faster, then Mary uses her old token, and then even the **new** token of the thief is dead

Now the clever part. If a used token comes back, something is wrong: somebody has a copy. The server ends the whole sign-in, with all tokens that came from it. Play both people, one after the other.

```
sudo sed -i 's/^REFRESH_REUSE_ENDS_ALL.*/REFRESH_REUSE_ENDS_ALL = True/' /srv/fleet/settings.py
sudo systemctl restart fleet
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
B=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)
R2=$(echo "$B" | grep refresh_token | cut -d'"' -f4)
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
curl -s -d "refresh_token=$R2" https://fleet.harbourline.lab/token/refresh
```

### 8. What happens if somebody sends the **access** token to `/token/refresh`? Read the field `error`

Each token has its own door. The access token opens the services, the refresh token opens only the refresh. A server that mixes them up gives a thief a longer life than he deserves.

- The same request as before, but with `$T` instead of `$R`.
- `curl -d "refresh_token=$T" https://fleet.harbourline.lab/token/refresh`

**Answer:** `invalid_grant`

## Signing out

### 9. Now the complaint of Martin. Sign in, and sign out with the refresh token at `/logout`. Then ask for `/ships` with the access token. You are still inside

Martin is right. The sign-out ends the refresh token, and that is all. The access token was signed earlier, and its end is still in the future. The service checks it, and finds nothing wrong.

```
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
T=$(echo "$A" | grep access_token | cut -d'"' -f4)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/logout
curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
```

### 10. The server cannot reach the access token any more. For how many minutes at most does it go on after a sign-out?

How bad is it? That depends on one number. In the worst case, somebody signs out directly after the sign-in.

- `grep ACCESS_TOKEN_SECONDS /srv/fleet/settings.py`
- 900 seconds. Divide by 60.

**Answer:** `15`

### 11. Make the gap smaller: access tokens live only **5 minutes** from now on. Sign in, and look at `expires_in`

The simplest way: make the number smaller. It costs nothing but a few more refreshes, and nobody sees them. Many services use five to fifteen minutes.

```
sudo sed -i 's/^ACCESS_TOKEN_SECONDS.*/ACCESS_TOKEN_SECONDS = 300/' /srv/fleet/settings.py
sudo systemctl restart fleet
curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login
```

### 12. For our ships, even five minutes are too long. Set `CHECK_REVOKED` to `True`: the service looks up each token in the list of ended sign-ins. Sign in, sign out, and prove that the access token is dead at once

If five minutes are too long, the service must look into a list with every request. It finds the number of the sign-in in the claim `jti`. Now a sign-out works at once, and the service has to do more work.

```
sudo sed -i 's/^CHECK_REVOKED.*/CHECK_REVOKED = True/' /srv/fleet/settings.py
sudo systemctl restart fleet
A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
T=$(echo "$A" | grep access_token | cut -d'"' -f4)
R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/logout
curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
```
