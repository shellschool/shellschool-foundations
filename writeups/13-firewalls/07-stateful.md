# The memory of a firewall

A firewall that judges every packet alone has holes that you can walk through. Give it a memory, look into the table of known connections, end one of them, help FTP through, and see what happens when the table is full.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/07-stateful) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Rules without memory

### 1. Look into the table of known connections. Paige's computer (`10.20.4.22`) has a TCP connection open to `web01`. To which **port**?

Every connection that passes the firewall has a line here. The first `src` is the one who began, the number behind `dport` in the first half is the door that he wanted.

- `sudo conntrack -L`. The password is `shellschool`.
- Find the line that has `src=10.20.4.22` in its first half.

**Answer:** `5432`

### 2. Imagine that `web01` belongs to an attacker. The servers should never begin a connection to the office. On `web01`, get through to SSH on `pc1` (port 22) all the same

Rule 2 trusts packets because of their **source port**. But the sender chooses it himself. Here you play the attacker, on your own practice server. Ports below 1024 need root rights, and an attacker on a server has them.

```
[web01] sudo nc -v -w 2 -p 80 pc1 22
```

### 3. Close this hole. Replace the two rules for "the answers" by **one** rule that asks the memory of the firewall

The firewall knows who has begun each connection. So the answers need no description any more, only the question whether they belong to something known. This also makes the list shorter, and it is right for all future services.

```
sudo iptables -I FORWARD 1 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -D FORWARD 5
sudo iptables -D FORWARD 3
```

## What the table knows

### 4. UDP has no connections, but the table has entries for it, too. On `pc1`: `echo test | nc -u -w 1 web01 514`. Which word stands in **brackets** in the new entry, because nobody has answered?

UDP only sends. But if somebody asks a name server, the answer must come back. So the table waits a moment for an answer here, too. The log server never sends one.

- Type the line from the task in the window `pc1`.
- Then on the firewall: `sudo conntrack -L -p udp`. Be quick, this entry lives only 30 seconds.

**Answer:** `unreplied`

### 5. Paige's computer has a virus. Forbid **everything** from `10.20.4.22`. Then end the connection that it still has, by deleting its entry

A rule at the end does nothing, because the packets of the running connection are accepted at the top. Even with a ban at the top, the entry stays in the table for days. If the ban is lifted tomorrow, the old connection goes on. Clear it away.

```
sudo iptables -I FORWARD 1 -s 10.20.4.22 -j DROP
sudo conntrack -D -s 10.20.4.22
```

### 6. On `guest1`: `sudo nmap -Pn -sA -p 80 web01` sends an ACK out of nowhere. What does nmap say about the port: is it filtered or not?

An ACK says "I have received your packet". Without a connection, that is nonsense, and the server answers with a reset. For the attacker, any answer is good news: his packets get through the firewall.

- Type the command in the window `guest1`. It needs `sudo`.
- The table of nmap has the columns PORT, STATE and SERVICE.

**Answer:** `unfiltered`

### 7. Such packets should die at the firewall. Switch off the setting `net.netfilter.nf_conntrack_tcp_loose`, and drop everything with the state `INVALID` before all other rules

With `tcp_loose`, Linux takes an unknown ACK for an old connection and makes an entry. Without it, such a packet is INVALID. Then one rule is enough to throw all of them away, before anything else is asked.

```
sudo sysctl -w net.netfilter.nf_conntrack_tcp_loose=0
sudo iptables -I FORWARD 1 -m conntrack --ctstate INVALID -j DROP
[guest1] sudo nmap -Pn -sA -p 80 web01
```

## Special cases

### 8. On `pc1`: `curl ftp://learner:shellschool@files01/berths.csv` hangs. The login works, but the file comes over a **second** connection. Give the firewall the helper `ftp` for port 21, and fetch the file

The helper reads along on port 21 and hears which port the server names for the file. For exactly this one connection it opens the door, and it counts as RELATED. Your rule from above accepts it.

```
[pc1] curl ftp://learner:shellschool@files01/berths.csv
sudo iptables -t raw -A PREROUTING -p tcp --dport 21 -j CT --helper ftp
[pc1] curl ftp://learner:shellschool@files01/berths.csv
```

### 9. How many **seconds** does the firewall keep an established TCP connection in which nobody says anything?

Five days without a single packet: computers have been restarted, people have moved, and the entry is still there. The value is so high because a wrong end would hurt more than a long wait.

- The name of the setting stands in the task.
- `sysctl net.netfilter.nf_conntrack_tcp_timeout_established`

**Answer:** `432000`

### 10. Five days are much too long here. Set it to two hours (`7200`), now and also for the next start, in a file in `/etc/sysctl.d/`

What you change with `sysctl -w` is gone after a restart. The files in `/etc/sysctl.d/` are read at every start. `sysctl --system` reads them now.

```
echo 'net.netfilter.nf_conntrack_tcp_timeout_established = 7200' | sudo tee /etc/sysctl.d/60-conntrack.conf
sudo sysctl --system
```

## Too many

### 11. Suddenly the web page is gone, for everybody. Read the log of the kernel. **How many** entries may the table have?

The rules are right, the server is running, and still nobody new gets in. Without the log you would search for a long time. The kernel writes a clear sentence.

- `sudo journalctl -k | tail`. If it is not there yet, wait a few seconds.
- The message says: table full. Its size is a setting: `sysctl net.netfilter.nf_conntrack_max`

**Answer:** `300`

### 12. First help: allow `65536` entries, so that people can work again

This does not solve the problem, but it gives you air. 65536 entries need about 20 megabytes of memory. That is nothing for a computer of today.

```
sudo sysctl -w net.netfilter.nf_conntrack_max=65536
```

### 13. Now the cause: somebody in the guest network opens hundreds of connections. Allow the whole guest network (`/24`) at most **20** at the same time to port 80, and drop the rest

Look who it is: all entries begin with an address of the guest network, each time another one. A limit for each single address would not help, because the addresses are forged. So you count the whole network together.

```
sudo conntrack -L 2>/dev/null | grep -o 'src=[0-9.]*' | sort | uniq -c | sort -n | tail -3
sudo iptables -I FORWARD 1 -s 10.20.30.0/24 -p tcp --dport 80 -m connlimit --connlimit-above 20 --connlimit-mask 24 -j DROP
```
