# The strange ferry page
## lie > The forged answer
Lily typed the right address, and landed on a page that asked for her password. The switch has recorded the moment. Look only at the DNS packets, and follow the number of the question: an answer always has the same one.
? `tcpdump -n -r /srv/captures/ferry.pcap udp port 53`
? Find `A? www.ferryline.example.` from 10.20.4.23. Below it stand answers with the same number.
? The first one says **10.20.4.66**. The real one, 198.51.100.61, came 45 milliseconds later.
~ ans 198.51.100.61: That is the real address, and it came second. What did the first answer say?
~ ans 198.51.100.10: That belongs to www.example, an earlier question.
## sender > The forged answer
As sender, both answers have 10.20.4.2, the address of dns1. Anybody can write that into a packet. One layer below stands the address of the network card that really sent it.
? tcpdump shows MAC addresses with the option `-e`.
? In each line, the first MAC address is the sender. Take the line with `A 10.20.4.66`.
? **52:54:00:66:0a:0b**
~ ans 52:54:00:12:1e:80: That is the real dns1. Look at the line with the answer 10.20.4.66.
~ ans 52:54:00:4b:3d:b4: That is the computer of Lily, so the receiver. The sender stands before the `>`.
## socket > The forged answer
Now find the place in the building. A switch knows which MAC address sits behind which port. Ping the device first, so that the switch has seen it recently. Then switch off exactly this port.
? `ping -c 1 10.20.4.66` on pc1, then on sw1: `enable`, `show mac address-table`
? It is Gi0/6. `configure terminal`, `interface Gi0/6`, and then?
? `shutdown`
! ping -c 1 10.20.4.66
! [sw1] enable
! [sw1] show mac address-table
! [sw1] configure terminal
! [sw1] interface Gi0/6
! [sw1] shutdown
~ if port(sw1, 4, off): That was the port of dns1. Switch it on again with `no shutdown`.
~ if port(sw1, 8, off): That was the port of the router. Switch it on again with `no shutdown`.
~ if port(sw1, 1, off): You have switched off yourself. On sw1: `interface Gi0/1`, `no shutdown`
# The questions of the night
## busy > Secrets in questions
Now the second case. dns1 writes down each question. A few hundred lines, but you do not have to read them. Count how many come from each client. The address is in the fifth field, together with the port.
? `awk '{print $5}'` takes the field, `cut -d'#' -f1` cuts off the port.
? Then `sort | uniq -c | sort -rn` counts.
? `awk '{print $5}' /var/log/named/query.log | cut -d'#' -f1 | sort | uniq -c | sort -rn` shows **10.20.4.33** at the top
~ ans 10.20.4.21: That is you. Look at the number in front of each address.
~ ans 10.20.4.2: That is the server itself, at the end of each line. The client is in the fifth field.
## domain > Secrets in questions
The terminal in the crane office asks more than anybody else, and that at midnight. What does it want to know? Look at some of its questions. No human types such names.
? `grep 10.20.4.33 /var/log/named/query.log | head`
? What do all the names have at the end?
? **cloud-sync.example**. A name that sounds harmless.
~ ans example: That is the top-level domain. Take one part more.
~ ans harbourline.lab: Look at the lines from 10.20.4.33 only.
## hidden > Read the digits
Each question carries a piece of something. The digits 0 to 9 and a to f are text in hexadecimal form. Take the long part of the first question, number 000, and turn it back.
? Copy only the part between the first and the second dot.
? `echo DIGITS | xxd -r -p`
? `echo 46494c45206372616e652d706c616e2e637376 | xxd -r -p` says: FILE **crane-plan.csv**
~ ans file: That word stands before the name.
~ cmd /xxd -p|xxd -r *$/: Both options are needed: `xxd -r -p`. r turns back, p means plain digits.
# Close the doors
## block > Block a domain
The kiosk will be examined later. First, stop the flow for everybody. If dns1 believes that this domain is its own, it does not ask anybody else. The empty zone file is already there: `/etc/bind/db.blocked`.
? `sudo nano /etc/bind/named.conf.local` on dns1. The block stands in the lesson.
? `zone "cloud-sync.example" { type primary; file "/etc/bind/db.blocked"; };`
? Then `sudo named-checkconf` and `sudo rndc reload`
! [dns1] echo 'zone "cloud-sync.example" { type primary; file "/etc/bind/db.blocked"; };' | sudo tee -a /etc/bind/named.conf.local
! [dns1] sudo named-checkconf
! [dns1] sudo rndc reload
~ if typed(/named\.conf\.local/) && !typed(/rndc|systemctl/): Written, but not loaded yet: `sudo rndc reload`
## proof > Block a domain
Test it as the malicious program would do: a name that has never been asked for, type txt.
? `dig test.t.cloud-sync.example txt`
? Look at the status. The flag `aa` tells you that dns1 now speaks for this domain itself.
? **NXDOMAIN**
~ ans noerror: Then the block does not work yet. Is the zone in named.conf.local, and did you reload?
## direct > Only one way out
But why should a program ask dns1 at all? Any computer in the office can ask any server in the world. Try it. The block on dns1 does not help then.
? With `@` you choose the server.
? `dig @198.51.100.53 www.northpier.example`
? **198.51.100.55**. The answer came past dns1.
~ ans 198.51.100.53: That is the server that you have asked. What does it answer?
## gate > Only one way out
The border has to help. Three lines on r1: dns1 may ask, all others may not, and everything else stays as it was. The order counts. If you forget the last line, nothing goes out any more.
? On r1: `enable`, `configure terminal`, `ip access-list extended DNS-ONLY`
? `permit udp host 10.20.4.2 any eq 53`, `deny udp any any eq 53`, `permit ip any any`. Then `exit`, `interface Gi0/0`, `ip access-group DNS-ONLY in`
? Test on pc1: `dig @198.51.100.53 www.northpier.example`
! [r1] enable
! [r1] configure terminal
! [r1] ip access-list extended DNS-ONLY
! [r1] permit udp host 10.20.4.2 any eq 53
! [r1] deny udp any any eq 53
! [r1] permit ip any any
! [r1] exit
! [r1] interface Gi0/0
! [r1] ip access-group DNS-ONLY in
! dig @198.51.100.53 www.northpier.example
~ if acl-on && !reach(pc1, 198.51.100.61, 80): Now nothing gets out any more. The last line is missing: `permit ip any any`
~ if acl && !acl-on: The list is written. It works only when an interface uses it: `interface Gi0/0`, `ip access-group DNS-ONLY in`
~ if dropped(r1, acl) && !dns-failed: The router drops something. Now test it: `dig @198.51.100.53 www.northpier.example` on pc1.
# Names that lead into nothing
## dangling > Dangling records
Harbourline has four aliases that lead to other companies. For three, somebody still pays. The fourth was for a party last year. You look for an alias whose target does not exist any more.
? A loop asks for all four: `for n in $(cat ~/aliases.txt); do echo $n; dig $n | grep status; done`
? An alias in the answer, and the status NXDOMAIN
? **gala.harbourline.lab** leads to harbourline-gala.eventpier.example, and that is gone
~ ans tracking.harbourline.lab: That one leads to a name, and the name leads to an address. It works.
~ ans harbourline-gala.eventpier.example: That is the missing target. Which name of ours leads there?
## remove > Dangling records
At eventpier.example, anybody could now order a page with the name harbourline-gala, and it would appear under your name. So the alias has to go, today. You know the four steps: edit, serial, check, load.
? On ns1: `sudo nano /etc/bind/db.harbourline.lab`, delete the line with `gala`.
? The serial becomes 2026111802. Then `sudo rndc reload`.
! [ns1] sudo sed -i -e '/^gala/d' -e 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneno(ns1, gala.harbourline.lab, CNAME) && !serial(ns1, harbourline.lab, 2026111802): The alias is gone. Raise the serial number as well.
~ if zoneno(ns1, tickets.harbourline.lab, CNAME) || zoneno(ns1, shop.harbourline.lab, CNAME): You have removed an alias that is still needed. Only `gala` has to go.
