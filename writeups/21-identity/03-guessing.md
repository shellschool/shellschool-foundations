# Three ways to guess

One day, three attacks on the same sign-in page. The first is loud and fails. The two quiet ones got in. Tell them apart in the log, throw the intruders out, and set limits that stop attackers without locking out your own people.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/03-guessing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One day, three guests

### 1. Count first: for every address, how often did a sign-in fail? Which address is the loudest?

A log with hundreds of lines says nothing until you count. Begin with the addresses, because that is what one attacker usually has in common with himself.

- Take the lines with `login-failed`, cut out the address, and count equal ones.
- `sort | uniq -c | sort -rn` counts and puts the largest number at the top.

**Answer:** `198.51.100.23`

### 2. Look at the lines of this address. How many different accounts did it try?

212 tries, one or two seconds apart. The name of the program is `python-requests`, so nobody sat there and typed. This is the attack that Paige has seen.

- Take only the lines of 198.51.100.23, and look at the names.
- `grep 198.51.100.23 /var/log/harbour-id/auth.log | grep -o 'user=[^ ]*' | sort -u`

**Answer:** `1`

### 3. Now the second one, `203.0.113.88`. How many different names did it try?

This one looks completely different: a new name with every line. Many of them are addresses at mail providers. Nobody here has such a name.

- The same command as before, with the other address.
- Count the lines at the end with `wc -l`.

**Answer:** `118`

### 4. Each name only once, and most of them do not even exist here. But one of the pairs worked. Whose?

The list came from a website that has nothing to do with Harbourline. Somebody here used the same password in both places. Look for the one line that is not a failure.

- Successful ones have `event=login`, with a space behind it.
- `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep 'event=login '`

**Answer:** `tyler`

### 5. The third attack began at 22:00 and hid well: every few minutes another account, each time from another address. On which account did it work?

No address stands out, no account has many failures. This is why Paige has not seen it. But look at the time: all eight accounts, one after the other, and then again from the beginning.

- Look at everything from 22:00 on.
- `grep '2026-11-17 22' /var/log/harbour-id/auth.log`. Look for the one line with `event=login `.

**Answer:** `owen`

### 6. Both strangers are still inside. End the sessions of `tyler` and `owen`, and cancel both passwords

Two strangers are inside, at this moment. First throw them out, then change the lock. In the other order, they stay where they are.

```
sudo hidctl end tyler
sudo hidctl new-password tyler
sudo hidctl end owen
sudo hidctl new-password owen
```

## The page talks

### 7. How did the attackers know who has an account? Ask yourself: send a wrong password for `mary`, and one for `nobody`. Compare the answers

To spray passwords, you need names. Some are on the website of the company. The others you can ask for, if the page is honest in the wrong place.

```
curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login
curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login
```

### 8. Close this leak in the settings, and test it: both answers must be the same

The page may know the difference, and so may your log. Only the visitor must not see it. After the repair, both cases give the same text, the same code, and need the same time.

```
sudo sed -i 's/^LOGIN_SAME_ANSWER.*/LOGIN_SAME_ANSWER = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login
curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login
```

## Limits

### 9. Now the speed. Allow 10 wrong tries for each address in ten minutes, and test it with a loop against the account `mary`, until the server answers 429

The first two attackers sent hundreds of requests from one address. A limit would have stopped them after ten. Write it down, and then test it yourself. A defence that nobody has tested is only a hope.

```
sudo sed -i 's/^LIMIT_PER_ADDRESS.*/LIMIT_PER_ADDRESS = 10/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
for i in $(seq 12); do curl -s -o /dev/null -w '%{http_code}\n' -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done
```

### 10. Paige wants more: lock an account after 3 wrong passwords. Set `LOCK_AFTER = 3`. Then be a stranger who wants to annoy Mary: `labclock +10m`, and three wrong passwords for her

It sounds reasonable: three wrong passwords, and the account is closed for 15 minutes. Banks do it with your card. Now look at it with the eyes of somebody who does not want to get in at all. He wants that nobody else gets in.

```
sudo sed -i 's/^LOCK_AFTER.*/LOCK_AFTER = 3/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
labclock +10m
for i in 1 2 3; do curl -s -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done
```

### 11. Now Mary comes to work and types her correct password. What is the status code?

Mary did nothing wrong. She sits at her desk with the right password, and the system does not let her in. You are not her thief, you are only a nuisance. And you could do it to all eight people, every 15 minutes.

- Send the correct password, `Lantern-Quay-7`, and let curl print the code.
- `curl -s -o /dev/null -w '%{http_code}\n' -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login`

**Answer:** `423`

### 12. A lock that everybody can close is a weapon. Switch it off again, and let Mary in with her correct password

The limit for the address stays. It hits the one who guesses, and not the one who is guessed. For the account, a much higher number is better, and a second proof is better still.

```
sudo sed -i 's/^LOCK_AFTER.*/LOCK_AFTER = None/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
```

### 13. Paige asks whether more people are on that list of pairs. How many names of the attack from `203.0.113.88` belong to accounts that exist here?

Tyler was not the only one on that list. The other names had luck: their stolen password was a different one. Somebody should tell them, before the thieves try again with `Summer2027!`.

- The reason stands in `why=`. For strangers it is `unknown-user`.
- `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep -v unknown-user`. `-v` shows the lines that do *not* fit.

**Answer:** `3`
