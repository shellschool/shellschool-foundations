# Four letters
## honest > What the server has written
The server that receives a mail does three checks and writes the results into the mail, in the header **Authentication-Results**. Your mail program can show it with "show original". First look at a mail in which everything is right.
? `cat mail/1-offer.eml`
? The signature is DKIM. Behind `dkim=pass` stands who has signed.
? `dkim=pass header.d=ship-supplies.example`. The domain is **ship-supplies.example**
! cat mail/1-offer.eml
~ ans mail01.harbourline.lab: That is our own server. It has done the checks. Who has signed? Look at `header.d=`.
~ ans s1: That is the selector, the name of the key. The domain stands behind `header.d=`.
## whose > SPF looks at the envelope
**SPF** asks: may this computer send mail for this domain? But it takes the domain from the **envelope**. The forger has used a domain of his own there, and for that one everything is in order.
? `cat mail/2-invoice.eml`
? Look at the line that begins with `spf=pass`. What stands behind `smtp.mailfrom=`?
? `smtp.mailfrom=bounce@cheap-host.example`, so the domain is **cheap-host.example**
! cat mail/2-invoice.eml
~ ans ship-supplies.example: That is what the reader sees. For which domain did SPF say pass? Look behind `smtp.mailfrom=`.
## noticed > DMARC compares
**DMARC** compares the domain in the visible `From:` with the domains that SPF and DKIM have confirmed. If none of them fits, the result is fail, no matter how many checks have passed. This comparison is called **alignment**.
? Look at the first line of the results.
? It ends with `header.from=ship-supplies.example`. That is the name that the reader sees.
? `dmarc=fail`. The check is **DMARC**
! grep -A4 Authentication mail/2-invoice.eml
~ ans dkim: DKIM says `none`: there is no signature at all. That is not the same as fail.
~ ans spf: SPF says pass, for the domain of the forger.
## record > SPF looks at the envelope
The owner of a domain writes into the DNS who may send for it. Everybody can read this list. `-all` at the end means: nobody else.
? SPF is a record of the type TXT.
? `dig +short TXT ship-supplies.example`
? `v=spf1 ip4:192.0.2.25 -all`. Allowed is **192.0.2.25**
! dig +short TXT ship-supplies.example
~ ans 198.51.100.77: From there came the forgery. Which address does the owner of the domain allow?
## forwarded > DKIM is a seal
**DKIM** is a signature over the text and some header lines. It travels with the mail. Forwarding changes the sending computer, and SPF fails. The signature remains valid, as long as nobody changes the mail.
? `cat mail/3-timetable.eml`. The two lines `Received` show the detour.
? One check fails, two pass. One of these two is DMARC itself, and it needs at least one witness.
? `dkim=pass header.d=ferry.example`. The witness is **DKIM**
! cat mail/3-timetable.eml
~ ans dmarc: DMARC gives the final result, but it needs a witness. Which one has confirmed the domain?
~ ans spf: SPF has failed, because the mail came from the server of Mary's private address.
# Our server as a judge
## forge > DMARC compares
A test shows more than any explanation. Paige has agreed, and the target is our own server. You send the same kind of forgery as in the second letter.
? In the window outside1, with `swaks`. The envelope is `--from`, the letter is `--header 'From: ...'`.
? `swaks --server mail01 --to paige@harbourline.lab --from bounce@cheap-host.example --header 'From: billing@ship-supplies.example'`
? Then look at it: `sudo cat /var/mail/paige` on mail01
! [outside1] swaks --server mail01 --to paige@harbourline.lab --from bounce@cheap-host.example --header 'From: billing@ship-supplies.example'
! [mail01] sudo cat /var/mail/paige
~ if swaks == "billing@ship-supplies.example paige@harbourline.lab": Now the envelope is forged as well, and SPF notices it. Take `bounce@cheap-host.example` for the envelope, and `--header` for the letter.
~ prog swaks
## wish > The policy
In the DMARC record, the owner says what should happen with forgeries: `p=none` only watch, `p=quarantine` into the spam folder, `p=reject` do not accept. `rua` is the address for reports.
? The record stands under a name of its own, with `_dmarc.` in front.
? `dig +short TXT _dmarc.ship-supplies.example`
? `v=DMARC1; p=reject; ...`. The wish is **reject**
! dig +short TXT _dmarc.ship-supplies.example
~ ans none: That is what our server has done (`dis=none`). What does the owner want? Look at `p=` in the DNS.
## strict > The policy
The receiver decides if he follows the wish. OpenDMARC only marks at first, so that nobody loses mails while testing. For Paige, a mark that nobody reads is worth nothing.
? On mail01: `sudo nano /etc/opendmarc.conf`, the line `RejectFailures`.
? Then `sudo systemctl restart opendmarc`
? `sudo sed -i 's/^RejectFailures.*/RejectFailures true/' /etc/opendmarc.conf`, then restart
! [mail01] sudo sed -i 's/^RejectFailures.*/RejectFailures true/' /etc/opendmarc.conf
! [mail01] sudo systemctl restart opendmarc
~ if fileLike(mail01:/etc/opendmarc.conf, /^RejectFailures\s+(true|yes)/im): The file is right. Now restart the service: `sudo systemctl restart opendmarc`
~ if !active(mail01, opendmarc): opendmarc is not running. `sudo journalctl -u opendmarc` shows why.
## refused > The policy
The refusal comes after the text, because the server must first see the line `From:`. The sending server gets the message back, and an honest sender would learn that something is wrong.
? Press the arrow key up in the window outside1, and repeat the command.
? Look for the line with `<**`.
? `550 5.7.1 rejected by DMARC policy for ship-supplies.example`. The number is **550**
! [outside1] swaks --server mail01 --to paige@harbourline.lab --from bounce@cheap-host.example --header 'From: billing@ship-supplies.example'
~ ans 250: Then it was accepted. Is `RejectFailures true` active? Restart opendmarc.
~ ans 5.7.1: That is the long form. The three digits stand in front of it.
## real > The policy
Whoever makes a server stricter must check that honest mail still arrives. ship1 is the real server of the supplier. It is on the SPF list, and it signs.
? In the window ship1: `swaks --server localhost --to paige@harbourline.lab --from ...`
? With `--server localhost`, its own mail server takes the mail, signs it and sends it on.
? `swaks --server localhost --to paige@harbourline.lab --from sales@ship-supplies.example`
! [ship1] swaks --server localhost --to paige@harbourline.lab --from sales@ship-supplies.example
! [mail01] sudo cat /var/mail/paige
~ cmd /--server mail01/: From ship1, take `--server localhost`. Its own mail server has to sign the mail.
# Our own signature
## sign > DKIM is a seal
Now protect your own name. The key pair exists, and the public half is in the DNS already. Only the program does not sign yet: `Mode v` means verify, `s` means sign.
? On mail01, four lines in `/etc/opendkim.conf` have to change.
? `Mode sv`, and the lines Domain, Selector and KeyFile without `#`.
? `sudo sed -i 's/^#\([DSK]\)/\1/; s/^Mode .*/Mode sv/' /etc/opendkim.conf`, then `sudo systemctl restart opendkim`
! [mail01] sudo sed -i 's/^#\([DSK]\)/\1/; s/^Mode .*/Mode sv/' /etc/opendkim.conf
! [mail01] sudo systemctl restart opendkim
~ if fileLike(mail01:/etc/opendkim.conf, /^Mode\s+sv/m) && fileLike(mail01:/etc/opendkim.conf, /^Domain\s+harbourline/m): The file is right. Restart the service: `sudo systemctl restart opendkim`
~ if fileLike(mail01:/etc/opendkim.conf, /^Mode\s+sv/m): The mode is right. The program also needs Domain, Selector and KeyFile, without the `#`.
## signed > DKIM is a seal
The signature is made on the way out. The receiver fetches your public key from the DNS, under `mail2026._domainkey.harbourline.lab`, and recalculates it.
? With swaks from your computer, through mail01.
? The sender must have the domain harbourline.lab.
? `swaks --server mail01 --to sam@ferry.example --from learner@harbourline.lab`
! swaks --server mail01 --to sam@ferry.example --from learner@harbourline.lab
~ if swaks: Has the mail left before you switched the signature on? Then send another one. The sender must end with `@harbourline.lab`.
# The limits
## lookalike > What none of them can stop
The checks answer one question: does the mail come from the domain that it names? They do not ask if it is the **right** domain. Anybody can buy a similar one and set everything up correctly.
? `cat mail/4-payment.eml`
? Compare letter by letter: harbourline, and what stands there.
? `harbour1ine.example`: the digit **1** stands where the letter l should be
! grep From: mail/4-payment.eml
~ ans l: That is the right letter. What stands in its place?
~ ans i: The i is right. Look at the character before it.
~ ans example: It is true that our domain does not end like that. But there is also a wrong character in the name itself.
