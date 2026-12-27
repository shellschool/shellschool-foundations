# What others have seen

Another harbour was attacked last week, and has sent a list of traces. Check whether the same attacker was here, throw out the entries that would only make noise, and give something back.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/14-indicators) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The warning

### 1. Read `~/report.txt`. The names are written so that nobody clicks on them by mistake. Write the domain in its normal form

The brackets are a seat belt. In the report they protect you. In the search field they are in the way, because no log contains them.

- `cat ~/report.txt`, and find the line that begins with "domain".
- `[.]` stands for a normal point.

**Answer:** `status-metrics.example`

### 2. Add the domain **and** the address `203.0.113.214` to the list of **Indicators**: with the source, the confidence that the report gives them, and an end date

Source, confidence, end: three small fields that nobody likes to fill in. In three months they decide whether anybody can still trust this list.

- Valid until, for example, `2027-02-18`.
- Then the same again for `203.0.113.214`.

## Was he here?

### 3. Watchroom looks back by itself. Was the domain contacted from Harbourline? On which day for the first time?

Six days ago. On that day nobody in the world could have warned you. Now you know more, and the old logs suddenly speak.

- Click on the domain in the list. On the right it says how often and when it was seen here.
- The first event was in the morning.

**Answer:** `2026-11-12`

### 4. Who has **sent** something to this domain?

Three messages of about 650 bytes, exactly five minutes apart, to `/m`: word for word what the report describes. So this is no accident.

- "Look at these events" in the detail. The proxy lines have a user.
- `domain=status-metrics.example method=POST`

**Answer:** `peter`

### 5. A second laptop only asked the name server for it, and never connected. Which laptop?

The name was asked for, but nobody connected. Perhaps the program was stopped, perhaps the network was gone. Perhaps it only begins later. This laptop must be looked at as well.

- In the DNS log, the field with the name is called `query`.
- `query=status-metrics.example | top src`: two addresses. Click on the second one.

**Answer:** `ws-32`

## A clean list

### 6. A program has imported the report as well, and made an alert out of it: A-2401. Look up who lives at `192.0.2.225`, and close the alert

"Eleven laptops are infected!" The report had written "perhaps it has nothing to do with it". The program that imported it cannot read, so it wrote "high".

- Alerts, A-2401: "False positive", for example `Shared address, 400 websites, one is the lunch menu`.

### 7. Now tidy the list. Three entries do more harm than good: one is shared by hundreds of websites, one is out of date, one is **our own** address. Remove them or switch them off

A list is like a garden. If you only plant and never pull anything out, after a year you see nothing but weeds. Our own indicator stays: it is fresh, and we know its story.

- Click on each of the three, and "Remove" or "Switch it off".

### 8. Block the domain of the attacker

The two laptops go to the second line, as in lab 10. What you can do in ten seconds: make sure that nobody else reaches this server.

- Click on `status-metrics.example`, and then "Block it".

## Longer than a week

### 9. **Case Files**, "How much does it hurt him?"

Next week he has a new domain. That is no reason to do nothing. It is a reason to think one level higher.

- The hash, His behaviour, His behaviour.

### 10. Domains change. The behaviour does not. Write a search over the web proxy that finds **every** computer with at least 3 POST to a domain in the category `not yet rated`, whatever the domain is called

This search knows no domain and no address. It would have found both programs, yours and the one of North Harbour, on the first day. And it will find the next one, too.

- `sourcetype=proxy:web method=POST category="not yet rated" | stats count by src, domain | where count>=3`, last 7 days.

## Together

### 11. The report is marked TLP:AMBER. A journalist writes to you. Answer her

She is friendly, and it is her job to ask. But the report belongs to North Harbour, and its mark says who may see it. If this gets out, the next warning will not come to you.

- "Say that you cannot share it, and whom she can ask".

### 12. Now give something back. Write your own finding into `~/share.txt`, for the members of the exchange: a TLP mark, and the domain `cdn-sync.example` in the safe form

You have received something this morning that helped you. Your own case from yesterday could help 22 others in the same way. Three lines are enough.

```
printf 'TLP:AMBER\nHarbourline, 18 November 2026\ndomain cdn-sync[.]example, confidence high\nPOST to /status every five minutes, about 412 bytes\n' > ~/share.txt
```
