# SPF, DKIM and DMARC

Anybody can write your name on a letter. Three records in DNS tell the world which mail is really yours, and what to do with the rest.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/08-mail-records) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A forged message

### 1. Read `~/mail/bank-details.eml`. From which IP address did this message really come?

The text says Mary, and the line From: says Mary. Both were written by the sender, so they prove nothing. The line `Received:` was written by the server of the ferry company. It has noted who really called.

- `cat ~/mail/bank-details.eml`
- The address stands in square brackets in the line `Received: from`.

**Answer:** `198.51.100.66`

### 2. What did the ferry company's server find out about SPF? The line `Authentication-Results` tells you

The receiver tried to check the message. It asked DNS: who may send for harbourline.lab? There was no answer, because nobody at Harbourline ever wrote it down. So the message was let in.

- Look for the line `Authentication-Results`, and below it `spf=`.
- `grep -A3 Authentication ~/mail/bank-details.eml`

**Answer:** `none`

## Who may send

### 3. On `ns1`, publish an SPF record for `harbourline.lab`: the MX and Northpier may send, all others may not

Martin has written a list of all senders in `~/senders.txt`. From this list you make one line of text. It belongs to the domain itself, so the line begins with `@`. There may be only one SPF record for each name.

```
[ns1] echo '@ IN TXT "v=spf1 mx include:_spf.northpier.example -all"' | sudo tee -a /etc/bind/db.harbourline.lab
[ns1] sudo sed -i 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 4. Test it for your own mail server: `spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25`

Now play the receiver. `spfquery` does the same as a mail server: it asks DNS, goes through the record from left to right, and tells you which part has decided.

```
spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25
```

### 5. And for the address of the forger? Which result do you get?

The same question for the server that sent the false message. If this works, a strict receiver will not even take such a mail.

- Only the address behind `--ip` changes.
- `spfquery --mfrom mary@harbourline.lab --ip 198.51.100.66`, first line

**Answer:** `fail`

## A signature

### 6. Now signatures. `~/mail/berth-4.eml` is a real message and is signed. Which selector (`s=`) stands in `DKIM-Signature`?

SPF breaks when somebody forwards a mail. A signature does not. The mail server of Harbourline already signs every message. For the check, the receiver needs to know which key was used. That is the selector.

- `cat ~/mail/berth-4.eml`, and look for `DKIM-Signature`.
- The part begins with `s=`.

**Answer:** `mail2026`

### 7. Receivers look for the key at `mail2026._domainkey.harbourline.lab`. Which status does dig show for this name?

The receiver builds a name out of selector and domain, and asks for a TXT record. Do the same. For months, the server has been signing, and nobody could check it.

- The type is `txt`.
- `dig mail2026._domainkey.harbourline.lab txt`

**Answer:** `nxdomain`

### 8. On `ns1`, the finished record is in `~/mail2026.txt`. Put it into the zone, and test it with `opendkim-testkey`

The record is finished. The program that made the key has written it into a file, on ns1 in your home folder. It is too long for one text, so it stands in pieces. Do not type it, append the file to the zone.

```
[ns1] cat ~/mail2026.txt | sudo tee -a /etc/bind/db.harbourline.lab
[ns1] sudo sed -i 's/2026111802/2026111803/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
sleep 60
opendkim-testkey -d harbourline.lab -s mail2026 -vvv
```

## What should happen then?

### 9. Publish a DMARC record that only watches at first: policy `none`, reports to `dmarc@harbourline.lab`

Now the third record connects both, and looks at the From: that people see. Begin gently: do nothing, only report. So you find out whether you have forgotten a sender.

```
[ns1] echo '_dmarc IN TXT "v=DMARC1; p=none; rua=mailto:dmarc@harbourline.lab"' | sudo tee -a /etc/bind/db.harbourline.lab
[ns1] sudo sed -i 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 10. A week later, the first report is there: `~/mail/report-ferryline.xml`. How many messages failed both checks?

The ferry company has sent its first summary. Each record is one server that has used your name. Two you know from Martin's list. The third one has failed twice.

- `cat ~/mail/report-ferryline.xml`
- Look for `<dkim>fail</dkim><spf>fail</spf>`, and for the `<count>` above it.

**Answer:** `41`

### 11. All real senders pass. Now be strict: change the policy to `reject`

Nobody is missing, and the forger is alone. So now the clear word: do not accept such messages at all.

```
[ns1] sudo sed -i -e 's/p=none/p=reject/' -e 's/2026111804/2026111805/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 12. `museum.harbourline.lab` never sends mail. Say so with an SPF record that allows nobody

When the main door is locked, forgers try the side doors. The museum has a web page and no mail. Say it in one line, and nobody can misuse the name.

```
[ns1] echo 'museum IN TXT "v=spf1 -all"' | sudo tee -a /etc/bind/db.harbourline.lab
[ns1] sudo sed -i 's/2026111805/2026111806/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 13. What does the ferry company want to happen with mail that is forged in its name? Look at its policy

These records are public, for every domain. So you can see how well your partners protect themselves, and attackers can see it, too. A domain without DMARC is a comfortable name for a forger.

- Ask for `_dmarc.ferryline.example`, type txt.
- Or `opendmarc-check ferryline.example`, which explains each part.

**Answer:** `quarantine`
