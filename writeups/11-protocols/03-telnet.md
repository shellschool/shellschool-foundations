# Telnet: a warning from 1969

Log in to a computer from far away, in plain text. Watch every keystroke travel through the network, replace Telnet by SSH, and lock away the one machine that cannot learn anything new.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/03-telnet) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The old terminal

### 1. Search `10.20.4.0/24` and `10.20.9.0/24` for open Telnet ports. **How many** computers offer Telnet?

The first question of every clean-up: where is it at all? `nmap` can look at one single port in many networks. Module 9 has shown you the tool.

- `nmap -p 23 --open 10.20.4.0/24 10.20.9.0/24`
- Read the names. One of the computers has two network cards, so it appears twice.

**Answer:** `2`

### 2. Log in to `gate01` with `telnet`

Telnet gives you the command line of a computer that stands somewhere else. In 1969 this was a small miracle. The server asks for a name and a password, like the screen in front of the machine.

```
telnet gate01
learner
```

### 3. You sit at the gate computer now, as if you were there. Read the file `opening-hours.txt`. When does the barrier open on **Saturday**?

Everything that you type now runs on gate01, not on your computer. The prompt tells you where you are. Look at it often.

- The prompt says `learner@gate01`. Read the file with `cat`.
- `cat opening-hours.txt`

**Answer:** `07:15`

## What a stranger sees

### 4. Tyler did the same this morning, and `/srv/captures/gate.pcap` has recorded it. Open it in the Packet Viewer and put the conversation together with **Follow TCP Stream**

Telnet sends each key as soon as you press it. One packet carries one letter. To read it, you need the packets in a row, and the Packet Viewer does this for you.

- Open `/srv/captures/gate.pcap`, type the filter `telnet`, click the first packet, and press Ctrl+Alt+Shift+T

### 5. What is Tyler's password?

You have needed no tool for attackers and no knowledge of codes. Everybody between Tyler and the gate can do what you have done: in the same Wi-Fi, at a switch, at a provider.

- The password stands in the stream, after `Password:`.
- Behind it there is no doubled letter, because the server does not repeat a password.

**Answer:** `Grey-Seal-19`

### 6. In the stream, each letter of the user name appears twice, in two colours. **Which computer** sends the second copy?

Your own keyboard does not write on your screen. The letter goes to the other computer, comes back, and only then you see it. This is called the **echo**. For passwords, the server leaves it out.

- One colour is the client, the other one the server. The first copy comes from the keyboard of Tyler.
- Close the stream and look at the column Source of two packets with the same letter.

**Answer:** `gate01`

### 7. Before the login, the two programs agree on how they want to talk. Click the **first** Telnet packet. Which option does the server ask for first?

Telnet has to work between machines that know nothing about each other. So both sides first offer and ask for **options**. In the packets, each of them begins with the byte 255, called IAC (interpret as command).

- Filter `telnet`, then click the first line. It comes from gate01.
- Open the part Telnet in the middle pane. The first line begins with `Do`.

**Answer:** `Terminal Type`

## Who else is there?

### 8. The scan has found a second one: `crane01`, the panel of the crane. Connect to it and type `status`. How many **hours** has the crane worked?

In factories and harbours, machines run for thirty years. Their panels know Telnet and nothing else, and often they do not even ask for a password. You may look here, because Mary has asked you to.

- `telnet crane01`
- At the prompt `PC3000>`, type `status`.

**Answer:** `41877`

### 9. Now the way out. Does `gate01` know SSH as well? Log in with `ssh gate01`

SSH does the same as Telnet, and hides it. For a user nothing changes except the name of the command. So the first step of the change is to check that the new way works.

```
ssh gate01
exit
```

### 10. Before you close anything: who uses Telnet? Look for `FAILED` in `/var/log/auth.log` on `gate01`. From which address did somebody try to get in last night?

The log tells you whom you would lock out, and sometimes it tells you more. A camera does not need to log in anywhere. If it does, something else is running on it.

- In the window `gate01`: `sudo grep FAILED /var/log/auth.log`
- Three attempts in six seconds, at 23:12. No human types so fast.

**Answer:** `10.20.4.61`

## Close and lock away

### 11. Switch Telnet off on `gate01`, so that it stays off. SSH must keep working

On Ubuntu, a small service called **inetd** waits on port 23 and starts the Telnet server when somebody comes. Its list is `/etc/inetd.conf`. Telnet is the only entry, so you may also switch off inetd as a whole.

```
[gate01] sudo systemctl disable --now inetutils-inetd
```

### 12. The crane cannot be changed. So take it out of reach: `gate01` must stop passing packets on to it, now and after a restart. The setting is in `/etc/sysctl.d/90-forward.conf`

What you cannot repair, you put behind something that you can. gate01 has two network cards, and passes packets from one to the other. Without that, only somebody who is logged in at gate01 can reach the crane.

```
[gate01] sudo sed -i 's/= 1/= 0/' /etc/sysctl.d/90-forward.conf
[gate01] sudo sysctl --system
```

### 13. The technician still has to get to the panel. Take the new way: first SSH to `gate01`, and from there Telnet to `crane01`

A computer that you have to pass is called a **jump host**. It asks for a proper login and writes down who came. Telnet travels only over the short cable between the gate and the crane.

```
ssh gate01
telnet crane01
exit
exit
```

### 14. The program `telnet` is still good for one thing: to knock at a port. Connect to port **25** of `mail01`. Which mail program answers?

The client without the server is harmless. It opens a TCP connection to any port and shows what comes back. Many administrators use it that way, and so you will read `telnet host port` in many instructions.

- `telnet mail01 25`
- The line that begins with 220 is the greeting of the mail server. `QUIT` ends the conversation.

**Answer:** `Postfix`
