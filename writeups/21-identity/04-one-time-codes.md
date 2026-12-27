# Six digits from nowhere

Your phone and a server that never talk to each other show the same six digits. Connect an app, calculate a code yourself, find out why the codes of Martin never fit, and repair settings that made 41 codes valid at the same time.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/04-one-time-codes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A second proof

### 1. Sign in as mary, open `Security`, and set up a code from an app. The app is on the **Phone**, tab `Codes`

The page shows a key, and you give this key to the phone. That is the only moment at which they exchange anything. The six digits at the end prove to the server that the phone has understood it.

- Then type the six digits of the phone into the page, and press `Connect`.

### 2. Sign out, and sign in again. Now Harbour ID wants both: the password and a code

Something that Mary knows, and something that she has. The thief from last night had only the first one. He would stand here now, and could not go on.

- If the digits change while you type, take the new ones.

## Calculate it

### 3. Both sides count steps of 30 seconds since 1970. Which number is the step of 18 November 2026, 09:15:00 UTC?

This is the whole secret of the clock: a number that grows by one every 30 seconds. Phone and server calculate it for themselves, and get the same number everywhere in the world.

- `date -d '...' +%s` gives the seconds since 1970. Divide by 30.
- `echo $(( $(date -d '2026-11-18 09:15:00 UTC' +%s) / 30 ))`

**Answer:** `59833110`

### 4. Calculate the HMAC of this number with the key from `practice.txt`. What is the **last** hex digit of the result?

The counter goes through an HMAC together with the key. Without the key, nobody can calculate this result, even if he knows the time exactly. The last digit is a pointer to the place where the code is cut out.

- The command is step 2 in the lesson. The bytes of the number are 03 90 fb 16, with four zero bytes in front.
- `printf '\x00\x00\x00\x00\x03\x90\xfb\x16' | openssl dgst -sha1 -mac HMAC -macopt hexkey:48656c6c6f21deadbeef`

**Answer:** `5`

### 5. It says: skip 5 bytes, and take the next four, `5b46083d`. Let the shell calculate the last six decimal digits. This is the code

Four bytes are a large number, more than a billion. People cannot type that in 30 seconds. So only the last six decimal digits are used. That is the only reason why the code has six digits.

```
echo $(( 0x5b46083d % 1000000 ))
```

### 6. `oathtool` does all of this at once. Sign in with `curl` as the robot `probe`: the password first, then a code that you have calculated from its key

A program can do what your phone does, if it has the key. The robot signs in every hour, and nobody has to hold a phone. It is practical. It also shows that the key is everything.

```
curl -s -c jar.txt -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login
curl -s -b jar.txt -c jar.txt -d "code=$(oathtool --totp -b NVQXE5DJNZUXGZLL)" https://id.harbourline.lab/api/second
```

## When the key gets out

### 7. Read `chat.txt`. Tyler makes the codes of Lily now, and everybody in this room can. Remove her app with `hidctl`, so that this key is worthless

Lily wanted help, and sent the text of her QR code to everybody. Tyler only wanted to be friendly. But from that moment, twelve people could make her codes, and the chat keeps the message for years.

```
sudo hidctl drop-method lily totp
```

### 8. Martin wrote down a code at 09:18:30. Ask `oathtool` with a window of 20 steps: how many steps is his phone away from the real time?

Martin did nothing wrong, except that he set his clock by hand. His app calculates perfectly, but for another moment. `oathtool` can look for the step to which his code belongs.

- `-w 20` looks 20 steps to both sides, `-N` says at which time. Behind the key comes the code.
- `oathtool --totp -b -w 20 -N '2026-11-18 09:18:30 UTC' KRUGKIDROVUWG2ZA` and the code from `martin.txt`.

**Answer:** `7`

### 9. Somebody has `helped` Martin with `TOTP_WINDOW = 20`. How many different codes does the server accept for each account at any moment?

This setting helped Martin, and it helped every attacker, too. A code that somebody saw ten minutes ago still works. And guessing is fourteen times easier than before.

- 20 steps before, 20 steps after.
- And the one of now.

**Answer:** `41`

### 10. Repair the settings: one step before and after, every code only once, and five wrong codes at most

Three lines. After this, a stolen code is worth nothing, and a program that guesses is thrown out after five tries. Martin gets a better help: `Set the time automatically`.

```
sudo sed -i 's/^TOTP_WINDOW.*/TOTP_WINDOW = 1/; s/^TOTP_ONLY_ONCE.*/TOTP_ONLY_ONCE = True/; s/^MFA_TRIES.*/MFA_TRIES = 5/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 11. Test it: sign in twice as the robot with the **same** code. The second time it must be refused

Imagine somebody behind you, who reads the six digits over your shoulder and is quick. Before the repair he had more than ten minutes. Now you were first, and the code is used up.

```
C=$(oathtool --totp -b NVQXE5DJNZUXGZLL)
for i in 1 2; do curl -s -c jar.txt -o /dev/null -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login; curl -s -b jar.txt -c jar.txt -d "code=$C" https://id.harbourline.lab/api/second; done
```

## Without the phone

### 12. And if the phone falls into the harbour? Sign in as mary again, open `Security`, and make recovery codes. Write one of them down

Eight codes, each of them for one use. The server shows them one time, and then never again. Whoever has one needs no phone, so treat them like a key to your flat.

- Write one of the codes down, or copy it.
- You need it in the next task.

### 13. Play it through: sign out, and sign in with the password and one recovery code instead of the phone

The phone lies on the ground of the harbour. The account does not, because Mary had a plan. After this, one code is used up, and she gets a message about it. If it was not her, she would know.

- Type one of the recovery codes, for example `ab12-cd34`, and press `Use it`.
