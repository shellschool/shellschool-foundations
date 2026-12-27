# Your own computer first
## split > When everything is broken
Four calls, and all of them sound different. Begin where you sit. An address answers, a name does not. So the way out is fine, and only names are missing. Whom does your computer ask?
? `resolvectl status`
? Look at `DNS Servers`, and compare it with `~/plan.txt`.
? **10.20.4.3**. That is the old server.
~ ans 10.20.4.2: That is how it should be. What does your computer really use?
~ ans 127.0.0.53: That is the helper on your own computer. Whom does it ask?
## pool > Which service is to blame?
Nobody typed this into your computer. It came from DHCP, and so to all the others in the office. Correct it at the source, or everybody will get the wrong value again tomorrow.
? On r1: `enable`, `show running-config`. The pool is called OFFICE.
? `configure terminal`, `ip dhcp pool OFFICE`, `dns-server 10.20.4.2`
? On pc1: `sudo dhclient -v eth0`
! [r1] enable
! [r1] configure terminal
! [r1] ip dhcp pool OFFICE
! [r1] dns-server 10.20.4.2
! [r1] exit
! sudo dhclient -v eth0
~ if poolfor(r1, 10.20.4.99, 10.20.4.1, 10.20.4.2) && !dnsis(pc1, 10.20.4.2): The pool is right. pc1 still has the old values: `sudo dhclient -v eth0`
~ if typed(/^sudo resolvectl dns/): That helps only this computer, and only until tomorrow. Correct the pool on r1.
## conf > Compare with a witness
The right server is asked now, and it says `connection refused`. So the computer is on, and the program is not. Try to start it, and ask why it refuses.
? On dns1: `sudo systemctl start named` fails. The journal tells you why.
? `sudo named-checkconf` says it shorter: file, line, reason.
? Line **5**: a semicolon is missing before the closing brace.
~ ans 6: The program points to the place where it noticed. Read the number behind the file name.
## named > Compare with a witness
In these files, every address in braces ends with a semicolon, also the last one. One sign, and a whole company has no names.
? `sudo nano /etc/bind/named.conf.options`: `{ 10.20.4.0/24; 10.20.7.0/24; };`
? `sudo named-checkconf` must say nothing. Then `sudo systemctl start named`
? On pc1: `resolvectl flush-caches`, then `dig www.ferryline.example`
! [dns1] sudo sed -i 's|10.20.7.0/24 }|10.20.7.0/24; }|' /etc/bind/named.conf.options
! [dns1] sudo named-checkconf
! [dns1] sudo systemctl start named
! resolvectl flush-caches
! dig www.ferryline.example
~ if typed(/named-checkconf/) && !named(dns1): No more errors? Then `sudo systemctl start named`
~ if named(dns1) && !asked(dns1, www.ferryline.example): The service runs. Test it on pc1: `dig www.ferryline.example`
# What the world sees
## mail > Mail that nobody misses
Lily's mail did not come back with an error. So somebody has taken it. The world finds our mail server through DNS, in the public zone on ns1. Ask that server directly.
? The type is `mx`, the lowest number wins.
? `dig @203.0.113.18 harbourline.lab mx +short`
? **mx1.harbour1ine.example**, with the number 5
~ ans mail.harbourline.lab: That one has the number 10. Who comes before it?
~ ans harbourline.lab: Read the name of the server completely.
## restore > Compare with a witness
The name is made to be overlooked. On ns1 there is a copy of the zone from yesterday evening. Compare both files, so that you do not miss a second change. Then remove what does not belong there.
? On ns1: `diff /var/backups/db.harbourline.lab.2026-11-17 /etc/bind/db.harbourline.lab`
? Delete the line with `MX 5`, or copy the backup over the file.
? The serial has to be 2026111705 or higher. Then `sudo rndc reload harbourline.lab`
! [ns1] diff /var/backups/db.harbourline.lab.2026-11-17 /etc/bind/db.harbourline.lab
! [ns1] sudo sed -i -e '/harbour1ine/d' -e 's/2026111704/2026111705/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneno(ns1, harbourline.lab, MX, 5 mx1.harbour1ine.example) && !serial(ns1, harbourline.lab, 2026111705): The false line is gone. The serial must be higher than the forged one, 2026111704.
~ cmd /^sudo cp .*backups/: Good idea. But the backup has an older serial number. Raise it to 2026111705 before you reload.
## linger > Mail that nobody misses
The zone is clean. But every mail server that has asked during the night still remembers the wrong line. The ferry company should wait that long, or better: call them.
? The TTL stands in the second column of the answer.
? `dig @203.0.113.18 harbourline.lab mx`
? **3600** seconds, one hour
~ ans 300: That is the last number of the SOA record, for names that do not exist.
## web > Which service is to blame?
Owen cannot open the page. Inside, web01 works. So test from where Owen is: outside. The name leads to 203.0.113.2, and that is r1. It should pass port 80 on to web01.
? On r1: `show running-config`, the line with `static tcp`. Compare the address with the plan.
? Remove it with `no` in front: `no ip nat inside source static tcp 10.20.4.25 80 interface Gi0/1 80`
? `ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 80`. On out1: `curl http://203.0.113.2/`
! [r1] no ip nat inside source static tcp 10.20.4.25 80 interface Gi0/1 80
! [r1] ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 80
! [out1] curl http://203.0.113.2/
~ if nat-unforward && !nat-forward: The false line is gone. Now write the right one, to 10.20.4.20.
# The yard
## there > Which service is to blame?
Tyler has no connection. Follow a packet from your side: it goes out to the internet, where it has no business. So r1 does not know the yard. Somebody has only changed one digit.
? On r1: `do show ip route static`. Which network is meant?
? `no ip route 10.20.70.0 255.255.255.0`
? `ip route 10.20.7.0 255.255.255.0 10.20.0.2`
! [r1] no ip route 10.20.70.0 255.255.255.0
! [r1] ip route 10.20.7.0 255.255.255.0 10.20.0.2
~ if nexthop(r1, 10.20.7.30, 10.20.0.2) && !noroute(r1, 10.20.70.0/24): The right route is there. Now remove the wrong one, 10.20.70.0.
## back > Which service is to blame?
The packet arrives now, and no answer comes. You know this. r2 has to send the answer to r1, and it does something else.
? On r2: `enable`, `show ip route`. Where does the default route lead?
? Nobody has the address 10.20.7.254. Remove this route, and write the one from the plan.
? `no ip route 0.0.0.0 0.0.0.0 10.20.7.254`, `ip route 0.0.0.0 0.0.0.0 10.20.0.1`. On pc1: `ping -c 1 10.20.7.30`
! [r2] enable
! [r2] show ip route
! [r2] configure terminal
! [r2] no ip route 0.0.0.0 0.0.0.0 10.20.7.254
! [r2] ip route 0.0.0.0 0.0.0.0 10.20.0.1
! ping -c 1 10.20.7.30
~ if gw(r2, 10.20.0.1) && !pinged(pc1, 10.20.7.30): The route is right. Test it from pc1: `ping -c 1 10.20.7.30`
# Who was here?
## source > Who was here?
Everything runs again. Mary asks for the invoice of the electrician. But this was no electrician: a wrong server, a broken file, a forged name, three false addresses. The devices have written a diary.
? `cat ~/evidence/r1-syslog.txt`
? `CONFIG_I` means that somebody has changed the configuration. Look at the time and the address in brackets.
? **10.20.30.15**. Before, there were two wrong passwords, and the third one fitted.
~ ans 10.20.4.22: That was Martin at 18:04, and at that time everything was fine.
~ ans 10.20.0.1: That is r1 itself. The visitor jumped on from there to r2. Where did the visit to r1 come from?
## device > Who was here?
10.20.30.15 is in the guest network. Which device was it on that evening? DHCP knows, because it gave out the address.
? `cat ~/evidence/dhcp.txt`
? The name stands in the last column.
? **meeting-tv**, the television in the meeting room. Somebody has used it as a bridge.
~ ans paige-phone: That one had the address 10.20.30.12.
## close > Close the door
A television has no business on a router. In the plan it says: guests may only go to the internet. Nobody ever set that up. Two lines, and the order counts.
? On r1: `ip access-list extended GUESTS`, `deny ip any 10.20.0.0 0.0.255.255`, `permit ip any any`
? Then `exit`, `interface Gi0/2`, `ip access-group GUESTS in`
? Test on tv1: `ping -c 1 10.20.4.1` must fail, `ping -c 1 198.51.100.10` must work.
! [r1] ip access-list extended GUESTS
! [r1] deny ip any 10.20.0.0 0.0.255.255
! [r1] permit ip any any
! [r1] exit
! [r1] interface Gi0/2
! [r1] ip access-group GUESTS in
! [r1] end
! [r1] write memory
~ if noreach(tv1, 10.20.4.1) && noreach(tv1, 198.51.100.10): Now guests get nowhere. The second line is missing: `permit ip any any`
~ if acl && !acl-on: The list is written. It works only at an interface: `interface Gi0/2`, `ip access-group GUESTS in`
## report > The report
Mary needs something that she can give to the insurance and to the ferry company. Short sentences, facts, times. What happened, how did it come about, what have you done?
? `nano ~/report.txt`. Save with Ctrl+O, leave with Ctrl+X.
? It has to contain the address 10.20.30.15 and the false mail server mx1.harbour1ine.example.
? One sentence for each fault that you have repaired is enough.
! echo "On 17 November at 22:42, somebody signed in to r1 from 10.20.30.15 (meeting-tv) with a guessed password. The same address signed in to dns1 and ns1. Changed were the DNS server in DHCP, the settings of dns1, two routes, the port forwarding and the MX record of our zone. Mail went to mx1.harbour1ine.example. All settings are restored, and guests can no longer reach the router. Open: new passwords, examine the television." > ~/report.txt
~ if exists(/home/learner/report.txt) && !has(/home/learner/report.txt, /harbour1ine/i): The false mail server is missing. The ferry company has to know its name.
~ if exists(/home/learner/report.txt) && !has(/home/learner/report.txt, /10\.20\.30\.15/): From where did the intruder come? Name the address.
