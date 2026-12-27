# Names on your own computer

## What you'll learn
- In which order a program looks for a name
- What `/etc/hosts`, `/etc/resolv.conf` and the search domain do
- How to look into the DNS cache of Ubuntu and Windows, and empty it
- How to find out where a wrong answer comes from

## Who is asked first?
When a program needs an address, it does not send a question to a name server at once. It asks the operating system, and that has its own order. On Linux it stands in `/etc/nsswitch.conf`:

```
hosts:          files mdns4_minimal [NOTFOUND=return] dns
```

| Word | Means |
|---|---|
| `files` | First the file `/etc/hosts` |
| `mdns4_minimal` | Names that end with `.local`: ask all neighbours. For printers at home |
| `dns` | Then DNS |

The first one that knows the name wins. So a line in the file beats every name server in the world.

## The hosts file
`/etc/hosts` is a leftover from the time before DNS, and it still works. Each line: an address, then one or more names.

```
127.0.0.1   localhost
10.20.4.99  intranet.harbourline.lab intranet
```

On Windows, the same file is `C:\Windows\System32\drivers\etc\hosts`.

It is handy for a test: you see a new server under its real name, and nobody else notices. But such lines are forgotten. A year later, the server has moved, and one single computer still goes to the old place.

Attackers know the file, too. With administrator rights, one line is enough to send a name to a false server, or to block the updates of a virus scanner. If something is strange on one computer only, look here.

### The two tools do not ask the same
| Tool | Asks |
|---|---|
| `getent hosts NAME` | As programs do: first the file, then DNS |
| `ping`, `curl`, browser | The same way |
| `dig @SERVER NAME`, `nslookup NAME SERVER` | Only this name server. The file is ignored |

That is why "dig says this, the browser says that" is not a riddle, but a hint.

## The file resolv.conf
`/etc/resolv.conf` says which name server is asked.

```
nameserver 127.0.0.53
options edns0 trust-ad
search harbourline.lab
```

`127.0.0.53` begins with 127, so it is the computer itself. On Ubuntu and many other systems, a small resolver runs there, **systemd-resolved**. It keeps a cache and passes questions on to the real server. Which one that is does not stand in this file. Ask it:

```
$ resolvectl status
Link 2 (eth0)
    Current Scopes: DNS
         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
       DNS Servers: 10.20.4.2
        DNS Domain: harbourline.lab
```

The server usually comes from DHCP. Do not edit `/etc/resolv.conf` by hand on such a system: it is written again and again. On systems without systemd-resolved, the real server stands directly in the file.

One detail: systemd-resolved also reads `/etc/hosts`. So a plain `dig NAME` on Ubuntu gives you the entry from the file, too. For the truth from outside, name the server with `@`.

## The search domain
Nobody wants to type `web01.harbourline.lab` all day. If a name has no dot, the system adds the **search domain**. `web01` becomes `web01.harbourline.lab`. There may be several.

| You type | The computer asks for |
|---|---|
| `web01` | `web01.harbourline.lab` |
| `web01.harbourline.lab` | Exactly this |
| `web01.` | `web01.` with nothing added. The dot says: this name is complete |

If short names fail and long ones work, the search domain is wrong or missing.

```
resolvectl domain                               # show it
sudo resolvectl domain eth0 harbourline.lab     # set it until the next restart
```

`resolvectl` changes the setting for now. To keep it, write it into the settings of the network (netplan, NetworkManager), or better: let DHCP send the right one to everybody.

In certificates, scripts and configuration files, always write the full name. A short name means something else in another network.

## The cache on Linux
| Command | Effect |
|---|---|
| `resolvectl query NAME` | Look up a name, and say where the answer came from |
| `resolvectl statistics` | How often the cache has helped |
| `sudo resolvectl show-cache` | The contents |
| `resolvectl flush-caches` | Forget everything |

```
$ resolvectl query www.example
www.example: 198.51.100.10                   -- link: eth0

-- Information acquired via protocol DNS in 0.4ms.
-- Data from: cache
```

`Data from` can be `network`, `cache` or `synthetic`. The last one means: from the hosts file, or made up by the system itself.

## Windows
Windows keeps a cache as well.

| Command | Effect |
|---|---|
| `ipconfig /all` | Shows the DNS servers |
| `ipconfig /displaydns` | Shows the cache |
| `ipconfig /flushdns` | Empties it |
| `nslookup NAME` | Asks the server directly, without hosts file and cache |

```
    portal.harbourline.lab
    ----------------------------------------
    Record Name . . . . . : portal.harbourline.lab
    Record Type . . . . . : 1
    Time To Live  . . . . : 3581
    Data Length . . . . . : 4
    Section . . . . . . . : Answer
    A (Host) Record . . . : 10.20.4.20
```

Record type 1 is A, 5 is CNAME, 12 is PTR, 28 is AAAA. A no is kept, too: `Name does not exist.`

So on Windows, `nslookup` and `ping` can give two different addresses. nslookup shows what the server says **now**, ping uses what Windows **remembers**. For an investigator, the cache is a small diary: it shows which names this computer has asked for in the last minutes or hours.

Browsers have one more cache of their own, and some ask a DNS server on the internet directly, past all settings of the system. You will meet that in the lab about encrypted DNS.

## The order of the search
1. What does the program get? `getent hosts NAME`, or `ping`
2. What does the server say? `dig @SERVER NAME`
3. The same: the fault is on the server or further out. Different: it is on this computer
4. Then hosts file, search domain, cache, and which server is used at all

## Walkthrough
1. `cat /etc/resolv.conf`: 127.0.0.53
2. `resolvectl status`: 10.20.4.2
3. `getent hosts intranet.harbourline.lab`: 10.20.4.99
4. `dig @10.20.4.2 intranet.harbourline.lab +short`: 10.20.4.20
5. `cat /etc/nsswitch.conf`: files
6. `sudo nano /etc/hosts`, delete the line with intranet, then `curl http://intranet.harbourline.lab/`
7. `resolvectl domain`: harborline.lab, one letter is missing
8. `sudo resolvectl domain eth0 harbourline.lab`, then `ping -c 1 web01`
9. `resolvectl query www.example`, twice: cache
10. `resolvectl flush-caches`
11. On pc2: `ping portal.harbourline.lab`, `ipconfig /displaydns`
12. `nslookup portal` says 10.20.4.25, ping still uses 10.20.4.20
13. `ipconfig /flushdns`, then `ping portal`

## Further reading
- [resolvectl manual page](https://man7.org/linux/man-pages/man1/resolvectl.1.html)
- [nsswitch.conf manual page](https://man7.org/linux/man-pages/man5/nsswitch.conf.5.html)
- [Microsoft: ipconfig](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)
