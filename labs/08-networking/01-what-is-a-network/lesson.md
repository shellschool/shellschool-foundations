# What is a network?

## What you'll learn
- What a network is made of, and what each part does
- How a message travels as packets, from device to device
- The difference between LAN, WAN and internet
- What clients and servers are
- How to test a connection with one command

## The parts of a network
A **network** is two or more devices that can send each other data. That is all. A home with one phone and one router is a network, and so is a bank with 50,000 computers.

| Part | What it does | In this lab |
|---|---|---|
| **Host** or end device | Sends and receives data: computer, phone, server, printer, camera | `pc1`, `pc2`, `web01`, `printer1` |
| **Link** | Carries the signal: copper cable, glass fibre, radio | The lines |
| **Switch** | Connects the devices of one place with each other | `sw1` |
| **Router** | Connects different networks, and finds the way between them | `r1` |
| **Protocol** | The rules that both sides follow, so that they understand each other | ARP, IP, ICMP, TCP |

Each cable ends in a **network card**, also called NIC or network interface. On Linux the first one is often called `eth0`. The word **port** is used for the socket where a cable goes in. (Later you meet another kind of port, the number of a program. It is a different thing with the same name.)

### Addresses
To receive a letter, you need an address. Every host has an **IP address**, such as `10.20.4.21`. In the Terminal, this shows yours:

```
$ ip -br a
lo      UNKNOWN   127.0.0.1/8
eth0    UP        10.20.4.21/24
```
`lo` is the computer talking to itself. `eth0` is the network card. The `/24` is explained in the lab about masks.

## How a message travels
A network does not send your photo in one piece. It cuts everything into small **packets** of at most about 1,500 bytes. Each packet carries the address of the sender and of the receiver, like an envelope. The devices on the way read the envelope and pass it on.

On a cable, the packet travels inside one more envelope, which is called a **frame**. For now you may think of them as the same thing. The lab about layers opens all the envelopes, one after another.

Small packets have good reasons:

- Many people can share one cable. Their packets take turns.
- If one packet is lost, only this one has to be sent again.
- Packets can take different ways. If one way is broken, they use another.

A packet can be for one receiver (**unicast**), for everybody in the network (**broadcast**), or for a group (**multicast**).

### Watch it in the Network Lab
| Tool | What it does |
|---|---|
| **Select** | Click a device or a cable to look inside. Drag to move things |
| **Add Simple PDU** | The envelope. Click the sender, then the receiver, and it sends one ping |
| **Realtime** | Everything happens at once, as in real life |
| **Simulation** | The time stands still. **Capture / Forward** moves on to the next event, **Play** does it by itself |
| **Event List** | Every frame: from which device, to which device, which type. Click one to open it |

A **PDU** (protocol data unit) is the general word for a piece of data with its envelope. The well-known network simulators work in the same way, so you will find your way around in them.

Before the first ping, you see events called **ARP**. Your computer uses them to find out where its neighbour is. They have their own lab.

## Ping: are you there?
`ping` sends a small packet and asks the other side to send it back. It is the first command that everybody types when a network has a problem.

```
$ ping -c 1 10.20.4.22
64 bytes from 10.20.4.22: icmp_seq=1 ttl=128 time=0.19 ms
```

| Part | Meaning |
|---|---|
| `-c 1` | Send one packet. Without it, ping on Linux goes on until you press Ctrl+C |
| `time=0.19 ms` | The way there and back took 0.19 thousandths of a second |
| `ttl=128` | How many more routers the packet may pass. More in the lab about ICMP |

If nobody answers, you see `Destination Host Unreachable`, or nothing at all and `100% packet loss` at the end.

## Clients and servers
A **server** is a program that waits for questions. A **client** is a program that asks. When you open a web page, your browser is the client, and the web server sends the page. In the Terminal, `curl` can ask for a page as well:

```
$ curl http://web01/
```

The word server is also used for the whole computer on which such a program runs. But the role is what counts: your laptop becomes a server at the moment when a program on it waits for questions. If there is no fixed server and all devices are equal, it is called **peer to peer**.

## The shape of a network
How devices are connected is called the **topology**.

| Shape | Idea | Good | Bad |
|---|---|---|---|
| **Star** | Every device has its own cable to one switch | One broken cable disturbs only one device | If the switch fails, everybody is cut off |
| **Bus** | All devices hang on one long cable | Cheap. The first Ethernet networks looked like this | One break stops everybody |
| **Ring** | Each device is connected with two neighbours | Data can go the other way round | More complicated |
| **Mesh** | Many or all devices are connected with each other | Very hard to break. The internet is a mesh of networks | Many cables |

Offices use the star. A part that stops everything when it fails is called a **single point of failure**. Important networks have two of everything.

## LAN, WAN and the internet
| Name | Meaning | Example |
|---|---|---|
| **LAN**, local area network | One place, own cables | The office |
| **WLAN** | A LAN by radio, better known as Wi-Fi | The phones in the office |
| **WAN**, wide area network | Connects places that are far apart, usually rented from a provider | The line from the office to the provider |
| **Internet** | Tens of thousands of networks that agreed to pass on each other's packets | Everything behind `r1` |

The internet is not the web. The **web** is one service that uses the internet, like mail, games and video calls.

### Bandwidth and latency
Two numbers describe a connection:

- **Bandwidth**: how much data fits through in one second. It is measured in bits per second: 100 Mbit/s is 100 million bits. Eight bits are a byte, so 100 Mbit/s bring about 12 megabytes per second.
- **Latency**: how long a packet is on the way. In a LAN it is far below one millisecond. To another continent it is 100 milliseconds and more, because even light in a glass fibre needs time: about 5 microseconds for each kilometre.

A download needs bandwidth. A game or a phone call needs low latency.

## Why this matters for security
Almost every attack travels through a network, and leaves traces there. If you know what normal traffic looks like, you notice what does not belong. And you can decide who may talk to whom in the first place. This whole module is the ground on which firewalls, monitoring and penetration tests stand.

Remember the rule that goes with this knowledge: you test and listen only in networks that belong to you, or where you have written permission.

## Walkthrough
1. In the Network Lab, click `sw1`. The panel shows its ports
2. Count the lines that end at sw1: 5
3. `ip -br a`: 10.20.4.21
4. Choose Add Simple PDU, click `pc1`, then `pc2`
5. Choose Simulation, Add Simple PDU, click pc1 and pc2 again, press Capture / Forward a few times, and click an ICMP event. Then go back to Realtime
6. `curl http://web01/`: BOLLARD
7. Click `sw1`, then **Switch off**
8. `ping -c 1 10.20.4.22`: Destination Host Unreachable
9. Click `sw1`, Switch on, then `ping -c 1 10.20.4.50`
10. The router, `r1`
11. `ping -c 1 www.example`
12. `ping -c 2 www.example`: about 24 ms

## Further reading
- [RFC 1122, Requirements for Internet Hosts](https://www.rfc-editor.org/rfc/rfc1122)
- [How does the Internet work? (MDN)](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work)
