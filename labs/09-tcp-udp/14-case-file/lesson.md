# Case file: the helpful port

## What you'll learn
- How to use everything from this module in one investigation
- How to get from a packet to a port, to a program, and to a person
- What to save before you change anything
- How to close a door completely, and how to prove it
- How to write what you know, and not more

## The case
Harbourline has a file server for customers, **files01**. The prices for 2027 lie on it, and they are not public yet. Now the competitor offers the same routes, always five euros cheaper. No alarm has rung, no password was changed, nothing is missing.

"Nobody broke in" can be true. Sometimes nobody has to.

You have a recording from the network card of files01, access to the server, and a list of the services that belong there. All programs and commands are known to you. This lesson only gives you the way.

## Three questions to a recording
A night on a server is thousands of packets, most of them harmless. Do not read them from top to bottom. Ask.

**1. Who knocks at many doors?** One address, many destination ports, nearly no data. That is a scan.

```
tcpdump -n -r night.pcap 'tcp[tcpflags] == tcp-syn'     only first steps of the handshake
```

**2. What did he find?** Look at the answers. They are the same for you as for him:

| Answer of the server | The port is |
|---|---|
| SYN, ACK | open |
| RST, ACK | closed |
| nothing, and the scanner asks again | filtered by a firewall |

**3. Who came back?** A scan alone is no theft. Every address on the internet is scanned many times a day. It becomes interesting when somebody comes a little later and goes **straight** to one of the open doors. Often it is another address. One machine searches, another one takes.

In the Packet Viewer:

| Filter or menu | Shows |
|---|---|
| Statistics, Conversations | who talked to whom, and how much |
| `tcp.flags.syn == 1 && tcp.flags.ack == 1` | all doors that opened |
| `tcp.port == 8443` | everything at one port (this number is an example) |
| `http.request` | what was asked for, if it was not encrypted |
| right-click, Follow, TCP Stream | the whole conversation as text |

Not everybody in the recording is a suspect. Customers use the portal at night as well. Their traffic goes to port 443 and is encrypted.

## From the port to the person
The recording is from last night. The server is now. Is the door still open?

1. `sudo ss -tulnp` shows all listening sockets with their program and its number (PID). Compare each line with the list. What is not on the list needs an explanation.
2. `ps -o user,pid,start,cmd -p PID` shows the account, the start time and the whole command.
3. The home folder of the account often tells you why. People leave notes.

A listening socket on `0.0.0.0` can be reached over every network card. If it had been bound to `127.0.0.1`, only the server itself could have used it, and this case would not exist.

The usual result is not a clever attacker. It is a helpful colleague who wanted to show something quickly. That is no reason to be loud. If people are afraid, they tell you nothing the next time.

### If you find more
While searching for one thing, you often find another. Write it down and ask who is responsible. But do not mix it into the case, and do not switch it off without a word. Perhaps a machine in the harbour needs it.

## Save, then stop
As soon as you end a program, its sockets are gone, and with them the answer to the question who was connected. So first:

```
sudo ss -tanp > evidence.txt
```

In a real case, note the time and the clock as well, copy the logs, and calculate a hash of the files. Then act, in this order:

1. **End the program.** `sudo kill PID`. Its open connections end with it.
2. **Delete the rule** in the firewall. `sudo ufw status numbered`, `sudo ufw delete NUMBER`, or `sudo ufw delete allow 8081/tcp`. Without this step, the next program on this port is open to everybody again.
3. **Look for the way back.** Does a service, a cron job or a login script start it again?
4. **Check from outside.** What you see on the server is only half of the truth. Scan it from another computer, as the attacker would. Scan only systems that you are allowed to test. Mary has given you this order for files01.

## The report
A closed port does not bring a file back. Whoever is responsible has to know **what** is outside, **since when**, and what is **not** certain. An address is not a person. "The file was sent to 198.51.100.24 at 01:14" is a fact. "The competitor has stolen it" is not, even if everybody thinks so.

## Walkthrough
1. `cat files01.txt`, then Packet Viewer: File, Open, `/srv/captures/night.pcap`
2. Filter `tcp.flags.syn == 1 && tcp.flags.ack == 0`, and look at the sources
3. Filter `tcp.flags.syn == 1 && tcp.flags.ack == 1 && ip.dst ==` the address of the scanner
4. Compare the ports with `files01.txt`
5. Filter `tcp.port ==` this port, and look for a later visitor
6. Filter `http.request`
7. files01: `sudo ss -tlnp`
8. files01: `ps -o user,pid,start,cmd -p` and the PID
9. files01: `sudo ss -ulnp`, and compare with the list again
10. files01: `sudo ss -tanp > evidence.txt`
11. files01: `sudo kill` and the PID, `sudo ufw status numbered`, `sudo ufw delete` and the number
12. `nmap -p 22,443,8081 files01`
13. Fill in the report

## Further reading
- [NIST SP 800-61 Rev. 3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MITRE ATT&CK T1595.001, Scanning IP Blocks](https://attack.mitre.org/techniques/T1595/001/)
- [http.server, Python documentation: "not recommended for production"](https://docs.python.org/3/library/http.server.html)
