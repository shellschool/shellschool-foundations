# What is there?
## look > Tables and chains
Before you change a firewall, read it. In brackets behind the name of each chain stands its **policy**: what happens with packets that no rule fits. At the moment it lets everything in.
? `sudo iptables -L -n -v`. The password is `shellschool`.
? The first line: `Chain INPUT (policy ...`
? The policy is **ACCEPT**. Whatever no rule forbids gets in.
! sudo iptables -L -n -v
~ cmd /^iptables /: Only root may read and change the rules. Put `sudo` in front.
~ ans drop: That is the goal. What stands behind `policy` now?
## leftover > Tables and chains
Rules for "a quick test" often stay for years. The words between `/*` and `*/` are a comment. In this list `dpt:` means destination port.
? It is the only rule in the chain INPUT.
? Look at the end of the line, behind `dpt:`
? `tcp dpt:5432`, so the answer is **5432**. That is the port of the database PostgreSQL.
! sudo iptables -L INPUT -n
~ ans 6: That is the number of the protocol TCP. The port stands at the end, behind `dpt:`.
~ ans 10.20.30.0/24: Those are the guests. Which port may they use?
## remove > Writing a rule
You can delete a rule by its number, or by repeating its words after `-D`. The number is shorter, but after each deletion all others move up by one.
? `-D` deletes. It wants the chain and the number.
? `sudo iptables -L INPUT -n --line-numbers` shows the numbers.
? `sudo iptables -D INPUT 1`
! sudo iptables -D INPUT 1
~ cmd /iptables -F/: This deletes all rules. Here it does no harm, because there was only one.
~ prog iptables
# The way in
## base > The first two rules
A firewall that remembers connections needs only one rule for all answers. The card `lo` is the computer talking to itself. Many services fail in strange ways without it.
? Two commands. `-A INPUT` adds a rule at the end, `-j ACCEPT` allows.
? The first one has `-i lo`, the second one `-m conntrack --ctstate ...`
? `sudo iptables -A INPUT -i lo -j ACCEPT` and `sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`
! sudo iptables -A INPUT -i lo -j ACCEPT
! sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
~ if fwLike(web01, /-A INPUT -j ACCEPT/): One of your rules allows everything to everybody, because no match stands in it. Delete it.
~ if fwLike(web01, /-A INPUT -i lo .*-j ACCEPT/): Good. Now the rule for known connections: `-m conntrack --ctstate ESTABLISHED,RELATED`
~ if fwLike(web01, /-A OUTPUT -i lo/): The packets come in, so the rule belongs into the chain INPUT.
## ssh > Writing a rule
Remote control is only for the people who need it. `-s` names the network from which a packet may come. `--dport` works only after `-p tcp` or `-p udp`, because only these protocols have ports.
? You need `-s`, `-p tcp`, `--dport` and `-j ACCEPT`.
? The network of the office is `10.20.4.0/24`.
? `sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp --dport 22 -j ACCEPT`
! sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp --dport 22 -j ACCEPT
~ cmd /--sport 22/: The packets go **to** port 22. The source port is a random one. Use `--dport`.
~ if strict(web01, INPUT, guest1, web01, 22): Now the guests may use SSH as well. The rule needs `-s 10.20.4.0/24`. Delete the other one.
~ if fwLike(web01, /-A INPUT .*-d 10.20.4.0\/24/): `-d` is the destination. The office is where the packets come from: `-s`.
~ if fwLike(web01, /-A (OUTPUT|FORWARD) .*dport 22/): The packets are for this computer itself. They meet the chain INPUT.
## web > Writing a rule
A web page is made for everybody, so this rule has no source. With `multiport`, one rule is enough for several ports.
? Two rules with `--dport`, or one with `-m multiport --dports`.
? The list of ports has a comma, but no space.
? `sudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT`
! sudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
~ cmd /--dport 80,443/: Several ports need the match multiport: `-m multiport --dports 80,443`
~ cmd /-p udp/: Web pages use TCP.
~ if strict(web01, INPUT, guest1, web01, 80): Port 80 is open. Port 443 is missing.
~ if strict(web01, INPUT, guest1, web01, 443): Port 443 is open. Port 80 is missing.
## ping > Writing a rule
ICMP has no ports, it has types. `echo-request` is the question of ping. The answer goes out by itself. Other useful messages, such as errors about your own connections, come in as RELATED.
? The protocol is `icmp`, and the type stands after `--icmp-type`.
? The type is called `echo-request`, its number is 8.
? `sudo iptables -A INPUT -p icmp --icmp-type echo-request -j ACCEPT`
! sudo iptables -A INPUT -p icmp --icmp-type echo-request -j ACCEPT
~ cmd /echo-reply/: The reply is what web01 sends. The question that comes in is `echo-request`.
# Everything else is forbidden
## policy > First rule that fits
Now everything that you forgot is closed. Over SSH, this is the dangerous moment. That is why the rules for known connections and for SSH stand there already. Test at once, from all sides.
? `-P` sets the policy. It takes the chain and one word.
? `sudo iptables -P INPUT DROP`
? Then try it on `guest1`: `nc -zv -w 2 web01 22`, and on `pc1` the same.
! sudo iptables -P INPUT DROP
! [guest1] nc -zv -w 2 web01 22
! [pc1] nc -zv web01 22
~ cmd /-P INPUT REJECT/: A policy can only be ACCEPT or DROP. REJECT must be a rule, at the end.
~ if policyis(web01, INPUT, DROP) && noreach(pc1, web01, 22): The office does not get in any more. Look at your rule for port 22. Until you find the reason: `sudo iptables -P INPUT ACCEPT`
~ if policyis(web01, FORWARD, DROP): FORWARD is for packets that pass through. Here you need INPUT.
## reject > DROP or REJECT
A colleague who mistypes a port should get an error at once, instead of waiting two minutes. A stranger may wait. The rule stands at the end, so it only meets what no other rule wanted.
? The target is `REJECT`, with `--reject-with tcp-reset`.
? A TCP reset only makes sense for `-p tcp`. The source is the office.
? `sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp -j REJECT --reject-with tcp-reset`
! sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp -j REJECT --reject-with tcp-reset
! [pc1] nc -zv web01 23
~ if says(guest1, web01, 23, refused): The guests get the friendly answer as well. Limit the rule to `-s 10.20.4.0/24`.
~ if noreach(pc1, web01, 22): Now SSH from the office is refused. The rule stands too far up. It belongs to the end: delete it, and use `-A`.
~ cmd /reject-with tcp-reset/: Look at the last message. `tcp-reset` works only together with `-p tcp`.
~ if says(pc1, web01, 23, unreachable): The refusal arrives, but as an ICMP message. Use `--reject-with tcp-reset`.
## log > Own chains and the log
`LOG` writes a line, and then goes on with the next rule. So logging and dropping are two rules. In a chain of your own, you can use the pair from everywhere. The limit protects your disk.
? `-N LOGDROP` makes the chain. Then two rules with `-A LOGDROP`, and one with `-A INPUT -j LOGDROP`.
? The first one: `-m limit --limit 5/min -j LOG --log-prefix "web01-drop: "`
? `sudo iptables -N LOGDROP`, `sudo iptables -A LOGDROP -m limit --limit 5/min -j LOG --log-prefix "web01-drop: "`, `sudo iptables -A LOGDROP -j DROP`, `sudo iptables -A INPUT -j LOGDROP`
? The task is done when the first line is in the log. If you are in a hurry: `nc -zv -w 1 web01 25` on `guest1`
! sudo iptables -N LOGDROP
! sudo iptables -A LOGDROP -m limit --limit 5/min -j LOG --log-prefix "web01-drop: "
! sudo iptables -A LOGDROP -j DROP
! sudo iptables -A INPUT -j LOGDROP
! [guest1] nc -zv -w 1 web01 25
~ if fwLike(web01, /-A LOGDROP -j DROP\n-A LOGDROP .*LOG/): In LOGDROP, the rule with DROP stands first. Then nothing reaches LOG. Change the order.
~ if noruleLike(web01, /-A INPUT.* -j LOGDROP/): The chain is there, but nobody goes to it. Add `-A INPUT -j LOGDROP`.
~ if noreach(guest1, web01, 80): The guests cannot see the web page any more. The jump to LOGDROP stands too far up. It must be the last rule of INPUT.
~ if klogLike(web01, /web01-drop/): The log works. Check that LOGDROP drops with a second rule, and that the limit is `5/min`.
## knock > Own chains and the log
Now you see what has been going on all the time, unseen. The field `SRC` says who, and `DPT` says which door. Port 3389 is the remote desktop of Windows (module 11). A laptop that tries it on a Linux server is either infected or curious.
? `sudo journalctl -k | grep web01-drop`
? Look for the line with `SRC=10.20.30.66`, and there for `DPT=`.
? `DPT=3389`. The answer is **3389**
! sudo journalctl -k | grep web01-drop
~ ans 25: That was your own test from guest1. Look for the line with `SRC=10.20.30.66`.
~ ans /^[45]\d{4}$/i: That is the source port, `SPT`. It is a different one each time. You need `DPT`.
# Finer work
## block > First rule that fits
The rule for port 80 stands far up and allows everybody. If you add a new rule at the end, it is never reached. So this one must be the first.
? `-A` adds at the end. Which command puts a rule at the top?
? `-I INPUT 1`, then the source and the target.
? `sudo iptables -I INPUT 1 -s 10.20.30.66 -j DROP`
! sudo iptables -I INPUT 1 -s 10.20.30.66 -j DROP
! [guest2] curl -m 2 http://web01/
~ cmd /-A INPUT .*10\.20\.30\.66/: With `-A`, the rule stands at the end. The rule for port 80 has decided before. Use `-I INPUT 1`.
~ if noreach(guest1, web01, 80): Now all guests are locked out. The source must be this one address, without a mask.
~ if reach(guest2, web01, 80): guest2 still gets the page. Which rule comes first? `sudo iptables -L INPUT -n --line-numbers`
## six > IPv6 is a second firewall
Everything so far was for IPv4. `web01` also has an IPv6 address, and there every port is open. Attackers try both. The order is the same as before: first the rules, then the policy.
? `ip6tables` knows the same words. Without ICMPv6, computers do not find each other any more.
? Four rules: `-i lo`, `--ctstate ESTABLISHED,RELATED`, `-p icmpv6`, and the ports 80 and 443. Then the policy.
? `sudo ip6tables -A INPUT -p icmpv6 -j ACCEPT`, `sudo ip6tables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT`, and at the end `sudo ip6tables -P INPUT DROP`
! sudo ip6tables -A INPUT -i lo -j ACCEPT
! sudo ip6tables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
! sudo ip6tables -A INPUT -p icmpv6 -j ACCEPT
! sudo ip6tables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
! sudo ip6tables -P INPUT DROP
~ if policyis(web01, INPUT, DROP, 6) && !fwLike(web01, /-p ipv6-icmp/): Without ICMPv6, nobody finds this computer any more. Add `-p icmpv6 -j ACCEPT`.
~ if policyis(web01, INPUT, DROP, 6) && noreach(guest1, 2001:db8:8::20, 80): The web page must stay open on IPv6, too: ports 80 and 443.
~ if reach(guest1, 2001:db8:8::20, 22): SSH is still open on IPv6. `sudo ip6tables -L INPUT -n -v` shows your rules and the policy.
~ cmd /ip6tables .*-p icmp /: For IPv6, the protocol is called `icmpv6`.
## save > Saving the rules
The kernel forgets all rules at a restart. Many servers have lost their firewall in this way, unnoticed, after an update at night. So test the restart yourself, while you are watching.
? One command writes both files, for IPv4 and IPv6.
? `sudo netfilter-persistent save`, then `sudo reboot`
? Look afterwards: `sudo iptables -L -n -v` and `sudo ip6tables -L -n -v`
! sudo netfilter-persistent save
! sudo reboot
! sudo iptables -L INPUT -n
~ cmd /iptables-save$/: This prints the rules, but writes no file. Either `sudo netfilter-persistent save`, or send the output to `/etc/iptables/rules.v4`.
~ if rebooted(web01) && !policyis(web01, INPUT, DROP): After the restart, the rules are gone. Use Reset if you do not want to type them again. Save first, then restart.
~ if rebooted(web01) && reach(guest1, 2001:db8:8::20, 22): The rules for IPv6 did not survive. They belong into `/etc/iptables/rules.v6`. `netfilter-persistent save` writes both files.
