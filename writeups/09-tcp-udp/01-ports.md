# What is a port?

One address, many programs. Learn how a number between 0 and 65535 leads a packet to the right one, and which numbers everybody should know.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/01-ports) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One address, many doors

### 1. Paige is right: get the page at `http://web01/`, and then the one at `http://web01:8080/`

The IP address leads to the computer, the port leads to the program on it. On web01, two web servers run side by side. Ask both, and look at the answers.

```
curl http://web01/
curl http://web01:8080/
```

### 2. In the first address you typed no port. Which one did `curl` use?

You wrote no port, but the packet had one. No TCP segment can exist without it. The program adds the usual number for the kind of address that you typed.

- `curl` has an option that makes it talk about what it does.
- `curl -v http://web01/`. Look at the lines that begin with a star.

**Answer:** `80`

## Names and ranges

### 3. Linux keeps a list of the usual names in `/etc/services`. Which port has `imaps`, the encrypted way to read mail?

Nobody knows all the numbers. Linux has a small phone book with the usual ones, and `getent` looks things up in it.

- The command is `getent services` with a name or a number.
- `getent services imaps`

**Answer:** `993`

### 4. Now the other way round: which name has port `3389` in this list?

The names in the list are official, and some are not what people say every day. Everybody calls this service RDP, the remote desktop of Windows.

- The same command works with a number.
- `getent services 3389`

**Answer:** `ms-wbt-server`

### 5. A port number has 16 bits. What is the highest one?

In the header, there are 16 bits for the port. You know from the module about IP addresses how many values fit into a number of bits. Counting begins with 0.

- 16 bits have 2 to the power of 16 values. The highest one is one less.
- `echo $((2**16 - 1))`

**Answer:** `65535`

### 6. Try to wait on port 80 yourself, without sudo: `nc -l 80`. What does nc answer?

Can you put up your own web server on port 80? The program `nc -l` waits on a port. The low numbers are protected, so that nobody on a shared computer can pretend to be the web server.

- Type `nc -l 80`, exactly like that, and read the answer.
- Without sudo. The message is in English and has two words after `nc:`.

**Answer:** `Permission denied`

### 7. Your side of a connection needs a port, too. Linux takes one from a range. Which is the **first** number of this range?

When you connect to a server, the answer must find its way back to your program. So your side gets a port as well, a free one from a range that the system keeps for this. It is used only as long as the connection lives.

- The setting is a value of the kernel. `sysctl` reads it.
- `sysctl net.ipv4.ip_local_port_range`

**Answer:** `32768`

### 8. Port Trainer: answer 5 questions of the kind "Which range?"

Which range a port is in tells you a lot in a log: 443 is a service, 51914 is almost certainly somebody's client side. The borders are 1023 and 49151.

- Five right answers are enough.
- They do not have to be in a row.

## Knock and see

### 9. ops moved the SSH of `gate01` away from port 22, somewhere between 2200 and 2230. Where is it now?

Any program can use any port. Many administrators move SSH away from 22, so that the robots of the internet fill the logs less. For you it means: look, do not guess.

- `nc -zv` tests if a port is open. It takes a range, too.
- `nc -zv gate01 2200-2230`. One of the lines is different.

**Answer:** `2222`

### 10. `web01` has a TCP port 5000 and a UDP port 5000. Send a line to both. What does the **UDP** one answer?

TCP and UDP are two houses, and each has its own door 5000. Here, a display for the pier uses one, and a receiver for ship positions uses the other. Knock at both.

- `nc` uses TCP. With the option `-u` it uses UDP.
- `echo hello | nc web01 5000`, then `echo hello | nc -u -w 1 web01 5000`

**Answer:** `position received`

### 11. A number is not a promise. Ask port 22 of `web01` for a web page with `curl`

What happens when you talk to the wrong program? curl speaks HTTP, and behind port 22 sits SSH. Both say something, and nobody understands anybody. When you see this message in real life, think of the wrong port first.

```
curl http://web01:22/
```

### 12. Port Trainer: get 10 answers right in the kinds with service names

In logs, firewalls and exams you see the numbers without names. If you know about twenty of them, you read twice as fast. Go for ten right answers.

- Five right answers of each kind, or ten of one.

### 13. One line in `~/doors.txt` is wrong. Correct the port number

The list of the office has a mistake, and a wrong list is worse than none. Somebody who opens the firewall by this list opens the wrong port. Compare the lines with what you have learned.

```
sed -i 's/^143 /110 /' ~/doors.txt
```
