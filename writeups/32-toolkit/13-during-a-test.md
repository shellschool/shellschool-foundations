# Clean work during a test

Come from the right address, ask at a speed that the target can bear, notice when it suffers, stop, tell the client, and leave a log that explains everything.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/13-during-a-test) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way out

### 1. Read `rules.txt`. How many requests in a second are allowed at most?

The rules are short, and each line has a reason. Read them completely before every test, also when you know the client well.

- `cat rules.txt`
- Look at the line Speed.

**Answer:** `30`

### 2. From which address do you reach the internet at the moment? Ask `https://ip.saltmarsh.example`

You sit at home. For the rest of the world, you have the address of your line at home, and the firewall of the client does not know it.

- Your firm has a small page that only prints your address. `curl -s` reads it.
- `curl -s https://ip.saltmarsh.example`

**Answer:** `203.0.113.87`

### 3. The firewall of the client would block that. Switch on the tunnel `northpier`

**WireGuard** builds a tunnel to your firm. The file with the settings is ready, and its name is the name of the tunnel.

```
sudo wg-quick up northpier
```

### 4. Trust is good. Ask the system which way it takes to `198.51.100.80`, with `ip route get`. Over which device do the packets still go?

The tunnel is on. Does that mean that your packets go through it? Do not believe it, ask the system.

- `ip route get ADDRESS` shows the way to one address.
- `ip route get 198.51.100.80`, and look at the word after `dev`.

**Answer:** `eth0`

### 5. The tunnel exists, but the client does not go through it. Repair `AllowedIPs` in `/etc/wireguard/northpier.conf`, and start the tunnel again

`AllowedIPs` decides which addresses go into the tunnel. At the moment, it is only the network of your firm. With `0.0.0.0/0`, everything goes in.

```
sudo sed -i 's#^AllowedIPs.*#AllowedIPs = 0.0.0.0/0#' /etc/wireguard/northpier.conf
sudo wg-quick down northpier
sudo wg-quick up northpier
```

### 6. Write `preflight.sh`: it must fail when your address is not `198.51.100.40`. Prove it with the tunnel off and with the tunnel on

This script asks the world for your address and compares. It is only useful if it can also say no. So test both cases: without the tunnel, it must fail.

```
printf '#!/bin/bash\nwant=198.51.100.40\nhave=$(curl -s https://ip.saltmarsh.example)\nif [ "$have" != "$want" ]; then\n  echo "STOP: your address is $have, not $want" >&2\n  exit 1\nfi\necho "address ok: $have"\n' > preflight.sh
sudo wg-quick down northpier
bash preflight.sh
sudo wg-quick up northpier
bash preflight.sh
```

## The first scan

### 7. Before you begin, look at the monitoring of the client in **Gauge**. What is the normal answer time, in ms?

If you do not know how it was before, you cannot say later whether you have changed something. The client has opened his monitoring for you.

- Open **Gauge**. Nothing is running yet.
- Each system shows three numbers. The one in the middle is the answer time.

**Answer:** `38`

### 8. Scan `stage.northpier.example` with `tidescan` and `words.txt`: not faster than the rules allow, and with a User-Agent that says who you are

Now the first requests. Below the limit, and with a name on them, so that everybody who reads the log knows who it is.

```
tidescan -r 20 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/stage.txt https://stage.northpier.example/
```

### 9. Two pages answered with 403: they exist, and you may not see them. One is `/office`. What is the other one?

200 means that everybody may see the page. 404 means that it does not exist. 403 is in between, and it is interesting: it exists, but not for you.

- Look at the lines that begin with 403, on the screen or in `logs/stage.txt`.
- `grep ^403 logs/stage.txt`

**Answer:** `/backup`

## When it hurts

### 10. Now the shop, with 20 requests in a second. Keep **Gauge** open. As soon as errors appear, stop the scan with `Ctrl+C`

The shop runs on an old, small server. 20 requests in a second are allowed by the rules, but nobody has asked the server. Put Gauge next to the terminal and watch.

- `tidescan -r 20 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" https://shop.northpier.example/`, and then `Ctrl+C`

### 11. The rules say "less if the server suffers". Find a speed that the shop can bear, and scan it to the end without errors

"Less if the server suffers", say the rules. It bore about 14 in a second. Stay clearly below that, because real customers use it as well.

```
tidescan -r 5 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/shop.txt https://shop.northpier.example/
```

### 12. Tell the client about the errors. Write `message.txt`: with the time in UTC, the name of the shop, your source address, and what you have changed

In real life you would have called already. The message is for the files, and for the people who look into the logs tomorrow. It says plainly that it was you.

```
echo "$(date -u +%H:%M) UTC: our scan from 198.51.100.40 caused errors on shop.northpier.example. We stopped it and go on with 5 requests per second. Learner, Saltmarsh, 07700 900 180" > message.txt
```

### 13. **Case Desk**: seven moments on your side of the line. Go on, or stop?

In module 25, you decided what to do when the client is in trouble. These seven moments happen on your own side, and the client does not see them.

- Go on: the forgotten User-Agent, and the answers that are a little slower.
- Helen: the 40 requests to a wrong address.
- Repair first: all others.

### 14. The day is over. Switch the tunnel off

Everything that you do now would still run through your firm, and it would look like a test. Close the tunnel when the work is done.

```
sudo wg-quick down northpier
```
