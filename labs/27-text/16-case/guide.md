# Preserve, and look at the victims
## ev > A plan
Read the README first. It tells you the unit of the times, the time zone and the limit of the shop, and you need all three later. Then take the checksums, before you open anything with a program that could change it.
? `sha256sum` takes many files at once.
? Write the list outside of the evidence, so that it does not contain itself.
? `cd ~/evidence; sha256sum * > ~/case/SHA256SUMS; cd`
! cd ~/evidence
! sha256sum * > ~/case/SHA256SUMS
! cd
~ if exists(/home/learner/evidence/SHA256SUMS): The list lies in the evidence folder. Move it to `~/case`, and make it again there, without the line for itself.
~ if exists(/home/learner/case/SHA256SUMS) && !lines(/home/learner/case/SHA256SUMS, 6): There are six files. Take all of them, with `*`.
## victims > One pattern for messy codes
Everything large, find, remove the separators, put them back, sort. Five small steps, and each one is easy to check. Run them one after the other and look at the output each time.
? `tr a-z A-Z < evidence/tickets.txt` and then `grep -oE` with an optional `[ -]?` between the parts.
? Remove the separators with `tr -d ' -'`, and then sed: `s/^HL(.{4})/HL-\1-/`.
? `tr a-z A-Z < evidence/tickets.txt | grep -oE 'HL[ -]?[A-Z0-9]{4}[ -]?[A-Z0-9]{4}' | tr -d ' -' | sed -E 's/^HL(.{4})/HL-\1-/' | sort -u > case/victims.txt`
! tr a-z A-Z < evidence/tickets.txt | grep -oE 'HL[ -]?[A-Z0-9]{4}[ -]?[A-Z0-9]{4}' | tr -d ' -' | sed -E 's/^HL(.{4})/HL-\1-/' | sort -u > case/victims.txt
~ if lines(/home/learner/case/victims.txt, 13): Some customers wrote twice. Keep each code once, with `sort -u`.
~ if exists(/home/learner/case/victims.txt) && !lines(/home/learner/case/victims.txt, 10): There are 10 different cards. Look at the tickets: small letters, spaces, and codes without any separator.
# Find the device
## missed > Guessing codes
A shop always has some wrong codes, because people mistype them. But hundreds in one night are a sign. The first file is packed. `zcat -f` reads both kinds, so you can put them into one file and work with that.
? `zcat -f evidence/api-* > case/api.jsonl`
? In jq: `select(.route == "/api/giftcard" and .status == 404)`
? `jq -r 'select(.route == "/api/giftcard" and .status == 404) | .id' case/api.jsonl | wc -l` prints **682**.
~ cmd /^zcat (?!-f)(?!.*\| ).*api-\*/: The second file is not packed. `zcat -f` takes both.
~ cmd /grep -c.*404/: That also finds 404 in ids and times. Ask jq for the field.
## device > Guessing codes
Now the same lines, counted per device. The customers have one, two or three wrong codes. And then there is one device with hundreds.
? Print `.client.device` for these lines.
? Then `sort | uniq -c | sort -rn | head`.
? `jq -r 'select(.route == "/api/giftcard" and .status == 404) | .client.device' case/api.jsonl | sort | uniq -c | sort -rn | head -3` puts **d-7f3a91c2** at the top.
~ ans d-monitor1: This is the monitoring of the shop. It makes many checks, but not one of them fails.
~ ans d-1e1c07d7: Three wrong codes: a customer with a small screen. Look for hundreds.
## ips > Guessing codes
One device, but how many addresses? A phone may change between home and train. This one was in a new place every few minutes.
? `select(.client.device == "d-7f3a91c2")` and then the address.
? Each address once, and count.
? `jq -r 'select(.client.device == "d-7f3a91c2") | .client.ip' case/api.jsonl | sort -u | wc -l` prints **41**.
~ ans 660: These are the requests. Count each address once: `sort -u`.
## limit > Guessing codes
The README says that an address is blocked after 20 checks. Somebody else has read that too, or tried it out. Put address, day and hour into one text, and count the same texts.
? The hour: `(.ts / 1000 | strftime("%d %H"))`.
? `.client.ip + " " + (...)` makes one text of both.
? `jq -r 'select(.client.device == "d-7f3a91c2") | .client.ip + " " + (.ts / 1000 | strftime("%d %H"))' case/api.jsonl | sort | uniq -c | sort -rn | head -3`. The first number is **19**.
~ ans 20: Then the address would have been blocked. Count it.
# Follow the cards
## found > Guessing codes
Hundreds of guesses, and a few hits. For the thief, the whole night was only about these lines. For you, this list is the key to everything that follows.
? The hits have status 200.
? Print `.query.code`, and sort.
? `jq -r 'select(.client.device == "d-7f3a91c2" and .status == 200) | .query.code' case/api.jsonl | sort > case/found.txt`
! zcat -f evidence/api-* > case/api.jsonl
! jq -r 'select(.client.device == "d-7f3a91c2" and .status == 200) | .query.code' case/api.jsonl | sort > case/found.txt
~ if has(/home/learner/case/found.txt, /"/): The quotes are still there. Use `jq -r`.
~ if has(/home/learner/case/found.txt, /HL-TEST-CARD/): Now the monitoring is in it too. Choose only the device.
~ if lines(/home/learner/case/found.txt, 4): Only 4? The hits of 18 November are missing. Read both files.
## warn > Compare the lists
Two sorted lists, three answers. The cards that only stand in your list belong to people who will be angry tomorrow. A mail from you today is much better. Look at the opposite list as well, you need it for the report.
? `comm` shows three columns, and the options switch columns off.
? You want only the first column: `-23`.
? `comm -23 case/found.txt case/victims.txt > case/warn.txt`
! comm -23 case/found.txt case/victims.txt > case/warn.txt
~ if has(/home/learner/case/warn.txt, /^HL-ZU7F-YJBA\n?$/): This is the opposite: a complaint about a card that the device never found. Interesting for the report. Switch the two files.
~ if lines(/home/learner/case/warn.txt, 9): These are the cards that stand in both lists. Take `-23` and not `-12`.
## fraud > Orders from Europe
Semicolons, and one of them inside an address. csvkit can read that. First make a normal CSV, then keep the rows with a card from your list. Then look at them: two rows are different from the others.
? `csvformat -d ';' evidence/orders.csv | csvgrep -c card -f case/found.txt` gives 13 orders.
? What do 11 of them have in common, that the first two do not? Look at the delivery address.
? Add `| csvgrep -c ship_to -m 'Locker 14' > case/fraud.csv`.
! csvformat -d ';' evidence/orders.csv | csvgrep -c card -f case/found.txt | csvgrep -c ship_to -m 'Locker 14' > case/fraud.csv
~ if has(/home/learner/case/fraud.csv, /Dale|Cook/): The first two orders are from Monday and Tuesday, by the real owners. The attack had not even begun. Leave them out.
~ if lines(/home/learner/case/fraud.csv, 11) && !has(/home/learner/case/fraud.csv, /order/): The orders are right. The header is missing.
## loss > Orders from Europe
Finance will ask this first. In this file, the comma is the decimal point, so awk would only read the part before it. Change it, and then add.
? `csvcut -c amount case/fraud.csv` prints only the amounts.
? `tr -d '".' | tr , .` makes numbers that awk understands.
? `csvcut -c amount case/fraud.csv | tr -d '".' | tr , . | awk '{s += $1} END {print s}'` prints **994.5**.
~ ans 994: The cents are missing. awk stopped at the comma. Turn it into a point first.
~ ans 1049.5: The orders of the two real owners are in your sum.
# Act and explain
## stop > Which parcels can be stopped?
Now it is urgent. Order numbers stand in both files, so `join` puts them together. Everything that is not `handed-over` can still be taken off the shelf.
? The order numbers: `csvcut -c order case/fraud.csv | tail -n +2`. Both sides have to be sorted.
? `join - <(sort evidence/warehouse.txt)` adds the state. Then awk: `$2 != "handed-over"`.
? `csvcut -c order case/fraud.csv | tail -n +2 | sort | join - <(sort evidence/warehouse.txt) | awk '$2 != "handed-over" {print $1}' > case/stop.txt`
! csvcut -c order case/fraud.csv | tail -n +2 | sort | join - <(sort evidence/warehouse.txt) | awk '$2 != "handed-over" {print $1}' > case/stop.txt
~ if has(/home/learner/case/stop.txt, /packed|waiting/): Only the numbers, so that the warehouse can use the list at once. Print `$1`.
~ if has(/home/learner/case/stop.txt, /^7764|\n7765/): These parcels are gone already. You want the states `packed` and `waiting`.
~ if has(/home/learner/case/stop.txt, /^7769\n/): `packed` means that the parcel is ready, but still in the building. Take it too, and take all orders from fraud.csv.
## line > One timeline
Two sources, two ways to write a time. Make one small file for each, look at it, and then put them together. In November, Hamburg is one hour ahead of UTC, so 06:31 there is 05:31Z.
? From the requests: `jq -r 'select(...) | [(.ts / 1000 | floor | todate), "api", "shop", "card found " + .query.code] | @csv'`. The first check: the same with `head -1` and another text.
? From the orders, with the spaces, commas, points and colons as separators: `csvcut -c placed,order case/fraud.csv | awk -F'[ ,.:]' 'NR > 1 {printf "2026-11-18T%02d:%s:00Z,shop,shop,order %s\n", $4 - 1, $5, $6}'`
? First the header with `echo`, then `sort` over all pieces with `>>`. Remove the quotes of jq with `tr -d '"'`, or the sorting goes wrong.
! jq -r 'select(.client.device == "d-7f3a91c2") | [(.ts / 1000 | floor | todate), "api", "shop", "first check"] | @csv' case/api.jsonl | head -1 | tr -d '"' > case/a.csv
! jq -r 'select(.client.device == "d-7f3a91c2" and .status == 200) | [(.ts / 1000 | floor | todate), "api", "shop", "card found " + .query.code] | @csv' case/api.jsonl | tr -d '"' >> case/a.csv
! csvcut -c placed,order case/fraud.csv | awk -F'[ ,.:]' 'NR > 1 {printf "2026-11-18T%02d:%s:00Z,shop,shop,order %s\n", $4 - 1, $5, $6}' > case/b.csv
! echo time,source,host,event > case/timeline.csv
! sort case/a.csv case/b.csv >> case/timeline.csv
~ if has(/home/learner/case/timeline.csv, /T06:31:00Z[^\n]*7764/): This is the time of Hamburg. In UTC, the order was made one hour earlier.
~ if has(/home/learner/case/timeline.csv, /21:41:01\.\d/): Without the parts of a second, please: `floor` before `todate`.
~ if lines(/home/learner/case/timeline.csv, 26): One event is missing. Is the first check in it? And the header?
~ if lines(/home/learner/case/timeline.csv, 26) && !has(/home/learner/case/timeline.csv, /^time/): The first line has to be `time,source,host,event`.
## share > What you may share
Build a new object with four fields. What you do not name is not in it, so no mail address and no id can slip through. The code keeps its last part, so that two shops can compare their lists.
? `{time: (...), ip: .client.ip, status, code: (...)}` builds a new object. `-c` keeps it on one line.
? The code: `.query.code | sub("-.{4}-"; "-****-")`.
? `jq -c 'select(.client.device == "d-7f3a91c2") | {time: (.ts / 1000 | floor | todate), ip: .client.ip, status, code: (.query.code | sub("-.{4}-"; "-****-"))}' case/api.jsonl > share/calls.jsonl`
! jq -c 'select(.client.device == "d-7f3a91c2") | {time: (.ts / 1000 | floor | todate), ip: .client.ip, status, code: (.query.code | sub("-.{4}-"; "-****-"))}' case/api.jsonl > share/calls.jsonl
~ if has(/home/learner/share/calls.jsonl, /HL-[A-Z0-9]{4}-/): Some full codes are in it. Three of these cards still have money! Mask the middle part.
~ if has(/home/learner/share/calls.jsonl, /^\{\n/): One object per line, please: `jq -c`.
~ if lines(/home/learner/share/calls.jsonl, 646): Only the failed checks? The hits are a part of the picture. Take all requests of the device.
~ if has(/home/learner/share/calls.jsonl, /"mail"|"device"|"id"/): There are more fields in it than the four. Build a new object.
## rep > The report
Open **Incident report** in the Apps menu. Most answers are in your files. For the card with another reason, run `comm` once more with other options. And for the last two questions, think of the person who has to act.
? Device, addresses and time: from your steps, and the first line of the timeline.
? The other card: `comm -13 case/found.txt case/victims.txt`.
? Device d-7f3a91c2, 41 addresses, 21:41:01, each address stayed below 20, 994.50 euros, HL-ZU7F-YJBA. First stop the parcels and block the cards with money, and then limit the failed checks per device and for the whole shop.
