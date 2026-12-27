# Case file: the empty gift cards

## What you'll learn
- How to choose the right tool for each of six files
- How to find one attacker behind many addresses
- How to join logs, tables and mails into one answer
- How to turn an answer into action: block, stop, warn, report

## The situation
Harbourline has a shop, and the shop sells gift cards. A card is only a code, such as `HL-7K2M-9QXA`. Whoever knows the code can spend the money. This morning, customers write that their cards are empty.

In `~/evidence` you find:

| File | What it is | Tool |
|---|---|---|
| `README.txt` | Where the files come from. Read it first | `cat` |
| `api-2026-11-17.jsonl.gz`, `api-2026-11-18.jsonl` | Requests of the shop app, one JSON object per line | `zcat`, `jq` |
| `orders.csv` | Orders. Semicolons, quotes, European numbers and dates | csvkit, awk |
| `warehouse.txt` | What has left the building. Plain columns | awk, `join` |
| `tickets.txt` | Mails, written by people in a hurry | `grep`, `sed`, `tr` |

## A plan
1. **Preserve.** Checksums before anything else. Write only into `~/case`.
2. **Begin with what you know.** The customers give you card codes.
3. **Find what does not fit.** Who asks for cards that do not exist?
4. **Follow it.** What did this device find, and what was bought with it?
5. **Act.** What can still be stopped, and who has to be warned?
6. **Report.** Few words, and only numbers that you can prove.

Save what you find in small files: `victims.txt`, `found.txt`, `fraud.csv`. Each one is the input of the next step.

## One pattern for messy codes
People write `HL-7K2M-9QXA`, `hl 7k2m 9qxa` and `HL7K2M9QXA`. Do not write three patterns. Make all of them the same first, and then search once:

1. `tr a-z A-Z` makes everything large.
2. `grep -oE 'HL[ -]?[A-Z0-9]{4}[ -]?[A-Z0-9]{4}'` finds a code with a hyphen, a space or nothing in between.
3. `tr -d ' -'` removes the separators.
4. `sed -E 's/^HL(.{4})/HL-\1-/'` puts them back in the right places.
5. `sort -u` keeps each one once.

## Guessing codes
Nobody has to steal a card if the shop tells everybody who asks whether a code exists. A program tries code after code. Most answers are 404, and a few are 200 with a balance. This is **card cracking**, and it is the same idea as guessing passwords (MITRE ATT&CK T1110). In 2017, a bot did this to nearly 1,000 shops. Some of them saw four million requests in one hour.

Shops know this, so they limit the number of checks per address. Attackers know that too. They send their requests through many addresses (T1090), and each one stays just below the limit. So you will find nothing if you count per address.

Ask instead: **what stays the same?** The device, the version of the app, the rhythm, the time. Count per field, and one of them will stand out:

```
zcat -f evidence/api-* | jq -r 'select(.status == 404) | .client.device' | sort | uniq -c | sort -rn | head
```

`zcat -f` reads packed and plain files together. Without `-f`, it stops at the plain one. To save time, unpack both into one file in `~/case` and work with that.

To count per address **and** hour, put both into one line of text: `.client.ip + " " + (.ts / 1000 | strftime("%d %H"))`. The time is in milliseconds, so divide it by 1000.

## Compare the lists
You have cards that customers complain about, and cards that the device found. `comm` needs two sorted files and gives you three answers:

| Command | Shows |
|---|---|
| `comm -12 found.txt victims.txt` | Found, and somebody complained |
| `comm -23 found.txt victims.txt` | Found, but nobody has noticed yet. Warn them |
| `comm -13 found.txt victims.txt` | Somebody complained, but the device never found this card. Another reason |

The last list is as important as the others. Not every complaint of this morning belongs to this case.

## Orders from Europe
`orders.csv` has semicolons between the columns, and one address contains a semicolon too. So `cut` and plain awk go wrong. csvkit reads the quotes: `csvformat -d ';'` turns the file into a normal CSV, and `csvgrep -c card -f found.txt` keeps the rows whose card stands in your list.

A match is only a beginning. A real owner may have used the card before. Look at the time, the name and the address of each row.

The amounts look like `"1.250,00"`. For a sum, remove the point, turn the comma into a point, and then add: `tr -d '".' | tr , .`.

## Which parcels can be stopped?
The warehouse list is not sorted, so sort it before `join`. Then every fraudulent order has its state next to it. This is the most urgent answer of the whole case: tell the warehouse before you write a single line of the report.

## One timeline
The requests have milliseconds in UTC. The orders have the time of Hamburg, one hour ahead in November. Bring both into the form `2026-11-18T05:31:00Z`, add source, host and event, and sort. 646 failed checks do not belong into a timeline. The first one, the hits and the orders tell the story.

## What you may share
Other shops can protect themselves if they know the addresses and the rhythm. They do not need full codes: some of these cards still have money on them. Build **new** objects with only the fields that you want, instead of removing fields from the old ones. Then you cannot forget one.

## The report
Somebody will read it on a phone, between two meetings. So write: what happened, how much, since when, what has been done, and what has to change. Every number comes from a file in `~/case`, and with the checksums anybody can repeat your steps.

## Walkthrough
1. `cd ~/evidence`, `cat README.txt`, `sha256sum * > ~/case/SHA256SUMS`, `cd`
2. `tr`, `grep -oE`, `tr -d`, `sed`, `sort -u` on the tickets: 10 cards
3. `zcat -f evidence/api-* > case/api.jsonl`, then jq with route and status: 682
4. The same per device: d-7f3a91c2
5. Its addresses, each once: 41
6. Per address and hour: at most 19
7. The checks of this device with status 200: 14 cards
8. `comm -23 case/found.txt case/victims.txt`: 5 cards
9. `csvformat`, `csvgrep -f`, and again `csvgrep` for the locker: 11 orders
10. The sum of the amounts: 994.50 euros
11. `join` with the warehouse: 7766, 7769, 7771, 7772 and 7775 are still there
12. The timeline with 26 events
13. New objects with four fields, and a masked code
14. The report

## Further reading
- [OWASP: Automated threats to web applications](https://owasp.org/www-project-automated-threats-to-web-applications/)
- [GiftGhostBot, the bot of 2017, by Graham Cluley](https://grahamcluley.com/giftghostbot-malicious-bot-attempting-compromise-gift-cards-across-1000-websites/)
- [NIST SP 800-61: Incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
