# Running a zone

You look after the names of a company. Write records into a zone file, find the mistakes of a colleague, keep two servers in step, and stop giving the whole list to strangers.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/05-running-a-zone) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your first zone

### 1. On `ns1`, read `/etc/bind/db.harbourline.lab`. Which full name does the line `mail IN A ...` describe?

All public names of Harbourline stand in one text file. Read it slowly, from top to bottom. Most names in it are short, and the server completes them. This saves typing, and causes the most common mistake of all.

- On ns1: `cat /etc/bind/db.harbourline.lab`
- A name without a dot at the end gets the name of the zone added.

**Answer:** `mail.harbourline.lab`

### 2. Add `shop` with the address `203.0.113.22`, raise the serial, check the file with `named-checkzone`, and load it

The web shop needs a name. A new record is one line. But never forget the other three steps: the serial number, the check, the reload. If you only save the file, nothing happens, because the server read it a long time ago.

```
[ns1] sudo sed -i -e 's/2026111801/2026111802/' -e '$a shop    IN A    203.0.113.22' /etc/bind/db.harbourline.lab
[ns1] named-checkzone harbourline.lab /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 3. Ask the secondary server `203.0.113.19` for the SOA record. Which serial number does its copy have now?

You have changed one server. The world asks both. Did ns2 get the news? The serial number in the SOA record is the quickest way to find out. Compare it with the one in your file.

- With `@203.0.113.19` you ask ns2. The type is `soa`.
- `dig @203.0.113.19 harbourline.lab soa +short`

**Answer:** `2026111802`

## Martin's zone

### 4. Now Martin's zone. Check it: `named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab`. In which line is the first mistake?

The zone for the quay does not load, and Martin does not know why. The check reads the file as the server does. In front of each message stand the file and the line number. Take the first one.

- `named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab` on ns1
- The form is `file:line: near '...': reason`

**Answer:** `7`

### 5. Correct the address, and check again. Which name has a problem now?

Correct this line first. The right address is in your to-do list. Then check again. This is normal work: repair one mistake, check again, and see what is left.

- berth1 is `203.0.113.26`.
- `sudo nano /etc/bind/db.quay.harbourline.lab`, then the same check again.

**Answer:** `www.quay.harbourline.lab`

### 6. Remove the TXT line. Then look at the last warning, about the mail server: a dot is missing. Repair it, and load the zone

A CNAME stands alone, so the TXT line has to go. After that, the check says OK, but it also warns you: the mail server has no address. Look at its name, twice. Then load the zone.

```
[ns1] sudo sed -i -e 's/203.0.113.265/203.0.113.26/' -e '/IN TXT/d' -e 's/mail.harbourline.lab$/mail.harbourline.lab./' /etc/bind/db.quay.harbourline.lab
[ns1] named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab
[ns1] sudo rndc reload
```

## Strangers at the door

### 7. Be a stranger for a moment. On `pc1`, ask `ns1` for a copy of the whole zone: `dig @203.0.113.18 harbourline.lab axfr`. How many addresses (type A) do you get?

ns2 gets a copy of the zone. Who else? Try it from your own computer, which has no business with it. This is a normal question in a permitted test, and here you are testing your own server.

- `dig @203.0.113.18 harbourline.lab axfr`
- Count only the lines with type A: `| awk '$4=="A"' | wc -l`

**Answer:** `8`

### 8. Allow transfers only to `ns2` (203.0.113.19), and load the settings

The option is called `allow-transfer`. It is missing here, and BIND 9.18 then sends the zone to everybody. Write it into the options, so that it counts for all your zones at once. The semicolons are part of it.

```
[ns1] sudo sed -i 's/^    recursion no;/    recursion no;\n    allow-transfer { 203.0.113.19; };/' /etc/bind/named.conf.options
[ns1] sudo named-checkconf
[ns1] sudo rndc reload
```

### 9. Try the copy from `pc1` once more

Never trust a setting that you have not tested. Ask again, exactly as before.

```
dig @203.0.113.18 harbourline.lab axfr
```

### 10. The server has written down who was refused. Look into the journal of `named` on `ns1`. Which address was it?

The server does not only refuse, it also takes a note. In real life, such a line may be a curious student, or the beginning of something larger. Whoever wants your zone will try other things, too.

- The journal of the service is called `named`.
- On ns1: `sudo journalctl -u named | grep denied`

**Answer:** `10.20.4.21`

## Daily work

### 11. Does the way to `ns2` still work? Add `pier` with `203.0.113.27`, and make sure that both servers have it

A setting that is too strict is a mistake, too. Does ns2 still get its copy? Add another name, and look at both servers. If you forget the serial number, you will now see what happens.

```
[ns1] sudo sed -i -e 's/2026111802/2026111803/' -e '$a pier    IN A    203.0.113.27' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 12. `cctv-old` and `payroll-test` have been switched off for months. Remove both names from the zone, on both servers

The list has shown two names that nobody needs. Old names are more than untidy: the address may belong to another machine one day, and the name will still lead there. Delete both lines.

```
[ns1] sudo sed -i -e '/^cctv-old/d' -e '/^payroll-test/d' -e 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```
