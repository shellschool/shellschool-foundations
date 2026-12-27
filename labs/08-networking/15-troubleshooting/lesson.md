# Finding network faults

## What you'll learn
- A method that works for every fault
- Which question belongs to which layer
- What each error message really says
- How to repair ports, VLANs, addresses, gateways, names and services
- When the fault is not yours

## A method instead of luck
People who are good at finding faults do not know everything. They go in small steps, and each step rules something out.

1. **Understand the problem.** What exactly do you see? Since when? Who else has it? What was changed?
2. **Compare.** What works, what does not? One person or everybody? One page or all?
3. **Guess one cause**, and think of a test that proves or disproves it.
4. **Test.** Look first, change later.
5. **Change one thing.** Did it help? If not, take it back.
6. **Check** that everything works, and not only the one thing.
7. **Write down** what it was. The next person will thank you, and it is often you.

The question "what was changed?" solves more than half of all cases.

## From the cable to the program
The layers from the lab about packets are a good order. Each layer needs the ones below. If there is no link, you do not have to think about DNS.

| Layer | Question | Command | When it is broken |
|---|---|---|---|
| 1 Physical | Is there a link? | `ip link`, `ethtool eth0`, on Windows `ipconfig` | `NO-CARRIER`, Media disconnected |
| 2 Data link | Right VLAN? Do I see my neighbour? | `ip neigh`, on the switch `show vlan brief` | `FAILED`, Destination Host Unreachable from my own address |
| 3 Network, mine | Address, mask, gateway? | `ip a`, `ip r` | Some neighbours answer, others do not |
| 3 Network, the way | Do I reach the gateway, and the world? | `ping`, `traceroute` | Network is unreachable, or stars |
| 4 Transport | Is the port open? | `nc -zv host 80` | Connection refused, or a timeout |
| 7 Names | Is the name turned into an address? | `dig`, `resolvectl status` | Temporary failure in name resolution |
| 7 Program | Does the service answer sensibly? | `curl`, logs | An error page |

You can also begin **in the middle**, with a ping. If it works, layers 1 to 3 are fine, and you go up. If not, you go down. That is often faster.

### Five pings
This order finds most faults within a minute:

```
ping -c 1 127.0.0.1           my own software
ping -c 1 10.20.4.21          my own address
ping -c 1 10.20.4.1           the gateway: cable, VLAN, address, mask
ping -c 1 198.51.100.10       the internet, without names
ping -c 1 www.example         the internet, with names
```

The first one that fails shows where to look. Remember that some hosts ignore pings. So test your tool on something that surely works.

## Read the message
| Message | Meaning |
|---|---|
| `Network is unreachable` | No route. Usually the default gateway is missing |
| `Destination Host Unreachable` from your own address | The neighbour does not answer ARP: off, wrong VLAN, wrong address |
| 100% packet loss, without a message | Lost on the way there or back, or a firewall |
| `Temporary failure in name resolution` | The DNS server does not answer |
| `Name or service not known` | The DNS server says that this name does not exist |
| `Connection refused` | The host is there, no program waits on the port |
| `Connection timed out` | Nobody answers: a firewall drops it, or the host is gone |

**Refused** is good news. The whole way works, and somebody was polite enough to say no.

## Repairs
### A port of the switch
`show interfaces status` shows every port on one line.

| Status | Means | What to do |
|---|---|---|
| `connected` | All is well | |
| `notconnect` | No signal: cable, plug, or the device is off | Check the cable |
| `disabled` | An administrator switched the port off | `interface Gi0/2`, `no shutdown` |
| `err-disabled` | The switch did it for protection | Find out why first, then `shutdown` and `no shutdown` |

In the column Vlan you see at once if a port is in the wrong network. The device then has a link and the right address, and nobody answers. `switchport access vlan 10` repairs it.

### An address on Linux
```
sudo ip addr del 10.20.4.23/28 dev eth0
sudo ip addr add 10.20.4.23/24 dev eth0
sudo ip route replace default via 10.20.4.1
```

When you remove the last address of a card, the routes over it disappear, too. So look at `ip r` afterwards. What you set with `ip` lasts only until the restart. For good, use `nmcli` or the settings of the system.

A **wrong mask** is nasty, because some things work. With 10.20.4.23/28, the computer believes that its network ends at 10.20.4.31. Everything above and below, such as the printer at .50 and the gateway at .1, seems far away.

### The DNS server
On modern Linux systems, `/etc/resolv.conf` often says only 127.0.0.53. That is a small service on your own computer, which asks the real server. `resolvectl status` shows which one that is.

```
sudo nmcli con mod "Wired connection 1" ipv4.dns 10.20.4.2
sudo nmcli con up "Wired connection 1"
```

To test a server without changing anything: `dig @10.20.4.2 www.example +short`. If this works, and `dig www.example` does not, you know enough.

### A service
```
systemctl status nginx        is it running?
sudo systemctl start nginx    start it
ss -tln                       which ports are open?
```

## When it is not your fault
`traceroute` shows how far you get. If the way ends behind the router of your provider, you cannot repair it. But you can save the other side time, with a good message:

- What does not work, and since when, with the time zone
- From where to where: both addresses
- What you have tested, with the output of `traceroute`
- What does work

Stars alone prove nothing: many routers do not answer. What counts is where the last answer comes from, and whether the target is reached in the end.

## Faults and attacks
A fault can be an attack, and an attack can look like a fault. Think of it when several of these come together: a port that somebody has switched on, a new MAC address for the gateway, an unknown DNS server in the settings, a service that stops without a reason, or traffic at strange times. Then do not repair at once. Write down and save what you see, and talk to the people who are responsible for incidents. A restart can destroy evidence.

## Walkthrough
1. `cat ~/tickets.txt`, then ping all four: pc3 and web01 answer, so 2
2. On pc2: `ipconfig`: Media disconnected
3. On sw1: `show interfaces status`: disabled. `enable`, `configure terminal`, `interface Gi0/2`, `no shutdown`
4. In the same table, Gi0/4 has VLAN 20
5. `interface Gi0/4`, `switchport access vlan 10`, then `ping -c 1 prn1`
6. On pc3: `ip a`: 10.20.4.23/28
7. `sudo ip addr del 10.20.4.23/28 dev eth0`, `sudo ip addr add 10.20.4.23/24 dev eth0`
8. `sudo ip route replace default via 10.20.4.1`, `ping -c 1 198.51.100.10`
9. `resolvectl status`: 10.20.4.3
10. `sudo nmcli con mod "Wired connection 1" ipv4.dns 10.20.4.2`, `sudo nmcli con up "Wired connection 1"`, `curl http://www.example/`
11. `nc -zv web01 80`: Connection refused
12. On web01: `sudo systemctl start nginx`
13. `traceroute -n -m 5 partner.example`: the last answer comes from 203.0.113.1

## Further reading
- [RFC 1470, Network Management Tool Catalog](https://www.rfc-editor.org/rfc/rfc1470)
- [RFC 2151, A Primer On Internet and TCP/IP Tools and Utilities](https://www.rfc-editor.org/rfc/rfc2151)
- [ip(8) manual page](https://man7.org/linux/man-pages/man8/ip.8.html)
