# Whom does this computer ask?
## stub > The file resolv.conf
Every Linux computer has a small file that names its DNS server. Here you find a surprise: the address begins with 127. That is the computer itself.
? `cat /etc/resolv.conf`
? The line begins with `nameserver`. Lines with # are only comments.
? **127.0.0.53**
~ ans 10.20.4.2: That is the server of the office. What does the file say?
## real > The file resolv.conf
On Ubuntu, a small helper runs at this address: systemd-resolved. It keeps a cache, and passes your questions on. The real server is one of its settings, and it tells you when you ask.
? `resolvectl status`
? Look for `DNS Servers`.
? **10.20.4.2**, dns1
~ ans 127.0.0.53: That is the helper itself. Whom does it ask?
# The page from last year
## program > The two tools do not ask the same
Lily sees an old page. Begin with the question that a browser would ask, not with dig. `getent` looks for a name in the same way as all normal programs.
? `getent hosts intranet.harbourline.lab`
? The address stands in the first column.
? **10.20.4.99**
~ ans 10.20.4.20: That is what the name server says. The task asks for the answer of `getent hosts`.
~ cmd /^getent intranet/: getent wants to know in which list to look: `getent hosts NAME`
## server > The two tools do not ask the same
Now ask the name server, past everything on this computer. If both answers are the same, the fault is on the server. If not, it is here.
? With `@10.20.4.2` you ask dns1 directly.
? `dig @10.20.4.2 intranet.harbourline.lab +short`
? **10.20.4.20**. The server is right, so the fault is on pc1.
~ ans 10.20.4.99: Did you forget the `@10.20.4.2`? Without it, the helper on pc1 answers, and it reads the same file.
## order > Who is asked first?
Somebody has decided in which order the system looks for a name. It stands in a file. The first place that knows the answer wins, and the others are not asked any more.
? `cat /etc/nsswitch.conf`, and look for the line `hosts:`.
? `grep hosts /etc/nsswitch.conf`
? **files**. That means `/etc/hosts`, and it comes before `dns`.
~ ans dns: That comes last. What stands before it?
## hosts > The hosts file
Here it is: a test from March 2025, and a promise to remove it later. Delete the line with the old address. The lines with localhost must stay, many programs need them.
? `cat /etc/hosts` shows the culprit.
? `sudo nano /etc/hosts`, delete the line, save with Ctrl+O, leave with Ctrl+X.
? Then `curl http://intranet.harbourline.lab/`. The date has to be from this week.
! sudo sed -i '/intranet/d' /etc/hosts
! curl http://intranet.harbourline.lab/
~ if !has(/etc/hosts, /localhost/): The lines with localhost are gone, too. Put `127.0.0.1 localhost` back.
~ if !has(/etc/hosts, /^[^#\n]*intranet/m) && !typed(/curl/): The line is gone. Now test it: `curl http://intranet.harbourline.lab/`
# Short names
## search > The search domain
Ticket 2. `web01.harbourline.lab` works, `web01` does not. So the server and the way are fine. What does the computer add to a short name? Compare it letter by letter with the right one.
? `resolvectl domain`, or the line `search` in `/etc/resolv.conf`
? Look closely. Is that how our company is written?
? **harborline.lab**. The letter u is missing. Somebody wrote it the American way.
~ ans harbourline.lab: That would be right. Read what is really there, letter by letter.
## domain > The search domain
Correct the spelling. `resolvectl` can set the search domain for a network card. Then test with the short name, because that was the complaint.
? The command needs root, the card, and the domain.
? `sudo resolvectl domain eth0 harbourline.lab`
? Then `ping -c 1 web01`
! sudo resolvectl domain eth0 harbourline.lab
! ping -c 1 web01
~ if search(pc1, harbourline.lab) && !typed(/^ping .*\bweb01$/): The domain is right. Now `ping -c 1 web01`, without the rest of the name.
~ cmd /^resolvectl domain eth0 \S/: Changing it needs root. Put `sudo` in front.
~ cmd /nano .*resolv\.conf/: This file is written by the system. Your change would be gone soon. Use `resolvectl domain`.
# Memories
## from > The cache on Linux
The helper on pc1 remembers answers. `resolvectl query` tells you openly where an answer has come from. The first time, it had to ask. And the second time?
? `resolvectl query www.example`, twice
? Look at the last line.
? **cache**
~ ans network: That was the first time. Ask again.
## flush > The cache on Linux
After a change on a server, an old answer may still be in this cache. Emptying it does no harm. The next questions take a few milliseconds longer, that is all.
? resolvectl has a command that begins with `flush`.
? `resolvectl flush-caches`
! resolvectl flush-caches
~ cmd /^sudo rndc/: rndc controls a BIND server. On this computer, it is `resolvectl`.
## wcache > Windows
Now to Paige. Windows remembers names, too, and shows you all of them. Ping the portal first, so that the name is in the cache. By the way, this list is also a small diary of what somebody has visited.
? On pc2: `ping portal.harbourline.lab`
? Then `ipconfig /displaydns`. Record Type 1 means A, an IPv4 address.
! [pc2] ping portal.harbourline.lab
! [pc2] ipconfig /displaydns
~ if displaydns && !cached(pc2, portal.harbourline.lab): The portal is not in the list. Ping `portal.harbourline.lab` on pc2, and look again.
~ cmd /^ipconfig displaydns/i: With a slash: `ipconfig /displaydns`
## stale > Windows
The portal has just moved. nslookup asks the server directly, so it knows the news. Do the other programs know it? ping shows the address that it uses in its first line.
? On pc2: `nslookup portal`, then `ping portal`
? Compare the two addresses. ping asks Windows, and Windows remembers.
? ping still uses **10.20.4.20**
~ ans 10.20.4.25: That is what nslookup says, and it is the new address. What does ping say?
## winflush > Windows
The old answer would stay for up to an hour. Paige does not want to wait that long. One short command helps, and support people type it every day.
? The command begins with `ipconfig`.
? On pc2: `ipconfig /flushdns`, then `ping portal`
! [pc2] ipconfig /flushdns
! [pc2] ping portal
~ if flush == pc2 && !pinged(pc2, 10.20.4.25): The cache is empty. Now ping the portal again.
