# SPF, DKIM and DMARC: is this sender real?

## What you'll learn
- What the three checks do, and what each of them looks at
- To read the header `Authentication-Results`
- Why a forged mail can pass SPF, and an honest one can fail
- To let a server refuse forgeries, and to sign your own mail
- Which frauds none of the three can stop

## What the server has written
SMTP itself does not check senders (lab 6). Three additions do. All of them use the DNS, because only the owner of a domain can write there.

| | Question | Looks at | Record in the DNS |
|---|---|---|---|
| **SPF** | May this computer send for the domain? | address, and `MAIL FROM` | `TXT ship-supplies.example` |
| **DKIM** | Is the seal of the domain intact? | signature over text and headers | `TXT s1._domainkey.ship-supplies.example` |
| **DMARC** | Does one of them fit the visible sender? | `From:` in the letter | `TXT _dmarc.ship-supplies.example` |

The receiving server writes the results into the mail:

```
Authentication-Results: mail01.harbourline.lab;
        dmarc=pass (p=reject dis=none) header.from=ship-supplies.example;
        spf=pass smtp.mailfrom=sales@ship-supplies.example;
        dkim=pass header.d=ship-supplies.example header.s=s1
```

| Word | Meaning |
|---|---|
| `pass` | checked, and right |
| `fail` | checked, and wrong |
| `softfail` | probably not allowed (`~all`) |
| `none` | there was nothing to check |
| `dis=` | what the server has done with the mail |

Believe only the header that **your own** server has written. The name of the server stands in the first line. A forger can add such lines as well. Good servers remove them.

## SPF looks at the envelope
```
v=spf1 ip4:192.0.2.25 mx include:_spf.provider.example -all
```

| Part | Meaning |
|---|---|
| `ip4:192.0.2.25` | this address may send |
| `mx` | the computers of the MX entry may send |
| `include:` | everything that this other record allows |
| `-all` | all others: forbidden |
| `~all` | all others: suspicious |

SPF has two weak points:

1. It checks the domain of the **envelope**. The reader never sees it. A forger takes a domain of his own there and passes.
2. When a mail is **forwarded**, it suddenly comes from another computer, and SPF fails, although the mail is honest.

## DKIM is a seal
The sending server calculates a signature over the text and the important headers, with a **private key**. The **public key** is in the DNS. The receiver recalculates.

```
DKIM-Signature: v=1; a=rsa-sha256; d=ship-supplies.example; s=s1;
        bh=...; h=From:To:Subject:Date; b=...
```

| Field | Meaning |
|---|---|
| `d` | the domain that signs |
| `s` | the **selector**, the name of the key. So a domain can have several keys and change them |
| `h` | which headers are included |
| `bh` | checksum of the text |
| `b` | the signature |

The seal survives forwarding, but not a change. Mailing lists that add a line at the end break it. And: a valid signature only says that the domain `d` has signed. That can be any domain.

On our server, the program **OpenDKIM** does the work. `/etc/opendkim.conf`:

| Setting | Meaning |
|---|---|
| `Mode v` / `s` / `sv` | verify / sign / both |
| `Domain`, `Selector` | under which name to sign |
| `KeyFile` | the private key, readable only for the service |
| `InternalHosts` | whose mail is signed |

`opendkim-testkey -d harbourline.lab -s mail2026 -vv` compares the key with the DNS.

## DMARC compares
DMARC asks two questions. Did SPF or DKIM pass? And does **their** domain fit the domain in the visible `From:`? The second question is called **alignment**.

| Case | SPF | DKIM | From | DMARC |
|---|---|---|---|---|
| honest mail | pass, own domain | pass, own domain | own domain | pass |
| forgery with a foreign envelope | pass, `cheap-host.example` | none | `ship-supplies.example` | **fail** |
| forwarded mail | fail | pass, own domain | own domain | pass |

One fitting witness is enough.

## The policy
```
v=DMARC1; p=reject; rua=mailto:dmarc@ship-supplies.example
```

| `p=` | The owner asks the receivers to |
|---|---|
| `none` | do nothing, only report |
| `quarantine` | put it into the spam folder |
| `reject` | not accept it |

`rua` is the address for daily reports. Module 10 shows how to publish the records, and why everybody starts with `p=none`.

Whether the receiver follows this wish is his decision. Large mail providers do. In OpenDMARC it is one line in `/etc/opendmarc.conf`: `RejectFailures true`. Then the forger hears:

```
550 5.7.1 rejected by DMARC policy for ship-supplies.example
```

Since 2024, large mail providers demand all three from everybody who sends them many mails.

## What none of them can stop
- **Lookalike domains**: `harbour1ine.example` with a one, `harbourline-invoices.example`, or a letter from another alphabet. The owner is the criminal, and all checks pass.
- **The display name**: `"Mary Oakley" <x7@freemail.example>`. Many phones show only the name.
- **Hacked mailboxes**: the mail really comes from the right server.
- **The content**: no check asks if an invoice is right.

So a rule for people remains necessary: new bank details or urgent payments are confirmed by telephone, with a number that you already had.

## Walkthrough
1. `cat mail/1-offer.eml`, and look for `header.d=`
2. `cat mail/2-invoice.eml`, and look for `smtp.mailfrom=`
3. The same file: which line says fail?
4. `dig +short TXT ship-supplies.example`
5. `cat mail/3-timetable.eml`
6. On outside1: `swaks` with a foreign envelope and a forged `From:`
7. `dig +short TXT _dmarc.ship-supplies.example`
8. On mail01: `RejectFailures true`, restart opendmarc
9. The forgery of step 6 again
10. On ship1: `swaks --server localhost` to Paige
11. On mail01: four lines in `/etc/opendkim.conf`, restart opendkim
12. `swaks` through mail01 to `sam@ferry.example`
13. `cat mail/4-payment.eml`, and compare the sender letter by letter

## Further reading
- [RFC 7208: Sender Policy Framework](https://www.rfc-editor.org/rfc/rfc7208)
- [RFC 6376: DomainKeys Identified Mail](https://www.rfc-editor.org/rfc/rfc6376)
- [RFC 9989: DMARC, the version of 2026](https://www.rfc-editor.org/rfc/rfc9989)
- [NIST SP 800-177: Trustworthy Email](https://csrc.nist.gov/pubs/sp/800/177/r1/final)
