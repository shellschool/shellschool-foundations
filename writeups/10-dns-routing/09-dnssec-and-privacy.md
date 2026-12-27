# Signed and private DNS

DNSSEC proves that an answer is genuine. DNS over TLS hides what you ask. Check a chain of signatures from the root down, repair the settings of a resolver, and see what a listener can still read.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/09-dnssec-and-privacy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look for signatures

### 1. Ask for `www.lanternbank.example` with the option `+dnssec`. Which type of record comes along with the address?

The bank says that its names are signed. A normal question does not show it, because most programs do not want to see signatures. With one more option, dig asks for them.

- `dig +dnssec www.lanternbank.example`
- In the answer section are two lines now. Look at the fourth column of the second one.

**Answer:** `rrsig`

### 2. A signature has an end date. Until which day is this one valid? (The first of the two long numbers)

Signatures are valid only for a few weeks. So a stolen or old signature cannot be used for ever. Whoever runs a signed zone has to renew them in time. Forget it, and the whole domain disappears.

- In the RRSIG line are two long numbers: year, month, day, and the time.
- The first one is the end, the second one the beginning.

**Answer:** `20261129`

### 3. The zone above vouches for the key. Ask for the `ds` record of `lanternbank.example`. Which key number (the first value) does it name?

A signature proves nothing if you do not know whose key it is. The zone `example` vouches for the key of the bank, with a DS record. The first value is the number of the key.

- The type is `ds`, and the name is the domain without www.
- `dig lanternbank.example ds +short`

**Answer:** `47430`

### 4. Compare it with the key in the zone itself: ask for `dnskey` with `+multiline`. What is the key with this number called, KSK or ZSK?

Now the other end of the link: the key in the zone of the bank. There are two of them. The one with the same number is the one that the parent vouches for.

- `dig lanternbank.example dnskey +multiline`
- Behind each key stand its kind and its `key id`.

**Answer:** `ksk`

### 5. Is `ferryline.example` signed? How many DS records does it have in the zone above?

Not every domain is signed, and that is no fault. How do you tell? If the zone above has no DS record, there is no chain, and nothing to check.

- The same question for `ferryline.example`.
- `dig ferryline.example ds +short` prints nothing.

**Answer:** `0`

## Does our server check?

### 6. Something is wrong with the signatures of `www.brokenbuoy.example`. Does our server notice? Ask it. Which status comes?

A supplier has replaced his key and forgotten the zone above. For everybody who checks, his domain is broken. Do we belong to them? This is a question about your own server.

- `dig www.brokenbuoy.example`
- Look at the status.

**Answer:** `noerror`

### 7. It does not check anything. Switch on the check on `dns1`: `dnssec-validation auto` in `/etc/bind/named.conf.options`

So our server believes everything, also a forged answer for the bank. One line changes that. After the reload, empty the cache as well, because the old answers in it have never been checked.

```
[dns1] sudo sed -i 's/dnssec-validation no;/dnssec-validation auto;/' /etc/bind/named.conf.options
[dns1] sudo named-checkconf
[dns1] sudo rndc reload
[dns1] sudo rndc flush
```

### 8. Ask for the bank again. Which new flag stands in the answer?

Ask for the bank once more. dns1 now fetches all keys from the root down, and compares everything. If it is satisfied, it puts a small sign into the answer.

- `dig www.lanternbank.example`, line `flags:`
- The new one stands at the end.

**Answer:** `ad`

### 9. And `www.brokenbuoy.example`? Which status comes now?

The other side of the coin. This domain claims to be signed, but its key does not fit the DS record. That could be a mistake, or an attack. The server cannot know, so it is careful.

- `dig www.brokenbuoy.example`
- No address any more, only a status.

**Answer:** `servfail`

### 10. SERVFAIL can have many reasons. Prove that it is the signature: ask with `+cd` (checking disabled), and with `delv`

People will call you: "The internet is broken." Prove where the fault is. With `+cd`, you ask dns1 to leave out the check. If you then get an address, the servers are fine. And `delv` names the reason.

```
dig +cd www.brokenbuoy.example
delv www.brokenbuoy.example
```

## Who is listening?

### 11. Now to Paige's question. Somebody on the line has recorded `/srv/captures/plain.pcap`. Which name was asked for?

A signature hides nothing. This recording was made on the line to the provider. Read it as a stranger would.

- `tcpdump -n -r /srv/captures/plain.pcap`
- Behind `A?` stands the question.

**Answer:** `www.lanternbank.example`

### 12. `/srv/captures/private.pcap` holds the same question over TLS. On which port of 203.0.113.130 does it arrive?

The same question, a few minutes later, over TLS. You see many packets: a TCP handshake, then the TLS handshake, then a few bytes that nobody can read. Only the outside of the packets is open.

- `tcpdump -n -r /srv/captures/private.pcap | head`
- The port stands behind the last dot of the address 203.0.113.130.

**Answer:** `853`

### 13. The question is hidden. But one name can still be read in the first message (`tcpdump -A`). Which one?

Really nothing? In the first message, the client says whom it wants to talk to, so that the server can show the right certificate. This name is not encrypted. `-A` shows the contents of the packets as text.

- `tcpdump -A -n -r /srv/captures/private.pcap | less`
- Or let grep search: `| grep -o '[a-z.]*example'`

**Answer:** `dns.quietdns.example`

### 14. Ask an encrypted question yourself: `www.example`, over TLS or HTTPS, at `203.0.113.130`

Try it yourself. dig needs only one more word. Look at the line SERVER at the end: it shows the port and TLS.

```
dig +tls @203.0.113.130 www.example
```
