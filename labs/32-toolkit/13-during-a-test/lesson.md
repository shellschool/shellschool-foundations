# Clean work during a test

You have the permission, the tools and the list. Now you are about to touch the systems of somebody else, while real people work with them. What separates a good tester from a dangerous one at this moment is not knowledge about attacks. It is care: come from the right address, knock gently, look if it hurts, and say what you are doing.

## What you'll learn

- How to send your traffic through a tunnel, and prove that it really goes there
- How to choose and hold a speed
- How to see that a target suffers, and what to do in the first minute
- What the client needs to hear from you

## The right address

The client opens his firewall for **one** source address, usually the one of your firm. That has two advantages: nobody else gets in, and everything that comes from this address in the logs is you. So you go through a **VPN** first.

**WireGuard** is a small, fast VPN. Its settings stand in one file, for example `/etc/wireguard/northpier.conf`:

```
[Interface]
PrivateKey = ...
Address = 10.66.0.7/32

[Peer]
PublicKey = ...
Endpoint = 198.51.100.40:51820
AllowedIPs = 0.0.0.0/0
```

```bash
sudo wg-quick up northpier      # tunnel on
sudo wg show                    # does it work? Look at "latest handshake"
sudo wg-quick down northpier    # tunnel off
```

`AllowedIPs` has a double meaning, and that is the classic trap. It says which addresses **go into the tunnel**. If only the network of your firm stands there, then only traffic for your firm goes through. Everything else leaves over your line at home, although the tunnel is "on". That is called a **split tunnel**. For a test, `0.0.0.0/0` is the safe choice: everything goes in. But that is only IPv4. If your line has IPv6 as well, write `AllowedIPs = 0.0.0.0/0, ::/0`, and test with `curl -6` too. Otherwise, a target with an IPv6 address is reached around the tunnel.

Never trust the word "connected". Ask:

```bash
curl -s https://ip.saltmarsh.example     # which address does the world see?
ip route get 198.51.100.80               # over which device do packets go there?
```

## Before every start

Pilots have a checklist, and so do you. Let a script check what a script can check, and stop if anything is wrong:

```bash
#!/bin/bash
want=198.51.100.40
have=$(curl -s https://ip.saltmarsh.example)
if [ "$have" != "$want" ]; then
  echo "STOP: your address is $have, not $want" >&2
  exit 1
fi
echo "address ok: $have"
```

You could add the scope (lab 1), the time window and the dates of the permission. And if the tunnel breaks in the middle of a scan? A **kill switch** is a rule of the firewall that lets nothing out except through the tunnel. The manual of `wg-quick` shows one.

## Speed

A tool without a limit takes what it can get. `tidescan` sends 200 requests in a second if you say nothing. A small server can be on its knees in five seconds.

- Read the limit in the rules of the test. It is a **maximum**, not a goal.
- Begin far below, watch, and go up in steps.
- Every tool has an option for it: `-r`, `--rate`, `--delay`, `-T2` in nmap.
- Two tools at the same time add up.

```bash
tidescan -r 10 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" https://stage.northpier.example/
```

`-A` sets the **User-Agent**, the name with which a program introduces itself. Say who you are and how to reach you. Whoever sees strange lines in his log at night can then call you instead of the police.

## Does it hurt?

Before the first request, look at the normal state: answer time, errors. Then look again while you work.

| Sign | Meaning | What to do |
|---|---|---|
| Answer time rises a little | the server works | go on, watch |
| Answer time doubles and more | you are near the limit | slower |
| 5xx errors, time-outs | something breaks | **stop** |
| A service is down | an incident | stop, call |

If you have no access to the monitoring of the client, measure yourself. `curl -o /dev/null -s -w '%{time_total}\n' URL` prints the time of one request.

## When the way changes under your feet

The first minute after a mistake is in module 25, lab 9: stop, look, call, write down. This lab adds what happens on **your** side of the line, where the client sees nothing yet:

- **The tunnel drops.** Without a kill switch, the tool goes on over your line at home. Stop, bring the tunnel up, run `preflight.sh`, then continue. The requests from the wrong address belong into the log.
- **Two people, one target.** Your 10 requests and the 25 of a colleague are 35. Agree on who scans what, and when.
- **You cannot see the monitoring any more.** Then you measure yourself, or you wait. Never scan faster than you can see.
- **You forgot to say who you are.** Correct it at once, and tell the client which lines in his log are yours.

A good message has: the time in UTC, the system, your source address, what happened, what you have changed, and how to reach you.

## Afterwards

- Remove what you have created: files, accounts, tasks. Give the client a list of it.
- Keep the log. Use `-o` or `script`, as in lab 6.
- Switch the tunnel off, so that your private evening does not run through your firm.

## Walkthrough

1. The limit in `rules.txt`.
2. `curl -s https://ip.saltmarsh.example`.
3. `sudo wg-quick up northpier`.
4. `ip route get 198.51.100.80`.
5. `AllowedIPs = 0.0.0.0/0`, tunnel off and on.
6. `preflight.sh`: once without and once with the tunnel.
7. Gauge: the normal answer time.
8. `tidescan` with `-r` and `-A`.
9. Read the lines with 403.
10. The shop at 20 in a second, and `Ctrl+C`.
11. The shop again, slowly.
12. The message.
13. Case Desk: seven moments on your side of the line.
14. `sudo wg-quick down northpier`.

## Further reading

- [WireGuard: Quick Start](https://www.wireguard.com/quickstart/)
- [wg-quick(8), with an example of a kill switch](https://man7.org/linux/man-pages/man8/wg-quick.8.html)
- [NIST SP 800-115, chapter 7: Security Assessment Execution](https://csrc.nist.gov/pubs/sp/800/115/final)
- [Nmap: timing and performance](https://nmap.org/book/man-performance.html)
