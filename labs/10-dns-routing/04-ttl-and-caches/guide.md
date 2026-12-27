# Watch the clock
## source > An answer with a best-before date
The owner of a name decides how long others may remember it. You see the real value only when you ask the responsible server itself. Every other server has perhaps already begun to count down.
? The TTL is the second column of an answer line.
? `dig @ns1.ferryline.example www.ferryline.example`
? **300** seconds, so 5 minutes
~ ans 3600: That is the TTL of other records in this zone. www has its own.
~ cmd /^dig (?!.*@).*www\.ferryline/: That came from your own server, perhaps from its memory. Ask `@ns1.ferryline.example`.
## rundown > Fresh or remembered?
Now the same question to your own server. It keeps the answer, and with each second its copy becomes older. `sleep 60` lets a minute pass. In this lab it takes only a few seconds.
? `dig www.ferryline.example`, then `sleep 60`, then the same dig again.
? Look at the second column each time.
? `dig www.ferryline.example +noall +answer; sleep 60; dig www.ferryline.example +noall +answer`
! dig www.ferryline.example +noall +answer
! sleep 60
! dig www.ferryline.example +noall +answer
~ if asked(dns1, www.ferryline.example, A, 2) && !typed(/^sleep/): Ask, wait, ask. In between, type `sleep 60`.
## fast > Fresh or remembered?
The second sign is the time. A fresh answer has travelled to other servers and back. A remembered one only had to cross your own network.
? Ask twice in a row, and look at the second answer.
? The line begins with `;; Query time:`
? **0** msec
~ ans 60: That is what you have waited. Look for the line `Query time`.
## dump > Look into the cache
You can look into the memory of the name server. Open the window of `dns1`. The program `rndc` controls BIND. It writes the cache into a file, and you read it like any other.
? On dns1: `sudo rndc dumpdb -cache`. The password is `shellschool`.
? The file is `/var/cache/bind/named_dump.db`.
? `sudo rndc dumpdb -cache`, then `cat /var/cache/bind/named_dump.db`
! [dns1] sudo rndc dumpdb -cache
! [dns1] cat /var/cache/bind/named_dump.db
~ cmd /^rndc /: rndc needs root: put `sudo` in front.
~ if dumpdb && !typed(/named_dump/): It is written. Now read `/var/cache/bind/named_dump.db`.
# The remembered no
## negative > A no is remembered, too
Mary has read that ferries will soon leave from pier 9. You are curious, and ask for the name. The answer is no, and it comes with an SOA record. The last number in it says how long the no is kept.
? `dig pier9.ferryline.example`, on pc1
? Look at the AUTHORITY SECTION. The SOA record ends with five numbers.
? The last one is **300**.
~ ans 3600: Look at the last number of the SOA record.
~ ans 1209600: That is the time for the copies on other servers. The last number is the one you want.
## truth > Whom do you believe?
The telephone rings: the name exists now. But you still get NXDOMAIN. Is the caller wrong? Do not argue. Ask the server that must know.
? Put `@ns1.ferryline.example` into the question.
? `dig @ns1.ferryline.example pier9.ferryline.example +short`
? **198.51.100.63**. The caller is right. Your own server remembers an old no.
~ ans nxdomain: That is what your own server says. Ask `@ns1.ferryline.example`.
## flush > Look into the cache
You could wait five minutes. Or you make dns1 forget this one name. Not the whole cache, because then every colleague would have to wait for fresh answers.
? On dns1, rndc has the command `flushname`.
? `sudo rndc flushname pier9.ferryline.example`, and then ask again on pc1.
? On dns1: `sudo rndc flushname pier9.ferryline.example`. On pc1: `dig pier9.ferryline.example`
! [dns1] sudo rndc flushname pier9.ferryline.example
! dig pier9.ferryline.example
~ if flush && !cached(dns1, pier9.ferryline.example): It is forgotten. Now ask for it again on pc1.
~ cmd /^sudo resolvectl flush/: That empties the memory of this computer. The no is in the memory of dns1.
# The move
## long > A move that nobody notices
Before you change anything, look at what is already out there. Every resolver that has asked today keeps the old address as long as the TTL says. You cannot call it back.
? `dig www.harbourline.lab`, second column. That is in seconds.
? An hour has 3600 seconds.
? 86400 / 3600 = **24** hours
~ ans 86400: Those are seconds. How many hours are they?
~ ans 1: Is that in days? The task asks for hours.
## lower > In the zone file
So first only the TTL, and the address stays as it is. Open the zone file on `ns1`. The number stands in the line of www. Then raise the serial number by one, and load the zone.
? On ns1: `sudo nano /etc/bind/db.harbourline.lab`. Save with Ctrl+O, leave with Ctrl+X.
? Two changes: `www 60 IN A 203.0.113.20`, and the serial 2026111802.
? Then `sudo rndc reload harbourline.lab`. Check with `dig @203.0.113.18 www.harbourline.lab`.
! dig www.harbourline.lab
! [ns1] sudo sed -i -e 's/^www .*/www     60 IN A 203.0.113.20/' -e 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if ttl(ns1, www.harbourline.lab, A, 60) && !serial(ns1, harbourline.lab, 2026111802): The TTL is right. The serial number has to grow, too: 2026111802.
~ if typed(/nano .*db\.harbourline/) && !typed(/rndc|systemctl/): Saved? The server reads the file only after `sudo rndc reload`.
## wait > A move that nobody notices
The new short TTL is on ns1, but dns1 and thousands of others still have the old record with up to 24 hours to live. If you moved now, they would lead people to the old machine. So wait one old TTL.
? How long was the old TTL? `sleep` understands days.
? `sleep 1d` on pc1
! sleep 1d
~ if typed(/^sleep\s+(60|300|3600|1h|5m)\s*$/): That is not long enough. The old copies live for up to a day.
~ if flush: You can empty your own cache. The caches of your customers you cannot.
## move > A move that nobody notices
Now nobody has a copy that is older than a minute. This is the moment for the new address. The old machine keeps running for a while, for the last stragglers.
? On ns1, change the address in the line of `www` to 203.0.113.21.
? The serial again: 2026111803. Then reload.
? `sudo nano /etc/bind/db.harbourline.lab`, then `sudo rndc reload harbourline.lab`
! [ns1] sudo sed -i -e 's/^www .*/www     60 IN A 203.0.113.21/' -e 's/2026111802/2026111803/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zonehas(ns1, www.harbourline.lab, A, 203.0.113.21) && zonehas(ns1, www.harbourline.lab, A, 203.0.113.20): Now both addresses are in the zone, and visitors land on either. Remove the old line.
~ if zonehas(ns1, www.harbourline.lab, A, 203.0.113.21) && !serial(ns1, harbourline.lab, 2026111803): The address is right. Raise the serial number to 2026111803 and reload.
## seen > Whom do you believe?
The test counts from where the visitors are, not on the server. If dns1 still has the old address, wait a minute. That is all it takes now.
? `curl http://www.harbourline.lab/` on pc1
? If you see the old machine: `sleep 60`, then once more.
? The page has to say: Harbourline (new machine)
! sleep 60
! curl http://www.harbourline.lab/
~ if knows(dns1, www.harbourline.lab, 203.0.113.20): dns1 still has the old address, for less than a minute. `sleep 60`
## raise > A move that nobody notices
Do not forget the last step. With 60 seconds, every resolver asks you again each minute, and if ns1 fails, your web page is gone a minute later. An hour is a good value for daily life.
? In the line of www: 3600 in place of 60. Or take the number out, then `$TTL` counts.
? The serial is now 2026111804.
? `www 3600 IN A 203.0.113.21`, then `sudo rndc reload harbourline.lab`
! [ns1] sudo sed -i -e 's/^www .*/www     3600 IN A 203.0.113.21/' -e 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if ttlmin(ns1, www.harbourline.lab, A, 86401): That is longer than before the move. One hour is enough: 3600.
