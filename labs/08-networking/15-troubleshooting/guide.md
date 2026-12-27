# Overview
## overview > A method instead of luck
Do not run to the first person who shouts. Read all tickets, and find out what works and what does not. A pattern often shows up by itself. The list at the end of the file says how it should be.
? `cat ~/tickets.txt`. Then `ping -c 1 pc2`, and the same with the other three.
? Faster, in one line: `for h in pc2 pc3 prn1 web01; do ping -c 1 -W 1 $h; done`
? pc3 and web01 answer, pc2 and prn1 do not. So **2**.
! cat ~/tickets.txt
! for h in pc2 pc3 prn1 web01; do ping -c 1 -W 1 $h; done
~ ans 4: Look closely: "1 received" or "0 received"?
~ ans 3: Look at the line "packets transmitted" for each. 0 received means no answer.
# Ticket 1: no network at all
## link > From the cable to the program
"No network at all" sounds like the lowest layer. So begin at the bottom: does the network card have a signal? On Windows, `ipconfig` says so in the first line.
? Open the window of `pc2`, and type `ipconfig`.
? The line begins with "Media State".
? **Media disconnected**: the card has no signal.
! [pc2] ipconfig
## porton > A port of the switch
A cable has two ends. At the other end is the switch. It knows if a port has no signal, or if somebody has switched it off. These are two different faults with the same symptom.
? On sw1: `show interfaces status`. Compare Gi0/2 with the others.
? `disabled` means that the port was switched off with `shutdown`.
? `enable`, `configure terminal`, `interface Gi0/2`, `no shutdown`
! [sw1] show interfaces status
! [sw1] enable
! [sw1] configure terminal
! [sw1] interface Gi0/2
! [sw1] no shutdown
~ if port(sw1, 7, on) && !port(sw1, 2, on) && ios-conf: Is it the right interface? Marcus is on Gi0/2.
# Ticket 2: the printer
## vlanseen > A port of the switch
The printer has power and a link, and its address is right. But nobody reaches it. Then it is often in the wrong virtual network. The table that you already know has a column for that.
? `show interfaces status`, or `show vlan brief`. In the configuration mode, put `do` in front.
? Look at the line of Gi0/4.
? Gi0/4 is in VLAN **20**, together with the cameras.
! [sw1] do show interfaces status
~ ans 10: That is where it should be. What does the switch say about Gi0/4?
~ ans 4: That is the number of the port. Look at the column Vlan.
## printer > A port of the switch
During the night, somebody has put the plug into another port, or typed a wrong number. The office is VLAN 10. When you have changed it, test it from your computer. A repair without a test is only a hope.
? On sw1: `interface Gi0/4`
? The command is the one from the lab about VLANs: `switchport access vlan`
? `switchport access vlan 10`, then in the Terminal `ping -c 1 prn1`
! [sw1] interface Gi0/4
! [sw1] switchport access vlan 10
! ping -c 1 prn1
~ if vlan(sw1, 4, 10) && !pinged(pc1, prn1): The port is right now. Test it: `ping -c 1 prn1`.
~ if vlan(sw1, 2, 20): You have changed Gi0/2, that is Marcus. Set it back to 10.
# Ticket 3: only some things work
## mask > An address on Linux
Priya reaches the server at .20, but not the printer at .50. If only some neighbours answer, it is worth looking at the mask. It decides who is a neighbour at all.
? In the window of `pc3`, type `ip a`.
? The number behind the slash after `inet`, at eth0.
? It says 10.20.4.23/**28**. So the network ends at 10.20.4.31.
! [pc3] ip a
~ ans 24: That is how it should be. Look at the line with `inet` at eth0 of pc3.
~ ans 8: That is the loopback address 127.0.0.1. Look at eth0.
## address > An address on Linux
You cannot change the mask of an address. You remove the wrong address and add the right one. Priya sits in front of the computer, so you may do it. Over a remote connection you would lock yourself out.
? First `sudo ip addr del` with the old address and /28, and `dev eth0`.
? Then the same with `add` and /24.
? `sudo ip addr del 10.20.4.23/28 dev eth0`, `sudo ip addr add 10.20.4.23/24 dev eth0`
! [pc3] sudo ip addr del 10.20.4.23/28 dev eth0
! [pc3] sudo ip addr add 10.20.4.23/24 dev eth0
~ if addr(pc3, 10.20.4.23/24) && addr(pc3, 10.20.4.23/28): Now it has both. Remove the old one: `sudo ip addr del 10.20.4.23/28 dev eth0`.
~ if addr(pc1, 10.20.4.23/24): That was your own computer! Remove the address there, and work in the window of pc3.
## gateway > An address on Linux
The printer works, the internet does not. Look at the routes: with the old address, the default route has gone, too. And it was wrong before, because the real gateway did not fit into the small network.
? `ip r` on pc3 shows that there is no line with `default`.
? The gateway is 10.20.4.1. The command begins with `sudo ip route`.
? `sudo ip route replace default via 10.20.4.1`, then `ping -c 1 198.51.100.10`
! [pc3] ip r
! [pc3] sudo ip route replace default via 10.20.4.1
! [pc3] ping -c 1 198.51.100.10
~ if gw(pc3, 10.20.4.1) && !pinged(pc3, 198.51.100.10): The route is right. Now test it from pc3: `ping -c 1 198.51.100.10`.
# Ticket 4: pages do not open
## names > The DNS server
The number works, the name does not. So the cable, the address and the way are fine, and you can forget about them. Only the last step is left: who turns names into numbers for you?
? First try both pings, to see it yourself.
? `resolvectl status` shows the DNS server of your card.
? DNS Servers: **10.20.4.3**. That one was thrown away last night.
! ping -c 1 198.51.100.10
! ping -c 1 www.example
! resolvectl status
~ ans 127.0.0.53: That is only the helper on your own computer. Which server does the helper ask? `resolvectl status`
~ ans 10.20.4.2: That is the new one, where it should ask. Which one is set at the moment?
## dns > The DNS server
Before you change it, you can check whether the new server works: `dig @10.20.4.2 www.example +short`. Then write it into the profile of your connection, and switch the connection on again.
? The program is `nmcli`, and the setting is called `ipv4.dns`.
? `sudo nmcli con mod "Wired connection 1" ipv4.dns 10.20.4.2`
? After that `sudo nmcli con up "Wired connection 1"`, and `curl http://www.example/`
! dig @10.20.4.2 www.example +short
! sudo nmcli con mod "Wired connection 1" ipv4.dns 10.20.4.2
! sudo nmcli con up "Wired connection 1"
! curl http://www.example/
~ if dnsis(pc1, 10.20.4.2): The server is right now. Try it: `curl http://www.example/`
~ cmd /^sudo nmcli con mod/: The profile is changed. It counts only after `sudo nmcli con up "Wired connection 1"`.
# Ticket 5: the intranet
## refused > Read the message
The server answers ping, so everything up to layer 3 is fine. Now one step higher: is somebody waiting on port 80? The exact words of the answer decide where you have to look.
? `nc -zv web01 80`
? Read the end of the line, after "failed:".
? **Connection refused**. The host itself says no.
! nc -zv web01 80
~ ans timed out: A timeout would mean that nobody answers at all. Read the end of the line again.
## service > A service
If a program is not running, look at it before you start it. It could have been stopped on purpose, or it could fall over again. Here somebody has stopped it last night, and forgotten it.
? In the window of `web01`: `systemctl status nginx`
? It is `inactive (dead)`. The last lines say that it was stopped, and not that it crashed.
? `sudo systemctl start nginx`. The password is `shellschool`.
! [web01] systemctl status nginx
! [web01] sudo systemctl start nginx
~ cmd /^systemctl start/: Only the administrator may start services. Put `sudo` in front.
# Ticket 6: far away
## where > When it is not your fault
Now everything in the house works. So where does the way to the customer end? `traceroute` tells you which part of the way is fine. With `-m 5` it gives up after five steps.
? `traceroute -n -m 5 partner.example`
? Look for the last line that has an address, and not only stars.
? **203.0.113.1**, the router of the provider. Everything behind it is not yours to repair. Send them your traceroute.
! traceroute -n -m 5 partner.example
~ ans 10.20.4.1: That is your own router. One line further, there is another answer.
~ ans 198.51.100.44: That is the target. It does not answer. Who is the last one that does?
