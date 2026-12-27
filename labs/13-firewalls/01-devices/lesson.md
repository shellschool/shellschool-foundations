# The devices of a network

## What you'll learn
- The devices between a computer and the internet, and what each one does
- To cable a small office
- What each device can see, and what it cannot
- Which device to choose for a task

## From the wall to the desk
| Device | Job | Decides by |
|---|---|---|
| **Modem** | translates the signals of the provider's line into those of a network cable, and back | nothing |
| **Router** | connects different networks and finds the way | IP address |
| **Switch** | connects the devices of one network | MAC address |
| **Access point** | does the same without cables: Wi-Fi | MAC address |

At home, all of them are in one small box from the provider. In a company, they are separate. The access point belongs to the ceiling, the switch into the cabinet, and each can be replaced alone.

A switch learns. It looks at the sender of each frame and remembers at which port he is. The next frame for him goes only to this port. So the neighbours do not hear it.

A router separates. A frame ends at the router. It takes the packet out, looks into its table and sends it on in a new frame. `traceroute` shows every router on the way.

## Guards and helpers
| Device | Job | Sees |
|---|---|---|
| **Firewall** | lets packets pass or not, by rules | addresses, ports, connections. Newer ones: programs and people, too |
| **Proxy** | fetches pages in the name of the people in the office | the whole address of a page (with http), and who wanted it |
| **Load balancer** | shares visitors among several servers | each request, and which server is healthy |
| **IDS**, intrusion detection system | compares traffic with known attacks, and reports | everything that you show it |
| **IPS**, intrusion prevention system | the same, but it stands in the way and can stop | everything that passes it |

Firewall and router are often one device, as here in `fw1`: whoever connects the networks is in the best place to guard them. All of these are programs. They run in a box with a logo on it, or on an ordinary server.

Each device in this table has a lab of its own in this module.

## Where to put them
```
internet --- modem --- firewall --- switch --- computers, access point
                          |
                          +-------- switch --- servers, load balancer, proxy
```

- The **firewall** stands where networks meet. What does not pass it, it cannot stop. Two computers at the same switch talk without it.
- The servers for customers get a network of **their own**. If one of them is broken into, the office is still behind the firewall.
- The **load balancer** is the only server that customers reach.

## Listening without being heard
An IDS at a normal port of a switch is bored: the switch sends it only what is meant for it. It needs a **mirror port**, also called SPAN: the switch copies the frames of one port to another one.

```
sw2> enable
sw2# configure terminal
sw2(config)# monitor session 1 source interface gi0/1
sw2(config)# monitor session 1 destination interface gi0/6
```

Which port belongs to whom? `show interfaces status` says which are connected, and the Network Lab shows the numbers at the cables, when you click them. `show mac address-table` shows which address is where.

An IDS sees a **copy**. When it cries, the packet has already arrived. To stop somebody, you need a device that the packets must pass.

## Which one for which task?
| "We want ..." | Device |
|---|---|
| "... twenty more desks" | switch |
| "... Wi-Fi in the canteen" | access point |
| "... to connect a second building with its own network" | router |
| "... nobody from outside at our database" | firewall |
| "... to know which pages are visited, and to block some" | proxy, or a next-generation firewall |
| "... no break when a web server fails" | load balancer |
| "... to know when somebody tries an attack" | IDS |

## Walkthrough
1. Network Lab, `Connections`, click `modem1`, then `fw1`, and choose `eth1`.
2. A modem has no IP address: 0.
3. `fw1` (`eth0`) with `sw1`, `pc1` with `sw1`, `pc2` with `sw1`.
4. `show mac address-table`: MAC addresses.
5. `ap1` with `sw1`.
6. `traceroute -n 198.51.100.10`: `10.20.4.1`.
7. `fw1` (`eth2`) with `sw2`, then `app1`, `app2`, `lb01`, `proxy01` with `sw2`.
8. `curl http://203.0.113.20/`: `app1` and `app2` take turns.
9. `show rules` on `fw1`: `customers-in`.
10. `sudo tail -n 1 /var/log/squid/access.log` on `proxy01`: `http://www.example/anchors`.
11. `ids01` with `sw2`, then the two `monitor session` commands with the right ports.
12. The alarm names `203.0.113.134`.
13. On `fw1`: `rule insert 1 deny any from 203.0.113.134 to any`.

## Further reading
- [NIST SP 800-41: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST SP 800-94: Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final)
- [RFC 1812: Requirements for IP Version 4 Routers](https://www.rfc-editor.org/rfc/rfc1812)
