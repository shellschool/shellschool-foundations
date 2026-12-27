# iptables: rules by hand

A new web server is open to everybody. Build its firewall rule by rule, forbid everything else, watch who still knocks, close the IPv6 side as well, and make sure that a restart does not forget it all.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/03-iptables) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is there?

### 1. Look at the rules of `web01`. What happens at the moment with a packet for this computer that **no rule** fits?

Before you change a firewall, read it. In brackets behind the name of each chain stands its **policy**: what happens with packets that no rule fits. At the moment it lets everything in.

- `sudo iptables -L -n -v`. The password is `shellschool`.
- The first line: `Chain INPUT (policy ...`

**Answer:** `accept`

### 2. Somebody has left a rule behind, a test. Which **port** does it open for the guests?

Rules for "a quick test" often stay for years. The words between `/*` and `*/` are a comment. In this list `dpt:` means destination port.

- It is the only rule in the chain INPUT.
- Look at the end of the line, behind `dpt:`

**Answer:** `5432`

### 3. Delete this rule

You can delete a rule by its number, or by repeating its words after `-D`. The number is shorter, but after each deletion all others move up by one.

```
sudo iptables -D INPUT 1
```

## The way in

### 4. The first two rules of every firewall: allow everything on the card `lo`, and all packets of connections that are **already known**

A firewall that remembers connections needs only one rule for all answers. The card `lo` is the computer talking to itself. Many services fail in strange ways without it.

```
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
```

### 5. Allow SSH (TCP port 22), but only from the office, `10.20.4.0/24`

Remote control is only for the people who need it. `-s` names the network from which a packet may come. `--dport` works only after `-p tcp` or `-p udp`, because only these protocols have ports.

```
sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp --dport 22 -j ACCEPT
```

### 6. Allow the web pages for everybody: TCP ports 80 and 443

A web page is made for everybody, so this rule has no source. With `multiport`, one rule is enough for several ports.

```
sudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
```

### 7. Allow `ping`: ICMP of the type `echo-request`

ICMP has no ports, it has types. `echo-request` is the question of ping. The answer goes out by itself. Other useful messages, such as errors about your own connections, come in as RELATED.

```
sudo iptables -A INPUT -p icmp --icmp-type echo-request -j ACCEPT
```

## Everything else is forbidden

### 8. Now the big step: everything else is forbidden. Set the policy of INPUT to `DROP`

Now everything that you forgot is closed. Over SSH, this is the dangerous moment. That is why the rules for known connections and for SSH stand there already. Test at once, from all sides.

```
sudo iptables -P INPUT DROP
[guest1] nc -zv -w 2 web01 22
[pc1] nc -zv web01 22
```

### 9. Colleagues in the office should not have to wait. For TCP packets from `10.20.4.0/24` to all other ports, answer with a **TCP reset**, as the last rule

A colleague who mistypes a port should get an error at once, instead of waiting two minutes. A stranger may wait. The rule stands at the end, so it only meets what no other rule wanted.

```
sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp -j REJECT --reject-with tcp-reset
[pc1] nc -zv web01 23
```

### 10. Make a chain of your own with the name `LOGDROP`. Its first rule writes into the log, with the prefix `web01-drop: ` and at most 5 lines per minute, the second one drops. At the end of INPUT, everything goes there

`LOG` writes a line, and then goes on with the next rule. So logging and dropping are two rules. In a chain of your own, you can use the pair from everywhere. The limit protects your disk.

```
sudo iptables -N LOGDROP
sudo iptables -A LOGDROP -m limit --limit 5/min -j LOG --log-prefix "web01-drop: "
sudo iptables -A LOGDROP -j DROP
sudo iptables -A INPUT -j LOGDROP
[guest1] nc -zv -w 1 web01 25
```

### 11. Wait a moment, and read the log of the kernel. `10.20.30.66` knocks again and again. At which **port**?

Now you see what has been going on all the time, unseen. The field `SRC` says who, and `DPT` says which door. Port 3389 is the remote desktop of Windows (module 11). A laptop that tries it on a Linux server is either infected or curious.

- `sudo journalctl -k | grep web01-drop`
- Look for the line with `SRC=10.20.30.66`, and there for `DPT=`.

**Answer:** `3389`

## Finer work

### 12. This laptop gets nothing any more, not even the web page. Forbid everything from `10.20.30.66`. The other guests keep the web page

The rule for port 80 stands far up and allows everybody. If you add a new rule at the end, it is never reached. So this one must be the first.

```
sudo iptables -I INPUT 1 -s 10.20.30.66 -j DROP
[guest2] curl -m 2 http://web01/
```

### 13. On `guest1`, try `nc -zv 2001:db8:8::20 22`. All your rules are for IPv4 only! Close the IPv6 side: policy `DROP`, and only `lo`, known connections, ICMPv6 and the ports 80 and 443 stay open

Everything so far was for IPv4. `web01` also has an IPv6 address, and there every port is open. Attackers try both. The order is the same as before: first the rules, then the policy.

```
sudo ip6tables -A INPUT -i lo -j ACCEPT
sudo ip6tables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo ip6tables -A INPUT -p icmpv6 -j ACCEPT
sudo ip6tables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
sudo ip6tables -P INPUT DROP
```

### 14. Save the rules, restart `web01`, and see if they are still there

The kernel forgets all rules at a restart. Many servers have lost their firewall in this way, unnoticed, after an update at night. So test the restart yourself, while you are watching.

```
sudo netfilter-persistent save
sudo reboot
sudo iptables -L INPUT -n
```
