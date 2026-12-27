# Case file: the empty gift cards

Since this morning, gift cards of the shop are empty, and nobody knows why. You have two days of requests, the orders, a list from the warehouse and angry mails. Find out what happened, stop what can be stopped, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/16-case) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Preserve, and look at the victims

### 1. Take a checksum of every file in `~/evidence`, and keep the list as `~/case/SHA256SUMS`

Read the README first. It tells you the unit of the times, the time zone and the limit of the shop, and you need all three later. Then take the checksums, before you open anything with a program that could change it.

```
cd ~/evidence
sha256sum * > ~/case/SHA256SUMS
cd
```

### 2. Every customer writes the card code differently. Bring all codes from `tickets.txt` into the form `HL-XXXX-XXXX`, each once and sorted: `~/case/victims.txt`

Everything large, find, remove the separators, put them back, sort. Five small steps, and each one is easy to check. Run them one after the other and look at the output each time.

```
tr a-z A-Z < evidence/tickets.txt | grep -oE 'HL[ -]?[A-Z0-9]{4}[ -]?[A-Z0-9]{4}' | tr -d ' -' | sed -E 's/^HL(.{4})/HL-\1-/' | sort -u > case/victims.txt
```

## Find the device

### 3. In both days of the requests together: how many checks of a gift card (`/api/giftcard`) ended with 404?

A shop always has some wrong codes, because people mistype them. But hundreds in one night are a sign. The first file is packed. `zcat -f` reads both kinds, so you can put them into one file and work with that.

- `zcat -f evidence/api-* > case/api.jsonl`
- In jq: `select(.route == "/api/giftcard" and .status == 404)`

**Answer:** `682`

### 4. Some customers mistype a code. One device does nothing else. Which one?

Now the same lines, counted per device. The customers have one, two or three wrong codes. And then there is one device with hundreds.

- Print `.client.device` for these lines.
- Then `sort | uniq -c | sort -rn | head`.

**Answer:** `d-7f3a91c2`

### 5. From how many different addresses did this device come?

One device, but how many addresses? A phone may change between home and train. This one was in a new place every few minutes.

- `select(.client.device == "d-7f3a91c2")` and then the address.
- Each address once, and count.

**Answer:** `41`

### 6. The shop blocks an address that makes 20 checks. What is the highest number of checks that one of these addresses made in one hour of the clock?

The README says that an address is blocked after 20 checks. Somebody else has read that too, or tried it out. Put address, day and hour into one text, and count the same texts.

- The hour: `(.ts / 1000 | strftime("%d %H"))`.
- `.client.ip + " " + (...)` makes one text of both.

**Answer:** `19`

## Follow the cards

### 7. Which cards did the device find? Write their codes, sorted, to `~/case/found.txt`

Hundreds of guesses, and a few hits. For the thief, the whole night was only about these lines. For you, this list is the key to everything that follows.

```
zcat -f evidence/api-* > case/api.jsonl
jq -r 'select(.client.device == "d-7f3a91c2" and .status == 200) | .query.code' case/api.jsonl | sort > case/found.txt
```

### 8. Some of these customers do not know it yet. Write the found cards that nobody has complained about to `~/case/warn.txt`

Two sorted lists, three answers. The cards that only stand in your list belong to people who will be angry tomorrow. A mail from you today is much better. Look at the opposite list as well, you need it for the report.

```
comm -23 case/found.txt case/victims.txt > case/warn.txt
```

### 9. Which orders did the thief pay with these cards? Write them with the header to `~/case/fraud.csv`

Semicolons, and one of them inside an address. csvkit can read that. First make a normal CSV, then keep the rows with a card from your list. Then look at them: two rows are different from the others.

```
csvformat -d ';' evidence/orders.csv | csvgrep -c card -f case/found.txt | csvgrep -c ship_to -m 'Locker 14' > case/fraud.csv
```

### 10. What was bought with the stolen cards, in euros, all together?

Finance will ask this first. In this file, the comma is the decimal point, so awk would only read the part before it. Change it, and then add.

- `csvcut -c amount case/fraud.csv` prints only the amounts.
- `tr -d '".' | tr , .` makes numbers that awk understands.

**Answer:** `994.5`

## Act and explain

### 11. Which of these orders have **not** left the warehouse? Write only the order numbers, sorted, to `~/case/stop.txt`

Now it is urgent. Order numbers stand in both files, so `join` puts them together. Everything that is not `handed-over` can still be taken off the shelf.

```
csvcut -c order case/fraud.csv | tail -n +2 | sort | join - <(sort evidence/warehouse.txt) | awk '$2 != "handed-over" {print $1}' > case/stop.txt
```

### 12. Make `~/case/timeline.csv` with `time,source,host,event`: the first check of the device, the 14 cards that it found, and the 11 orders

Two sources, two ways to write a time. Make one small file for each, look at it, and then put them together. In November, Hamburg is one hour ahead of UTC, so 06:31 there is 05:31Z.

```
jq -r 'select(.client.device == "d-7f3a91c2") | [(.ts / 1000 | floor | todate), "api", "shop", "first check"] | @csv' case/api.jsonl | head -1 | tr -d '"' > case/a.csv
jq -r 'select(.client.device == "d-7f3a91c2" and .status == 200) | [(.ts / 1000 | floor | todate), "api", "shop", "card found " + .query.code] | @csv' case/api.jsonl | tr -d '"' >> case/a.csv
csvcut -c placed,order case/fraud.csv | awk -F'[ ,.:]' 'NR > 1 {printf "2026-11-18T%02d:%s:00Z,shop,shop,order %s\n", $4 - 1, $5, $6}' > case/b.csv
echo time,source,host,event > case/timeline.csv
sort case/a.csv case/b.csv >> case/timeline.csv
```

### 13. Other shops want to know what this looks like. Write the requests of the device to `~/share/calls.jsonl`, one object per line with only `time`, `ip`, `status` and `code`, and the code as `HL-****-9QXA`

Build a new object with four fields. What you do not name is not in it, so no mail address and no id can slip through. The code keeps its last part, so that two shops can compare their lists.

```
jq -c 'select(.client.device == "d-7f3a91c2") | {time: (.ts / 1000 | floor | todate), ip: .client.ip, status, code: (.query.code | sub("-.{4}-"; "-****-"))}' case/api.jsonl > share/calls.jsonl
```

### 14. Submit the incident report

Open **Incident report** in the Apps menu. Most answers are in your files. For the card with another reason, run `comm` once more with other options. And for the last two questions, think of the person who has to act.

- Device d-7f3a91c2, 41 addresses, 21:41:01, each address stayed below 20, 994.50 euros, HL-ZU7F-YJBA.
- First stop the parcels and block the cards with money, and then limit the failed checks per device and for the whole shop.
