# VPN ideas and WireGuard

You sit in the harbour café with a laptop, and the files are in the office. Make a pair of keys, build a tunnel, find out why it stays silent, decide what goes through it, and lock out a stolen laptop.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/11-wireguard) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two keys

### 1. Make your pair of keys: the private one in `~/private.key`, the public one in `~/public.key`. Nobody else may read the private one

A tunnel begins with a secret that never leaves your laptop. First tell the shell to make new files private, then make both keys in one line.

```
umask 077
wg genkey | tee private.key | wg pubkey > public.key
```

### 2. In the window `vpn01`: `sudo wg show`. What is the **public key** of the server?

Now the other half: which key does the server have? `wg show` never prints a private key, so you may show it to anybody.

- Open the window `vpn01`, and type `sudo wg show`.
- It is in the second line, behind `public key:`. With `sudo wg show wg0 public-key` you get nothing but the key.

**Answer:** `9BSL1/DA1h9S5Z/s+j9iAeGGUNmSk665JZIx6g4Eens=`

### 3. Write `/etc/wireguard/wg0.conf` on your laptop. `~/wg0.template` shows the form, only the two keys are missing. Then start the tunnel with `wg-quick up wg0`

Put the keys into the form and start the tunnel. Your private key goes into `[Interface]`, the public key of the server into `[Peer]`. If you mix them up, nothing works, and nothing tells you why.

```
sed "s|MY-PRIVATE-KEY|$(cat private.key)|; s|SERVER-PUBLIC-KEY|9BSL1/DA1h9S5Z/s+j9iAeGGUNmSk665JZIx6g4Eens=|" wg0.template | sudo tee /etc/wireguard/wg0.conf > /dev/null
sudo wg-quick up wg0
```

### 4. The server does not know you yet. Add your **public** key as a peer of `wg0` on `vpn01`, with the address `10.66.0.2/32`

A server accepts only keys that are on its list. Send yours: `cat public.key`, copy it, and paste it in the window `vpn01`. Or let SSH carry it.

```
ssh vpn01 "sudo wg set wg0 peer $(cat public.key) allowed-ips 10.66.0.2/32"
```

## Silence

### 5. `ping 10.66.0.1` stays silent, and `sudo wg show` counts 0 bytes received. Look at the rules of `vpn01` with `sudo nft list ruleset`. Which **UDP port** is open for the tunnel?

Both sides know each other, and still nothing happens. So something stands between them. Martin has changed "almost nothing".

- `sudo wg show` on `vpn01` says on which port the server listens.
- `sudo nft list ruleset`, the chain `input`. Which port does the line with `udp dport` name?

**Answer:** `51821`

### 6. That is the wrong one. Open UDP port **51820**, and ping `10.66.0.1` until the handshake is there

One wrong digit has locked out everybody. Add the right rule, and then give the laptop a reason to call: a ping is enough. It tries again every five seconds.

```
[vpn01] sudo nft add rule inet filter input udp dport 51820 accept
ping -c 6 10.66.0.1
```

## Through the tunnel

### 7. The office is still not reachable: `curl -m 5 http://files01/`. Send the network `10.20.4.0/24` through the tunnel, too, and restart the tunnel

You reach the server, but not what is behind it. The laptop still sends packets for the office to the café, because nobody has told it otherwise.

```
sudo sed -i 's|^AllowedIPs.*|AllowedIPs = 10.66.0.0/24, 10.20.4.0/24|' /etc/wireguard/wg0.conf
sudo wg-quick down wg0
sudo wg-quick up wg0
curl -m 5 http://files01/
```

### 8. Capture the same request on both cards: `sudo timeout 5 tcpdump -n -A -i wg0` and `-i eth0`, while `curl http://files01/` runs. On which card can you **read** the request?

Now look with the eyes of the stranger at the next table. He sees the card `eth0`. The card `wg0` exists only in your computer.

- Start the capture in the terminal and send the request in the background: `(sleep 1; curl -s http://files01/) & sudo timeout 5 tcpdump -n -A -i wg0`.
- Then the same with `-i eth0`. In one of them you find `GET / HTTP/1.1`.

**Answer:** `wg0`

### 9. The plan says: through the tunnel only the web of `files01`, nothing else in the office. Write this into the chain `forward` of `vpn01`. The internet stays allowed

At the moment, a stolen laptop would reach the database. Three rules are enough: answers to known connections, the one allowed way, and then an end for everything else between tunnel and office.

```
[vpn01] sudo nft add rule inet filter forward ct state established,related accept
[vpn01] sudo nft add rule inet filter forward iifname "wg0" ip daddr 10.20.4.20 tcp dport 80 accept
[vpn01] sudo nft add rule inet filter forward iifname "wg0" oifname "eth0" drop
```

### 10. The office must be able to reach your laptop for updates, for example `files01` with SSH. But the café forgets you after half a minute of silence. Let your laptop send a sign of life every **25** seconds

The other direction. The router of the café only lets in answers, and it soon forgets who has asked. The laptop must remind it.

```
echo 'PersistentKeepalive = 25' | sudo tee -a /etc/wireguard/wg0.conf
sudo wg-quick down wg0
sudo wg-quick up wg0
```

## Other people

### 11. Owen works, but Paige's tunnel is dead since he was added. Look at `/etc/wireguard/wg0.conf` on `vpn01`. Which **address** do both have?

Two peers cannot have the same address. The server would not know with which key it should encrypt. WireGuard does not complain, it takes the last one.

- `sudo wg show` on `vpn01`: one peer has `allowed ips: (none)`. That is Paige.
- `sudo cat /etc/wireguard/wg0.conf` shows the names. Compare the lines `AllowedIPs`.

**Answer:** `10.66.0.3`

### 12. Give each of them the address from the plan. Both must reach `10.66.0.1`, and you, too

Take the plan: Paige has .3, Owen has .4. An address wanders to the peer that you set last, so give Owen the new one first, or set both.

```
[vpn01] sudo wg set wg0 peer mioTjAzPX7hO0iYmO3v3meI3JurnKfXxD6RfisjOZD4= allowed-ips 10.66.0.4/32
[vpn01] sudo wg set wg0 peer ghWS/4bxe64Wrw6rTUroNZgPi/PuUsfisCw4qGCxp2A= allowed-ips 10.66.0.3/32
```

### 13. You do not trust the café. Send **everything** through the tunnel. `curl http://www.example/` must then show the address of the office

In a strange Wi-Fi it is better to send everything home first. The server has NAT for `eth1` already, so it can pass your requests on.

```
sudo sed -i 's|^AllowedIPs.*|AllowedIPs = 0.0.0.0/0|' /etc/wireguard/wg0.conf
sudo wg-quick down wg0
sudo wg-quick up wg0
curl -m 5 http://www.example/
```

### 14. Tyler's laptop was stolen, and it is online! Throw its key out of the server. Then save tunnel **and** rules of `vpn01`, so that all of this survives a restart

The thief has the private key, and nobody can take it back from him. But the server decides which keys it accepts. Then write everything down: at the moment, half of your work exists only in memory.

```
[vpn01] sudo wg set wg0 peer oJapM+VWBtA6KWL9ofbutbejWmh1s34VdA4QYdNoM0Y= remove
[vpn01] sudo wg-quick save wg0
[vpn01] echo 'flush ruleset' | sudo tee /etc/nftables.conf
[vpn01] sudo nft list ruleset | sudo tee -a /etc/nftables.conf
```
