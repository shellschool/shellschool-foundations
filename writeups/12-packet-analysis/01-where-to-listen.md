# Where to listen, and when you may

A switch sends you only your own traffic. Find out what you can hear at your own computer, at a hub, at a mirror port and at a tap, and read the letter that allows it before you start.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/01-where-to-listen) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The letter

### 1. Read the letter `permission.txt` in your home folder

Traffic contains the private life of your colleagues. That is why this lab does not begin with a tool. It begins with a signed letter that says what you may do.

```
cat permission.txt
```

### 2. Which network must you **not** record?

A good permission names not only the places where you may record, but also the ones where you may not. Guests have a contract with nobody. The company cannot agree for them.

- Look for the line that begins with **Not**.

**Answer:** `10.20.30.0/24`

## At your own desk

### 3. Record your own visit. Start a capture on `eth0` of pc1 in the Packet Viewer, then type `curl http://web01/` in the terminal

Your own traffic passes your own card, so you can always see it. This is the most common recording of all: something on my computer does not work, and I want to see why.

- In the Packet Viewer, lines with your address 10.20.4.21 appear.

### 4. Paige's computer (10.20.4.42) loads a page from web01 every few seconds. Let your capture run, and filter for `http && ip.addr == 10.20.4.42`. How many of these packets can you see?

The Network Lab shows Paige's computer at the same switch. It is busy. But the switch knows exactly who should get these frames, and it is not you.

- Keep the capture on eth0 running for half a minute.
- Type the filter `http && ip.addr == 10.20.4.42` into the line above the list, and press Enter.

**Answer:** `0`

### 5. A program on your own computer answers at `http://localhost:8080/`. Record this conversation. On which interface must you listen?

Many programs talk only to others on the same computer, for example a website with its database. These packets never touch a cable. They have an interface of their own.

- Then type `curl http://localhost:8080/` in the terminal.

### 6. In the test room, `old1` hangs on an old hub. Record 5 packets there: `sudo tcpdump -n -i eth0 -c 5 port 80`. Which **server** address do you see, although old1 has nothing to do with it?

A hub does not think. It repeats every signal on all its ports. For decades, whole offices worked like this, and everybody could read along. Radio is still like that today.

- Open the window old1. Its icon is on the desktop.
- There: `sudo tcpdump -n -i eth0 -c 5 port 80`

**Answer:** `10.20.5.13`

## The mirror port

### 7. Back in the office. Tell the switch to copy everything of Paige's port (Gi0/2) to the port of the sensor (Gi0/8)

You are not allowed to touch Paige's computer, and you do not have to. The switch can give you a copy of everything that passes her port. She notices nothing, which is exactly why you need the letter.

```
[sw1] enable
[sw1] configure terminal
[sw1] monitor session 1 source interface Gi0/2
[sw1] monitor session 1 destination interface Gi0/8
[sw1] end
[sw1] show monitor session 1
```

### 8. Listen with the sensor: 6 packets of Paige's computer on the card `eth1`

The sensor has a card that only listens. It has no IP address, so nobody can attack it over this cable, and it never says a word itself.

```
[sensor] sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42
```

### 9. Which page does Paige's computer ask for?

The intranet speaks HTTP without encryption, so the sensor can read every word. Remember this moment when somebody asks whether an internal website needs TLS.

- Look at the output of the last command, at the end of the lines.
- One line ends with `HTTP: GET` and the page.

**Answer:** `/rota`

## At the edge

### 10. New question from Mary: what leaves the company? Remove the session, and mirror the one port through which **all** traffic to the internet passes

Every packet to the internet must pass the router. So one port of the switch is enough to see the outside traffic of the whole office. A new source is added to the old one, so clear the session first.

```
[sw1] enable
[sw1] configure terminal
[sw1] no monitor session 1
[sw1] monitor session 1 source interface Gi0/1
[sw1] monitor session 1 destination interface Gi0/8
[sw1] end
```

### 11. The cable between router and provider has a tap. Connect the free card `eth2` of the sensor to `tap1` in the Network Lab

A tap needs no switch and no setting. It sits in the cable, and its third plug gives a copy of everything. Companies install them at the few places that matter most.

- If the program asks for a port of the tap, take any that is free.

### 12. Record some packets of the website 203.0.113.20 on `eth2`. Which address of **our** side do you see here?

Martin's computer loads the tides from a website. Inside, his address is in the packets. The tap hangs behind the router, and there his address is gone.

- The window is sensor, the card is eth2.
- `sudo tcpdump -n -i eth2 -c 6 host 203.0.113.20`

**Answer:** `192.0.2.2`

### 13. You are done. Remove the mirror session from the switch

A mirror port that nobody needs any more is an open door. Whoever plugs a laptop into it reads the traffic of the whole office. So the last step of every recording is to clean up.

```
[sw1] enable
[sw1] configure terminal
[sw1] no monitor session 1
[sw1] end
[sw1] show monitor
```
