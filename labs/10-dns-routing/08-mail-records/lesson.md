# SPF, DKIM and DMARC

## What you'll learn
- Why it is so easy to forge a sender
- What SPF, DKIM and DMARC each check
- How to write and test the three records
- How to become strict without losing your own mail

## A letter with a false sender
When mail was invented, nobody thought of fraud. The program that delivers a message **says itself** who the sender is, and nobody checks. It is like a letter: anybody can write any name on the envelope, and another one on the paper inside.

| Sender | Where | Who sees it |
|---|---|---|
| **Envelope** (MAIL FROM, later `Return-Path`) | Between the mail servers | Almost nobody |
| **Header From** (`From:`) | In the message | Everybody. This is the name in your mail program |

This is used every day: "Our bank account has changed", with the name of the boss. The best protection is a call back on a known number. The second best stands in DNS.

### Read the headers
Every server on the way writes a line on top. The most honest line is the topmost `Received:`, because your own (or the receiver's) server has written it. In square brackets stands the address that really called:

```
Received: from host66.sunrise-host.example (host66.sunrise-host.example [198.51.100.66])
    by mx.ferryline.example with ESMTP id 7c31f0a2
Authentication-Results: mx.ferryline.example;
    spf=none smtp.mailfrom=harbourline.lab;
    dkim=none;
    dmarc=none header.from=harbourline.lab
From: Mary Oakley <mary@harbourline.lab>
```

`Authentication-Results` is the summary of the receiver. `none` means: the owner of the domain has not said anything, so there was nothing to check.

## SPF: who may send
**SPF** (Sender Policy Framework) is a TXT record at the domain. It lists the servers that may send in its name. The receiver compares the list with the address that calls.

```
@   IN TXT  "v=spf1 mx include:_spf.northpier.example -all"
```

| Part | Means |
|---|---|
| `v=spf1` | This is an SPF record. Exactly one is allowed for each name |
| `mx` | The mail servers from the MX records |
| `a` | The address of the domain |
| `ip4:203.0.113.25`, `ip6:...` | This address or network |
| `include:DOMAIN` | Everybody that the other record allows. For providers |
| `-all` | All others: **fail** |
| `~all` | All others: **softfail**, so "probably not". For the time of testing |

It is read from left to right. The first part that fits decides. `+all` would allow the whole world, and is always a mistake. At most **ten** parts may lead to more DNS questions (`mx`, `a`, `include`...), otherwise the result is `permerror`.

Check it before others do:

```
$ spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25
pass
harbourline.lab: 203.0.113.25 is authorized to use 'mary@harbourline.lab' in 'mfrom' identity (mechanism 'mx' matched)
...
```

On Debian and Ubuntu, this program comes with the package `spf-tools-perl`. The package `spfquery` holds another program with other options (`--sender` in place of `--mfrom`).

**What SPF does not do:** it looks only at the envelope. And when somebody forwards a message, it comes from a server that is not on the list.

## DKIM: a signature
**DKIM** (DomainKeys Identified Mail) signs each message. The mail server has a private key. It calculates a signature over important headers and the text, and writes it into the message. The **public** key is in DNS.

```
DKIM-Signature: v=1; a=rsa-sha256; d=harbourline.lab; s=mail2026;
    h=Date:From:To:Subject; bh=...; b=...
```

| Part | Means |
|---|---|
| `d=` | The domain that signs |
| `s=` | The **selector**: which of the keys of this domain |
| `h=` | The headers that are protected |
| `bh=`, `b=` | Checksum of the text, and the signature |

From `s` and `d`, the receiver builds a name: `SELECTOR._domainkey.DOMAIN`, here `mail2026._domainkey.harbourline.lab`. There he finds the key:

```
mail2026._domainkey  IN  TXT  ( "v=DKIM1; h=sha256; k=rsa; "
      "p=MIIBIjANBgkqh..." )
```

A text in DNS may have at most 255 characters, a key has more. So it is cut into pieces in quotes, and the brackets keep the lines together. The program `opendkim-genkey` writes this file for you.

If the signature fits, two things are certain: the owner of `d=` has sent the message, and nobody has changed it. It also survives forwarding. With the selector, you can use several keys at once, and replace the old one once a year.

```
$ opendkim-testkey -d harbourline.lab -s mail2026 -vvv
opendkim-testkey: key OK
```

`key not secure` in the output only means that the zone is not signed with DNSSEC.

## DMARC: both, and what then?
**DMARC** closes the gap. It demands that SPF or DKIM passes **and** that the domain fits the `From:` that people see. This is called **alignment**. And it tells the receiver what to do with the rest.

```
_dmarc  IN TXT  "v=DMARC1; p=none; rua=mailto:dmarc@harbourline.lab"
```

| Part | Means |
|---|---|
| `p=none` | Do nothing, only report |
| `p=quarantine` | Into the spam folder |
| `p=reject` | Do not accept it at all |
| `rua=mailto:...` | Where the daily summaries go |
| `sp=` | Another policy for subdomains. Without it, `p` counts for them as well |
| `pct=` | Only for this percentage of the messages |

### Step by step
Whoever begins with `reject` often throws away his own mail: the shop system, the newsletter, the invoices from the cloud. So:

1. SPF and DKIM for all senders that you know
2. DMARC with `p=none`, and read the reports for some weeks
3. Add forgotten senders
4. `p=quarantine`, then `p=reject`

### A report
The summaries are XML files. For each address that has sent in your name there is a `<record>`:

```
<source_ip>198.51.100.66</source_ip>
<count>41</count>
<policy_evaluated><disposition>none</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated>
```

Known addresses with `pass` are fine. Unknown addresses with twice `fail` are forgers, or a sender that somebody has forgotten.

## Domains that send no mail
Forgers like names that nobody looks after. So protect them, too:

```
museum  IN TXT  "v=spf1 -all"
```

Nobody may send. For a whole domain, add `MX 0 .`, which means: no mail here at all.

## What remains
None of this stops a mail from `harbour1ine.example`, a domain that only **looks** like yours and has perfect records of its own. And it does not say that the contents are true. The records prove the domain, not the honesty of the sender. Since 2024, large mail providers demand SPF, DKIM and DMARC from everybody who sends many messages.

## Walkthrough
1. `cat ~/mail/bank-details.eml`: 198.51.100.66
2. spf=none
3. On ns1, in `/etc/bind/db.harbourline.lab`: `@ IN TXT "v=spf1 mx include:_spf.northpier.example -all"`, raise the serial, `sudo rndc reload`
4. `spfquery --mfrom mary@harbourline.lab --ip 203.0.113.25`: pass
5. The same with 198.51.100.66: fail
6. `grep -A2 DKIM ~/mail/berth-4.eml`: s=mail2026
7. `dig mail2026._domainkey.harbourline.lab txt`: NXDOMAIN
8. On ns1: `cat ~/mail2026.txt | sudo tee -a /etc/bind/db.harbourline.lab`, serial, reload. On pc1: `opendkim-testkey -d harbourline.lab -s mail2026 -vvv`
9. `_dmarc IN TXT "v=DMARC1; p=none; rua=mailto:dmarc@harbourline.lab"`
10. `cat ~/mail/report-ferryline.xml`: 41 messages from 198.51.100.66
11. `p=reject`
12. `museum IN TXT "v=spf1 -all"`
13. `opendmarc-check ferryline.example`: quarantine

## Further reading
- [RFC 7208, SPF](https://www.rfc-editor.org/rfc/rfc7208)
- [RFC 6376, DKIM](https://www.rfc-editor.org/rfc/rfc6376)
- [RFC 7489, DMARC](https://www.rfc-editor.org/rfc/rfc7489)
- [NIST SP 800-177, Trustworthy Email](https://csrc.nist.gov/pubs/sp/800/177/r1/final)
