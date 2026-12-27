# Case file: the helpful port

A competitor knows the new prices before the customers do. Nobody broke in, and nothing is missing. Read the recording of one night, find the door that was open, close it, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/14-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The night

### 1. Read `~/files01.txt`. Then open the recording `/srv/captures/night.pcap` in the Packet Viewer, or read it with tcpdump

Begin with what should be there. Then you see what should not.

```
cat files01.txt
tcpdump -n -r /srv/captures/night.pcap
```

### 2. Somebody knocked at many ports within a second. From which address?

Do not read every line. Ask the first question: who knocks at many doors?

- The first step of each handshake is a SYN without ACK. Filter for that.
- `tcp.flags.syn == 1 && tcp.flags.ack == 0`. Look at the column Source, and at the ports.

**Answer:** `198.51.100.23`

### 3. How many ports did this scan find **open**?

The second question: what did he find? An open port answers with SYN, ACK.

- `tcp.flags.syn == 1 && tcp.flags.ack == 1` shows all doors that opened. Count only the answers to the scanner.
- Add `&& ip.dst == 198.51.100.23`

**Answer:** `3`

### 4. Compare them with the list in `~/files01.txt`. Which open port does not belong on this server?

Put your list next to the result. Two of the three are expected.

- Which port numbers stand on the left of the arrow in these three packets?
- 22 is ssh and 443 is the portal. Both are in the list.

**Answer:** `8081`

### 5. A minute and a half later, somebody came straight to this port. From which address?

The third question: who came back? He knew where to go. No searching, one port, one visit.

- Filter: `tcp.port == 8081`
- The scanner is in this list as well. Look at the packets that come much later.

**Answer:** `198.51.100.24`

### 6. Which file did this visitor take with him?

This port spoke plain HTTP. Bad for Harbourline, good for you: you can read everything.

- Filter: `http.request`
- There are two requests. The first one looks around, the second one takes something.

**Answer:** `rates-2027.csv`

## The server

### 7. Now the server itself. Which program listens on this port on `files01`, today, still?

Now go to the window files01. Is the door still open? Which program holds it?

- `ss` with the options for TCP, listening, numbers and programs, and with `sudo`.
- `sudo ss -tlnp`

**Answer:** `python3`

### 8. Under whose account does it run?

The program has a number, the PID. With it, you find the account and the start time.

- The PID stands next to the name: pid=2841.
- `ps -o user,pid,start,cmd -p 2841`

**Answer:** `tyler`

### 9. Your list has another gap: a **UDP** service on `files01` is not in it either. Which port?

You have looked at TCP only, because the case was about TCP. UDP has open ports too, and they are forgotten even more often.

- The same command, with `u` instead of `t`: `sudo ss -ulnp`
- 123 is the clock, and it is in the list.

**Answer:** `69`

## Close it

### 10. Somebody is connected at this moment. Save the evidence before you touch anything: write the output of `sudo ss -tanp` into the file `evidence.txt` in your home folder on `files01`

Look at `sudo ss -tnp`. There he is, connected, at this moment. When you end the program, this line is gone for ever. So write it down first.

```
[files01] sudo ss -tanp > evidence.txt
```

### 11. Now close the door completely: end the program, and delete its rule in the firewall

Two steps belong together: the program and the rule. If you forget the second one, the door only waits for the next program.

```
[files01] sudo kill 2841
[files01] sudo ufw delete allow 8081/tcp
```

### 12. Check it from outside, with your own scan of the ports 22, 443 and 8081. Which state does nmap show for 8081 now?

The server says that all is well. Now ask from outside, as a stranger would.

- In your own terminal: `nmap` with the three ports.
- `nmap -p 22,443,8081 files01`

**Answer:** `filtered`

### 13. Submit the incident report

Now write it down, so that Mary can decide. She has not seen a single packet.

- Write only what is proven.
- An address is not a person.
