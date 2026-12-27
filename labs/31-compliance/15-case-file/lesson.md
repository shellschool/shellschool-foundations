# Case file: the day of the audit

## What you'll learn
- To use everything from this module in the right order, under pressure
- The first hour after you have found a leak
- To tell four receivers four different things
- To close a case so that it stays closed

This is an exercise with an invented company, and **no legal advice**. In a real case, call the lawyer, the bank and the insurance early.

## The day
Hugh Ferris is a **second party** auditor: a customer who looks at his supplier. He brings four points, and each of them comes from the contract. So the contract is the criterion, and you can read it before he asks.

For each point, do what you have learned: read the rule, look at the source, compare, repair, hand in. A gap that you find and repair yourself is a good sign. A gap that you hide is the end of the talk.

```
psql shipsync -c "SELECT * FROM access"
psql shipsync -c "UPDATE access SET active = false WHERE customer = 'Northgate Foods' AND login = 'rose'"
sudo sed -i 's/rotate 3/rotate 12/' /etc/logrotate.d/shipsync
ls -l /srv/www/public > ~/evidence/public.txt
```

Give an auditor what he has asked for, and nothing about other customers. A list with the names of Marsh Fish in it would be the next small breach.

## The first hour
If you find something that should not be there, this order has proved itself:

1. **Write down the time.** From now on, all clocks run. You have become **aware**.
2. **Look once, exactly**: what is it, whose data, how much?
3. **Save**: copy the file and the logs, and make check sums. A minute, not an hour.
4. **Stop it**: take it offline.
5. **Measure**: since when, who has seen it?
6. **Tell**: those who must know it, each in time.
7. **Then** ask for the cause.

```
tail -n +2 FILE | cut -d, -f2 | sort -u | wc -l            different persons
cardscan FILE                                              full card numbers
grep 'FILE.* 200 ' LOG | cut -d' ' -f1 | sort -u           addresses that have received it
cp FILE LOG ~/case/evidence/                               copies
sha256sum ~/case/evidence/* > ~/case/evidence.sha256       check sums, outside of the folder
sudo rm FILE                                               and only now, away with it
```

In a web log, the code `200` means that the file was delivered, `404` that there was no such file. Addresses of your own office are no strangers.

Do not forget copies in the caches of search engines and in archives of the web. You can ask for their removal.

## Who has to know it?
| Receiver | Why | Until when |
|---|---|---|
| **The bank** | The card agreement, and requirement 12.10 of PCI DSS: a plan for this case | At once |
| **The customer** | The contract | The time in the contract, here 24 hours |
| **The authority** | GDPR, article 33: a risk is not unlikely | 72 hours after you became aware |
| **The persons** | GDPR, article 34: with a **high** risk | Without undue delay, so today |

A name, a telephone number and a card number in the hands of strangers: this is a high risk. Somebody can shop with it, or call and sound like the bank. The persons can only protect themselves if they know it.

And who does **not** have to know it? Every authority of the world whose name you have learned. Reports that do not belong anywhere cost time in the hour in which you have the least of it.

## Tell it well
The four parts of a good message: **what** happened, **what it means** for the reader, **what we have done**, **what he can do** or when he hears more.

- Facts and numbers. "23 persons", not "some".
- No names of colleagues, and no "stupid mistake".
- No "probably nobody has seen it", if the log says something else.
- What you do not know yet, you say, too: with a time at which you will know it.

If something is missing, send what you have. The GDPR allows it explicitly: information may follow in phases.

## Find the cause
Grace says: "It is my fault." It is kind, and it helps nobody. You know from lab 13: ask why until it is not a person any more. Usually there are three chains, not one:

- Why did it **happen**?
- Why did nobody **notice** it?
- Why was the damage so **large**?

For each of the three, one change. Then look again after three months.

## What this module was about
| Step | Question | Labs |
|---|---|---|
| **Know** | What have we promised, to whom? | 1, 5, 7 to 11 |
| **Decide** | Which risks, which controls, which rules for our people? | 2, 3, 4 |
| **Do** | Settings, contracts, deleted data, trained people | all |
| **Show** | Evidence, audits, reports | 6, 7, 12, 14 |
| **Improve** | Findings, causes, corrections | 13, 15 |

No certificate makes a company safe. But a company that does these five things every year is safer than one that only buys programs, and it can prove it.

## Walkthrough
1. Switch off `rose` and `dylan` for Northgate Foods. Then the list with `WHERE active AND customer = 'Northgate Foods'`.
2. `sudo sed -i 's/rotate 3/rotate 12/' /etc/logrotate.d/shipsync`, then hand in a copy.
3. `ls -l /srv/www/public > ~/evidence/public.txt`: he asks about one file.
4. 23 different persons.
5. `cardscan`: 4 card numbers.
6. Two addresses: 198.51.100.77 and 203.0.113.58.
7. Copy both files, then `sha256sum ~/case/evidence/* > ~/case/evidence.sha256`.
8. `sudo rm /srv/www/public/export-2026-11.csv`, a new list, hand it in.
9. Bank, Northgate, the authority and the persons: yes. CERT-In and the platform of the CRA: no.
10. 2026-11-18 10:05, 2026-11-19 10:05, 2026-11-21 10:05.
11. Go in and tell him. The facts. In writing today.
12. No other way. Nobody compares. All columns. Three changes.
13. `What we know now, the rest follows`.
14. The file, 13 November, 23, 4, 2, no safe way, 21 November at 10:05.

## Further reading
- [The text of the GDPR, article 34](https://gdpr-info.eu/art-34-gdpr/)
- [NIST SP 800-61 Rev. 3: incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NCSC: small business guide, response and recovery](https://www.ncsc.gov.uk/collection/small-business-guidance--response-and-recovery)
