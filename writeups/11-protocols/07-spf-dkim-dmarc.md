# SPF, DKIM and DMARC: is this sender real?

Three checks decide today if a sender may use a name. Read their results in real cases, let the server refuse forgeries, sign your own mail, and see what none of the three can stop.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/07-spf-dkim-dmarc) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Four letters

### 1. Start with an honest mail, `mail/1-offer.eml`. Read the lines of `Authentication-Results`. Which domain has **signed** the mail?

The server that receives a mail does three checks and writes the results into the mail, in the header **Authentication-Results**. Your mail program can show it with "show original". First look at a mail in which everything is right.

- `cat mail/1-offer.eml`
- The signature is DKIM. Behind `dkim=pass` stands who has signed.

**Answer:** `ship-supplies.example`

### 2. Now the letter with the bank account, `mail/2-invoice.eml`. SPF says pass! But for which **domain**?

**SPF** asks: may this computer send mail for this domain? But it takes the domain from the **envelope**. The forger has used a domain of his own there, and for that one everything is in order.

- `cat mail/2-invoice.eml`
- Look at the line that begins with `spf=pass`. What stands behind `smtp.mailfrom=`?

**Answer:** `cheap-host.example`

### 3. Which of the three checks in this mail says **fail**?

**DMARC** compares the domain in the visible `From:` with the domains that SPF and DKIM have confirmed. If none of them fits, the result is fail, no matter how many checks have passed. This comparison is called **alignment**.

- Look at the first line of the results.
- It ends with `header.from=ship-supplies.example`. That is the name that the reader sees.

**Answer:** `dmarc`

### 4. Who may really send for the supplier? Ask the name server for the SPF record of `ship-supplies.example`. Which **IP address** is allowed?

The owner of a domain writes into the DNS who may send for it. Everybody can read this list. `-all` at the end means: nobody else.

- SPF is a record of the type TXT.
- `dig +short TXT ship-supplies.example`

**Answer:** `192.0.2.25`

### 5. `mail/3-timetable.eml` is honest, too. Mary has it forwarded from her private address, and so SPF **fails**. Which check has saved the mail?

**DKIM** is a signature over the text and some header lines. It travels with the mail. Forwarding changes the sending computer, and SPF fails. The signature remains valid, as long as nobody changes the mail.

- `cat mail/3-timetable.eml`. The two lines `Received` show the detour.
- One check fails, two pass. One of these two is DMARC itself, and it needs at least one witness.

**Answer:** `dkim`

## Our server as a judge

### 6. Paige has asked for a test. From `outside1`, send her a mail with the envelope `bounce@cheap-host.example`, and `From: billing@ship-supplies.example` in the letter

A test shows more than any explanation. Paige has agreed, and the target is our own server. You send the same kind of forgery as in the second letter.

```
[outside1] swaks --server mail01 --to paige@harbourline.lab --from bounce@cheap-host.example --header 'From: billing@ship-supplies.example'
[mail01] sudo cat /var/mail/paige
```

### 7. It has arrived, only marked. What does the supplier **want** to happen with such mails? Look at the record `_dmarc.ship-supplies.example`

In the DMARC record, the owner says what should happen with forgeries: `p=none` only watch, `p=quarantine` into the spam folder, `p=reject` do not accept. `rua` is the address for reports.

- The record stands under a name of its own, with `_dmarc.` in front.
- `dig +short TXT _dmarc.ship-supplies.example`

**Answer:** `reject`

### 8. Our server ignores this wish. Set `RejectFailures` to `true` in `/etc/opendmarc.conf` on `mail01`, and restart `opendmarc`

The receiver decides if he follows the wish. OpenDMARC only marks at first, so that nobody loses mails while testing. For Paige, a mark that nobody reads is worth nothing.

```
[mail01] sudo sed -i 's/^RejectFailures.*/RejectFailures true/' /etc/opendmarc.conf
[mail01] sudo systemctl restart opendmarc
```

### 9. Send the forgery once more. With which **number** does our server refuse it?

The refusal comes after the text, because the server must first see the line `From:`. The sending server gets the message back, and an honest sender would learn that something is wrong.

- Press the arrow key up in the window outside1, and repeat the command.
- Look for the line with `<**`.

**Answer:** `550`

### 10. And the real supplier? Send Paige a mail from `ship1`, through its own mail server (`--server localhost`), from `sales@ship-supplies.example`

Whoever makes a server stricter must check that honest mail still arrives. ship1 is the real server of the supplier. It is on the SPF list, and it signs.

```
[ship1] swaks --server localhost --to paige@harbourline.lab --from sales@ship-supplies.example
[mail01] sudo cat /var/mail/paige
```

## Our own signature

### 11. Our own mails go out unsigned. In `/etc/opendkim.conf`, set `Mode` to `sv`, and remove the `#` in front of Domain, Selector and KeyFile. Then restart `opendkim`

Now protect your own name. The key pair exists, and the public half is in the DNS already. Only the program does not sign yet: `Mode v` means verify, `s` means sign.

```
[mail01] sudo sed -i 's/^#\([DSK]\)/\1/; s/^Mode .*/Mode sv/' /etc/opendkim.conf
[mail01] sudo systemctl restart opendkim
```

### 12. Send a mail to `sam@ferry.example` through `mail01`. It arrives with a signature of `harbourline.lab`

The signature is made on the way out. The receiver fetches your public key from the DNS, under `mail2026._domainkey.harbourline.lab`, and recalculates it.

```
swaks --server mail01 --to sam@ferry.example --from learner@harbourline.lab
```

## The limits

### 13. The last mail, `mail/4-payment.eml`, passes all three checks, and it is still a fraud. Look very closely at the sender. Which **character** in the domain is wrong?

The checks answer one question: does the mail come from the domain that it names? They do not ask if it is the **right** domain. Anybody can buy a similar one and set everything up correctly.

- `cat mail/4-payment.eml`
- Compare letter by letter: harbourline, and what stands there.

**Answer:** `1`
