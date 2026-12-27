# Zones and rules

The installer has left one rule on the new firewall, and it allows everything to everybody. Divide the company into zones, write down who may talk to whom, and let the default forbid the rest.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/02-zones-and-rules) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The map

### 1. Open the window Seawall and look at `Network`. In which **zone** is the card `eth2`, where the web server and the mail server are?

The firewall has four network cards. Each one belongs to a zone, and the rules speak about zones, not about cables. Compare the window with the picture in the Network Lab.

- Open `Seawall`, and there `Network`.
- Look at the line of `eth2`. The last column is the zone.

**Answer:** `dmz`

### 2. The card `eth3` leads to the database, and has no zone yet. Make a zone `servers`, put `eth3` into it, and **commit**

A card without a zone passes nothing on, whatever the rules say. The database gets a zone of its own, because it holds the most valuable data. Nothing counts before you press `Commit`.

- `Add zone`, `servers`, `OK`.
- In the line `eth3` choose `servers`.
- Then `Commit`, and once more `Commit` in the dialog

## One rule too many

### 3. Write the first rule of the plan: `office-out`, from `inside` to `outside` and `dmz`, only `tcp/80` and `tcp/443`. Commit

Your first rule. The people in the office need web pages, outside and on the own web server. Two zones as destination are allowed in one rule.

- Name `office-out`, source zone `inside`, destination zones `outside`, `dmz`, service `web`, action Allow, `OK`.
- Then `Commit`

### 4. Press `Commit` once more and read the **warnings**. Which rule stands above yours and catches everything first?

The firewall compares all rules with each other. If everything that fits your rule also fits one above it, yours never gets a packet. The hit counter would stay at 0 for ever.

- Press `Commit`. The dialog shows the result of the check, also when nothing has changed.
- It says: Rule '...' shadows rule 'office-out'.

**Answer:** `temporary`

### 5. Delete this rule, and commit. Now only what is written down is allowed

Now it gets quiet. From this moment on, the default counts: what is not allowed is forbidden. Some things will stop working, and that is good, because now you find out what is really needed.

- `Policies`, click `temporary`, `Delete`, `Commit`, `Commit`

## What the plan says

### 6. The customers cannot see the web page any more. Add `web-in`: from `outside` to `web01` in the `dmz`, ports 80 and 443. Then test it on `out1` with `curl http://web01/`

Customers may come in, but only to this one server, and only through its two doors. The source stays empty: it is the whole internet.

- On `out1`: `curl http://web01/`

### 7. Mail must come in. Make an address object `mail01` (`203.0.113.25`), and use it in the rule `mail-in`: from `outside`, `tcp/25`

An object is a name for an address. In half a year, everybody understands `mail01`. Nobody remembers `203.0.113.25`.

- `Policies`, `Security`, `Add`, name `mail-in`, and so on.
- `Commit`

### 8. The web server needs the database. Add `web-to-db`: **only** `web01`, only to `db01`, only `tcp/5432`

This is the most sensitive rule of the whole company: from the zone with the strangers to the zone with the data. So every field is filled. The mail server has no business there.

- Name `web-to-db`, all five fields filled, then `Commit`

### 9. You look after the servers. Add `admin`: SSH from `pc1` to the zones `dmz` and `servers`. Paige must not get in

Remote control is for administrators only. An object for one computer is a beginning. Better firewalls know the person, not only the address. You will see that in lab 9.

- Name `admin`, and `Commit`

## Finer work

### 10. `out2` is infected and should be blocked by the rule `block-bad`. But it still reaches every port of `web01`! Repair the **order**, and commit

Somebody has done the right thing in the wrong place. The rule `partner` allows the whole network of the partner, and the infected laptop is a part of it. The exception must come first.

- `Policies`, click `block-bad`, `Move to top`, `Commit`

### 11. Paige waits a long time when she clicks something that is forbidden. Add a rule `no-inside` for the source zone `inside` with the action **Reject**, as the last one

For your own people, a quick "no" is better than silence. The rule must be the last one for the zone inside, or it takes away what the others allow.

- After `Commit`, try on the computer of Paige or your own: `nc -zv db01 5432` says at once `Connection refused`

### 12. What the default forbids is not written into the log. Add a last rule `deny-all`, which denies everything and **logs** it

This rule forbids nothing new. But from now on you see what would otherwise be lost in silence. Some seconds later, the first lines arrive.

- `Commit`, then wait for the first hit.
- The number stands in the last column

### 13. Now look into the `Monitor`. One of your own servers in the DMZ knocks at a computer of the office, again and again. Which **port** does it want?

A web server answers visitors. It has no reason to begin a connection to a computer in the office. Port 445 is the file sharing of Windows, the usual way for malware to spread. The firewall has stopped it, but `web01` needs a doctor.

- `Monitor`, `Traffic`. Click the word `deny-all` in a line, then only these lines are left.
- Look for a source in the zone `dmz` and a destination in the zone `inside`.

**Answer:** `445`
