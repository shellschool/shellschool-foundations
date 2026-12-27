# TTL and caches

Every answer has a best-before date. Watch it run down, find out why a new name does not exist for you, and move a web server so that nobody notices.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/04-ttl-and-caches) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Watch the clock

### 1. Ask the ferry company itself (`@ns1.ferryline.example`) for `www.ferryline.example`. For how many seconds may the answer be kept?

The owner of a name decides how long others may remember it. You see the real value only when you ask the responsible server itself. Every other server has perhaps already begun to count down.

- The TTL is the second column of an answer line.
- `dig @ns1.ferryline.example www.ferryline.example`

**Answer:** `300`

### 2. Now ask your own server for the same name, let a minute pass with `sleep 60`, and ask again. Compare the TTL

Now the same question to your own server. It keeps the answer, and with each second its copy becomes older. `sleep 60` lets a minute pass. In this lab it takes only a few seconds.

```
dig www.ferryline.example +noall +answer
sleep 60
dig www.ferryline.example +noall +answer
```

### 3. Which `Query time` does an answer from the cache have?

The second sign is the time. A fresh answer has travelled to other servers and back. A remembered one only had to cross your own network.

- Ask twice in a row, and look at the second answer.
- The line begins with `;; Query time:`

**Answer:** `0`

### 4. Look into the cache: on `dns1`, write it to a file with `sudo rndc dumpdb -cache`, and read `/var/cache/bind/named_dump.db`

You can look into the memory of the name server. Open the window of `dns1`. The program `rndc` controls BIND. It writes the cache into a file, and you read it like any other.

```
[dns1] sudo rndc dumpdb -cache
[dns1] cat /var/cache/bind/named_dump.db
```

## The remembered no

### 5. Ask for `pier9.ferryline.example`. It does not exist. For how many seconds will your server remember this no?

Mary has read that ferries will soon leave from pier 9. You are curious, and ask for the name. The answer is no, and it comes with an SOA record. The last number in it says how long the no is kept.

- `dig pier9.ferryline.example`, on pc1
- Look at the AUTHORITY SECTION. The SOA record ends with five numbers.

**Answer:** `300`

### 6. The ferry company calls: "We have just created pier9!" Your server still says no. What does the company's own server say?

The telephone rings: the name exists now. But you still get NXDOMAIN. Is the caller wrong? Do not argue. Ask the server that must know.

- Put `@ns1.ferryline.example` into the question.
- `dig @ns1.ferryline.example pier9.ferryline.example +short`

**Answer:** `198.51.100.63`

### 7. Make `dns1` forget only this one name, and ask again until your own server knows the address

You could wait five minutes. Or you make dns1 forget this one name. Not the whole cache, because then every colleague would have to wait for fresh answers.

```
[dns1] sudo rndc flushname pier9.ferryline.example
dig pier9.ferryline.example
```

## The move

### 8. Now the move. Ask your own server for `www.harbourline.lab`. For how many hours could a customer keep the old address?

Before you change anything, look at what is already out there. Every resolver that has asked today keeps the old address as long as the TTL says. You cannot call it back.

- `dig www.harbourline.lab`, second column. That is in seconds.
- An hour has 3600 seconds.

**Answer:** `24`

### 9. On `ns1`, set the TTL of `www` to 60 seconds. Raise the serial, and load the zone

So first only the TTL, and the address stays as it is. Open the zone file on `ns1`. The number stands in the line of www. Then raise the serial number by one, and load the zone.

```
dig www.harbourline.lab
[ns1] sudo sed -i -e 's/^www .*/www     60 IN A 203.0.113.20/' -e 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 10. Others still have the old record with its long TTL. Wait on `pc1` until the last copy has run out

The new short TTL is on ns1, but dns1 and thousands of others still have the old record with up to 24 hours to live. If you moved now, they would lead people to the old machine. So wait one old TTL.

```
sleep 1d
```

### 11. The day of the move: on `ns1`, give `www` the address of the new machine, `203.0.113.21`. Serial, reload

Now nobody has a copy that is older than a minute. This is the moment for the new address. The old machine keeps running for a while, for the last stragglers.

```
[ns1] sudo sed -i -e 's/^www .*/www     60 IN A 203.0.113.21/' -e 's/2026111802/2026111803/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 12. Load `http://www.harbourline.lab/` from `pc1`. It has to come from the new machine

The test counts from where the visitors are, not on the server. If dns1 still has the old address, wait a minute. That is all it takes now.

```
sleep 60
curl http://www.harbourline.lab/
```

### 13. Everything runs. Set the TTL of `www` back to one hour, or remove it, so that the default counts

Do not forget the last step. With 60 seconds, every resolver asks you again each minute, and if ns1 fails, your web page is gone a minute later. An hour is a good value for daily life.

```
[ns1] sudo sed -i -e 's/^www .*/www     3600 IN A 203.0.113.21/' -e 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```
