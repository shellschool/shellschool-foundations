# VPN ideas and WireGuard

## What you'll learn
- What a VPN is, and what it can and cannot do
- How two computers trust each other with a pair of keys
- To build a tunnel with WireGuard and to find the usual mistakes
- What should go through the tunnel, and what the other end may reach
- To take access away again

## A tunnel through a foreign network
A **VPN**, virtual private network, connects two computers or two networks through a line that you do not trust. Each packet is encrypted and put as a whole into another packet:

```
outside:  UDP  192.168.50.23 -> 203.0.113.2 port 51820
              +---------------------------------------------+
inside:       |  TCP  10.66.0.2 -> 10.20.4.20 port 80 ...   |  encrypted
              +---------------------------------------------+
```

Somebody in the café sees that you talk to `203.0.113.2`, when, and how much. He does not see with whom you speak in the office, and what about.

Two forms are common:

- **Remote access**: one laptop connects to the company.
- **Site to site**: two offices are connected, and the people in them notice nothing.

A VPN protects the **way**, not the ends. Malware on the laptop uses the same tunnel.

**WireGuard** is a young and small VPN. It is part of Linux, and there are programs for all other systems. It has no users and passwords, only keys.

## Keys
Every side has a **private key** and a **public key**. The public one is calculated from the private one. The way back is not possible.

```
umask 077
wg genkey | tee private.key | wg pubkey > public.key
```

`umask 077` makes sure that only you can read the new files. A private key stays on its computer, for ever. The public key goes to the other side. You can send it by mail or read it out on the telephone.

It works like SSH keys: the server has a list of public keys, and who has the private half of one of them gets in.

## The configuration
One file describes one interface: `/etc/wireguard/wg0.conf`.

```
[Interface]
Address = 10.66.0.2/24
PrivateKey = (your own private key)

[Peer]
PublicKey = (the public key of the other side)
Endpoint = 203.0.113.2:51820
AllowedIPs = 10.66.0.1/32
```

`[Interface]` is yourself, each `[Peer]` is one partner. `Address` is your address **in** the tunnel. `Endpoint` is where the partner can be found outside. A server leaves it out for its peers: it learns the address when they call.

```
sudo wg-quick up wg0        interface, addresses and routes
sudo wg-quick down wg0      and away again
sudo wg show                how is it?
sudo systemctl enable --now wg-quick@wg0      also after a restart
```

On a running interface, `wg set` changes peers at once. But like all commands of this kind, it is forgotten after a restart, until you write it into the file. `sudo wg-quick save wg0` does that for you.

## When it stays silent
WireGuard does not answer strangers. That is good against scanners, and hard for beginners: every mistake looks the same. There is no "wrong password". So go through this list:

| What `wg show` says | What it means |
|---|---|
| no line `latest handshake`, 0 bytes received | nothing comes back. Wrong port or address, a firewall in between, or the server does not know your key |
| a handshake, but no page | the tunnel stands. Look at AllowedIPs, at routes, and at the firewall behind it |
| `allowed ips: (none)` at a peer | another peer has got the same address |
| handshake long ago | nobody has sent anything. This is normal |

The **handshake** is the greeting in which both sides agree on fresh keys. It is repeated every two minutes, as long as there is traffic.

`tcpdump` on the server tells you which half of the list is right: if the packets arrive at `eth1`, the way is good, and the server does not want them.

## AllowedIPs
This is the most important line, and the one with the worst name. It means two things at the same time:

- **Going out**: packets for these addresses are encrypted for this peer. `wg-quick` also writes them into the routing table.
- **Coming in**: from this peer, only packets with these source addresses are accepted.

So on the server, every client has exactly one address, `/32`. If you give the same address to two peers, the last one gets it, without any message.

On the laptop, the line decides what goes through the tunnel:

| AllowedIPs | Name | Effect |
|---|---|---|
| `10.66.0.0/24, 10.20.4.0/24` | **split tunnel** | only the company goes through it |
| `0.0.0.0/0` | **full tunnel** | everything goes through it |

The full tunnel is right in a Wi-Fi that you do not trust, and when the company wants to check all traffic. The server must then pass it on to the internet, with NAT. The split tunnel saves the line of the company.

## Behind the tunnel
The tunnel ends on the server, and the packets come out of the card `wg0` like out of any other card. From there on, the firewall decides. Without rules, each laptop can reach the whole office.

```
sudo nft add rule inet filter forward iifname "wg0" ip daddr 10.20.4.20 tcp dport 80 accept
sudo nft add rule inet filter forward iifname "wg0" oifname "eth0" drop
```

The answers must get back, too, so a rule for known connections stands above.

**Keepalive**: a home router remembers a UDP conversation only for a short time. After that, the office cannot reach the laptop any more. With `PersistentKeepalive = 25`, the laptop sends an empty packet every 25 seconds, and the door stays open. Only the side behind the router needs it.

**A lost laptop**: remove its peer from the server, and its key is worth nothing. That is the great advantage of one key per device. With one shared password for all, everybody would need a new one.

## Walkthrough
1. `umask 077`, then `wg genkey | tee private.key | wg pubkey > public.key`.
2. On `vpn01`: `sudo wg show`, line `public key`.
3. `sed "s|MY-PRIVATE-KEY|$(cat private.key)|; s|SERVER-PUBLIC-KEY|9BSL...|" wg0.template | sudo tee /etc/wireguard/wg0.conf`, then `sudo wg-quick up wg0`.
4. `cat public.key`, and on `vpn01`: `sudo wg set wg0 peer YOUR-KEY allowed-ips 10.66.0.2/32`.
5. On `vpn01`: `sudo nft list ruleset` shows `udp dport 51821`.
6. On `vpn01`: `sudo nft add rule inet filter input udp dport 51820 accept`. On the laptop: `ping -c 6 10.66.0.1`.
7. `sudo sed -i 's|^AllowedIPs.*|AllowedIPs = 10.66.0.0/24, 10.20.4.0/24|' /etc/wireguard/wg0.conf`, then `down` and `up`.
8. The request is readable on `wg0`. On `eth0` there is only UDP to port 51820.
9. On `vpn01`, three rules in the chain `forward`: known connections, `files01` port 80, and drop the rest from `wg0` to `eth0`.
10. Add `PersistentKeepalive = 25` to the peer in your file, then `down` and `up`.
11. Paige and Owen both have `10.66.0.3/32`.
12. `sudo wg set wg0 peer OWEN allowed-ips 10.66.0.4/32`, then the same for Paige with `10.66.0.3/32`.
13. `AllowedIPs = 0.0.0.0/0` in your file, then `down` and `up`.
14. `sudo wg set wg0 peer TYLER remove`, `sudo wg-quick save wg0`, and write the rules into `/etc/nftables.conf`.

## Further reading
- [WireGuard: Quick Start](https://www.wireguard.com/quickstart/)
- [WireGuard: Next Generation Kernel Network Tunnel, the paper](https://www.wireguard.com/papers/wireguard.pdf)
- [wg-quick(8)](https://man7.org/linux/man-pages/man8/wg-quick.8.html)
- [NIST SP 800-46: Guide to Enterprise Telework and Remote Access](https://csrc.nist.gov/pubs/sp/800/46/r2/final)
