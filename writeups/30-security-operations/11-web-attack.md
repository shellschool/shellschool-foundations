# Footprints on the website

At a quarter to three at night, somebody walks along every door of the customer portal. Three hundred requests, four kinds of attack, and one of them worked. Find it in the log by status and size.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/11-web-attack) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A visitor at night

### 1. Look at the customers and strangers of `index=web` on **16 November**, without the monitor (10.20.4.5), hour by hour. In which hour of the night is there a peak?

At night there are three or four requests per hour. Then suddenly more than two hundred. You do not need a rule for this, only the picture of a normal night, from lab 6.

- "Choose a time...", from 2026-11-16 to 2026-11-17.
- `index=web NOT src=10.20.4.5 | timechart span=1h count`, then look at the chart.

**Answer:** `02:00`

### 2. Which address made it?

One single address makes the whole peak. That is good for you: with this address you can follow him through all logs.

- Click on the bar of this hour in the chart, and look at the events.
- On the left, click on the field `src`.

**Answer:** `203.0.113.180`

### 3. The program even says its name. Which one is it?

He does not even hide. The name of the tool is a gift: you will need it at the end, when the address changes.

- Every request has a field about the program of the visitor.
- `src=203.0.113.180`, field `useragent`.

**Answer:** `dirsweep/1.4`

### 4. First it tried 224 paths, one after the other. Almost all of them gave 404, not found. For one path the answer was different: "it exists, but you may not". Which path?

404 means "there is nothing here". 403 means "there is something, but not for you". For somebody who looks for doors, this difference is worth a lot. A page that must stay secret should answer 404.

- Only this address, and everything that is not 404.
- `src=203.0.113.180 NOT status=404`, before 03:05, or shorter: `status=403`.

**Answer:** `/backup/`

## The door

### 5. At 03:05 it stopped guessing paths, and put a single quote behind a booking number. Which status did the server answer?

One small sign, and the page falls over. For him that is the best news of the night: what he types reaches the database without a check.

- Look at the requests of this address after 03:05:00.
- `%27` is the single quote. The first of them is `/track?ref=HL-7701%27`.

**Answer:** `500`

### 6. A normal answer of `/track` has about 3,400 bytes. How many bytes had the largest answer to this address?

Status 200 alone proves nothing. But a page that is 84 times as large as usual has brought something that was not meant for him.

- Only `/track` from this address, sorted by size.
- `src=203.0.113.180 uri_path=/track | sort -bytes | table _time status bytes`

**Answer:** `286412`

### 7. Decode the address of this request. From which **table** of the database did it read?

In the encoded form you see only per cent signs. Decoded, it is a clear sentence: give me name, email and phone of all customers.

- `eval` has a function for it: `urldecode(uri)`.
- `src=203.0.113.180 bytes>200000 | eval u=urldecode(uri) | table u`

**Answer:** `customers`

### 8. It also tried `/download?file=../../etc/passwd` and 60 passwords at `/login`. How many of these requests worked (status below 400)?

Say also what did **not** work. It saves others a lot of work, and it shows that you have looked at everything.

- Both pages in one search, with brackets around the OR.
- `src=203.0.113.180 (uri_path=/download OR uri_path=/login)`, then look at the field `status`.

**Answer:** `0`

### 9. Three hours later, the same tool came back from another address, and asked only once, for the right thing. Which address?

He has not come back to search. He has come back to fetch, one single request. If you search only for the first address, you miss it.

- What stayed the same? The tool.
- `index=web useragent=dirsweep* NOT src=203.0.113.180`, last 7 days.

**Answer:** `198.51.100.77`

## After it

### 10. For the file of the case: write all lines of this tool from `~/case/access.log` into `~/case/evidence.log`

Watchroom keeps seven days. In four days these lines are gone, and lawyers work slowly. So the evidence gets its own file, now.

```
grep dirsweep ~/case/access.log > ~/case/evidence.log
wc -l ~/case/evidence.log
```

### 11. "Medium, we get those every week." Correct the severity of A-2301, and make a case from it

The rule cannot know whether it worked, so it always says medium. You know it. This is the value of a person in this chain.

- Then "Put into a case...", "A new case".

### 12. Block **both** addresses

It takes him five minutes to get a new address. But these five minutes are Lily's. A block buys time, nothing more.

- The same again for `198.51.100.77`.

### 13. A block helps until he has the next address. The page itself must be repaired. Lily asks what she needs to know, in the **Mailbox**

You are the only one who has seen everything. Lily must be able to start in the next minute, and Mary must be able to answer questions. Give both what they need, and say what you do not know.

- "Page, parameter, time, what was taken, what is not known".
