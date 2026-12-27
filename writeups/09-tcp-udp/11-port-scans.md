# Port scans from both sides

Open, closed, filtered. Scan your own company network with nmap, with permission, see what each scan leaves behind in the logs, and read a scan that somebody else has made at night.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/11-port-scans) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## May I?

### 1. First the paper: `~/permission.txt`. Which network may you scan?

Before the first packet comes the paper. It says what is yours for today, and what is not. If something goes wrong, it protects you.

- The file is in your home folder.
- `cat ~/permission.txt`. The network stands on a line of its own.

**Answer:** `10.20.4.0/24`

### 2. Who is there at all? Search this network for computers, without looking at ports: `sudo nmap -sn 10.20.4.0/24`. How many hosts are up?

A list of computers is the beginning of every test, and of every inventory. In your own network, nmap asks for each address with ARP. Nobody can hide from that, not even computers that ignore pings.

- `-sn` means: only look who is there, no ports.
- `sudo nmap -sn 10.20.4.0/24`. The last line counts for you.

**Answer:** `6`

## What is open?

### 3. Now the ports of `web01`, with the usual settings: `nmap web01`. How many ports are **open**?

Without options, nmap looks at the 1000 ports that are open most often in the world. For a first impression, that is enough.

- `nmap web01`
- Look at the column STATE, and count only `open`.

**Answer:** `2`

### 4. nmap has looked only at the 1000 most common ports. Scan **all** TCP ports of `web01`. Which other port is open?

Attackers have time. They look at all 65535 ports, and so should you. In real life this takes from a few seconds to several minutes.

- The option for ports is `-p`. A single minus means: from the first to the last.
- `sudo nmap -p- web01`

**Answer:** `47001`

### 5. Which software waits there? Let nmap ask with `-sV`

In the column SERVICE stands `unknown`, because the number is in no list. Only asking helps. nmap connects, reads the banner, and compares it with thousands of patterns.

- The option is `-sV`. Ask only this one port, that is faster.
- `nmap -sV -p 47001 web01`

**Answer:** `vsftpd`

### 6. Compare the ports 22, 23 and 8443 of `web01` with `--reason`. 8443 is `filtered`. Which reason does nmap give for it?

Three ports, three different answers. With `--reason`, nmap shows what it bases its opinion on.

- `sudo nmap -p 22,23,8443 --reason web01`
- The reason stands in the last column.

**Answer:** `no-response`

## What the other side notices

### 7. Record on `eth0`, and make a SYN scan of one port: `sudo nmap -sS -p 80 web01`. Port 80 answers with SYN-ACK. Which flag does your computer send then, instead of ACK?

Look at the scan in slow motion. With root rights, nmap does not finish the handshake. It has learned enough after the second step.

- Double-click `eth0` in the Packet Viewer. Then `sudo nmap -sS -p 80 web01`
- Three segments: [SYN], [SYN, ACK], and then?

**Answer:** `RST`

### 8. Scan port 22 of `web01` once with a full connection, `nmap -sT -p 22 web01`. Then find the trace of it on `web01`, in `/var/log/auth.log`

A connect scan finishes the handshake and hangs up at once. The program behind the port notices that and writes it down. So look at your own traces.

```
nmap -sT -p 22 web01
[web01] tail /var/log/auth.log
```

### 9. Make `web01` smaller: with `ufw`, allow only ports 22 and 80, and switch the firewall on

Now change the role, and defend. Not by looking for each unwanted program, but the other way round: everything is forbidden, except what is on the list.

```
[web01] sudo ufw allow 22/tcp
[web01] sudo ufw allow 80/tcp
[web01] sudo ufw --force enable
```

### 10. Scan `web01` again. Then look into `/var/log/ufw.log` there. Which **two words** in square brackets mark a dropped packet?

Scan once more. The forgotten FTP server is not visible any more, and this time you leave a trace in any case: the firewall writes it down.

- `nmap web01`, then in the window web01: `sudo tail /var/log/ufw.log`
- Each line has the same two words in square brackets, before `IN=eth0`.

**Answer:** `UFW BLOCK`

## Last night

### 11. The recording of last night, `/srv/captures/last-night.pcap`: somebody has knocked at one port after the other. Which address?

At night the office is empty, but the recording is not. Each first segment, a SYN alone, is one attempt. If one address has far more of them than all others, you have found it.

- `tcpdump -n -r /srv/captures/last-night.pcap 'tcp[tcpflags] == tcp-syn'`
- The sender stands before the arrow `>`. Look at the times, too.

**Answer:** `10.20.4.77`

### 12. At how many **different ports** did it knock?

How thorough was the visitor? Do not count by hand. Take the column with the target, throw away doubles, and count.

- In the output, the target with its port is the fifth word: `awk '{print $5}'`
- `tcpdump -n -r /srv/captures/last-night.pcap 'src host 10.20.4.77 and tcp[tcpflags] == tcp-syn' 2>/dev/null | awk '{print $5}' | sort -u | wc -l`

**Answer:** `100`
