# What was opened
## ticket > Why changes are dangerous
Martin swears that the firewall is tight. Do not discuss it, look at the running rules. The first one that fits decides.
! sudo iptables -S FORWARD
? `sudo iptables -S FORWARD` prints the rules in their order.
? The first line with `-A FORWARD` has only a card and a comment. That means: everything from the internet, to everywhere.
? The comment names **CR-118**
~ ans office: This is a later rule. Look at the very first one.
## wanted > Why changes are dangerous
There was a request, and it was a good one: one address, one port, three days.
! cat ~/CR-118.txt
? `cat ~/CR-118.txt`, the line `Wish`.
? It is port **8443**
~ ans 22: Port 22 is not in the request at all.
# What happened
## guest > Following the trail
On Saturday at three in the morning, the harbour sleeps. The log does not.
! sudo grep 'IN=eth1 .*DPT=22 ' /var/log/fw1-2026-11-14.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c
? Only what comes from outside: `IN=eth1`. Only SSH: `DPT=22 `.
? `sudo grep 'IN=eth1 .*DPT=22 ' /var/log/fw1-2026-11-14.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c`
? It is **192.0.2.201**, more than 160 times. After about an hour, it stops, because one password was right
~ ans 203.0.113.130: This is the supplier. He uses port 8443 in the morning, as agreed.
## away > Following the trail
The victim has become the attacker's tool. Search with the address of `app01` as the **source**, on the way out.
! sudo grep 'OUT=eth1 .*SRC=203.0.113.20 ' /var/log/fw1-2026-11-14.log | tail -n 5
? `app01` is `203.0.113.20`. The way out is `OUT=eth1`.
? `sudo grep 'OUT=eth1 .*SRC=203.0.113.20 ' /var/log/fw1-2026-11-14.log`. Look at `DST=` and at the times.
? It is **198.51.100.77**, port 443, every ten minutes
~ ans 10.20.9.30: This is the database. The booking system asks it every quarter of an hour, and that is normal.
~ ans 198.51.100.10: This one belongs to the updates of `web01`. Look at `SRC=203.0.113.20`.
## account > Following the trail
Two lines in the log are odd: `app01` knocks at port 22 of the firewall itself. What came of it, you find in the log of the sign-ins.
! sudo grep sshd /var/log/auth.log.1
? `sudo grep Accepted /var/log/auth.log.1`. From where do people normally come?
? One line has the address of `app01`, `203.0.113.20`.
? It is **jason**. His password was the same on `app01` and on the firewall
~ ans root: For `root`, the password was wrong. Look for `Accepted`.
~ ans martin: Martin comes from the office, and with a key. Who comes from `203.0.113.20`?
## guestkey > Throwing him out
Four minutes on the firewall were enough. The commands with `sudo` tell you what he has touched.
! sudo grep 'Nov 14.*COMMAND' /var/log/auth.log.1
! sudo wg show
! cat ~/vpn-users.txt
? He has written something to the end of `/etc/wireguard/wg0.conf`.
? `sudo wg show` lists all peers with `allowed ips`. Compare them with `~/vpn-users.txt`.
? It is **10.66.0.77**. This peer has no name in the file either
~ ans 10.66.0.1: This is `fw1` itself.
# Throwing him out
## close > Throwing him out
First the door. The supplier may still work, but only as it was agreed. `-R` replaces a rule at its place.
! sudo iptables -R FORWARD 1 -i eth1 -s 203.0.113.130 -d 203.0.113.20 -p tcp --dport 8443 -m comment --comment "CR-118 supplier, until 16 November" -j ACCEPT
? `sudo iptables -L FORWARD -n --line-numbers` shows the numbers. The bad rule is number 1.
? Replace it with `-R FORWARD 1`, or delete it with `-D FORWARD 1` and write a new one.
? `sudo iptables -R FORWARD 1 -i eth1 -s 203.0.113.130 -d 203.0.113.20 -p tcp --dport 8443 -j ACCEPT`
~ if noreach(bad1, app01, 22) && noreach(sup1, app01, 8443): The hole is closed. The supplier does not get in either. He needs a rule for port 8443.
~ if noreach(bad1, app01, 22) && reach(bad1, app01, 8443): Now port 8443 is open for the whole internet. Add the source `-s 203.0.113.130`.
~ if noreach(bad1, web01, 80): The customers do not reach `web01` any more. The rule with the comment `customers` must stay.
~ if fwLike(fw1, /-A FORWARD -i eth1 -m comment --comment "CR-118 supplier, temporary" -j ACCEPT/) && fwLike(fw1, /203\.0\.113\.130.*8443/): Your rule is good, but the old one is still there, and lets everybody in.
## session > Throwing him out
The first rules of a firewall say: what is known may pass. He came in on time, and is still sitting at `app01`.
! sudo conntrack -L -s 192.0.2.201
! sudo conntrack -D -s 192.0.2.201
? `sudo conntrack -L -s 192.0.2.201` shows his connection to port 22, `ESTABLISHED`, for days to come.
? `-D` deletes instead of listing.
? `sudo conntrack -D -s 192.0.2.201`
~ if ctLike(fw1, /src=192\.0\.2\.201/) && typed(/conntrack -L/): You have found it. The same command with `-D` deletes it.
## isolate > Throwing him out
Whatever runs on `app01` works for somebody else now. It tries to send data out every ten minutes. Lock it in, but keep the way **to** it open, for the investigation.
! sudo iptables -I FORWARD 3 -s 203.0.113.20 -j DROP
! sudo conntrack -D -s 203.0.113.20
? The source is `203.0.113.20`. New connections from it are dropped, answers to yours may pass.
? So the rule stands **below** the one with `RELATED,ESTABLISHED`, and above those that allow `app-db` and `updates`.
? `sudo iptables -I FORWARD 3 -s 203.0.113.20 -j DROP`
~ if noreach(app01, 198.51.100.77, 443) && noreach(pc1, app01, 22): You cannot reach `app01` yourself any more. Your DROP stands above the rule for known connections. Move it below.
~ if noreach(app01, 198.51.100.77, 443) && reach(app01, db01, 5432): The way out is closed, the way to the database is still open.
~ if noreach(web01, 198.51.100.10, 443): `web01` has lost its updates as well. Drop only the address of `app01`.
## key > Throwing him out
With this key, he could come back every night, whatever the rules for `eth1` say. Running tunnel and file are two different things.
! sudo wg set wg0 peer AcakeDKB4CfTaxUPtptKpuvH9YaFlRmnEMqz1CLn4QM= remove
! sudo wg-quick save wg0
? The key begins with `Acak`. `sudo wg set wg0 peer KEY remove` takes it out of the running tunnel.
? For the file: `sudo wg-quick save wg0`, or delete the last part with an editor.
? Two commands: `wg set ... remove`, then `sudo wg-quick save wg0`
~ if nowgpeer(fw1, AcakeDKB4CfTaxUPtptKpuvH9YaFlRmnEMqz1CLn4QM=) && fileLike(fw1:/etc/wireguard/wg0.conf, /AcakeDKB4/): He is out, until the next restart. The key still stands in the file.
~ if wgpeer(fw1, AcakeDKB4CfTaxUPtptKpuvH9YaFlRmnEMqz1CLn4QM=) && !fileLike(fw1:/etc/wireguard/wg0.conf, /AcakeDKB4/): The file is clean, but the running tunnel still knows him.
## save > Throwing him out
Jason has done one thing very well on Friday: he has saved his rule. After the next restart, the hole would be back.
! sudo netfilter-persistent save
? The command is the same that Jason used, you find it in the log of the sign-ins.
? `sudo netfilter-persistent save`
~ if noafterboot(fw1, sup1, app01, 8443): After a restart, the supplier would be locked out. Were your rules complete when you saved them?
# The end of the case
## rep > The report
Mary needs it in an hour. Every line must have a proof in one of the files.
? Open the window `Report`. The time of the change stands in `/var/log/auth.log.1`.
? Friday, 13 November, 17:42. The attacker is 192.0.2.201, the first server app01, the data went to 198.51.100.77.
? Approved was one address and one port. He has left a key for the tunnel. app01 is set up again, and the password changed. A second person would have prevented it
