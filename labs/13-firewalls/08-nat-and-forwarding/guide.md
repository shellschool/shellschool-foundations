# Out
## lost > Three ways to translate
The packet does leave the building, but with a source address that nobody outside can answer. The provider throws it away. Always look at the place where a packet leaves the last device that belongs to you.
? Start `tcpdump` in the terminal first. Then `curl` in the window `pc1`.
? In each line stands `IP source > destination`. The last number of each address is the port.
? The source is **10.20.4.21**, the private address of pc1. So nothing has been translated
! [pc1] curl -m 3 http://www.example/
~ ans 198.51.100.10: That is where the packet goes. The source stands on the left of the `>`.
~ ans 203.0.113.2: So it should be, but it is not yet. Look at the address on the left of the `>`.
## masq > Three ways to translate
The source is changed at the very end of the way, so the chain is POSTROUTING. `-o eth1` limits the rule to what really goes out to the internet.
? The table is `nat`, the chain `POSTROUTING`, the target `MASQUERADE`.
? You need `-s 10.20.4.0/24` and `-o eth1`.
? `sudo iptables -t nat -A POSTROUTING -s 10.20.4.0/24 -o eth1 -j MASQUERADE`, then on `pc1`: `curl http://www.example/`
! sudo iptables -t nat -A POSTROUTING -s 10.20.4.0/24 -o eth1 -j MASQUERADE
! [pc1] curl http://www.example/
~ if reach(pc1, 198.51.100.10, 80): The rule works. Now use it: `curl http://www.example/` on `pc1`.
~ cmd /-i eth1 .*MASQUERADE/: In POSTROUTING, only the outgoing card is known: `-o eth1`.
~ cmd /iptables -A POSTROUTING/: This chain belongs to the table `nat`. Add `-t nat`.
## half > One entry, two halves
Read the entry as two sentences. "10.20.4.21 asks 198.51.100.10." And: "198.51.100.10 will answer to ...". The firewall has put its own address into the second one.
? `sudo conntrack -L -p tcp`, soon after the `curl`. If the entry is gone, repeat it.
? The line has two parts with `src=` and `dst=`. Take the second `dst=`.
? The answer goes to **203.0.113.2**, the address of `eth1`
! sudo conntrack -L -p tcp
~ ans 10.20.4.21: That is the one who asked. The answer goes to the address that the server has seen.
~ ans 198.51.100.10: That is the server itself. To whom does it answer?
## neighbour > NAT is not a firewall
This is the experiment that ends the fairy tale. The neighbour needs no hacking tool. He tells his own computer where the way to your private network leads, and your firewall passes everything on politely.
? In the window `nb1`, the command is `ip route add NETWORK via ROUTER`, with `sudo`.
? `sudo ip route add 10.20.8.0/24 via 203.0.113.2`
? Then `curl http://10.20.8.20/`, also on `nb1`
! [nb1] sudo ip route add 10.20.8.0/24 via 203.0.113.2
! [nb1] curl http://10.20.8.20/
~ cmd /curl .*203\.0\.113\.2/: On the firewall itself there is no web page. Ask the server directly: `10.20.8.20`.
~ if route(nb1, 10.20.8.0/24): The route is there. Now fetch the page: `curl http://10.20.8.20/`
# Closed
## filter > NAT is not a firewall
The filter decides who may begin. Office and servers may, in all directions. From outside, only answers come in. The nat rules stay as they are.
? First the rules, then the policy. Three rules: known connections, `-i eth0`, and `-i eth2`.
? `sudo iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`, `sudo iptables -A FORWARD -i eth0 -j ACCEPT`, `sudo iptables -A FORWARD -i eth2 -j ACCEPT`
? At the end: `sudo iptables -P FORWARD DROP`
! sudo iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
! sudo iptables -A FORWARD -i eth0 -j ACCEPT
! sudo iptables -A FORWARD -i eth2 -j ACCEPT
! sudo iptables -P FORWARD DROP
~ if policyis(fw1, INPUT, DROP): INPUT protects the firewall itself. What passes through meets FORWARD.
~ if policyis(fw1, FORWARD, DROP) && noreach(pc1, 198.51.100.10, 80): The office does not get out any more. It needs `-i eth0 -j ACCEPT`, and a rule for the answers.
~ if fwLike(fw1, /-A FORWARD -i eth1 -j ACCEPT/): `eth1` is the outside. This rule lets everybody in.
~ if policyis(fw1, FORWARD, DROP) && reach(nb1, web01, 80): The policy is DROP, but a rule still lets the neighbour in. `sudo iptables -L FORWARD -n -v`
# In
## dnat > Three ways to translate
The destination must be changed before Linux decides where the packet goes, so the chain is PREROUTING. The page will not come yet. Watch the counter of your rule: it has worked.
? The target is `DNAT --to-destination 10.20.8.20:80`.
? The match: `-i eth1 -p tcp --dport 8080`
? `sudo iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80`, then on `out1`: `curl -m 3 http://203.0.113.2:8080/`
! sudo iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80
! [out1] curl -m 3 http://203.0.113.2:8080/
~ if fwLike(fw1, /--dport 8080 .*DNAT --to-destination 10\.20\.8\.20\n/): Without a port at the end, the packet stays at port 8080, and web01 does not listen there. Write `10.20.8.20:80`.
~ if fwLike(fw1, /--dport 8080 .*DNAT --to-destination 10\.20\.8\.20:80/): The rule is there. Now knock from outside: on `out1`, `curl -m 3 http://203.0.113.2:8080/`
~ if fwLike(fw1, /--dport 80 .*DNAT/): Customers use port 8080. That is the port in `--dport`.
## allow > The way through the firewall
When the packet reaches the filter, the translation is already done. The filter sees the inside address and the inside port. This one sentence saves hours.
? The chain is FORWARD. The packet comes in through `eth1`.
? The destination is `10.20.8.20`, and the port is 80, not 8080.
? `sudo iptables -A FORWARD -i eth1 -d 10.20.8.20 -p tcp --dport 80 -j ACCEPT`
! sudo iptables -A FORWARD -i eth1 -d 10.20.8.20 -p tcp --dport 80 -j ACCEPT
! [out1] curl http://203.0.113.2:8080/
~ if fwLike(fw1, /-A FORWARD .*--dport 8080 .*ACCEPT/): In FORWARD, the packet already has the new port. The rule must name port 80.
~ if fwLike(fw1, /-A FORWARD .*-d 203\.0\.113\.2/): In FORWARD, the packet already has the new address: `10.20.8.20`.
~ if fwLike(fw1, /-A INPUT .*dport (80|8080)/): INPUT is for packets to the firewall itself. This one is passed on to web01.
## who > The way through the firewall
DNAT changes only the destination. The server sees who is really asking. If all visitors had the same address in the log, nobody could ever block an attacker.
? On `out1`: `curl http://203.0.113.2:8080/`
? The page itself says it: `You come from ...`
? The server sees **203.0.113.130**, the laptop of Paige
! [out1] curl http://203.0.113.2:8080/
~ ans 203.0.113.2: That would be so if the source had been translated as well. Read the page once more.
~ ans 10.20.8.1: That would be so if the source had been translated as well. Read the page once more.
# In by the outside
## inside > Hairpin NAT
A link in a mail contains the public address. Then it should work everywhere, also at the desk. The packets of pc1 come in through `eth0`, so your rule with `-i eth1` does not see them.
? Delete the old rule, and add one with `-d 203.0.113.2` instead of `-i eth1`.
? `sudo iptables -t nat -D PREROUTING 1`
? `sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80`
! sudo iptables -t nat -D PREROUTING 1
! sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80
! [pc1] curl http://203.0.113.2:8080/
~ if reach(pc1, 203.0.113.2, 8080) && fwLike(fw1, /-A PREROUTING -i eth1 .*8080/): It works. Now remove the old rule with `-i eth1`, nobody needs it any more.
~ if fwLike(fw1, /-A PREROUTING -p tcp -m tcp --dport 8080/): Without `-d`, this rule catches **every** connection to port 8080, also those to other servers in the world. Add `-d 203.0.113.2`.
## hairpin > Hairpin NAT
app01 asks the firewall, but the answer comes from its neighbour web01. It does not know that they belong together. If the firewall also puts its own address in as the source, web01 answers to the firewall, and everything fits.
? The rule belongs to POSTROUTING, and it must fit only this case: from the servers, to web01, port 80.
? At this point the destination is already `10.20.8.20`, port 80.
? `sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -d 10.20.8.20 -p tcp --dport 80 -j MASQUERADE`
! sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -d 10.20.8.20 -p tcp --dport 80 -j MASQUERADE
! [app01] curl http://203.0.113.2:8080/
~ cmd /POSTROUTING .*--dport 8080/: In POSTROUTING, the port has long been changed to 80.
~ cmd /POSTROUTING .*-d 203\.0\.113\.2/: In POSTROUTING, the destination has long been changed to `10.20.8.20`.
~ if fwLike(fw1, /-A POSTROUTING -j MASQUERADE/): This translates everything, also the visitors from outside. Then web01 sees only the address of the firewall. Write it more narrowly.
## admin > The way through the firewall
Two rules again: one translates, one allows. The limit to Paige's address belongs into the filter. It could stand in the nat rule as well, but the filter is where everybody looks.
? The first one is like the rule for 8080, with 2222 and `10.20.8.20:22`.
? The second one stands in FORWARD: `-i eth1 -s 203.0.113.130 -d 10.20.8.20 -p tcp --dport 22`
? `sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 2222 -j DNAT --to-destination 10.20.8.20:22` and `sudo iptables -A FORWARD -i eth1 -s 203.0.113.130 -d 10.20.8.20 -p tcp --dport 22 -j ACCEPT`
! sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 2222 -j DNAT --to-destination 10.20.8.20:22
! sudo iptables -A FORWARD -i eth1 -s 203.0.113.130 -d 10.20.8.20 -p tcp --dport 22 -j ACCEPT
! [out1] nc -zv 203.0.113.2 2222
~ if reach(nb1, 203.0.113.2, 2222): The neighbour gets in as well. The filter rule needs `-s 203.0.113.130`.
~ if fwLike(fw1, /-A FORWARD .*--dport 2222/): In FORWARD, the port is already 22.
~ if fwLike(fw1, /--dport 2222 .*DNAT/) && noreach(out1, 203.0.113.2, 2222): The translation is there. Now the filter must allow it: port 22 on `10.20.8.20`, from `203.0.113.130`.
## snat > Three ways to translate
Some partners allow only certain addresses. If the servers have one of their own, a virus in the office does not spoil its reputation. `MASQUERADE` always takes the first address of the card, so here you name the other one.
? POSTROUTING again, with `-s 10.20.8.0/24 -o eth1`.
? The target is `SNAT --to-source 203.0.113.3`.
? `sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -o eth1 -j SNAT --to-source 203.0.113.3`, then on `app01`: `curl http://www.example/`
! sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -o eth1 -j SNAT --to-source 203.0.113.3
! [app01] curl http://www.example/
~ if fwLike(fw1, /SNAT --to-source 203\.0\.113\.3/) && reach(app01, 198.51.100.10, 80): The rule is there. Now go out once: `curl http://www.example/` on `app01`.
~ if ctLike(fw1, /src=10\.20\.8\.40 dst=198\.51\.100\.10 .*dst=203\.0\.113\.2 /): app01 went out with the first address. Another rule was faster, or you wrote MASQUERADE. Look at the order: `sudo iptables -t nat -L POSTROUTING -n -v`
## save > The way through the firewall
Both tables must survive, `filter` and `nat`. If only one of them came back, you would either have no internet, or no protection.
? The command is the one from lab 3.
? `sudo netfilter-persistent save`
! sudo netfilter-persistent save
~ if exists(/etc/iptables/rules.v4) && noafterboot(fw1, out1, 203.0.113.2, 8080): The file exists, but something is missing in it. Look at `/etc/iptables/rules.v4`: do both parts stand there, `*filter` and `*nat`?
