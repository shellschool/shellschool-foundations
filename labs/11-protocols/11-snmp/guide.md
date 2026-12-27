# Asking devices
## search > What SNMP is
**SNMP** (Simple Network Management Protocol) lets a monitoring program ask all devices the same way: who are you, how are you, how much traffic do you have? It uses UDP, where a silent port tells nothing. So nmap asks a real SNMP question here and waits for an answer.
? Module 9 has shown the UDP scan: `sudo nmap -sU`
? `sudo nmap -sU -p 161 10.20.4.0/24`
? sw-yard, web01 and printer1 say `open`: **3**
! sudo nmap -sU -p 161 10.20.4.0/24
~ ans 5: That is the number of computers that are on. How many of them do not say `closed`?
~ cmd /nmap (?!.*-sU)/: SNMP uses UDP. The option for this is `-sU`.
## who > Numbers for everything
Every piece of information has a number, an **OID** (object identifier). They form a tree, like folders. `1.3.6.1.2.1.1` is the branch "system", and it exists in every device. The **community** is a kind of password, and `public` is the one from the factory.
? `snmpget -v2c -c public printer1` and the number.
? `-v2c` is the version, `-c` the community.
? `snmpget -v2c -c public printer1 1.3.6.1.2.1.1.1.0` says firmware **3.2**
! snmpget -v2c -c public printer1 1.3.6.1.2.1.1.1.0
~ ans 440: That is the model. The firmware stands at the end.
~ cmd /snmpget .*1\.3\.6\.1\.2\.1\.1\.1$/: A single value ends with `.0`. Without it, the device has nothing under this number.
## where > Numbers for everything
Who builds a network writes down location and contact in the device itself. That is useful for colleagues, and for burglars. Attackers draw a plan of the whole network from such answers, without a single password.
? In the lesson there is a table with the numbers of the branch "system".
? sysLocation has the number `1.3.6.1.2.1.1.6.0`.
? `snmpget -v2c -c public sw-yard 1.3.6.1.2.1.1.6.0` says: Yard, cabinet at gate **2**
! snmpget -v2c -c public sw-yard 1.3.6.1.2.1.1.6.0
~ ans 24: That is the number of ports, in the description. You are looking for the location.
## leak > Too much information
A server tells even more: network cards, open ports, installed programs, running processes. And whoever starts a program with a password in its options shows this password to all of them. That is also true for `ps` on the computer itself.
? `snmpwalk` takes a branch and goes through all that is in it.
? `snmpwalk -v2c -c public web01 1.3.6.1.2.1.25.4.2.1.5`
? Look for `--password`. Behind it stands **Tide-88-Rope**
! snmpwalk -v2c -c public web01 1.3.6.1.2.1.25.4.2.1.5
~ ans sync: That is the user. The password stands a bit further on.
~ cmd /^snmpget .*25\.4\.2\.1\.5$/: `snmpget` needs one exact number. For a whole branch, take `snmpwalk`.
# Giving orders
## display > Reading and writing
SNMP can also **set** values. Some devices have a second community for this, from the factory `private`. Everybody who knows it can change things: a text on a display, a network card, or the whole configuration of a router.
? `snmpset` needs in addition the type and the new value. `s` means a text (string).
? `snmpset -v2c -c private printer1 NUMBER s 'Ready'`
? `snmpset -v2c -c private printer1 1.3.6.1.2.1.43.16.5.1.2.1.1 s 'Ready'`
! snmpset -v2c -c private printer1 1.3.6.1.2.1.43.16.5.1.2.1.1 s 'Ready'
~ cmd /snmpset .*-c public/: `public` may only read. For writing, the printer has the community `private`.
~ prog snmpset
## listen > A password for everybody
Somebody has done something right here: for web01, the monitoring uses a community that cannot be guessed. But versions 1 and 2c send it in plain text, with every single question, every few minutes.
? Open the file in the Packet Viewer, and look into the part Simple Network Management Protocol.
? Or in the terminal: `tcpdump -A -n -r /srv/captures/monitoring.pcap`
? The line `community:` contains **Harbour-Watch-3**
! tcpdump -A -n -r /srv/captures/monitoring.pcap
~ ans public: That works as well, until you close it. Which one does the monitoring use?
## silent > A password for everybody
In the configuration, an address stands behind this community. So web01 accepts it only from the computer of the monitoring. To all others it says nothing. That is better than nothing, but with UDP the address of the sender can be forged.
? `snmpget -v2c -c Harbour-Watch-3 web01 1.3.6.1.2.1.1.5.0`
? It takes some seconds, because snmpget tries it several times.
? The answer is `Timeout: No Response from web01`, so the word is **Timeout**
! snmpget -v2c -c Harbour-Watch-3 web01 1.3.6.1.2.1.1.5.0
~ ans web01: Then you have asked with another community. Take `Harbour-Watch-3`.
# Making it safe
## public > The configuration of snmpd
The program on Linux is called `snmpd`. Each line `rocommunity` opens a door for reading, `rwcommunity` one for writing. The line with `public` has no address behind it. So it is open for everybody.
? In the window web01: `sudo nano /etc/snmp/snmpd.conf`
? Delete the line `rocommunity public`, then `sudo systemctl restart snmpd`
? `sudo sed -i '/^rocommunity *public/d' /etc/snmp/snmpd.conf`, then restart
! [web01] sudo sed -i '/^rocommunity *public/d' /etc/snmp/snmpd.conf
! [web01] sudo systemctl restart snmpd
~ if !fileLike(web01:/etc/snmp/snmpd.conf, /^\s*rocommunity\s+public/m): The file is right. Now `sudo systemctl restart snmpd`
## user > Version 3
SNMP **version 3** has real users. The first password proves who asks (**auth**), the second one encrypts (**priv**). The tool writes only while the service is stopped, because snmpd stores its own data at the end.
? Three steps: `sudo systemctl stop snmpd`, create, `sudo systemctl start snmpd`
? The options: `-ro` only reading, `-a SHA -A password`, `-x AES -X password`, and at the end the name.
? `sudo net-snmp-create-v3-user -ro -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 monitor`
! [web01] sudo systemctl stop snmpd
! [web01] sudo net-snmp-create-v3-user -ro -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 monitor
! [web01] sudo systemctl start snmpd
~ if !active(web01, snmpd): snmpd is stopped at the moment. When the user exists: `sudo systemctl start snmpd`
~ if v3user && !progLike(web01:snmpd, /"monitor":\{/): The user is written down. Now start snmpd again, so that it reads the files.
## three > Version 3
`-l` sets the security level: `noAuthNoPriv`, `authNoPriv` or `authPriv`. Small letters `-a` and `-x` choose the methods, capital letters `-A` and `-X` are the passwords.
? `snmpget -v3 -l authPriv -u monitor ...`
? Then `-a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 web01` and the number of the name.
? `snmpget -v3 -l authPriv -u monitor -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 web01 1.3.6.1.2.1.1.5.0`
! snmpget -v3 -l authPriv -u monitor -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 web01 1.3.6.1.2.1.1.5.0
~ if snmp-denied: Refused. Compare the two passwords and the user name. `-A` belongs to SHA, `-X` to AES.
~ cmd /-l noAuthNoPriv/: So you ask without a password. The device wants more: `-l authPriv`
## only3 > Version 3
As long as an old door is open, the new lock is worth nothing. First check that the new way works, then close the old one. That is what you have done here.
? One line with `rocommunity` is left in the file.
? Delete it, and restart snmpd.
? `sudo sed -i '/^rocommunity/d' /etc/snmp/snmpd.conf`, then `sudo systemctl restart snmpd`
! [web01] sudo sed -i '/^rocommunity/d' /etc/snmp/snmpd.conf
! [web01] sudo systemctl restart snmpd
! snmpget -v2c -c Harbour-Watch-3 web01 1.3.6.1.2.1.1.5.0
~ if !fileLike(web01:/etc/snmp/snmpd.conf, /^\s*r[ow]community/m): The file is right. Now `sudo systemctl restart snmpd`
~ if !progLike(web01:snmpd, /"com":\[\{/): The communities are gone. Is the user `monitor` still there, and does snmpd run?
