# From the root down
## role > A referral
On the map you see the servers that work on one single question. Begin at the top. The root server gets questions from the whole world, so it does not do anybody's homework. It tells you who knows more.
? `dig @192.0.2.4 www.ferryline.example`
? There is no answer section. Look at the AUTHORITY SECTION, first column.
? **example**. The root says: ask the servers of `example`.
~ ans a.nic.example: That is one of the servers. For which zone is it responsible? Look at the first column.
~ ans .: The root is the one that you have asked. For which zone does it name servers?
~ cmd /^dig (?!.*@).*ferryline/: That went to your own server. With `@192.0.2.4` you ask the root.
## tld > Four steps
One step down. The server `tld` is responsible for everything that ends with `example`. It has a long list of domains, and for each one the servers that look after it.
? Only the address behind the `@` changes.
? `dig @192.0.2.40 www.ferryline.example`, and look at the last column of the AUTHORITY SECTION.
? **ns1.ferryline.example**
~ ans ferryline.example: That is the zone. Which server is responsible for it? Look at the last column.
~ ans a.nic.example: That is the server that you are asking now. Whom does it name?
## glue > Glue
A circle: ns1.ferryline.example can tell you every address in ferryline.example, also its own. But to ask it, you need its address first. So the server above gives you the address, without being asked for it.
? Look through all sections of the last answer.
? `dig @192.0.2.40 www.ferryline.example`. Where does a line with type A stand?
? In the **ADDITIONAL** section. Such a record is called glue.
~ ans authority: There are the names. Where are the addresses, type A?
~ ans answer: The answer section is empty, because this server does not know the answer.
## last > Four steps
Now you have an address, and it belongs to a server that must know. It is authoritative for the zone. Compare the flags with those of the first two servers.
? The address is in the last answer, and also in `~/servers.txt`.
? `dig @198.51.100.60 www.ferryline.example`
! dig @198.51.100.60 www.ferryline.example
~ if typed(/@198\.51\.100\.61/): 198.51.100.61 is the web server. The name server is 198.51.100.60.
# One command, and one server
## trace > dig +trace
You have walked the whole way by hand. dig can do that, too. It asks your own server only for the names of the root servers, and then goes from server to server like a resolver.
? The option is called `+trace`.
? `dig +trace www.ferryline.example`
! dig +trace www.ferryline.example
~ cmd /^dig (?!.*\+trace).*www/: Add `+trace`.
~ cmd /^traceroute /: traceroute follows packets from router to router. Here you want `dig +trace`, which follows a name.
## received > dig +trace
Each block ends with a line that tells you who sent it, how large it was, and how long it took. When a lookup is slow, this is where you find the server that is to blame.
? Count the lines that begin with `;; Received`.
? `dig +trace www.ferryline.example | grep -c Received`
? **4**: your own server, the root, the server of `example`, and ns1
~ ans 3: Did you count the first one, from 10.20.4.2? It has sent the list of root servers.
## tail > Recorded packets
Your colleagues do not walk through the tree. They ask dns1, and it does the walking. Last night somebody recorded what goes in and out of dns1. The filter `src host 10.20.4.2` shows only the packets that it has sent.
? `tcpdump -n -r /srv/captures/lookup.pcap src host 10.20.4.2`
? Count the lines with `A? www`. The lines that go to 10.20.4.21 are answers, not questions.
? **3**: to the root, to `example`, and to ns1
~ ans 4: One of the lines is the answer to pc1. Count only those with a question mark behind the A.
~ ans 1: pc1 sent one question to dns1. How many did dns1 send to others?
## once > What the resolver remembers
Twenty seconds later comes a second name from the same domain. Watch what is missing now. dns1 has kept not only the answer, but also the way.
? The same command. Look for `A? mail`.
? `tcpdump -n -r /srv/captures/lookup.pcap src host 10.20.4.2 | grep 'A? mail'`
? **1**. dns1 went directly to ns1, because it still knew who is responsible.
~ ans 3: That was the first name. Count the lines with `A? mail`.
~ ans 0: dns1 knew the way, but not yet this name. Look for `A? mail`.
## packets > Look into DNS in the Packet Viewer
The same recording, but in full. In a DNS packet you find all parts that dig shows, and the byte of each one. Look for a referral: an answer without answers.
? Open the Files window, go to `/srv/captures`, and open the file.
? In the Packet Viewer it is File, Open. Then click a line with the protocol DNS.
~ if pk.file == /srv/captures/lookup.pcap && !frame.DNS: The file is open. Now click a packet with DNS in the column Protocol.
# When a server fails
## twice > What the resolver remembers
Now ask your own server, as every program in the office does. In the Network Lab, the tab Story tells you what each device thinks. dns1 learns two addresses, and also who is responsible for ferryline.example.
? Without `@`, dig asks dns1.
? `dig www.ferryline.example`, then `dig mail.ferryline.example`
! dig www.ferryline.example
! dig mail.ferryline.example
~ if asked(dns1, www.ferryline.example) && !asked(dns1, mail.ferryline.example): And now the second name: mail.ferryline.example.
## down > What the resolver remembers
Something has happened: the server `tld` is dark on the map. Nobody can tell you now who is responsible for a domain below `example`. Is that the end for the ferry company?
? Ask for the name as always, without `@`.
? `dig timetable.ferryline.example`
? **NOERROR**. dns1 still knows the way to ns1, and does not need the level above.
~ ans servfail: Did you type the name exactly? timetable.ferryline.example
## fail > What the resolver remembers
A domain that is new for dns1 needs the whole way, and one step is missing. dns1 tries, waits, tries the other server, and then gives up. Such an answer takes seconds, and that alone is a sign.
? `dig www.northpier.example`, and have some patience.
? Look at the word behind `status`.
? **SERVFAIL**. The name exists, but dns1 cannot find out more.
~ ans nxdomain: That would be a clear no from a responsible server. Look again.
~ ans refused: Nobody has refused. What does the status say?
