# A forged message
## source > Read the headers
The text says Mary, and the line From: says Mary. Both were written by the sender, so they prove nothing. The line `Received:` was written by the server of the ferry company. It has noted who really called.
? `cat ~/mail/bank-details.eml`
? The address stands in square brackets in the line `Received: from`.
? **198.51.100.66**, a rented server somewhere
~ ans 203.0.113.25: That is our own mail server. It has nothing to do with this message.
~ ans mary@harbourline.lab: That is what the sender claims. Which address has the server noted?
## none > Read the headers
The receiver tried to check the message. It asked DNS: who may send for harbourline.lab? There was no answer, because nobody at Harbourline ever wrote it down. So the message was let in.
? Look for the line `Authentication-Results`, and below it `spf=`.
? `grep -A3 Authentication ~/mail/bank-details.eml`
? **none**. There was nothing to check.
~ ans fail: That is what you will reach at the end of this lab. What does the line say?
# Who may send
## spf > SPF: who may send
Martin has written a list of all senders in `~/senders.txt`. From this list you make one line of text. It belongs to the domain itself, so the line begins with `@`. There may be only one SPF record for each name.
? On ns1: `sudo nano /etc/bind/db.harbourline.lab`. The parts are `v=spf1`, `mx`, `include:...`, and `-all` at the end.
? `@ IN TXT "v=spf1 mx include:_spf.northpier.example -all"`
? Raise the serial to 2026111802, then `sudo rndc reload harbourline.lab`.
! [ns1] echo '@ IN TXT "v=spf1 mx include:_spf.northpier.example -all"' | sudo tee -a /etc/bind/db.harbourline.lab
! [ns1] sudo sed -i 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneLike(ns1, harbourline.lab, TXT, /^v=spf1.*~all$/): `~all` only says "probably not". For this task be clear: `-all`
~ if zoneLike(ns1, harbourline.lab, TXT, /^v=spf1.*\+all$/): `+all` allows the whole world. You want `-all`.
~ if zoneLike(ns1, harbourline.lab, TXT, /^v=spf1(?!.*include)/): Northpier is missing. Look into `~/senders.txt` on pc1.
~ cmd /^sudo rndc/: Is the record in quotes? `named-checkzone harbourline.lab /etc/bind/db.harbourline.lab` shows mistakes.
## pass > SPF: who may send
Now play the receiver. `spfquery` does the same as a mail server: it asks DNS, goes through the record from left to right, and tells you which part has decided.
? You need the sender and the address of the server.
? `spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25`
! spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25
~ if spf-none: The answer is none, so your resolver still knows no SPF record. Is the zone loaded? An old answer in the cache is gone after a few minutes: `sleep 300`
## fail > SPF: who may send
The same question for the server that sent the false message. If this works, a strict receiver will not even take such a mail.
? Only the address behind `--ip` changes.
? `spfquery --mfrom mary@harbourline.lab --ip 198.51.100.66`, first line
? **fail**, because of `-all`
~ ans softfail: Then there is `~all` in your record. Change it to `-all`.
~ ans pass: Then your record allows too much. Look at it again.
# A signature
## selector > DKIM: a signature
SPF breaks when somebody forwards a mail. A signature does not. The mail server of Harbourline already signs every message. For the check, the receiver needs to know which key was used. That is the selector.
? `cat ~/mail/berth-4.eml`, and look for `DKIM-Signature`.
? The part begins with `s=`.
? **mail2026**
~ ans harbourline.lab: That is `d=`, the domain. The selector is `s=`.
~ ans rsa-sha256: That is `a=`, the method. The selector is `s=`.
## missing > DKIM: a signature
The receiver builds a name out of selector and domain, and asks for a TXT record. Do the same. For months, the server has been signing, and nobody could check it.
? The type is `txt`.
? `dig mail2026._domainkey.harbourline.lab txt`
? **NXDOMAIN**. The signature is there, the key is not.
~ ans noerror: Did you type the underscore in `_domainkey`?
## dkim > DKIM: a signature
The record is finished. The program that made the key has written it into a file, on ns1 in your home folder. It is too long for one text, so it stands in pieces. Do not type it, append the file to the zone.
? On ns1: `cat ~/mail2026.txt | sudo tee -a /etc/bind/db.harbourline.lab`
? Serial 2026111803, `sudo rndc reload harbourline.lab`
? On pc1: `opendkim-testkey -d harbourline.lab -s mail2026 -vvv`
! [ns1] cat ~/mail2026.txt | sudo tee -a /etc/bind/db.harbourline.lab
! [ns1] sudo sed -i 's/2026111802/2026111803/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
! sleep 60
! opendkim-testkey -d harbourline.lab -s mail2026 -vvv
~ if zoneLike(ns1, mail2026._domainkey.harbourline.lab, TXT, /MII/) && !dkim-ok: The key is in the zone. Test it from pc1. If it says "not found", your resolver still remembers the old no: `sleep 60`
~ if tried(/sudo cat .*>>/): The `>>` is done by your own shell, without root. Use `| sudo tee -a FILE`.
# What should happen then?
## dmarc > DMARC: both, and what then?
Now the third record connects both, and looks at the From: that people see. Begin gently: do nothing, only report. So you find out whether you have forgotten a sender.
? The name is `_dmarc`, the type TXT.
? `_dmarc IN TXT "v=DMARC1; p=none; rua=mailto:dmarc@harbourline.lab"`
? Serial and reload, as always.
! [ns1] echo '_dmarc IN TXT "v=DMARC1; p=none; rua=mailto:dmarc@harbourline.lab"' | sudo tee -a /etc/bind/db.harbourline.lab
! [ns1] sudo sed -i 's/2026111803/2026111804/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneLike(ns1, _dmarc.harbourline.lab, TXT, /p=(reject|quarantine)/): Too fast. First watch with `p=none`.
~ if zoneLike(ns1, _dmarc.harbourline.lab, TXT, /p=none/) && !zoneLike(ns1, _dmarc.harbourline.lab, TXT, /rua=mailto:/): Without `rua=mailto:dmarc@harbourline.lab` nobody sends you a report.
~ if zoneLike(ns1, _dmarc.harbourline.lab, TXT, /^v=DMARC1$/): The rest is missing. A semicolon outside of quotes begins a comment in a zone file. Put the whole text into quotes.
## report > A report
The ferry company has sent its first summary. Each record is one server that has used your name. Two you know from Martin's list. The third one has failed twice.
? `cat ~/mail/report-ferryline.xml`
? Look for `<dkim>fail</dkim><spf>fail</spf>`, and for the `<count>` above it.
? **41** messages, all from 198.51.100.66
~ ans 212: That is your own mail server, and it has passed.
~ ans 9: That is Northpier, and it has passed.
## reject > Step by step
Nobody is missing, and the forger is alone. So now the clear word: do not accept such messages at all.
? Change the line `_dmarc` in the zone file.
? `p=reject` in place of `p=none`. Then serial and reload.
! [ns1] sudo sed -i -e 's/p=none/p=reject/' -e 's/2026111804/2026111805/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
~ if zoneLike(ns1, _dmarc.harbourline.lab, TXT, /p=quarantine/): Quarantine means the spam folder. All real senders pass, so you can go on to `reject`.
## museum > Domains that send no mail
When the main door is locked, forgers try the side doors. The museum has a web page and no mail. Say it in one line, and nobody can misuse the name.
? The record belongs to the name `museum`.
? An SPF record without any allowed sender has only two parts.
? `museum IN TXT "v=spf1 -all"`
! [ns1] echo 'museum IN TXT "v=spf1 -all"' | sudo tee -a /etc/bind/db.harbourline.lab
! [ns1] sudo sed -i 's/2026111805/2026111806/' /etc/bind/db.harbourline.lab
! [ns1] sudo rndc reload harbourline.lab
## partner > DMARC: both, and what then?
These records are public, for every domain. So you can see how well your partners protect themselves, and attackers can see it, too. A domain without DMARC is a comfortable name for a forger.
? Ask for `_dmarc.ferryline.example`, type txt.
? Or `opendmarc-check ferryline.example`, which explains each part.
? **quarantine**: into the spam folder
~ ans reject: That is your own policy now. What does the ferry company have?
