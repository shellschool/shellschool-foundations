# ufw and firewalld on real servers

## What you'll learn
- To switch on a firewall over SSH and stay connected
- To open, limit and close ports with `ufw`
- What zones are, and how `firewalld` uses them
- The difference between now and for good

## Two helpers, one kernel
Few people write rules for netfilter by hand. Most servers have a program that does it for them:

| | ufw | firewalld |
|---|---|---|
| Name | Uncomplicated Firewall | |
| Found on | Ubuntu, Debian | Red Hat, Fedora, SUSE and their relatives |
| Idea | a list of rules, the first one that fits wins | zones with services |
| Command | `ufw` | `firewall-cmd` |
| Is it on at the start? | no | yes |

Both only write rules for the kernel. You can see them with `sudo iptables -S` or `sudo nft list ruleset`. Use one of them on a server, never both.

## Switching it on without locking yourself out
A server far away has one door: SSH. If your own firewall closes it, somebody has to walk to the machine, or you need the **emergency console** of the data centre. Everybody does this once. So:

1. `sudo ufw allow OpenSSH`. First the door.
2. `sudo ufw enable`. ufw asks whether you are sure.
3. **Keep this window open.** Try a new login in a second one.
4. Only if that works, close the first one.

Why does the old window survive a mistake? ufw accepts all packets of known connections, before it reads your rules (lab 7). A new login is a new connection, and is checked. So a mistake shows itself only at the next login, perhaps tomorrow.

There is also a parachute. Before a risky change, plan the way back:

```
echo "ufw disable" | sudo at now + 10 minutes
```

If everything is fine, delete the job with `atrm`. If not, wait ten minutes.

## ufw in daily work
| Command | Effect |
|---|---|
| `sudo ufw status verbose` | on or off, defaults, rules |
| `sudo ufw default deny incoming` | the default already: what no rule allows is forbidden |
| `sudo ufw allow 443/tcp` | open a port for everybody |
| `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp` | only for some |
| `sudo ufw limit 22/tcp` | open, but refuse an address that begins 6 connections in 30 seconds |
| `sudo ufw deny from 203.0.113.9` | forbid silently |
| `sudo ufw reject out 25/tcp` | forbid outgoing mail, with an answer |
| `sudo ufw insert 1 deny from ...` | put a rule at the top |
| `sudo ufw status numbered`, `sudo ufw delete 3` | delete by number |
| `sudo ufw delete allow OpenSSH` | delete by its words |
| `sudo ufw reset` | everything back to the beginning |

`(v6)` in the list is the same rule for IPv6. ufw makes both by itself. When you delete by number, delete both.

**Application profiles** are names for ports: `sudo ufw app list` shows them, `sudo ufw app info "Nginx Full"` what is behind one. A name with a space needs quotes.

| Profile | Ports |
|---|---|
| `OpenSSH` | 22/tcp |
| `Nginx HTTP` | 80/tcp |
| `Nginx HTTPS` | 443/tcp |
| `Nginx Full` | 80 and 443/tcp |

The order counts, as always. A rule for "everything from this address" must stand before the one that allows port 80 for all.

## The log of ufw
What the default denies is written into `/var/log/ufw.log` and into the log of the kernel (`sudo journalctl -k`). At the level `low`, there are at most a few lines per minute.

```
[UFW BLOCK] IN=eth0 OUT= MAC=... SRC=10.20.30.80 DST=10.20.8.20 LEN=60 ... PROTO=TCP SPT=48812 DPT=23 ... SYN URGP=0
```

Read it as: from `SRC`, to port `DPT`. A single line means nothing. The same address again and again, or one address at many ports, is worth a look. Port 23 is Telnet. Malicious programs for cameras and routers look for it, because old devices still have factory passwords there. In autumn 2016, the malware Mirai collected more than half a million devices in this way.

## Zones in firewalld
firewalld asks first: **where does the packet come from?** Each network card, or each source address, belongs to a zone. The zone says what is allowed.

| Zone | Thought for | Open at the start |
|---|---|---|
| `drop` | nobody. No answer at all | nothing |
| `block` | nobody, but with a refusal | nothing |
| `public` | networks that you do not trust. The default | ssh |
| `dmz` | servers that strangers may reach | ssh |
| `work`, `home`, `internal` | networks that you trust a little | ssh and some more |
| `trusted` | everything is allowed | everything |

| Command | Effect |
|---|---|
| `sudo firewall-cmd --get-active-zones` | which card is where? |
| `sudo firewall-cmd --zone=dmz --list-all` | what is open there? |
| `sudo firewall-cmd --zone=dmz --change-interface=eth1` | move a card |
| `sudo firewall-cmd --zone=dmz --add-service=http` | open a service. The list: `--get-services` |
| `sudo firewall-cmd --add-port=8080/tcp` | open a port, in the default zone |
| `sudo firewall-cmd --zone=dmz --remove-service=ssh` | close it |

Without `--zone`, the command means the default zone.

A **rich rule** says more than "open for all":

```
sudo firewall-cmd --add-rich-rule='rule family="ipv4" source address="10.20.4.21" service name="ssh" accept'
```

It only helps if the wide rule is gone. As long as the service `ssh` is in the zone, everybody gets in.

## Now or for good
firewalld keeps two sets of settings:

| | Runtime | Permanent |
|---|---|---|
| Counts | now | after `--reload` or a restart |
| Changed by | the command alone | the command with `--permanent` |
| Stands in | memory | `/etc/firewalld/` |

This is a safety net. Try something without `--permanent`. If it goes wrong, `sudo firewall-cmd --reload` brings back what was. If it is good, there are two ways to keep it:

```
sudo firewall-cmd --permanent --add-service=samba      (and then --reload)
sudo firewall-cmd --runtime-to-permanent               (keeps everything that is running)
```

The classic fault: somebody opens a port, tests it, is happy, and forgets `--permanent`. Months later the server restarts, and nobody knows why the service is gone.

`--timeout=300` opens something for 300 seconds. Then it closes by itself. That is ideal for tests, and for the repair man.

## Walkthrough
1. `ssh test01`, `sudo ufw status`
2. `sudo ufw enable`, then in a second login: timeout
3. At the console `test01`: `sudo ufw allow OpenSSH`
4. On `web01`: `sudo ufw allow OpenSSH`, `sudo ufw enable`
5. `sudo ufw allow "Nginx Full"`
6. `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp`, `sudo ufw delete allow OpenSSH`
7. `sudo ufw insert 1 deny from 10.20.30.66`
8. `sudo tail /var/log/ufw.log`: the number behind `DPT=`
9. On `files01`: `sudo firewall-cmd --get-active-zones`
10. `sudo firewall-cmd --permanent --add-service=samba`, `sudo firewall-cmd --reload`
11. Zone `dmz`: `--change-interface=eth1`, `--remove-service=ssh`, `--add-service=http`, all with `--permanent`, then `--reload`
12. `--add-rich-rule=...`, `--remove-service=ssh`, both permanent, `--reload`
13. `sudo firewall-cmd --add-port=8080/tcp --timeout=300`

## Further reading
- [Ubuntu: ufw, the community help](https://help.ubuntu.com/community/UFW)
- [firewalld: documentation, zones and rich rules](https://firewalld.org/documentation/)
- [Red Hat: Using and configuring firewalld](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_firewalls_and_packet_filters/using-and-configuring-firewalld_firewall-packet-filters)
- [Understanding the Mirai Botnet, USENIX Security 2017](https://www.usenix.org/conference/usenixsecurity17/technical-sessions/presentation/antonakakis)
