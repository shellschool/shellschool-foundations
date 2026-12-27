# The way out
## line > From the wall to the desk
The cable from the street ends at the modem. The next box is `fw1`: router and firewall in one. It has three cards, and `eth1` is the one for the outside.
? In the Network Lab, choose `Connections`. Then click `modem1`, and after it `fw1`.
? `fw1` has several cards, so a menu asks which one. Take `eth1`.
? A wrong cable? Click it, and press `Delete`
~ if cable(modem1, fw1) && noreach(fw1, 203.0.113.1): They are connected, but at the wrong card. Remove the cable and choose `eth1`.
## modem > From the wall to the desk
A device that works with addresses needs one itself. Does this one?
? Click `modem1`, and look at the panel. Compare it with `fw1`.
? There is no field for an address at all.
? It has **0**. It does not even know that there are packets
~ ans 1: Look at the panel of `modem1` again. Is there really an address?
~ ans 2: It has two sockets, but the question is about IP addresses.
## office > From the wall to the desk
One card of the firewall for a whole room full of people: that is what the switch is for.
? Three cables: `fw1` with `sw1`, `pc1` with `sw1`, `pc2` with `sw1`.
? On `fw1`, choose the card `eth0`. It has the address of the office network.
? Test it on `pc1`: `curl http://www.example/`
~ if reach(pc1, pc2) && noreach(pc1, 198.51.100.10, 80): The two computers can talk, but nobody gets out. Is `sw1` connected with `eth0` of `fw1`?
~ if reach(pc1, 198.51.100.10, 80) && noreach(pc2, 198.51.100.10, 80): `pc1` works. `pc2` still needs its cable.
## table > From the wall to the desk
The switch has listened for some seconds, and it has already learned something.
! ping -c 1 10.20.4.22
! [sw1] enable
! [sw1] show mac address-table
? In the window `sw1`, type `enable` and then `show mac address-table`.
? The column `Mac Address` has numbers such as `5254.0012.3456`, and next to them the port.
? By the **MAC** address
~ ans ip: IP addresses are for routers. What stands in the table of the switch?
~ ans port: That is what it looks up. By what?
## wifi > From the wall to the desk
The laptop is connected with the access point, but the access point is connected with nothing.
? One cable is missing: `ap1` with `sw1`.
? `Connections`, `ap1`, `sw1`. The rest goes through the air.
~ if cable(ap1, sw1) && noreach(nb1, pc1): The cable is there. Give the laptop some seconds.
## hop > From the wall to the desk
The switch does not appear in this list, and the modem does not either. Only those who look at IP addresses count.
! traceroute -n 198.51.100.10
? `traceroute -n 198.51.100.10` in the terminal. Each line is one router.
? The first line is the nearest one, the gateway of `pc1`.
? It is **10.20.4.1**
~ ans 203.0.113.1: This is the second one, at the provider.
~ ans 198.51.100.10: This is the destination, the last line.
# The servers
## servers > Where to put them
The servers get a switch and a network of their own. Customers will only ever talk to `lb01`.
? Five cables, all to `sw2`. On `fw1`, choose `eth2`.
? `fw1` (`eth2`), `app1`, `app2`, `lb01` and `proxy01`, each with `sw2`.
? Test it on `out1`: `curl http://203.0.113.20/`
~ if reach(pc1, proxy01, 3128) && noreach(lb01, app2, 8000): Something is missing at `sw2`. Are `lb01`, `app1` and `app2` all connected?
~ if cable(fw1, sw2) && noreach(pc1, proxy01, 3128): Does the cable from `fw1` begin at `eth2`? And is `proxy01` connected?
## balance > Guards and helpers
For the customer, there is one address. Behind it, somebody shares the work.
! [out1] curl http://203.0.113.20/
! [out1] curl http://203.0.113.20/
! [out1] curl http://203.0.113.20/
? In the window `out1`: `curl http://203.0.113.20/`, four times. The arrow key up brings the command back.
? The first word of the answer is the name of the server.
? There are **2**: `app1` and `app2` take turns
~ ans 1: Fetch the page again, and compare the first word.
~ ans 3: Look at the names again. `lb01` does not answer itself.
## rule > Guards and helpers
The same address, two ports, two results. That is not an accident, it is a rule.
! [out1] nc -zv -w 3 203.0.113.20 22
! [fw1] show rules
? In the window `fw1`, type `show rules`.
? Look for the rule with port 80.
? It is **customers-in**
~ ans office-out: This one is for the office. Which one has port 80?
~ ans proxy-out: This one is for the proxy. Which one has port 80?
## proxy > Guards and helpers
A proxy is asked for a page, so it knows which one. Fetch it, and then look over its shoulder.
! curl -x http://proxy01:3128 http://www.example/anchors
! [proxy01] sudo tail -n 1 /var/log/squid/access.log
? First on `pc1`: `curl -x http://proxy01:3128 http://www.example/anchors`.
? Then in the window `proxy01`: `sudo tail -n 1 /var/log/squid/access.log`. Behind `GET` stands the address.
? It is **http://www.example/anchors**
~ ans 198.51.100.10: This is what the firewall sees as well. What stands behind `GET`?
~ ans www.example: The proxy knows more than the name. Take everything behind `GET`.
# The listener
## mirror > Listening without being heard
Somebody attacks the portal at this moment, every few seconds. `ids01` could tell you. But first it must be able to hear.
! [sw2] enable
! [sw2] show interfaces status
! [sw2] configure terminal
! [sw2] monitor session 1 source interface gi0/1
! [sw2] monitor session 1 destination interface gi0/6
! [sw2] end
? Connect `ids01` with `sw2`. Click a cable to see its port numbers: you need the port of `fw1` and the port of `ids01`.
? On `sw2`: `enable`, `configure terminal`, then `monitor session 1 source interface gi0/X` with the port of `fw1`.
? `monitor session 1 destination interface gi0/Y` with the port of `ids01`. Then wait up to 20 seconds
~ if cable(ids01, sw2) && !idslogLike(ids01, /path traversal/): `ids01` has its cable, and still no alarm. Is the source the port of `fw1`, and the destination the port of `ids01`? Give it some seconds.
## who > Listening without being heard
The first alarm of your life. It has a time, a rule, a priority, and two addresses.
! [ids01] sudo tail -n 1 /var/log/suricata/fast.log
? In the window `ids01`: `sudo tail -n 1 /var/log/suricata/fast.log`.
? The address in front of the arrow is the source.
? It is **203.0.113.134**
~ ans 203.0.113.20: This is `lb01`, the destination.
~ ans 203.0.113.130: This is `out1`, a customer. Look at the source in the alarm.
## stop > Listening without being heard
The IDS sees a copy. When it cries, the packet is already there. All packets from outside pass exactly one box.
! [fw1] show rules
! [fw1] rule insert 1 deny any from 203.0.113.134 to any
? The firewall. Its rules are read from top to bottom, so the new one must stand above `customers-in`.
? `rule insert 1 ...` writes a rule at the first place. `rule add` would put it at the end.
? `rule insert 1 deny any from 203.0.113.134 to any`
~ if reach(bad1, 203.0.113.20, 80) && typed(/rule add deny/): The rule stands at the end, and `customers-in` has already let him in. Remove it with `rule delete 4`, and use `rule insert 1`.
~ if noreach(out1, 203.0.113.20, 80): Now all customers are locked out. The rule should name only `203.0.113.134`.
