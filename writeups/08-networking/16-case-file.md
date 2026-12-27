# Case file: the quiet box

Somebody knew when a ship would lie at the pier without a guard. The only witness is the network itself, with a recording of one night. Find out who listened, stop it, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The stranger

### 1. Open the recording `/srv/captures/night.pcap` in the Packet Viewer, or read it with tcpdump

The recording has everything that the switch in the server room saw in this night. You only read it. So nothing can go wrong, and you can begin again as often as you like.

```
tcpdump -n -r /srv/captures/night.pcap
```

### 2. One MAC address in the recording is not in `~/inventory.txt`. Which one?

Do not begin with the content. Begin with the question: who was there? The inventory has the MAC address of every device that belongs to the house. Cross them off, one by one.

- `cat ~/inventory.txt`, and next to it the recording with MAC addresses: the option `-e`.
- This command gives you each sender once: `tcpdump -e -n -r /srv/captures/night.pcap | awk '{print $2}' | sort -u`

**Answer:** `0a:5e:07:c4:11:e7`

### 3. It asked for an address with DHCP. Which one did it get?

A device that has just been plugged in has no address. The router gives it one. In this conversation, the MAC address and the IP address stand together. From now on you can follow both.

- In the Packet Viewer, use the filter `dhcp`.
- Look at the Offer or the ACK: Your (client) IP address.

**Answer:** `10.20.4.160`

### 4. In its DHCP request, it also gave its own name. What is it called?

Many devices introduce themselves to the DHCP server by name. The short lines of tcpdump do not show it, so use the Packet Viewer, or `tcpdump -v`. It is a small line in the options, and whoever built this box has not thought of it.

- Open the first DHCP packet in the Packet Viewer, and there the line "Dynamic Host Configuration Protocol".
- Look for the option (12) Host Name.

**Answer:** `gull7`

## What it did

### 5. Then it pinged one address after the other. How many addresses of our network answered?

Now it looks around: ping .18, .19, .20 and so on, several in one second. That is a scan. The answers are interesting, because this is what the stranger knows about you now.

- Filter: `icmp.type == 0 && ip.dst == 10.20.4.160`. Type 0 is the reply.
- Count each sender only once, and only those that begin with 10.20.4.

**Answer:** `3`

### 6. Which file did it get from `web01` in the end?

It has found the web server, and reads: first the start page, then a folder, then a file. Nobody asked for a password. And because it is HTTP and not HTTPS, you can read everything along.

- Filter: `http.request && ip.src == 10.20.4.160`
- There are three GET requests. Take the last one.

**Answer:** `/plans/berths.csv`

### 7. To which address outside did it send what it had found?

Four seconds later, something leaves the house. A **POST** request sends data, a GET request asks for it. Look at the content: it is one line from the plan, the one with the Ardent Tern.

- Look for the word POST in the column Info.
- The destination of this packet does not begin with 10.

**Answer:** `203.0.113.77`

### 8. After that, it gives a sign of life with ping, again and again. Every how many seconds?

Then the box is quiet. Almost. It sends a tiny packet to the same address again and again. People are irregular, programs are not. Look at the times.

- Filter: `icmp && ip.dst == 203.0.113.77`
- Compare the times of two requests that follow each other.

**Answer:** `60`

## Find it

### 9. Is it still in the house? Look for its MAC address on `sw1`. Behind which port?

The recording is from last night. Is the box still there? It gives a sign of life all the time, so the switches should know its MAC address at this moment.

- On sw1: `show mac address-table`
- The switch writes the address as 0a5e.07c4.11e7.

**Answer:** `gi0/7`

### 10. There is another switch behind it. Ask `sw2`. In which room is the socket?

Gi0/7 leads to another switch. So the search goes on there with the same question. After that, you only need the name of the port. Somebody has taken the trouble to write a description.

- On sw2: `show mac address-table`. The box is behind Gi0/5.
- `show interfaces description` shows what is written about each port.

**Answer:** `pilot room`

## Stop it

### 11. Cut it off without switching it off: create VLAN `999` with the name `quarantine` on `sw2`, and put its port there

Do not switch it off: what is in its memory would be lost. Put it into a VLAN that leads nowhere. It keeps running, and talks into the void.

```
[sw2] enable
[sw2] configure terminal
[sw2] vlan 999
[sw2] name quarantine
[sw2] interface Gi0/5
[sw2] switchport mode access
[sw2] switchport access vlan 999
```

### 12. Switch off all free ports of `sw2`, so that this does not happen again

The box could get in because a socket was live that nobody used. The inventory says what belongs to sw2: the camera on Gi0/2 and the cable to sw1 on Gi0/8. Gi0/5 is quarantined. All others can go off.

```
[sw2] interface range Gi0/1, Gi0/3 - 4, Gi0/6 - 7
[sw2] shutdown
```

### 13. Submit the incident report

Now write it down, before you forget it. Only facts that you can prove. The time is important: it tells the others which door cameras and visitor lists to look at.

- 23:40, 0a:5e:07:c4:11:e7, Pilot room, /plans/berths.csv, 203.0.113.77, it stays as it is, unused sockets switched off.
