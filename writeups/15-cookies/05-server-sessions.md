# Sessions on the server

The cookie holds only a number. Everything else lies on the server, in a file that you can open. Find out why the numbers of the staff portal can be guessed, who has guessed them already, and make them impossible to guess.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/05-server-sessions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A number, and a file behind it

### 1. Sign in to the portal in Tidebrowser, as `mary` with `Lantern-Quay-7`. Find the cookie `bridge_sid` in `Storage`, and look at its value

You begin as a normal user. After the sign-in, the browser has one cookie from the portal. Look at the value. Does it look like a secret to you?

- The value of `bridge_sid` is a short number with four digits.
- That is all.

### 2. On the server, every session is a file in `/var/lib/bridge/sessions`. Open the file `1040`. Whose session is it?

This is the other side. The number is the name of a file, and the file holds everything that the portal knows about this visit. Nothing of it is in the cookie. This is why nobody can change it from outside.

- `ls /var/lib/bridge/sessions` shows the numbers of all people who are signed in.
- The files belong to the service. `sudo cat` reads them. The password is `shellschool`.

**Answer:** `paige`

### 3. Sign in with curl twice: `curl -si -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login`. By how much does the session number grow?

Two sign-ins, two sessions, two numbers. If you know one, can you say the next one? Compare them. This is the most important question about every session id.

- Run the command from the task, then press the arrow key up, and run it again.
- Compare the numbers behind `bridge_sid=`.

**Answer:** `1`

### 4. Show how bad this is: ask the portal for `/me` with the session `1040`. No password, and you are Paige

If the numbers are counted, the people who came before you have the numbers before yours. Try one. You need no password and no trick. Do this only here, or where you have written permission.

```
curl -b 'bridge_sid=1040' https://bridge.harbourline.lab/me
```

## Somebody was faster

### 5. Somebody had the same idea. In `/var/log/bridge/app.log`, look for `unknown-session`. Which address tried one number after the other?

If it was so easy for you, it was easy for others. A visitor with a normal browser never sends a wrong number twice. Somebody who guesses leaves a long trail in the log.

- `grep unknown-session /var/log/bridge/app.log`. Look at the field `ip`.
- Count the addresses: `grep unknown-session /var/log/bridge/app.log | grep -o ' ip=[0-9.]*' | sort | uniq -c`

**Answer:** `203.0.113.50`

### 6. How many wrong numbers did it try?

A number for the report. It also shows how little work it was: less than two minutes. Count only the lines of this address.

- `grep -c` counts lines.
- `grep -c 'unknown-session ip=203.0.113.50 ' /var/log/bridge/app.log`

**Answer:** `47`

### 7. One number was right. The log calls it `new-address`. Whose session was taken over?

Between all the wrong numbers there is one line of another kind. A session that belonged to a computer in the office went on at an address far away. Now you know why Paige wrote to you.

- Look for `new-address` in the same log.
- `grep new-address /var/log/bridge/app.log`

**Answer:** `lily`

## Impossible to guess

### 8. Repair it: in `/srv/bridge/settings.py`, let the portal make **random** session ids, and restart the service

The portal can do it right. Somebody had only chosen the wrong setting, because short numbers look tidy in the log. One word, and a restart.

```
sudo sed -i 's/^SESSION_ID = .*/SESSION_ID = "random"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 9. Sign in with curl again, and look at the new number. It is written in hex, and each sign holds 4 bits. How many **bits** does it have?

Look what a real session id is like. Each hex sign stands for 4 bits. More bits mean more possible numbers: one bit more doubles them.

- Sign in with the curl command again, and count the signs behind `bridge_sid=`. `echo -n TEXT | wc -c` counts for you.
- There are 32 signs. 32 times 4.

**Answer:** `128`

### 10. The old numbers are still valid. End **all** sessions with a short number, by deleting their files

The new setting changes only new sessions. Paige, Martin and Jason still have their short numbers, and the stranger can come back. Many repairs fail at exactly this point.

```
sudo rm /var/lib/bridge/sessions/????
ls /var/lib/bridge/sessions
```

### 11. Try the session `1040` once more. The portal must answer with 401

Never believe a repair that you have not tested. Use the same command that worked before. This time it has to fail.

```
curl -i -b 'bridge_sid=1040' https://bridge.harbourline.lab/me
```

### 12. Sign in again in Tidebrowser. Then end only the session of `mary`, on the server, and reload the page. The cookie is still there, but nobody knows it any more

Last, the other direction. Imagine that Mary has lost her laptop. You cannot reach the browser of the thief. But you do not have to: the session lies on your side.

```
sudo rm $(sudo grep -l mary /var/lib/bridge/sessions/*)
```
