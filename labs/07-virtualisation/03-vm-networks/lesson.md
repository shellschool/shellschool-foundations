# Virtual cables

## What you'll learn
- What the five network modes do
- How to open one port of a machine behind NAT
- How to build a network that only some machines share
- How to find two cards with the same address, and how to isolate a machine

## Five ways to plug in a cable
A virtual machine has a virtual network card. The setting **Attached to** decides where its cable goes.

| Mode | The machine is... | Example address |
|---|---|---|
| **NAT** | behind the host, like your laptop behind the router at home | 10.0.2.15 |
| **Bridged Adapter** | a computer of its own in the same network as the host | 10.20.4.151 |
| **Host-only Adapter** | in a small network with the host and other machines | 192.168.56.101 |
| **Internal Network** | in a network of machines, without the host | 192.168.77.101 |
| **Not attached** | without a cable | none |

Who can reach whom?

| | NAT | Bridged | Host-only | Internal |
|---|---|---|---|---|
| Machine to the internet and the office | yes | yes | no | no |
| Office to the machine | no | yes | no | no |
| Host to the machine | only forwarded ports | yes | yes | no |
| Machine to machine | no | yes | yes | yes, with the same network name |

`ip -br a` shows the addresses in the guest, `ip r` shows the way out. If there is no line `default`, there is no way out. Slipway draws all of this under **Tools**.

Every NAT machine has its own little network, so every one of them can have the address 10.0.2.15. That is not a fault. They never meet.

> VirtualBox works in the same way, with the same default addresses. One difference: Slipway gives addresses to machines in an internal network. In VirtualBox you have to set them by hand there, or start a DHCP server for it.

## NAT is not a wall
**NAT** means Network Address Translation. The host sends the packets of the guest out under its own address. Answers come back, but nobody outside can begin a conversation.

That protects the guest a little. It does **not** protect others from the guest. A machine behind NAT reaches the internet, and also every server that the host can reach. For an unknown program, choose Internal Network or Not attached.

## Port forwarding
To let one service in, you forward a port: what arrives at port 8080 of the host goes to port 80 of the guest.

| Where | How |
|---|---|
| Window | Settings, Network, Port Forwarding Rules: Name `web`, Host Port `8080`, Guest Port `80` |
| Machine is off | `slipway modifyvm shop-web --natpf1 "web,tcp,,8080,,80"` |
| Machine is running | `slipway controlvm shop-web natpf1 "web,tcp,,8080,,80"` |

The six fields are: name, protocol, host address, host port, guest address, guest port. The 1 in `natpf1` is the number of the network card. If the host address is empty, the port is open for the whole network of the host. With `127.0.0.1` there, only the host itself can use it.

Then `curl http://localhost:8080` on the host shows the page of the guest. Ports below 1024 are reserved for the system, so people take 8080 for a web server.

## A network with only the right members
A database should not be reachable for everybody. The common design:

```
          internet, office
                 |
          NAT, port 8080
                 |
   card 1  [ shop-web ]  card 2
                            |
              internal network shop-net
                            |
                       [ shop-db ]
```

shop-web has two cards, one in each network. shop-db has only one, in the internal network. Whoever wants the database has to get through shop-web first. Splitting a network like this is called **segmentation**.

| Task | Command |
|---|---|
| Attach card 1 of a running machine | `slipway controlvm shop-db nic1 intnet shop-net` |
| Attach card 2 | `slipway controlvm shop-web nic2 intnet shop-net` |

## Twins in the network
Each network card has a **MAC address**, the hardware address, for example `52:54:00:7a:11:0c`. Switches use it to deliver packets, and DHCP uses it to hand out IP addresses. In one network, every MAC address must exist only once.

A clone can keep the address of the original. Then two machines get the same IP address, and the packets go now to one, now to the other. You see `ping` with 50% loss, and connections that break without a reason.

```
slipway showvminfo tug-1 | grep MAC
slipway modifyvm tug-2 --macaddress1 auto     while it is off
```

## Pull the plug
When a machine looks infected, first cut the connection, and leave it running. The programs and connections in its memory are evidence.

- In the window of the machine: Devices, Network, disconnect adapter
- `slipway controlvm kiosk setlinkstate1 off`

Then take a snapshot with memory, and look at it in peace.

## Walkthrough
1. shop-web, Show: `ip -br a`: 10.0.2.15
2. Tools, Reachable from: shop-web. The internet and the office yes, shop-db no
3. In shop-web: `ping -c 1 web01`
4. Settings of shop-web, Network, Add port forwarding rule: 8080 to 80
5. `curl http://localhost:8080`: lighthouse
6. `slipway guestproperty get kiosk /Slipway/GuestInfo/Net/0/V4/IP`, or `ip -br a` in its window
7. Settings of kiosk, Network: Host-only Adapter. Then `ping -c 1 192.168.56.101`
8. shop-db, Adapter 1: Internal Network, shop-net. shop-web, Adapter 2: Internal Network, shop-net
9. `ip -br a` in shop-db shows 192.168.77.101 or .102. In shop-web: `ping -c 1` with that address
10. In shop-db: Network is unreachable
11. 50 percent
12. Shut tug-2 down, Settings, Network, the button next to the MAC address
13. Window of kiosk, Devices, disconnect adapter 1

## Further reading
- [NIST SP 800-125B, Secure Virtual Network Configuration for VM Protection](https://csrc.nist.gov/pubs/sp/800/125/b/final)
- [Virtual networking in the manual of VirtualBox](https://www.virtualbox.org/manual/ch06.html)
