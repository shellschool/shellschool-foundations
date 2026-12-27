# Following a lookup

One question to your name server sets three others in motion. Walk the way yourself, from the root to the server that really knows, and see what happens when one of them fails.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/02-following-a-lookup) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From the root down

### 1. Ask the root server directly: `dig @192.0.2.4 www.ferryline.example`. It sends no answer, but a hint. For which zone does it name servers in the AUTHORITY section?

On the map you see the servers that work on one single question. Begin at the top. The root server gets questions from the whole world, so it does not do anybody's homework. It tells you who knows more.

- `dig @192.0.2.4 www.ferryline.example`
- There is no answer section. Look at the AUTHORITY SECTION, first column.

**Answer:** `example`

### 2. Follow the hint, and ask `192.0.2.40` the same question. Which name server is the first in its AUTHORITY section?

One step down. The server `tld` is responsible for everything that ends with `example`. It has a long list of domains, and for each one the servers that look after it.

- Only the address behind the `@` changes.
- `dig @192.0.2.40 www.ferryline.example`, and look at the last column of the AUTHORITY SECTION.

**Answer:** `ns1.ferryline.example`

### 3. To ask this server, you need its address. The answer has it, too. In which section?

A circle: ns1.ferryline.example can tell you every address in ferryline.example, also its own. But to ask it, you need its address first. So the server above gives you the address, without being asked for it.

- Look through all sections of the last answer.
- `dig @192.0.2.40 www.ferryline.example`. Where does a line with type A stand?

**Answer:** `additional`

### 4. Ask this third server for `www.ferryline.example`. It knows the answer

Now you have an address, and it belongs to a server that must know. It is authoritative for the zone. Compare the flags with those of the first two servers.

```
dig @198.51.100.60 www.ferryline.example
```

## One command, and one server

### 5. The same way in one command: follow `www.ferryline.example` with `dig +trace`

You have walked the whole way by hand. dig can do that, too. It asks your own server only for the names of the root servers, and then goes from server to server like a resolver.

```
dig +trace www.ferryline.example
```

### 6. How many lines with `Received` does this trace have, so how many servers were asked?

Each block ends with a line that tells you who sent it, how large it was, and how long it took. When a lookup is slow, this is where you find the server that is to blame.

- Count the lines that begin with `;; Received`.
- `dig +trace www.ferryline.example | grep -c Received`

**Answer:** `4`

### 7. The resolver `dns1` does the same work for the whole office. In `/srv/captures/lookup.pcap` it was recorded. How many questions about `www` has dns1 (10.20.4.2) sent out?

Your colleagues do not walk through the tree. They ask dns1, and it does the walking. Last night somebody recorded what goes in and out of dns1. The filter `src host 10.20.4.2` shows only the packets that it has sent.

- `tcpdump -n -r /srv/captures/lookup.pcap src host 10.20.4.2`
- Count the lines with `A? www`. The lines that go to 10.20.4.21 are answers, not questions.

**Answer:** `3`

### 8. Twenty seconds later, `pc1` wanted `mail.ferryline.example`. How many questions did dns1 send for this name?

Twenty seconds later comes a second name from the same domain. Watch what is missing now. dns1 has kept not only the answer, but also the way.

- The same command. Look for `A? mail`.
- `tcpdump -n -r /srv/captures/lookup.pcap src host 10.20.4.2 | grep 'A? mail'`

**Answer:** `1`

### 9. Open the recording in the Packet Viewer, and look into one DNS packet

The same recording, but in full. In a DNS packet you find all parts that dig shows, and the byte of each one. Look for a referral: an answer without answers.

- In the Packet Viewer it is File, Open.
- Then click a line with the protocol DNS.

## When a server fails

### 10. Now let dns1 work: ask your own server for `www.ferryline.example`, and then for `mail.ferryline.example`

Now ask your own server, as every program in the office does. In the Network Lab, the tab Story tells you what each device thinks. dns1 learns two addresses, and also who is responsible for ferryline.example.

```
dig www.ferryline.example
dig mail.ferryline.example
```

### 11. The server `tld` has just failed. Ask for `timetable.ferryline.example`. Do you still get an address? Type the status

Something has happened: the server `tld` is dark on the map. Nobody can tell you now who is responsible for a domain below `example`. Is that the end for the ferry company?

- Ask for the name as always, without `@`.
- `dig timetable.ferryline.example`

**Answer:** `noerror`

### 12. And now a domain that dns1 has never heard of: `www.northpier.example`. Which status comes after a few seconds?

A domain that is new for dns1 needs the whole way, and one step is missing. dns1 tries, waits, tries the other server, and then gives up. Such an answer takes seconds, and that alone is a sign.

- `dig www.northpier.example`, and have some patience.
- Look at the word behind `status`.

**Answer:** `servfail`
