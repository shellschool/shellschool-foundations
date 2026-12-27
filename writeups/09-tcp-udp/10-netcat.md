# nc, the bare connection

No menus, no protocol, only a line between two programs. Read what servers say about themselves, chat, move a file, send a mail by hand, and test a firewall with a listener of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/10-netcat) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Listen first

### 1. Connect to port 25 of `mail01` and only listen. Which mail software runs there?

Many servers introduce themselves before you have said anything. Connect, and keep quiet. The server names its software in the first line.

- `nc`, the name of the server, the port.
- `nc mail01 25`. End it with Ctrl+C.

**Answer:** `Postfix`

### 2. Read the SSH banners of `web01`, `mail01` and `gate01` (port 22). Which computer has a version that is many years old?

SSH must send a banner, or the two sides could not agree on a version. So you can compare all computers in a minute. A version from many years ago means: nobody has taken care of this computer.

- Ask port 22 of each of the three computers.
- `nc -w 1 gate01 22 < /dev/null` ends by itself. Do the same with the others, or use a loop.

**Answer:** `gate01`

## Two people, one line

### 3. Now you wait for somebody. Let nc listen on port **5000** of your computer

Until now you were always the client. Now you are the server: nc waits on a port, like a real service. As long as it runs, the port is open.

```
nc -l 5000
```

### 4. Let Paige connect from `pc2`, and write a line there. It appears in your terminal. Write back, too

A connection works in both directions, no matter who has opened it. After the connection there is no server and no client any more, only two ends.

```
[pc2] echo hello from Paige | nc pc1 5000
```

### 5. Paige has the file `berths.csv`. Move it to your computer through port **5001**, without SSH and without a web server

Instead of the keyboard, take a file. Instead of the screen, write into a file. The receiver must be ready first.

```
nc -l 5001 > berths.csv
[pc2] nc -N pc1 5001 < berths.csv
```

### 6. Is it really the same file? Compare `sha256sum berths.csv` on both computers. What are the first **four** characters?

nc does not tell you if something is missing. A hash does: if one single byte was different, the whole number would be different.

- `sha256sum berths.csv` in your terminal and in the window pc2.
- Compare the beginning and the end of the two lines. They must be equal.

**Answer:** `894c`

## Mail by hand

### 7. Talk to the mail server in its own language: send a mail to `mary@harbourline.lab` with the word **berth** in it, only with nc

Behind every colourful mail program is this little conversation. Type it yourself, line by line, and read the answers. If a line is refused, try it again.

```
printf 'EHLO pc1\nMAIL FROM:<you@harbourline.lab>\nRCPT TO:<mary@harbourline.lab>\nDATA\nSubject: plan\n\nThe berth plan is ready.\n.\nQUIT\n' | nc -N mail01 25
```

### 8. Try the same with a recipient outside, `anna@elsewhere.example`. Which **number** does the server put in front of its refusal?

A mail server takes letters for its own house. If it also passed on letters from strangers to other houses, spammers would use it at once. Check that it refuses.

- The same beginning, but with the other recipient. You do not need DATA any more.
- After `RCPT TO:<anna@elsewhere.example>` comes a line that begins with a 5.

**Answer:** `554`

## The rule for the yard

### 9. Owen has opened **one** of the ports 8080, 8443 and 8888 to `yard1`, but no software is installed there yet. Which one gets through the firewall?

Nothing is installed on yard1, so no port can be open. Still you can find out what the firewall lets through. The kind of failure tells you who has answered.

- Test the three ports, each with `-w 2`, so that you do not have to wait for long.
- Two of them are silent until the time is over. One is refused at once.

**Answer:** `8443`

### 10. Prove it with a stand-in: let nc listen on this port on `yard1`, and connect to it from your computer

Now play the missing service. If the connection succeeds, the network is ready, and Owen can install the real thing without a doubt about the firewall.

```
[yard1] nc -l 8443
nc -zv yard1 8443
```

## The port on nobody's list

### 11. The monitoring reports an unknown port on `web01`. Which **program** listens on port 4444 there?

A port that nobody knows is never boring. The server can say which program sits behind it, and under whose account.

- `sudo ss -tlnp` in the window web01. Look at the line with 4444.
- At the end of the line stands the program.

**Answer:** `nc`

### 12. It runs under the account of the web server, so somebody has probably got in through the website. The traces are saved. End the program

It belongs to www-data, the account of the web server. A web server has no reason to do that. Everything is written down already, so close this door. In real life, the search for the way in begins now.

```
[web01] sudo kill 6120
```
