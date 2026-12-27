# Your first zone
## read > The zone file
All public names of Harbourline stand in one text file. Read it slowly, from top to bottom. Most names in it are short, and the server completes them. This saves typing, and causes the most common mistake of all.
? On ns1: `cat /etc/bind/db.harbourline.lab`
? A name without a dot at the end gets the name of the zone added.
? **mail.harbourline.lab**
~ ans mail: That is what stands in the file. What does the server add to it?
~ ans hostmaster.harbourline.lab: That is from the SOA record. The question is about the line that begins with `mail`.
## shop > Change, check, load
The web shop needs a name. A new record is one line. But never forget the other three steps: the serial number, the check, the reload. If you only save the file, nothing happens, because the server read it a long time ago.
? `sudo nano /etc/bind/db.harbourline.lab`. Add the line `shop IN A 203.0.113.22`, and make the serial 2026111802. Save with Ctrl+O and Enter, leave with Ctrl+X.
? `named-checkzone harbourline.lab /etc/bind/db.harbourline.lab` has to say OK.
? Then `sudo rndc reload harbourline.lab`
! [ns1] sudo sed -i -e 's/2026111801/2026111802/' -e '$a shop    IN A    203.0.113.22' /etc/bind/db.harbourline.lab
! [ns1] named-checkzone harbourline.lab /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zonehas(ns1, shop.harbourline.lab, A, 203.0.113.22) && !serial(ns1, harbourline.lab, 2026111802): The name is there, but the serial number is still the old one. ns2 will not notice anything.
~ if typed(/checkzone/) && !typed(/rndc|systemctl/): The check only reads the file. To load it: `sudo rndc reload harbourline.lab`
~ cmd /^nano /: The file belongs to root. Use `sudo nano`.
## copy > Two servers, one zone
You have changed one server. The world asks both. Did ns2 get the news? The serial number in the SOA record is the quickest way to find out. Compare it with the one in your file.
? With `@203.0.113.19` you ask ns2. The type is `soa`.
? `dig @203.0.113.19 harbourline.lab soa +short`
? **2026111802**. ns1 has told ns2, and ns2 has fetched the zone.
~ ans 2026111801: That is the old one. Did you raise the serial and reload? Then ask ns2 again.
# Martin's zone
## line > Change, check, load
The zone for the quay does not load, and Martin does not know why. The check reads the file as the server does. In front of each message stand the file and the line number. Take the first one.
? `named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab` on ns1
? The form is `file:line: near '...': reason`
? Line **7**. An IPv4 address has no part above 255.
~ ans 265: That is the wrong part of the address. In which line does it stand?
## other > Change, check, load
Correct this line first. The right address is in your to-do list. Then check again. This is normal work: repair one mistake, check again, and see what is left.
? berth1 is `203.0.113.26`.
? `sudo nano /etc/bind/db.quay.harbourline.lab`, then the same check again.
? **www.quay.harbourline.lab** has a CNAME and other data
~ ans berth1.quay.harbourline.lab: The address of berth1 should be fine now. Read the new message.
## quay > The dot
A CNAME stands alone, so the TXT line has to go. After that, the check says OK, but it also warns you: the mail server has no address. Look at its name, twice. Then load the zone.
? The server has added the zone to a name that was already complete.
? Write `mail.harbourline.lab.` with a dot at the end.
? Then `sudo rndc reload`. Check it with `dig @203.0.113.18 quay.harbourline.lab mx`.
! [ns1] sudo sed -i -e 's/203.0.113.265/203.0.113.26/' -e '/IN TXT/d' -e 's/mail.harbourline.lab$/mail.harbourline.lab./' /etc/bind/db.quay.harbourline.lab
! [ns1] named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab
! [ns1] sudo rndc reload
~ if zoneLike(ns1, quay.harbourline.lab, MX, /quay/): The zone is loaded, but the mail goes to a name that does not exist. Put a dot behind `mail.harbourline.lab`.
~ if zoneno(ns1, quay.harbourline.lab, MX) && typed(/rndc/): The zone is not loaded yet. Check the file again, then `sudo rndc reload`.
# Strangers at the door
## leak > Close the zone transfer
ns2 gets a copy of the zone. Who else? Try it from your own computer, which has no business with it. This is a normal question in a permitted test, and here you are testing your own server.
? `dig @203.0.113.18 harbourline.lab axfr`
? Count only the lines with type A: `| awk '$4=="A"' | wc -l`
? **8** addresses, and among them an old camera system and a test for the payroll
~ ans 7: Is your new record for the shop in the zone?
~ ans 14: That is the number of all records. Count only the lines with type A.
~ if axfr-refused == harbourline.lab && !axfr == harbourline.lab: The transfer is already closed. Then count the A lines in the zone file.
## close > Close the zone transfer
The option is called `allow-transfer`. It is missing here, and BIND 9.18 then sends the zone to everybody. Write it into the options, so that it counts for all your zones at once. The semicolons are part of it.
? `sudo nano /etc/bind/named.conf.options` on ns1, and add a line inside the braces of `options`.
? `allow-transfer { 203.0.113.19; };`
? Then `sudo named-checkconf` and `sudo rndc reload`
! [ns1] sudo sed -i 's/^    recursion no;/    recursion no;\n    allow-transfer { 203.0.113.19; };/' /etc/bind/named.conf.options
! [ns1] sudo named-checkconf
! [ns1] sudo rndc reload
~ if typed(/checkconf/) && !xfr(ns1, harbourline.lab, 203.0.113.19): If named-checkconf prints nothing, all is well. Did you reload?
~ if !xfr(ns1, harbourline.lab, 203.0.113.19) && noxfr(ns1, harbourline.lab): Now nobody may copy the zone, not even ns2. Put 203.0.113.19 into the list.
## proof > Close the zone transfer
Never trust a setting that you have not tested. Ask again, exactly as before.
? The same command as two tasks ago.
? `dig @203.0.113.18 harbourline.lab axfr`
! dig @203.0.113.18 harbourline.lab axfr
~ if axfr == harbourline.lab: It should say `Transfer failed.`
## who > Close the zone transfer
The server does not only refuse, it also takes a note. In real life, such a line may be a curious student, or the beginning of something larger. Whoever wants your zone will try other things, too.
? The journal of the service is called `named`.
? On ns1: `sudo journalctl -u named | grep denied`
? **10.20.4.21**. That was you, on pc1.
! [ns1] sudo journalctl -u named | grep denied
~ ans 203.0.113.19: ns2 is allowed to. Look for the word `denied`.
# Daily work
## pier > Two servers, one zone
A setting that is too strict is a mistake, too. Does ns2 still get its copy? Add another name, and look at both servers. If you forget the serial number, you will now see what happens.
? `pier IN A 203.0.113.27`, and the serial 2026111803
? `sudo rndc reload harbourline.lab`, then `dig @203.0.113.19 pier.harbourline.lab +short`
? If ns2 has an old serial number, raise yours and reload.
! [ns1] sudo sed -i -e 's/2026111802/2026111803/' -e '$a pier    IN A    203.0.113.27' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zonehas(ns1, pier.harbourline.lab, A, 203.0.113.27) && zoneno(ns2, pier.harbourline.lab, A): ns1 has it, ns2 does not. Did you raise the serial number? May ns2 fetch the zone?
## clean > Close the zone transfer
The list has shown two names that nobody needs. Old names are more than untidy: the address may belong to another machine one day, and the name will still lead there. Delete both lines.
? Delete the lines `cctv-old` and `payroll-test` in `/etc/bind/db.harbourline.lab`.
? The serial number is now 2026111804.
? `sudo rndc reload harbourline.lab`, and ask ns2 for both names.
! [ns1] sudo sed -i -e '/^cctv-old/d' -e '/^payroll-test/d' -e 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneno(ns1, cctv-old.harbourline.lab, A) && zonehas(ns2, cctv-old.harbourline.lab, A): ns2 still has the old copy. The serial number!
