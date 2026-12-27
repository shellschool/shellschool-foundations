# Planning a home lab

A lab is a place where things may break. That only works if nothing that matters stands next to it. So the plan comes first: which computer, which machines, which network, and what must never touch the internet.

## What you'll learn

- How much memory and disk a lab needs
- Which network the attack machine gets, and which one the targets get
- How a lab gets onto the internet by accident, and how to find that
- How to choose addresses that do not collide with a client

## The computer

You do not need a server. For the exercises of all the tracks, this is a good size:

| Part | Enough to begin | Comfortable | Why |
|---|---|---|---|
| Memory | 16 GB | 32 GB | every running machine takes its share |
| Processor | 4 cores with **virtualisation** (VT-x or AMD-V) | 8 cores | without it, 64-bit machines do not start |
| Disk | 256 GB **SSD** | 1 TB SSD | several machines read at the same time. A hard disk makes that painful |
| Graphics | anything | anything | a graphics card only helps with password guessing |

An old office computer is often the best offer. Many tablets, and computers with an ARM processor, cannot run the usual Intel images, so look twice.

You can filter a list of offers with `awk`:

```bash
awk -F, 'NR>1 && $3>=16 && $6=="ssd" {print $1, $2}' offers.csv
```

`-F,` sets the comma as the separator, `NR>1` leaves out the heading, and `$3` is the third column.

## The sum

Add up what runs **at the same time**, not what you own:

| Machine | Memory that works | Disk |
|---|---|---|
| Linux without a desktop | 1 GB | 10 to 20 GB |
| Attack machine with a desktop | 2 to 4 GB | 60 to 80 GB |
| Windows 11 | 4 GB | 64 GB |
| Windows Server | 4 GB | 60 GB |
| Collecting logs with a search engine | 12 GB or more | 200 GB |

Then take away what the computer needs for itself, about 4 GB. And add disk for **snapshots**: from the moment of the snapshot, every change goes into an extra file. 30 to 50 percent is a good reserve.

## Who may talk to whom?

You know the kinds of network from module 7. For a lab, they mean this:

| Network | Reaches the internet | Reached from your home | Use it for |
|---|---|---|---|
| **Host-only** | no, but it can reach this computer itself. So no shared folders, and no open services on that card | only from this computer | targets, and the first card of the attack machine |
| **Internal** | no | no, not even from this computer | targets, unknown files |
| **NAT** | yes | no | updates of the attack machine |
| **Bridged** | yes | **yes, by everybody** | nearly never in a lab |

The usual pattern:

```
 internet
    |  NAT (card 2, only for updates)
 [ attack01 ]
    |  host-only (card 1)
    +-------- web-old
    +-------- dc01
    +-------- pc01
```

The targets have **one** card, and it does not lead out. They do not need updates: they are weak on purpose. A machine that must be installed over the internet gets NAT for one hour, and loses it before the first exercise.

NAT is no wall in the other direction. A machine behind NAT can usually reach your home network, because it goes out through your computer. That is a second reason why targets do not get NAT.

## What must never touch the internet

- **Practice targets.** The whole internet is searched for open ports all day long. A machine with a known hole is found within hours, often within minutes.
- **A machine with an unknown file in it.**
- **Management pages**: the web page of the hypervisor, of the router, of the storage box.

How does it happen anyway? Hardly ever on purpose. It is the **port forwarding** in the home router, set "only for a moment". It is the bridged card, chosen because it "simply worked". It is **UPnP**, a function with which programs open ports in the router by themselves. Switch it off.

Look at the rules of your router from time to time, and ask for each line: who needs that today? If a friend should use your lab, send a copy of the machine, or connect both computers with a VPN.

And one rule about data: real data of a client never goes into a home lab. Invent some.

## Addresses

A lab network needs an address range, and it must not overlap with a network that you also want to reach: your home, the VPN of the firm, the containers on your computer, the client. Otherwise the same address exists twice, and your computer picks one. In a bad case you test the wrong machine.

`/24` means that the first three numbers are fixed. `/22` is four times as big: `192.168.40.0/22` goes from `192.168.40.0` to `192.168.43.255`. `/16` fixes only the first two numbers. Many hypervisors use `192.168.56.0/24` for host-only networks.

## Trial versions

You do not have to buy Windows for a lab. Microsoft offers evaluation versions: Windows 11 Enterprise runs for 90 days and Windows Server for 180. Write the end date into your notes and take a snapshot right after the installation. The date command calculates it:

```bash
date -d '+90 days' +%F
```

## Walkthrough

1. Filter the offers with `awk`, or read the table.
2. Add up the column with the memory.
3. Lab Planner: switch on four machines, and lower their memory.
4. Set the reserve for snapshots to 50.
5. Case Desk: seven things and their networks.
6. Give the three targets host-only or internal.
7. Give the attack machine two cards, the same lab network and NAT.
8. Save the plan.
9. Find the forwarding to `web-old` in `router.conf`.
10. Put a `#` in front of it, or delete the line.
11. Compare four address ranges with the ones in use.
12. Let `date` calculate the last day.

## Further reading

- [NIST SP 800-125, Guide to Security for Full Virtualization Technologies](https://csrc.nist.gov/pubs/sp/800/125/final)
- [NIST SP 800-125B, Secure Virtual Network Configuration for Virtual Machine Protection](https://csrc.nist.gov/pubs/sp/800/125/b/final)
- [RFC 1918, Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918)
- [Microsoft Evaluation Center](https://www.microsoft.com/en-us/evalcenter/)
