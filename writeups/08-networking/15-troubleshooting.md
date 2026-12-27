# Finding network faults

Six tickets on one morning, each with a fault on another layer. Learn to go from the cable to the program, step by step, and never to guess.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/15-troubleshooting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Overview

### 1. Read `~/tickets.txt`, then get an overview. Ping `pc2`, `pc3`, `prn1` and `web01` once each. How many answer?

Do not run to the first person who shouts. Read all tickets, and find out what works and what does not. A pattern often shows up by itself. The list at the end of the file says how it should be.

- `cat ~/tickets.txt`. Then `ping -c 1 pc2`, and the same with the other three.
- Faster, in one line: `for h in pc2 pc3 prn1 web01; do ping -c 1 -W 1 $h; done`

**Answer:** `2`

## Ticket 1: no network at all

### 2. Ticket 1: type `ipconfig` on `pc2`. What does it say at Media State?

"No network at all" sounds like the lowest layer. So begin at the bottom: does the network card have a signal? On Windows, `ipconfig` says so in the first line.

- Open the window of `pc2`, and type `ipconfig`.
- The line begins with "Media State".

**Answer:** `media disconnected`

### 3. The cable is fine. Look at port Gi0/2 of `sw1`, and repair it

A cable has two ends. At the other end is the switch. It knows if a port has no signal, or if somebody has switched it off. These are two different faults with the same symptom.

```
[sw1] show interfaces status
[sw1] enable
[sw1] configure terminal
[sw1] interface Gi0/2
[sw1] no shutdown
```

## Ticket 2: the printer

### 4. Ticket 2: the link of the printer works. In which VLAN is its port Gi0/4?

The printer has power and a link, and its address is right. But nobody reaches it. Then it is often in the wrong virtual network. The table that you already know has a column for that.

- `show interfaces status`, or `show vlan brief`. In the configuration mode, put `do` in front.
- Look at the line of Gi0/4.

**Answer:** `20`

### 5. Put the printer back into the right VLAN, and ping it from `pc1`

During the night, somebody has put the plug into another port, or typed a wrong number. The office is VLAN 10. When you have changed it, test it from your computer. A repair without a test is only a hope.

```
[sw1] interface Gi0/4
[sw1] switchport access vlan 10
ping -c 1 prn1
```

## Ticket 3: only some things work

### 6. Ticket 3: look at the address of `pc3`. Which prefix length does it have, instead of /24?

Paige reaches the server at .20, but not the printer at .50. If only some neighbours answer, it is worth looking at the mask. It decides who is a neighbour at all.

- In the window of `pc3`, type `ip a`.
- The number behind the slash after `inet`, at eth0.

**Answer:** `28`

### 7. Give `pc3` the right mask, so that it reaches the printer

You cannot change the mask of an address. You remove the wrong address and add the right one. Paige sits in front of the computer, so you may do it. Over a remote connection you would lock yourself out.

```
[pc3] sudo ip addr del 10.20.4.23/28 dev eth0
[pc3] sudo ip addr add 10.20.4.23/24 dev eth0
```

### 8. Now the way out for `pc3`: set the right gateway, and ping `198.51.100.10`

The printer works, the internet does not. Look at the routes: with the old address, the default route has gone, too. And it was wrong before, because the real gateway did not fit into the small network.

```
[pc3] ip r
[pc3] sudo ip route replace default via 10.20.4.1
[pc3] ping -c 1 198.51.100.10
```

## Ticket 4: pages do not open

### 9. Ticket 4: on `pc1`, `ping 198.51.100.10` works, and `ping www.example` does not. Which DNS server does `pc1` ask?

The number works, the name does not. So the cable, the address and the way are fine, and you can forget about them. Only the last step is left: who turns names into numbers for you?

- First try both pings, to see it yourself.
- `resolvectl status` shows the DNS server of your card.

**Answer:** `10.20.4.3`

### 10. Set the right DNS server on `pc1`, and open `http://www.example/` with curl

Before you change it, you can check whether the new server works: `dig @10.20.4.2 www.example +short`. Then write it into the profile of your connection, and switch the connection on again.

```
dig @10.20.4.2 www.example +short
sudo nmcli con mod "Wired connection 1" ipv4.dns 10.20.4.2
sudo nmcli con up "Wired connection 1"
curl http://www.example/
```

## Ticket 5: the intranet

### 11. Ticket 5: `web01` answers ping. Now knock at port 80 with `nc -zv web01 80`. Which two words are at the end?

The server answers ping, so everything up to layer 3 is fine. Now one step higher: is somebody waiting on port 80? The exact words of the answer decide where you have to look.

- `nc -zv web01 80`
- Read the end of the line, after "failed:".

**Answer:** `connection refused`

### 12. Refused means: the host is alive, the program is not. Start the web server on `web01`

If a program is not running, look at it before you start it. It could have been stopped on purpose, or it could fall over again. Here somebody has stopped it last night, and forgotten it.

```
[web01] systemctl status nginx
[web01] sudo systemctl start nginx
```

## Ticket 6: far away

### 13. Ticket 6: follow the way to `partner.example`. Which is the last address that answers?

Now everything in the house works. So where does the way to the customer end? `traceroute` tells you which part of the way is fine. With `-m 5` it gives up after five steps.

- `traceroute -n -m 5 partner.example`
- Look for the last line that has an address, and not only stars.

**Answer:** `203.0.113.1`
