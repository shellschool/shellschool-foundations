# PCI DSS: where is the card data?

## What you'll learn
- Which data of a card is protected, and what may never be stored
- To find card numbers in files
- What "in scope" means, and how to make the scope smaller
- How a small shop proves that it keeps the rules

This is an introduction in our own words, as of December 2026, and no legal advice. The current version is **PCI DSS 4.0.1**. The council has begun to collect comments for the next one. The original is free: you find it in the library of the council.

## What PCI DSS is
The **Payment Card Industry Data Security Standard** comes from the card companies. It counts for everybody who stores, processes or transmits card data: the shop, the bank, the call centre, the hosting provider. It has **12 requirements**, sorted into six goals:

| Goal | Requirements |
|---|---|
| Secure networks and systems | 1 network controls, 2 secure settings |
| Protect account data | 3 stored data, 4 data on the way |
| Vulnerability management | 5 malware, 6 secure systems and software |
| Strong access control | 7 need to know, 8 sign-in, 9 physical access |
| Monitor and test | 10 logs, 11 tests |
| Policy | 12 rules, suppliers, incidents |

It is no law. It counts because your contract with the bank says so.

## Two kinds of card data
| Kind | What | May you store it after the payment? |
|---|---|---|
| **Cardholder data** | The card number (**PAN**, primary account number), name, expiry date | Yes, with a reason. The PAN must be unreadable where it is stored (3.5.1) |
| **Sensitive authentication data** | The code of three or four digits, the full magnetic stripe or chip data, the PIN | **Never**, also not encrypted (3.3.1) |

When a PAN is **shown**, at most the first digits (the number of the bank, six or eight) and the last four may be visible (3.4.1). That is **masking**. If you cut the middle out of the stored number for good, it is called **truncation**. A **token** is a stand-in: a random value that only the provider can turn back into a card.

## Finding card numbers
Card data is hardly ever only where it should be. It hides in exports, debug logs, mails, notes, screenshots and backups. PCI DSS wants you to look for it when you confirm your scope (12.5.2). This is called **data discovery**.

A long number is not yet a card number. Booking references have 16 digits, too. The last digit of a card is a **check digit**, calculated with the Luhn formula: from the right, double every second digit, subtract 9 if the result is larger than 9, and add everything. The sum must end with 0.

```
grep -rhoE '[0-9]{16}' ~/share     every 16 digits in a row, also false alarms.
                                   Numbers with spaces or dashes are missed
cardscan ~/share                   tests the check digit, knows spaces and dashes
cardscan -a ~/share                shows also what was sorted out
cardscan -l ~/share                only the names of the files
```

`cardscan` is an invented program. Real ones work in the same way. It prints the numbers masked, and this is no accident: a report full of card numbers would be the next leak.

Cleaning up:

```
shred -u notes.txt                 overwrite and delete
sed -E -i 's/([0-9]{6})[0-9]{6}([0-9]{4})/\1******\2/' list.csv      mask 16 digits
```

`shred` works well on classic hard disks. On SSDs and in backups, copies may survive. The real cure is to stop the source, in this lab the debug log and the telephone orders. All card numbers here are test numbers that the card companies have published. They belong to nobody.

## What is in scope?
**Scope** means: all systems, people and processes for which the requirements count. Sort every system into one of three groups:

| Group | Which systems |
|---|---|
| **Card data environment** (CDE) | It stores, processes or transmits card data. **Or** it stands in the same network as such a system, without a wall between them |
| **Connected** | No card data, but a permitted way to the CDE, or it could influence its security. It is in scope, too |
| **Out of scope** | No card data, no way to it, no influence on it |

The second half of the first line surprises people. In a **flat network**, one single file with card numbers pulls the whole office into scope.

**Segmentation** means: networks are separated by a firewall that lets only the necessary connections through. It is voluntary, but it is what makes the scope small. And a wall must be tested: at least every 12 months, somebody must try to get through (11.4.5).

```
sudo ufw status numbered                                       which rules are there?
sudo ufw allow from 10.20.9.5 to any port 5432                 only this computer
sudo ufw delete 2                                              delete rule number 2
```

First add the new rule, then delete the old one. In the other order, the website stands still for a moment. After a deletion, the numbers of the rules change.

## Smaller is better
Four questions, in this order:

1. **Does anybody need this data?** If not, stop it. The list of refunds had no reader since 2019.
2. **Can somebody else take it?** With a payment page of a provider, the customer types his card there, and you only get a token.
3. **Can it stand apart?** Move systems without card data out of this network.
4. **Who really needs a way in?** Close the rest.

A provider does not take everything from you. You must have a list of such providers and a written agreement, and look at their proof at least once a year (12.8).

## The yearly proof
| Proof | For whom |
|---|---|
| **ROC**, a report on compliance, written by a qualified assessor (QSA) | The largest merchants, typically above 6 million payments a year for one brand |
| **SAQ**, a self-assessment questionnaire | Nearly everybody else |
| **AOC**, the attestation of compliance: the signed first page | Both |

Your bank decides which one you need. There are several questionnaires, for example:

| SAQ | For whom |
|---|---|
| **A** | Card data only at a provider: web shops that send the customer to its page or show its form, and orders by mail or telephone |
| **A-EP** | Web shops whose own page influences the payment |
| **B, B-IP, C, C-VT** | Different kinds of terminals and small payment systems |
| **D** | All others, with all requirements |

A web shop with SAQ A still needs a scan from outside, at least every three months, by an **approved scanning vendor** (ASV, 11.3.2). The reason: whoever changes your website can send your customers to a false payment page.

## Walkthrough
1. `grep -rhoE '[0-9]{16}' ~/share | wc -l`: 12.
2. `cardscan ~/share`: 8 card numbers in 3 files.
3. `support/phone-orders.txt` has the codes from the back of the cards.
4. `shred -u ~/share/support/phone-orders.txt`
5. The `sed` command above, on `~/share/exports/refunds-2019.csv`.
6. `shred -u ~/share/logs/shop-debug.log`
7. Office and servers: with card data. Yard computers: connected. Cameras: out of scope. Bank and Coinpier: provider.
8. Close `List of refunds`. Front desk: payment link. Move db01 to the booking network.
9. `sudo ufw allow from 10.20.9.5 to any port 5432`, then `sudo ufw delete 2`.
10. web01: send the customer to Coinpier. pay01: delete and switch off.
11. SAQ A.
12. The questionnaire. Its attestation every year. Yes, at least every three months.

## Further reading
- [PCI Security Standards Council: PCI DSS](https://www.pcisecuritystandards.org/standards/pci-dss/)
- [PCI SSC: document library, with the standard and all questionnaires](https://www.pcisecuritystandards.org/document_library/)
- [PCI SSC blog: the next version begins with comments](https://blog.pcisecuritystandards.org/request-for-comments-pci-data-security-standard-pci-dss-v4.0.1)
