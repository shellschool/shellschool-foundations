# Look for signatures
## rrsig > DNSSEC: signed records
The bank says that its names are signed. A normal question does not show it, because most programs do not want to see signatures. With one more option, dig asks for them.
? `dig +dnssec www.lanternbank.example`
? In the answer section are two lines now. Look at the fourth column of the second one.
? **RRSIG**, the signature for the A record
~ ans a: That is the address. What stands in the line below it?
~ ans dnssec: That is the name of the whole technology. The type of the record stands in the fourth column.
## until > DNSSEC: signed records
Signatures are valid only for a few weeks. So a stolen or old signature cannot be used for ever. Whoever runs a signed zone has to renew them in time. Forget it, and the whole domain disappears.
? In the RRSIG line are two long numbers: year, month, day, and the time.
? The first one is the end, the second one the beginning.
? 2026 11 29: valid until **20261129**, 29 November 2026
~ ans 20261115: That is the beginning. The end stands before it.
## ds > The chain of trust
A signature proves nothing if you do not know whose key it is. The zone `example` vouches for the key of the bank, with a DS record. The first value is the number of the key.
? The type is `ds`, and the name is the domain without www.
? `dig lanternbank.example ds +short`
? **47430**
~ ans 13: That is the method. The key number is the first value.
~ cmd /^dig (?!.*lanternbank\.example ds|.*ds lanternbank).*www\.lanternbank\.example.*\bds\b/: The DS record belongs to the domain: `lanternbank.example`, without www.
## key > Two keys
Now the other end of the link: the key in the zone of the bank. There are two of them. The one with the same number is the one that the parent vouches for.
? `dig lanternbank.example dnskey +multiline`
? Behind each key stand its kind and its `key id`.
? Key 47430 is the **KSK**, the key signing key. It signs the other key, and that one signs the records.
~ ans zsk: That key has another number. Look for key id 47430.
## unsigned > The chain of trust
Not every domain is signed, and that is no fault. How do you tell? If the zone above has no DS record, there is no chain, and nothing to check.
? The same question for `ferryline.example`.
? `dig ferryline.example ds +short` prints nothing.
? **0**. This domain is not signed.
# Does our server check?
## trusting > The resolver checks
A supplier has replaced his key and forgotten the zone above. For everybody who checks, his domain is broken. Do we belong to them? This is a question about your own server.
? `dig www.brokenbuoy.example`
? Look at the status.
? **NOERROR**, and an address. dns1 passes on whatever it gets.
~ ans servfail: That is what a server that checks would say. Look at the answer of dns1 again.
## validate > The resolver checks
So our server believes everything, also a forged answer for the bank. One line changes that. After the reload, empty the cache as well, because the old answers in it have never been checked.
? On dns1: `sudo nano /etc/bind/named.conf.options`
? `dnssec-validation auto;` in place of `no`
? Then `sudo rndc reload` and `sudo rndc flush`
! [dns1] sudo sed -i 's/dnssec-validation no;/dnssec-validation auto;/' /etc/bind/named.conf.options
! [dns1] sudo named-checkconf
! [dns1] sudo rndc reload
! [dns1] sudo rndc flush
~ if typed(/named\.conf\.options/) && !validates(dns1): Saved? Then `sudo rndc reload`. Each line needs a semicolon at the end.
## ad > The resolver checks
Ask for the bank once more. dns1 now fetches all keys from the root down, and compares everything. If it is satisfied, it puts a small sign into the answer.
? `dig www.lanternbank.example`, line `flags:`
? The new one stands at the end.
? **ad**, authenticated data
~ ans aa: aa would mean that the server is responsible itself. Look at the last flag.
~ ans ra: That one was there before.
## broken > The resolver checks
The other side of the coin. This domain claims to be signed, but its key does not fit the DS record. That could be a mistake, or an attack. The server cannot know, so it is careful.
? `dig www.brokenbuoy.example`
? No address any more, only a status.
? **SERVFAIL**
~ ans noerror: The old answer is still in the cache. On dns1: `sudo rndc flush`, then ask again.
## why > Is it DNSSEC?
People will call you: "The internet is broken." Prove where the fault is. With `+cd`, you ask dns1 to leave out the check. If you then get an address, the servers are fine. And `delv` names the reason.
? `dig +cd www.brokenbuoy.example`
? `delv www.brokenbuoy.example`
! dig +cd www.brokenbuoy.example
! delv www.brokenbuoy.example
~ if delv-bogus == www.brokenbuoy.example && !typed(/\+cd/): Now the other half: `dig +cd www.brokenbuoy.example`
~ if typed(/\+cd/) && !delv-bogus: It works without the check. Now let `delv www.brokenbuoy.example` tell you why.
# Who is listening?
## readable > Who is listening?
A signature hides nothing. This recording was made on the line to the provider. Read it as a stranger would.
? `tcpdump -n -r /srv/captures/plain.pcap`
? Behind `A?` stands the question.
? **www.lanternbank.example**. Now the stranger knows where Paige has her account.
~ ans 198.51.100.80: That is the answer. What was the question?
## port > Who is listening?
The same question, a few minutes later, over TLS. You see many packets: a TCP handshake, then the TLS handshake, then a few bytes that nobody can read. Only the outside of the packets is open.
? `tcpdump -n -r /srv/captures/private.pcap | head`
? The port stands behind the last dot of the address 203.0.113.130.
? **853**, the port for DNS over TLS
~ ans 53: That is plain DNS. Look at the file private.pcap.
~ ans 443: That would be DNS over HTTPS. Look closely.
## visible > What stays visible
Really nothing? In the first message, the client says whom it wants to talk to, so that the server can show the right certificate. This name is not encrypted. `-A` shows the contents of the packets as text.
? `tcpdump -A -n -r /srv/captures/private.pcap | less`
? Or let grep search: `| grep -o '[a-z.]*example'`
? **dns.quietdns.example**. The listener knows which resolver you use, and not what you ask.
~ ans www.lanternbank.example: That name is hidden here. Which name can you find in this file?
## own > Who is listening?
Try it yourself. dig needs only one more word. Look at the line SERVER at the end: it shows the port and TLS.
? You need `+tls` and the address of the resolver.
? `dig +tls @203.0.113.130 www.example`
! dig +tls @203.0.113.130 www.example
~ if typed(/^dig .*\+tls/) && !sent(tcp port 853): Without `@203.0.113.130`, you ask dns1, and it does not speak TLS.
