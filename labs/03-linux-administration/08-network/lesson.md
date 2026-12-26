# Network settings and a firewall

## What you'll learn
- How to find out which part of a connection is broken
- How to change network settings for good
- How to see what is open to the world
- How to use a firewall without cutting your own line

## Four things every server needs
| | Example | Question |
|---|---|---|
| Address | `10.20.4.17/24` | Who am I? |
| Gateway | `10.20.4.1` | Who takes my packets out of this network? |
| DNS server | `10.20.4.2` | Who translates names? |
| Open cable and card | `UP` | Is there a connection at all? |

The `/24` says how large the network is: here, all addresses from 10.20.4.1 to 10.20.4.254 are neighbours. Everything else goes through the gateway. The modules about networks explain this in full.

## Test from the inside to the outside
1. `ip -br a`: is the card up, does it have an address?
2. `ping -c 1 10.20.4.20`: does a neighbour answer?
3. `ip r`, then `ping` the gateway: does it exist?
4. `ping -c 1 10.20.7.30`: does something behind the gateway answer?
5. `dig web01` or `resolvectl query web01`: do names work?
6. `curl http://web01`: does the service answer?

The first step that fails shows you where to look. If 2 works and 5 does not, it is DNS.

| Command | Shows |
|---|---|
| `ip a`, `ip -br a` | Cards and addresses |
| `ip r` | Routes. `default via` is the gateway |
| `ip n` | Neighbours that it has talked to |
| `resolvectl` | DNS servers in use |
| `ss -tlnp` | Which program listens on which port |

## Settings that stay
`sudo ip addr add 10.0.0.5/24 dev eth1` works at once, and is forgotten after a restart. Settings that stay are in files. On Ubuntu, these belong to **netplan**, in `/etc/netplan`:

```
network:
  version: 2
  ethernets:
    eth0:
      addresses:
        - 10.20.4.17/24
      routes:
        - to: default
          via: 10.20.4.1
      nameservers:
        addresses: [10.20.4.2]
```

The spaces at the beginning of the lines are part of the language. Use two for each step, and never a tab.

| Command | Does |
|---|---|
| `sudo netplan try` | Uses the new settings, and goes back by itself if you do not confirm. Perfect for servers far away |
| `sudo netplan apply` | Uses them |
| `sudo netplan generate` | Only checks the file |

Red Hat and desktop systems use NetworkManager instead: `nmcli`, `nmtui`.

## Names without DNS
Before it asks DNS, the computer looks into `/etc/hosts`. One line, one address, and as many names as you like:

```
10.20.4.77   cam01 cam01.harbourline.lab
```
This works only on this one computer. Malware likes this file too, because it can send you to a wrong address.

## What is open?
`sudo ss -tlnp` lists every program that waits for connections.

| Local address | Who can reach it |
|---|---|
| `127.0.0.1:8712` | Only this computer |
| `0.0.0.0:3306` | Everybody who can reach the server |
| `[::]:22` | The same, for IPv6 |

The best protection for a service that nobody needs is to switch it off. The second best is to let it listen only on 127.0.0.1. The firewall comes third.

## The firewall: ufw
A **firewall** decides which connections come in. `ufw` is a simple front end for the firewall in the Linux kernel. The rule for servers is: everything is forbidden, except what you allow.

| Command | Does |
|---|---|
| `sudo ufw allow 22/tcp`, `sudo ufw allow ssh` | Allow a port, or a known name |
| `sudo ufw allow from 10.20.4.60 to any port 3306` | Only for one address |
| `sudo ufw limit ssh` | Block an address after 6 attempts in 30 seconds |
| `sudo ufw deny 23` | Forbid |
| `sudo ufw enable` | Switch it on, also for every boot |
| `sudo ufw status numbered` | Show the rules with numbers |
| `sudo ufw delete 3`, `sudo ufw delete allow ssh` | Remove a rule |
| `sudo ufw default deny incoming` | What happens to everything else |

The order matters. The first rule that fits wins. And **allow SSH before you enable the firewall**, or you lock yourself out.

Below ufw work `nftables` and the older `iptables`. `sudo nft list ruleset` shows the real rules. On Red Hat, the front end is called `firewalld`.

## Walkthrough
1. `ip -br a`: 10.20.4.17
2. The address answers, the name does not: DNS
3. `ip r`: 10.20.4.254
4. `sudo nano /etc/netplan/50-cloud-init.yaml`: change `via:` to 10.20.4.1, and the DNS server to 10.20.4.2. Then `sudo netplan apply`
5. `ping -c 1 web01`
6. In the same file, below eth0 and with the same spaces: `eth1:`, `addresses:`, `- 172.16.8.17/24`. `sudo netplan apply`
7. `echo "10.20.4.77 cam01" | sudo tee -a /etc/hosts`
8. `sudo ss -tlnp`: dbd listens on 0.0.0.0:3306
9. `sudo ufw allow ssh`
10. `sudo ufw allow 80/tcp`
11. `sudo ufw enable`
12. `sudo ufw allow from 10.20.4.60 to any port 3306`
13. `sudo ufw limit ssh`, `sudo ufw delete allow ssh`

## Further reading
- [NIST SP 800-41r1, Guidelines on Firewalls](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [netplan reference](https://netplan.readthedocs.io/)
