# The letter
## hash > A plan
Before you open anything: is this really the file that was recorded? In front of a bank or a court, this is the first question.
? Martin has written the fingerprint into `/srv/captures/case63.pcap.sha256`.
? `sha256sum -c /srv/captures/case63.pcap.sha256` calculates it again and compares. It should say OK.
! sha256sum -c /srv/captures/case63.pcap.sha256
~ cmd /^cat .*sha256/: This is the value that it should have. Now calculate it: `sha256sum -c`.
## letter > Reading letters in a recording
The letter is the one thing that you know for certain. It left mail01 without encryption, so it stands in the recording, word for word.
? Filter `smtp && ip.addr == 198.51.100.150`. This is the server of the customer.
? Right-click one of the lines, Follow, TCP Stream. There are two letters. Only one speaks about money.
? The account is **5520-1187-03**
! tshark -r /srv/captures/case63.pcap -Y 'smtp && ip.addr == 198.51.100.150' | cut -c1-140
~ ans 2031: That is the number of the invoice. The account stands two lines further down.
~ if pk.follow && pk.filter ~ /192\.0\.2\.180/: That is another letter, which came in. You need the one that went out to the customer.
## origin > Reading letters in a recording
mail01 has noted for each letter where its writer sat. For Mary's own letters, this would be 10.20.4.41.
? Read the header in the same stream, above the text.
? The line is `X-Originating-IP`.
? **203.0.113.90**
~ ans 10.20.4.43: That is Martin's letter about the loading on Monday. It is honest. Look at the other one.
~ ans 10.20.4.25: That is mail01, which delivered the letter. The header says where it was written.
# The stranger
## first > A plan
Now you have an address, and everything that it did here is evidence. First the beginning.
? Filter `ip.addr == 203.0.113.90`, and show the time as UTC Time of Day.
? It first tried port 22, without success. Then came port 443.
? **09:05**
~ ans 09:04: That was the attempt on port 22, which nobody answered. Look for port 443.
~ ans 09:14: That is when the letter went out. He was in the mailbox earlier.
## amount > A plan
The content is encrypted. But whoever only writes one letter does not need to load so much. He has read, and probably looked for invoices.
? Statistics > Conversations, IPv4, the line with 203.0.113.90.
? Two columns have bytes for one direction each. You need the one from mail01 outwards.
? **232** kilobytes
! tshark -r /srv/captures/case63.pcap -q -z conv,ip | grep 203.0.113.90
~ ans 243: That is both directions together. Only from mail01 to him.
~ ans 11: That is the other direction, what he has sent.
~ ans 447: That is Paige's browser update. Look at the line with 203.0.113.90.
# The password
## page > A plan
Encrypted webmail, a long password, and yet he came in at the first attempt. So he knew it. Passwords are most often lost where people type them in.
? Filter `http.request && ip.src == 10.20.4.41`, and look at the hosts.
? One name looks like ours, but it is not. It ends with `.example` and has a hyphen.
? **harbourline-mail.example**
! tshark -r /srv/captures/case63.pcap -Y 'http.request && ip.src == 10.20.4.41' -T fields -e http.host -e http.request.uri | sort | uniq -c
~ ans web01.harbourline.lab: That is our own intranet. Look for a name that is not ours.
~ ans mail.harbourline.example: That is the real webmail. The false page sent her there afterwards, so that she noticed nothing.
## sent > A plan
Between looking at a page and giving away a password lies one click. In HTTP this click is a POST.
? In the same list, look for POST.
? **08:52**
! tshark -r /srv/captures/case63.pcap -t ud -Y 'http.host == "harbourline-mail.example"'
~ ans 08:58: That was somebody else, and without a POST.
~ ans 08:41: That is when the letter with the link came in.
## other > Words for the report
One found victim is no reason to stop. Who else was on this page, and what did they do there?
? Filter `http.host == "harbourline-mail.example"`.
? The other source has only a GET. This person has looked, and typed nothing.
? **10.20.4.44**, Lily
~ ans 10.20.4.41: That is Mary. Who else?
# The bait
## bait > Reading letters in a recording
Nobody types such an address by hand. There must have been a link, and links come by mail.
? Filter `smtp`, and look at the first conversation of the morning.
? Behind `MAIL FROM:` stands the address of the sender.
? **support@harbourline-mail.example**
! tshark -r /srv/captures/case63.pcap -Y 'smtp && ip.addr == 192.0.2.180' | cut -c1-140
~ ans it support: That is the name that the reader sees. The address stands behind it.
## people > Reading letters in a recording
These people need a warning today, because the letter is still in their mailboxes.
? In the same conversation, each person has a line of its own: `RCPT TO:`.
? Mary, Lily, Martin and Paige: **4**
~ ans 1: The line To: names only one address. The server has a line `RCPT TO:` for each person.
~ ans 2: Two have opened the page. How many got the letter?
## noise > A plan
Not everything that is strange belongs to your case. Check it, write one sentence about it, and go on.
? Filter `ip.addr == 192.0.2.201`, and look at both directions.
? Only questions, each one twice. No answer at all: **0**
! tshark -r /srv/captures/case63.pcap -Y 'ip.addr == 192.0.2.201' | wc -l
~ ans 10: These are the ports that were tried. Is there one packet back?
~ ans 20: These are the questions, each sent twice. Count the answers.
# The end
## save > A plan
The recording contains a morning of six people. The bank and the police need two addresses of it. Do not give away more.
? Filter `ip.addr == 203.0.113.90 || ip.addr == 198.51.100.66`.
? File > Export Specified Packets, Displayed, with the name `/home/learner/case63-evidence.pcapng`.
! tshark -r /srv/captures/case63.pcap -Y 'ip.addr == 203.0.113.90 || ip.addr == 198.51.100.66' -w /home/learner/case63-evidence.pcapng
~ if pcapLike(/home/learner/case63-evidence.pcapng) && !phas(/home/learner/case63-evidence.pcapng, host 198.51.100.66): The false website is missing. Both addresses belong into the file, with `||` between them.
~ if pcapLike(/home/learner/case63-evidence.pcapng) && !pall(/home/learner/case63-evidence.pcapng, host 203.0.113.90 or host 198.51.100.66): There is traffic of other people in the file. Export only the displayed packets.
## rep > Words for the report
Mary has to call a bank, a customer and four colleagues. She needs clear sentences, and she must be able to trust each of them.
? Everything stands in your answers above. Put them in order of time.
? Who has only looked, and who has **sent** something? That decides whose password must be changed.
? An address is not a person. Write what was done from there, and nothing more.
