# Names on your own computer

Before a question leaves your computer, a file, a search list and a cache have their say. Find three faults that no name server can see, on Linux and on Windows.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/06-the-client-side) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Whom does this computer ask?

### 1. Whom does `pc1` ask? Read `/etc/resolv.conf`. Which address stands behind `nameserver`?

Every Linux computer has a small file that names its DNS server. Here you find a surprise: the address begins with 127. That is the computer itself.

- `cat /etc/resolv.conf`
- The line begins with `nameserver`. Lines with # are only comments.

**Answer:** `127.0.0.53`

### 2. That is the computer itself. Which server does it ask in turn? `resolvectl status` knows

On Ubuntu, a small helper runs at this address: systemd-resolved. It keeps a cache, and passes your questions on. The real server is one of its settings, and it tells you when you ask.

- `resolvectl status`
- Look for `DNS Servers`.

**Answer:** `10.20.4.2`

## The page from last year

### 3. Ticket 1: which address does a normal program get for `intranet.harbourline.lab`? Ask with `getent hosts`

Lily sees an old page. Begin with the question that a browser would ask, not with dig. `getent` looks for a name in the same way as all normal programs.

- `getent hosts intranet.harbourline.lab`
- The address stands in the first column.

**Answer:** `10.20.4.99`

### 4. And which address does the name server `10.20.4.2` give for the same name?

Now ask the name server, past everything on this computer. If both answers are the same, the fault is on the server. If not, it is here.

- With `@10.20.4.2` you ask dns1 directly.
- `dig @10.20.4.2 intranet.harbourline.lab +short`

**Answer:** `10.20.4.20`

### 5. Two answers. Why does the program not believe the server? In `/etc/nsswitch.conf`, which word comes first in the line `hosts:`?

Somebody has decided in which order the system looks for a name. It stands in a file. The first place that knows the answer wins, and the others are not asked any more.

- `cat /etc/nsswitch.conf`, and look for the line `hosts:`.
- `grep hosts /etc/nsswitch.conf`

**Answer:** `files`

### 6. Remove the old entry from `/etc/hosts`, and load the intranet with `curl`

Here it is: a test from March 2025, and a promise to remove it later. Delete the line with the old address. The lines with localhost must stay, many programs need them.

```
sudo sed -i '/intranet/d' /etc/hosts
curl http://intranet.harbourline.lab/
```

## Short names

### 7. Ticket 2: `ping -c 1 web01` fails, the full name works. Which search domain has `pc1`?

Ticket 2. `web01.harbourline.lab` works, `web01` does not. So the server and the way are fine. What does the computer add to a short name? Compare it letter by letter with the right one.

- `resolvectl domain`, or the line `search` in `/etc/resolv.conf`
- Look closely. Is that how our company is written?

**Answer:** `harborline.lab`

### 8. Set the right search domain for `eth0`, and ping `web01` by its short name

Correct the spelling. `resolvectl` can set the search domain for a network card. Then test with the short name, because that was the complaint.

```
sudo resolvectl domain eth0 harbourline.lab
ping -c 1 web01
```

## Memories

### 9. Ask twice with `resolvectl query www.example`. What does the last line say the second time, behind `Data from:`?

The helper on pc1 remembers answers. `resolvectl query` tells you openly where an answer has come from. The first time, it had to ask. And the second time?

- `resolvectl query www.example`, twice
- Look at the last line.

**Answer:** `cache`

### 10. Empty the cache of `pc1`

After a change on a server, an old answer may still be in this cache. Emptying it does no harm. The next questions take a few milliseconds longer, that is all.

```
resolvectl flush-caches
```

### 11. Now to `pc2`, with Windows. Ping `portal.harbourline.lab` there, and look for it in the output of `ipconfig /displaydns`

Now to Paige. Windows remembers names, too, and shows you all of them. Ping the portal first, so that the name is in the cache. By the way, this list is also a small diary of what somebody has visited.

```
[pc2] ping portal.harbourline.lab
[pc2] ipconfig /displaydns
```

### 12. Ticket 3: a moment ago, the portal moved to another server. Ask with `nslookup portal` on `pc2`, then ping it. Which address does `ping` still use?

The portal has just moved. nslookup asks the server directly, so it knows the news. Do the other programs know it? ping shows the address that it uses in its first line.

- On pc2: `nslookup portal`, then `ping portal`
- Compare the two addresses. ping asks Windows, and Windows remembers.

**Answer:** `10.20.4.20`

### 13. Empty the cache of `pc2`, and ping the portal again. It has to be the new server

The old answer would stay for up to an hour. Paige does not want to wait that long. One short command helps, and support people type it every day.

```
[pc2] ipconfig /flushdns
[pc2] ping portal
```
