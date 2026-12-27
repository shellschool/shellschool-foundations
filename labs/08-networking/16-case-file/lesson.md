# Case file: the quiet box

## What you'll learn
- How to work with a recording as evidence
- Which order of questions leads to the answer
- How to get from a MAC address to a socket in the wall
- How to stop a device without destroying evidence
- What belongs in a report

## The case
Harbourline has a berth plan on the intranet. It says when a ship lies at which pier, and if a guard is there. Somebody outside knew it. Mary wants to know how. The switch in the server room has recorded one night.

You have everything that you need from the last 15 labs: frames, MAC addresses, ARP, IP, ICMP, switches and the Packet Viewer. This lesson only adds the way of working.

## Evidence first
A recording is a witness that does not forget and does not lie. But it can be destroyed, and it has only seen what passed it.

| Rule | Why |
|---|---|
| Work with a copy, or only read | A changed file proves nothing any more |
| Note where, when and how it was recorded | What passed another cable is not in it |
| Check the clock | Times are only useful if you know how wrong the clock is |
| Write down every step | Somebody else has to be able to repeat it |

Professionals also calculate a **hash** (a fingerprint, for example with `sha256sum`) when they receive the file. Later they can prove that it is still the same.

Recordings contain what people wrote and read. Who may record and look at them is decided by law and by the company, and not by curiosity. Here, Mary has asked you to do it.

## Begin with the inventory
Unknown things are easy to find when you know all others. That is why the first rule of every security standard is: know what is connected to your network.

A MAC address has 48 bits. The second-lowest bit of the first byte says whether the address was given by the maker of the card, or **set by somebody** (locally administered). If the second digit is **2, 6, a or e**, somebody or some program has chosen it. Virtual machines and phones do that, too. So it is no proof, but it is worth a question.

```
tcpdump -e -n -r /srv/captures/night.pcap       -e shows the MAC addresses
```

In the Packet Viewer, **Statistics, Endpoints** gives you a list of all addresses.

## Follow one device
When you know the address, look only at this device. In the Packet Viewer:

| Filter | Shows |
|---|---|
| `eth.addr == 0a:5e:07:c4:11:e7` | Everything from and to this card |
| `dhcp` | Requests for an address, often with the name of the device |
| `arp` | Who looks for whom |
| `icmp.type == 0` | Only the answers to pings |
| `http.request` | Only requests for web pages |
| `ip.dst == 203.0.113.77` | What goes to this address |

You can join filters with `&&`. A right-click on a line, then **Follow: TCP Stream**, shows a whole conversation as text.

Then read it like a story, in the order of time. Most intrusions have the same chapters:

1. **Arrive.** The device appears and gets an address (DHCP).
2. **Look around.** It asks for many addresses in a short time. One question after the other, .18, .19, .20: no human does that. This is a scan.
3. **Take.** It finds a service and gets data.
4. **Carry out.** The data leaves the house. This is called **exfiltration**. Look for large or unusual connections to unknown addresses, and for POST requests.
5. **Stay.** Small, regular packets to the same address: a **beacon**. The device says "I am still here", and may get orders.

Not everything in a recording belongs to the case. The camera and Paige's computer also talk to web01. That is normal traffic. Learn to know the normal, then you see the rest.

### DHCP says more than an address
DHCP has four steps: **Discover, Offer, Request, Acknowledge**. In its messages, a device often writes its name (option 12, Host Name) and the address that it would like to have. Many attackers forget this.

## From the address to the wall
An IP address tells you nothing about the place. The way goes like this:

1. In the recording: IP address and MAC address belong together.
2. On the first switch: `show mac address-table`. Behind which port is this MAC address?
3. If another switch is there, ask the next one the same question.
4. Until you are at a port with a single device. Its description or the cable plan tells you the room.

This works only while the device talks. After five minutes of silence, a switch forgets the address.

```
sw2# show mac address-table address 0a5e.07c4.11e7
sw2# show interfaces description
```

## Stop it, and keep the evidence
You could pull the plug. Then the damage stops, and everything in the memory of the device is gone. It is better to cut it off and leave it running. A common way is a **quarantine VLAN**: a VLAN with nothing else in it, and without a router.

```
sw2(config)# vlan 999
sw2(config-vlan)# name quarantine
sw2(config)# interface GigabitEthernet0/5
sw2(config-if)# switchport access vlan 999
```

Then nobody touches the device: do not plug it into your own computer, do not open it, take a photo. The people who are responsible for incidents, and perhaps the police, decide what happens next.

Before you cut it off, ask yourself if somebody will notice. In large cases, defenders sometimes watch a little longer, so that they find all doors and not only one. That decision is not made by one person alone.

## Close the door
- Ports that nobody uses are **off**.
- The switch accepts only known devices: port security, or better **802.1X**, where a device has to prove who it is before it gets a network.
- Compare the MAC tables with the inventory regularly.
- Internal pages need a sign-in, too. "It is only the intranet" is not a protection.
- Internal pages use HTTPS.
- Only devices that need it may talk to addresses outside.

## The report
A good report answers six questions: **What, when, where, how, how bad, and what now.** Write only what you can prove, and say what you do not know. "A device with this MAC address got the file at 23:41" is a fact. "The pilot did it" is not.

What the recording does **not** say: who brought the box, and what it did before. That is work for other people, and your facts help them.

## Walkthrough
1. Packet Viewer: File, Open, night.pcap
2. `tcpdump -e -n -r /srv/captures/night.pcap`, and compare with `~/inventory.txt`: 0a:5e:07:c4:11:e7
3. Filter `dhcp`: the server gives it 10.20.4.160
4. Open the DHCP Discover: Option (12) Host Name: gull7
5. Filter `icmp.type == 0 && ip.dst == 10.20.4.160`: answers from 10.20.4.1, .20 and .22, so 3
6. Filter `http.request`: GET /plans/berths.csv
7. POST /drop to 203.0.113.77
8. Pings to 203.0.113.77 at 23:41, 23:42, 23:43: every 60 seconds
9. On sw1: `show mac address-table`: Gi0/7
10. On sw2: the same, Gi0/5, and `show interfaces description`: socket pilot room
11. On sw2: `vlan 999`, `name quarantine`, `interface Gi0/5`, `switchport mode access`, `switchport access vlan 999`
12. `interface range Gi0/1, Gi0/3 - 4, Gi0/6 - 7`, `shutdown`
13. Fill in the report

## Further reading
- [NIST SP 800-86, Guide to Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [MITRE ATT&CK T1200, Hardware Additions](https://attack.mitre.org/techniques/T1200/)
- [CIS Control 1, Inventory and Control of Enterprise Assets](https://www.cisecurity.org/controls/inventory-and-control-of-enterprise-assets)
