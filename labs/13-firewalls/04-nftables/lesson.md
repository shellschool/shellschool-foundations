# nftables: the successor

## What you'll learn
- How nftables differs from iptables, and how to translate old rules
- To build tables, chains and rules with one program
- To use sets, maps and timeouts instead of long lists of rules
- To check a file and load it as a whole

## One program instead of four
`nftables` has been part of the Linux kernel since 2014, and it is the default in Debian, Ubuntu, Red Hat and others. One program, `nft`, replaces `iptables`, `ip6tables`, `arptables` and `ebtables`.

| | iptables | nftables |
|---|---|---|
| IPv4 and IPv6 | two programs, two sets of rules | one table of the family `inet` for both |
| Tables and chains | fixed | none at the start, you make your own |
| Several ports or addresses | several rules, or `multiport` | sets, everywhere |
| Counters | always | only where you write `counter` |
| Several actions in one rule | no | yes: `counter log prefix "x " drop` |
| Loading a file | per table | everything, or nothing |

The `iptables` of today is a translator: it writes nftables rules into the kernel. You see them with `nft list ruleset`, together with a warning not to touch them. Use one of the two programs on a computer, not both.

| To translate | Command |
|---|---|
| one rule | `iptables-translate -A INPUT -p tcp --dport 22 -j ACCEPT` |
| a saved file | `iptables-restore-translate -f rules.v4` |

The result is right, but it is the old thinking in new words: ten rules stay ten rules. It is better to build it anew, with sets.

## Tables, chains and hooks
```
sudo nft add table inet filter
sudo nft add chain inet filter forward '{ type filter hook forward priority 0; policy accept; }'
```

A **table** is a box with a name and a family. The family says what it sees:

| Family | Packets |
|---|---|
| `ip` | IPv4. This is the default if you leave it out |
| `ip6` | IPv6 |
| `inet` | both |
| `arp`, `bridge`, `netdev` | special cases |

A **base chain** is connected to a hook, the place on the way of a packet: `prerouting`, `input`, `forward`, `output`, `postrouting`. You know them from iptables, now in small letters. The **priority** gives the order if there are several chains at one hook: the smaller number comes first. `0` is also called `filter`, `-100` is `dstnat`, `100` is `srcnat`.

A **regular chain** has no such line. It gets packets only from `jump` or `goto`.

Braces and semicolons mean something to the shell, too. So put the whole block in **single quotes**.

If two tables have a chain at the same hook, a packet must pass **both**. An `accept` ends only its own chain. A `drop` is final.

## Reading and writing rules
```
sudo nft add rule inet filter forward iifname "eth0" tcp dport 22 accept
         ─┬────── ─────┬───── ───┬─── ───────────┬───────────────  ──┬──
        command      table     chain           match              verdict
```

| iptables | nft |
|---|---|
| `-s 10.20.4.0/24` | `ip saddr 10.20.4.0/24` |
| `-d 10.20.8.30` | `ip daddr 10.20.8.30` |
| `-p tcp --dport 22` | `tcp dport 22` |
| `--dport 6000:6010` | `tcp dport 6000-6010` |
| `-i eth0`, `-o eth1` | `iifname "eth0"`, `oifname "eth1"` |
| `-m conntrack --ctstate NEW` | `ct state new` |
| `-p icmp --icmp-type echo-request` | `icmp type echo-request` |
| `! -s 10.0.0.1` | `ip saddr != 10.0.0.1` |
| `-m limit --limit 5/min` | `limit rate 5/minute` |
| `-j LOG --log-prefix "x "` | `log prefix "x "` |
| `-j REJECT --reject-with tcp-reset` | `reject with tcp reset` |

| Command | Effect |
|---|---|
| `nft list ruleset` | show everything |
| `nft -a list chain inet filter forward` | with the **handle** of each rule, its number for life |
| `nft add rule ...` | at the end |
| `nft insert rule ...` | at the top |
| `nft delete rule inet filter forward handle 7` | delete this one |
| `nft add chain inet filter forward '{ policy drop; }'` | change the policy of a chain that exists |
| `nft flush chain inet filter forward` | delete the rules of one chain |
| `nft flush ruleset` | delete everything, also the tables |

If something is wrong, nft marks the place with `^^^^`. Read the marks: the mistake is there, or in the word before.

## Sets and maps
A **set** is a list in one rule. The kernel looks it up in one step, however long it is.

```
tcp dport { 80, 443, 8000-8100 } accept
```

This is an anonymous set. You cannot change it later. A **named set** you can:

```
sudo nft add set inet filter admins '{ type ipv4_addr; }'
sudo nft add element inet filter admins '{ 10.20.4.21 }'
sudo nft add rule inet filter forward ip saddr @admins tcp dport 22 accept
```

From now on, a new admin is one command, and the rules stay as they are.

| Type | For |
|---|---|
| `ipv4_addr`, `ipv6_addr` | addresses |
| `inet_service` | ports |
| `ifname` | network cards |
| `ether_addr` | MAC addresses |
| `ipv4_addr . inet_service` | pairs of address and port |

| Flag | Meaning |
|---|---|
| `interval` | the set may hold networks and ranges, such as `203.0.113.0/24` |
| `timeout` | elements may disappear by themselves |
| `dynamic` | rules may add elements themselves |

With `timeout` you block somebody for a while, and nobody has to remember to undo it:

```
sudo nft add set inet filter blocked '{ type ipv4_addr; flags timeout; }'
sudo nft add element inet filter blocked '{ 10.20.30.66 timeout 10m }'
sudo nft insert rule inet filter forward ip saddr @blocked drop
```

With `dynamic`, the firewall fills the set. This rule stops everybody who begins more than 4 SSH connections in a minute:

```
tcp dport 22 ct state new add @tries { ip saddr limit rate over 4/minute } drop
```

A **map** gives an answer for each element. If the answers are verdicts, it is a **verdict map**, `vmap`:

```
ct state vmap { established : accept, related : accept, invalid : drop }
iifname vmap { "eth0" : jump office, "eth1" : jump guests }
```

One line replaces a whole list, and it can be read like a table. `invalid` are packets that belong to no connection and do not begin one either. Nobody needs them.

## The file and the service
A file can be written exactly as `nft list ruleset` prints it. Two things belong to the beginning:

```
#!/usr/sbin/nft -f
flush ruleset

define admins = { 10.20.4.21, 10.20.4.22 }

table inet filter {
	chain forward {
		type filter hook forward priority filter; policy drop;
		ct state vmap { established : accept, related : accept, invalid : drop }
		ip saddr $admins tcp dport 22 accept comment "SSH for admins"
	}
}
```

`flush ruleset` is important. Without it, nft **adds** the content of the file to what is there. After three reloads you have everything three times.

| Command | Effect |
|---|---|
| `sudo nft -c -f file` | only check |
| `sudo nft -f file` | load. All or nothing, in one moment |
| `sudo systemctl enable --now nftables` | load `/etc/nftables.conf` now and at every start |
| `sudo systemctl reload nftables` | load it again after a change |

So the good way to work is: change the file, check it with `-c`, load it, test it. Keep the file in Git, then you also know who changed what and why.

A redirection is done by your own shell, not by sudo. `sudo nft list ruleset > /etc/nftables.conf` fails with "Permission denied". Use `tee`:

```
(echo 'flush ruleset'; sudo nft list ruleset) | sudo tee /etc/nftables.conf
```

If you do not understand why a packet is lost, mark it with `meta nftrace set 1` in an early chain, and watch `sudo nft monitor trace`. It shows every rule that the packet meets.

## Walkthrough
1. `sudo nft list ruleset`: the first line
2. `iptables-translate -A FORWARD -p tcp -m multiport --dports 80,443 -j ACCEPT`
3. `sudo nft flush ruleset`
4. `nft add table`, `nft add chain` with a hook
5. `ct state vmap { established : accept, related : accept, invalid : drop }`
6. `iifname "eth0" tcp dport { 80, 443 } accept`, then the policy
7. `add set`, `add element`, and a rule with `@admins`
8. The same with `ip daddr 10.20.8.30 tcp dport 5432`
9. `sudo nft add element inet filter admins '{ 10.20.4.22 }'`
10. A chain `guests`, one rule in it, and `iifname "eth1" jump guests`
11. A set with `flags timeout`, an element with `timeout 10m`, and `insert rule`
12. `sudo nft -c -f martin.nft`: the number behind the name of the file
13. Write the file, `sudo systemctl enable nftables`, `sudo reboot`

## Further reading
- [nft(8), the manual](https://www.netfilter.org/projects/nftables/manpage.html)
- [nftables wiki: Quick reference in 10 minutes](https://wiki.nftables.org/wiki-nftables/index.php/Quick_reference-nftables_in_10_minutes)
- [nftables wiki: Moving from iptables to nftables](https://wiki.nftables.org/wiki-nftables/index.php/Moving_from_iptables_to_nftables)
