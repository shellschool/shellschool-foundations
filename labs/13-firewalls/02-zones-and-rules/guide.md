# The map
## zone > Zones
The firewall has four network cards. Each one belongs to a zone, and the rules speak about zones, not about cables. Compare the window with the picture in the Network Lab.
? Open `Seawall`, and there `Network`.
? Look at the line of `eth2`. The last column is the zone.
? `eth2` is in the zone **dmz**
~ ans outside: That is `eth1`, the line to the internet.
~ ans inside: That is `eth0`, the office.
## servers > Zones
A card without a zone passes nothing on, whatever the rules say. The database gets a zone of its own, because it holds the most valuable data. Nothing counts before you press `Commit`.
? In `Network`, the button `Add zone` asks for a name.
? Then choose `servers` in the line of `eth3`.
? `Add zone`, `servers`, `OK`. In the line `eth3` choose `servers`. Then `Commit`, and once more `Commit` in the dialog
~ if !seazone(eth3, servers) && committed(1): You have committed, but `eth3` is not in the zone `servers` yet. Choose it in the last column.
# One rule too many
## office > Writing a rule
Your first rule. The people in the office need web pages, outside and on the own web server. Two zones as destination are allowed in one rule.
? `Policies`, then `Add`. In each field you type a word and press Enter.
? Source zone: `inside`. Destination zone: `outside` and `dmz`. Service: `web`.
? Name `office-out`, source zone `inside`, destination zones `outside`, `dmz`, service `web`, action Allow, `OK`. Then `Commit`
~ if committed(1) && nosearule(office-out): There is no rule with the name `office-out` in the running configuration. Did you commit?
## shadow > First match, and shadows
The firewall compares all rules with each other. If everything that fits your rule also fits one above it, yours never gets a packet. The hit counter would stay at 0 for ever.
? Press `Commit`. The dialog shows the result of the check, also when nothing has changed.
? It says: Rule '...' shadows rule 'office-out'.
? The rule is called **temporary**. Its description says that it should have been removed long ago
~ ans partner: This one shadows another rule, that comes later. Which one shadows `office-out`?
~ ans office-out: That is your own rule. Which one stands above it?
## remove > First match, and shadows
Now it gets quiet. From this moment on, the default counts: what is not allowed is forbidden. Some things will stop working, and that is good, because now you find out what is really needed.
? Click the rule `temporary`, so that it is marked.
? Then `Delete`, and `Commit`.
? `Policies`, click `temporary`, `Delete`, `Commit`, `Commit`
~ if nosearule(temporary) && noreach(pc2, 198.51.100.10, 443): The rule is gone, but the office does not get out. Open `office-out`: source zone `inside`, destination zones `outside` and `dmz`, service `web`.
~ if nosearule(temporary) && noreach(pc2, web01, 80): The office gets out, but not to the own web server. The zone `dmz` is missing in the destination of `office-out`.
~ if nosearule(temporary) && reach(pc2, web01, 22): Port 22 is open for the office. The service of `office-out` should be `web`, not any.
# What the plan says
## webin > The DMZ
Customers may come in, but only to this one server, and only through its two doors. The source stays empty: it is the whole internet.
? `Add`: source zone `outside`, destination zone `dmz`, destination address `web01`, service `web`.
? The name is `web-in`. Do not forget to commit.
? On `out1`: `curl http://web01/`
~ if reach(out1, web01, 80) && noreach(out1, web01, 443): Port 80 works, 443 does not. Use the service object `web`, it has both.
~ if reach(out1, web01, 22): Strangers can reach the SSH port. The field Service is empty, and that means any.
~ if searule(web-in) && noreach(out1, web01, 80): The rule is there, but it does not fit. Look at zones and address: from `outside`, to `dmz`, destination `web01`.
## mail > Writing a rule
An object is a name for an address. In half a year, everybody understands `mail01`. Nobody remembers `203.0.113.25`.
? First `Objects`, `Addresses`, `Add`: name `mail01`, address `203.0.113.25`.
? Then the rule: source zone `outside`, destination zone `dmz`, destination address `mail01`, service `tcp/25`.
? `Policies`, `Security`, `Add`, name `mail-in`, and so on. `Commit`
~ if reach(out1, mail01, 25) && !searule(mail-in, dst=mail01): Mail comes in. But the task wants the object `mail01` as the destination of a rule with the name `mail-in`.
~ if reach(out1, web01, 25): The rule is open for the whole DMZ. Set the destination address `mail01`.
## db > The DMZ
This is the most sensitive rule of the whole company: from the zone with the strangers to the zone with the data. So every field is filled. The mail server has no business there.
? From `dmz`, source address `web01`, to `servers`, destination address `db01`.
? The service object is called `postgres`, or you write `tcp/5432`.
? Name `web-to-db`, all five fields filled, then `Commit`
~ if reach(mail01, db01, 5432): The mail server can reach the database as well. Set the source address `web01`.
~ if reach(web01, db01, 22): Only port 5432 is needed. Set the service.
~ if reach(pc2, db01, 5432): The rule is open for the office, too. Set the source zone `dmz`.
## admin > Writing a rule
Remote control is for administrators only. An object for one computer is a beginning. Better firewalls know the person, not only the address. You will see that in lab 9.
? Source zone `inside`, source address `pc1`.
? Destination zones `dmz` and `servers`, service `ssh`.
? Name `admin`, and `Commit`
~ if reach(pc2, web01, 22): Paige gets in, too. The source address `pc1` is missing.
~ if reach(pc1, web01, 22) && noreach(pc1, db01, 22): It works for the DMZ. Add the zone `servers` to the destination.
# Finer work
## order > First match, and shadows
Somebody has done the right thing in the wrong place. The rule `partner` allows the whole network of the partner, and the infected laptop is a part of it. The exception must come first.
? Click `block-bad`. With the buttons you can move it.
? It must stand above `partner`. `Move to top` is safest: then it also counts for the web page.
? `Policies`, click `block-bad`, `Move to top`, `Commit`
~ if noreach(out2, web01, 22) && reach(out2, web01, 80): SSH is blocked, but the laptop still sees the web page, because `web-in` comes first. Move `block-bad` to the top.
~ if nosearule(partner): The partner still needs his access. Only the laptop should be blocked. Use Revert or Reset.
## reject > Deny or reject
For your own people, a quick "no" is better than silence. The rule must be the last one for the zone inside, or it takes away what the others allow.
? `Add`: name `no-inside`, source zone `inside`, everything else empty, action `Reject`.
? If a rule is marked, `Add` puts the new one below it. Without a mark, it goes to the end.
? After `Commit`, try on the computer of Paige or your own: `nc -zv db01 5432` says at once `Connection refused`
~ if says(pc2, web01, 80, refused): Now even the allowed things are refused. `no-inside` stands too far up. Move it down to the end.
~ if says(out1, db01, 5432, refused): Strangers get an answer as well. Set the source zone `inside`.
~ if searule(no-inside, action=deny): Deny is silent. Choose `Reject (with an answer)`.
## cleanup > The last rule
This rule forbids nothing new. But from now on you see what would otherwise be lost in silence. Some seconds later, the first lines arrive.
? `Add`, name `deny-all`, all fields empty, action `Deny`, and `Log at session end` switched on.
? It must stand at the very end, below `no-inside`.
? `Commit`, then wait for the first hit. The number stands in the last column
~ if searule(deny-all, action=deny log=0): The rule denies, but it does not write. Open it, and switch on the log.
~ if searule(deny-all) && noreach(out1, web01, 80): Now nobody gets in any more. `deny-all` stands too far up. Move it to the end.
~ if searule(deny-all, action=deny log=1): Good. Now wait a moment, until somebody tries something forbidden.
## intruder > The last rule
A web server answers visitors. It has no reason to begin a connection to a computer in the office. Port 445 is the file sharing of Windows, the usual way for malware to spread. The firewall has stopped it, but `web01` needs a doctor.
? `Monitor`, `Traffic`. Click the word `deny-all` in a line, then only these lines are left.
? Look for a source in the zone `dmz` and a destination in the zone `inside`.
? `203.0.113.20` to `10.20.4.21`, port **445**
~ ans 203.0.113.20: That is the server that knocks, web01. Which port does it want?
~ ans 5432: That is allowed for web01. Look at the lines with the action deny.
