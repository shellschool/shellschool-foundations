# Locked out
## state > Two helpers, one kernel
On Ubuntu, ufw is installed but switched off. So a fresh server is open, until somebody thinks of it.
? First log in: `ssh test01`. The first time, SSH asks if you trust the server: `yes`.
? Then `sudo ufw status`
? It says `Status: inactive`. The answer is **inactive**
! ssh test01
! sudo ufw status
! exit
~ cmd /^ufw /: Only root may ask. Put `sudo` in front.
~ ans active: That will be so in a minute. Read once more what stands there now.
## lockout > Switching it on without locking yourself out
This happens to everybody once, better here than at work. ufw even warns you. Your open session goes on, because its packets belong to a known connection. The next login is a new one, and nobody has allowed it.
? In the session on `test01`: `sudo ufw enable`, and `y`.
? Then a second login from `pc1`. The simplest way: `exit`, and then `ssh -o ConnectTimeout=5 test01`
? Wait until `Connection timed out` appears. That is the moment in which people begin to sweat
! ssh test01
! sudo ufw enable
! exit
! ssh -o ConnectTimeout=5 test01
~ if ufwon(test01) && says(pc1, test01, 22, open): You have allowed SSH already. That is right, but here we want to see the mistake. `sudo ufw delete allow OpenSSH`, or whatever you have added.
~ if ufwon(test01): The firewall is on. Now try to log in once more from `pc1`: `ssh -o ConnectTimeout=5 test01`
~ if ufwon(web01): Stop, that was web01! Do the experiment on `test01`.
## rescue > Switching it on without locking yourself out
If the old session is still open, use it. If not, there is the console of the data centre: the window `test01`. It works without the network, like a keyboard at the machine.
? Open the window `test01` on the desktop.
? The rule is `allow OpenSSH`.
? In the window `test01`: `sudo ufw allow OpenSSH`
! [test01] sudo ufw allow OpenSSH
~ cmd /ufw disable/: Then the door is open again, but the firewall is off. Allow SSH, and switch it on again.
~ cmd /^ssh .*test01/: The network does not lead there any more. Use the window `test01`, the emergency console.
# The right way
## right > Switching it on without locking yourself out
First the door, then the wall. Afterwards you test with a new login, while the old window is still open.
? `ssh web01`, and there two commands.
? `sudo ufw allow OpenSSH`
? `sudo ufw enable`
! ssh web01
! sudo ufw allow OpenSSH
! sudo ufw enable
~ if ufwon(web01) && noreach(pc1, web01, 22): Locked out again! Go to the window `web01`, and type `sudo ufw allow OpenSSH`.
~ if fwLike(web01, /ufw-user-input .*--dport 22/): The door is open. Now `sudo ufw enable`.
## web > ufw in daily work
Everything that you did not think of is closed now. That is how it should be. A profile is easier to read in the list than two numbers, and it cannot be mistyped.
? `sudo ufw app list` shows the names.
? The name has a space, so it needs quotes.
? `sudo ufw allow "Nginx Full"`
! sudo ufw app list
! sudo ufw allow "Nginx Full"
~ cmd /ufw allow Nginx Full/: The shell sees two words. Put the name in quotes: `"Nginx Full"`
~ if reach(guest1, web01, 80) && noreach(guest1, web01, 443): Port 80 is open, but not 443. The profile `Nginx Full` contains both.
~ if reach(guest1, web01, 8080): Port 8080 is a test page. It should stay closed.
## office > ufw in daily work
As long as the wide rule is there, the narrow one changes nothing. In this order you never lose the connection: first add, then delete.
? The words are `allow from NETWORK to any port 22 proto tcp`.
? `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp`
? Then `sudo ufw delete allow OpenSSH`
! sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp
! sudo ufw delete allow OpenSSH
~ if ufwon(web01) && noreach(pc1, web01, 22): Now the office is locked out as well. At the console `web01`: `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp`
~ if fwLike(web01, /-s 10\.20\.4\.0\/24 .*--dport 22/) && reach(guest1, web01, 22): The narrow rule is there. The wide one is still there, too: `sudo ufw status numbered`
~ cmd /ufw delete \d/: After each deletion, the numbers change. Look again with `sudo ufw status numbered`.
## first > ufw in daily work
At the end of the list, this rule would be useless, because `Nginx Full` allows port 80 for everybody before. `insert` takes the number of the place.
? `sudo ufw insert 1 ...`
? `deny from` and the address.
? `sudo ufw insert 1 deny from 10.20.30.66`
! sudo ufw insert 1 deny from 10.20.30.66
! sudo ufw status numbered
~ cmd /^sudo ufw deny from/: This rule stands at the end. Delete it (`sudo ufw delete deny from 10.20.30.66`), and use `insert 1`.
~ if noreach(guest1, web01, 80): Now all guests are locked out. Forbid only `10.20.30.66`.
## log > The log of ufw
ufw writes down what its default has denied. This one comes from a camera. Somebody has taken it over, and it looks for other devices with an old login.
? `sudo tail /var/log/ufw.log`, or `sudo journalctl -k | grep UFW`. If there is nothing yet, wait half a minute.
? Which address stands behind `SRC=` again and again, and which number behind `DPT=`?
? `SRC=10.20.30.80 ... DPT=23`. The answer is **23**, that is Telnet
! sudo grep "UFW BLOCK" /var/log/ufw.log | tail -5
~ ans 80: Port 80 is open, so it is not in this log. Look at `DPT=` in the lines with `SRC=10.20.30.80`.
~ ans /^[345]\d{4}$/i: That is the source port, `SPT`. Take the number behind `DPT=`.
# Zones
## zone > Zones in firewalld
firewalld always asks first which card a packet comes from. Here both cards are in the same zone, so guests and office get the same. That is the mistake that you will repair.
? First `ssh files01`.
? `sudo firewall-cmd --get-active-zones`
? The first line is the name: **public**
! exit
! ssh files01
! sudo firewall-cmd --get-active-zones
~ ans default: That only means that it is the zone for everything without an own zone. The name stands before the bracket.
## permanent > Now or for good
The files are the memory of firewalld. `--permanent` writes only into the files, and `--reload` reads them. Forget one of the two, and it works only today, or only tomorrow.
? The name of the service is `samba`.
? `sudo firewall-cmd --permanent --add-service=samba`
? Then `sudo firewall-cmd --reload`
! exit
! ssh files01
! sudo firewall-cmd --permanent --add-service=samba
! sudo firewall-cmd --reload
~ if reach(pc1, files01, 445) && noafterboot(files01, pc1, files01, 445): It works now, but a restart would forget it. Say it once more with `--permanent`, or use `--runtime-to-permanent`.
~ if noreach(pc1, files01, 445) && afterboot(files01, pc1, files01, 445): It is written into the files, but not loaded: `sudo firewall-cmd --reload`
## dmz > Zones in firewalld
Now the two cards get different rules. A card can only be in one zone, so `--change-interface` takes it out of the old one. What the guests may do now stands in the zone `dmz`, and nowhere else.
? Three commands with `--permanent --zone=dmz`, and a `--reload` at the end.
? `--change-interface=eth1`, `--remove-service=ssh`, `--add-service=http`
? Three commands, because one command takes only one kind of change: `sudo firewall-cmd --permanent --zone=dmz --change-interface=eth1`, then the same with `--remove-service=ssh`, then with `--add-service=http`. At the end `sudo firewall-cmd --reload`
! sudo firewall-cmd --permanent --zone=dmz --change-interface=eth1
! sudo firewall-cmd --permanent --zone=dmz --remove-service=ssh
! sudo firewall-cmd --permanent --zone=dmz --add-service=http
! sudo firewall-cmd --reload
~ if zone(files01, eth0, dmz): That is the card of the office! Bring `eth0` back into `public`. If you are locked out, use the window `files01`.
~ if zone(files01, eth1, dmz) && reach(guest1, 10.20.30.30, 22): The card is in the right zone. But `dmz` has SSH open from the start. Remove the service `ssh` there.
~ if zone(files01, eth1, dmz) && noreach(guest1, 10.20.30.30, 80): The guests do not see the web page yet. Add the service `http` to the zone `dmz`.
~ if zone(files01, eth1, dmz): It works now. Is it also permanent? `sudo firewall-cmd --runtime-to-permanent`
~ if reach(guest1, 10.20.30.30, 445): `eth1` is still in the zone `public`. If you have used `--permanent`, a `--reload` is missing.
## rich > Zones in firewalld
A service is open for everybody in the zone. A rich rule can name a source as well. As always: first the new rule, then remove the old one. You are connected over SSH right now.
? The rule stands in quotes: `rule family="ipv4" source address="..." service name="ssh" accept`
? `sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="10.20.4.21" service name="ssh" accept'`
? Then `sudo firewall-cmd --permanent --remove-service=ssh`, and `sudo firewall-cmd --reload`
! sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="10.20.4.21" service name="ssh" accept'
! sudo firewall-cmd --permanent --remove-service=ssh
! sudo firewall-cmd --reload
~ if noreach(pc1, files01, 22): You are locked out for new logins. Keep your session, or use the window `files01`, and add the rich rule for `10.20.4.21`.
~ if fwLike(files01, /ip saddr 10\.20\.4\.21 tcp dport 22/) && reach(pc2, files01, 22): Your rule is there, but the service `ssh` still opens the port for all. Remove it from the zone `public`.
~ if noreach(pc2, files01, 22): It works now. For after a restart: `sudo firewall-cmd --runtime-to-permanent`
## timer > Now or for good
Nobody remembers to close a port that was opened "for a moment". With a timeout, nobody has to. It cannot be combined with `--permanent`, for a good reason.
? `--add-port` wants the port and the protocol, with a slash.
? Five minutes are 300 seconds: `--timeout=300`, or `--timeout=5m`
? `sudo firewall-cmd --add-port=8080/tcp --timeout=300`
! sudo firewall-cmd --add-port=8080/tcp --timeout=300
~ if reach(pc2, files01, 8080) && afterboot(files01, pc2, files01, 8080): The port is open for good. Remove it (`--permanent --remove-port=8080/tcp`, `--reload`), and open it with `--timeout`.
~ if reach(pc2, files01, 8080): It is open, but nothing closes it. Remove it with `--remove-port=8080/tcp`, and add it again with `--timeout=300`.
