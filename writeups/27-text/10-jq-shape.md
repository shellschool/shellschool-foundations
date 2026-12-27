# jq, reshape and report

Group, add up, convert and join JSON. Turn 400 cloud events into a report about one stolen key, with files that other people can open.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/10-jq-shape) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Smaller and grouped

### 1. Print a short form of every event in `cloud.json`: only `time`, `action` and the name of the user as `user`, one per line

An event of a cloud has a lot of fields, and you need three. Curly braces build a new object from the pieces that you choose. It is easier to read, and other people do not see more than they need.

```
jq -c '{time, action, user: .user.name}' cloud.json
```

### 2. Write `~/summary.json`: an array with one object per account, with the keys `user`, `events` and `failed`

Who does how much, and who fails how often? `group_by` makes one pile per account, and `map` turns each pile into one line of your report. A program that suddenly fails often is either broken or in the wrong hands.

```
jq -s 'group_by(.user.name) | map({user: .[0].user.name, events: length, failed: map(select(.ok | not)) | length})' cloud.json > ~/summary.json
cat ~/summary.json
```

### 3. Each account normally comes from one address. Which address, other than its usual one, did `svc-deploy` use? List the different addresses per account

A service runs on one server, so it always has the same address. `unique` leaves each address once. An account with two addresses is a finding, and for a service it is a serious one.

- The same piles as before. Collect the addresses of each pile.
- `ips: map(.source_ip) | unique`

**Answer:** `198.51.100.201`

### 4. The stranger also worked in a region that nobody here uses. Which one?

Cloud providers have data centres in many **regions**. Intruders like to work in one that the owner never uses, because nobody looks there. Many companies therefore block all other regions.

- Count the events per region.
- `jq -r .region cloud.json | sort | uniq -c`

**Answer:** `ap-south`

## When and how much

### 5. At what time did the stranger begin?

The first event answers the question that everybody asks: since when? In this form of writing, times can be compared as text, so `min` finds the earliest one.

- Choose the events of the stranger and take only the time.
- `map(select(.source_ip == "198.51.100.201").time) | min`, with `-s`.

**Answer:** `01:20:11`

### 6. How many seconds lie between the first and the last event of the stranger?

To calculate with times, turn them into seconds with `fromdate`. Then the length is the biggest minus the smallest. Most break-ins into cloud accounts are quick, because the steps are automated.

- `.time | fromdate` gives seconds.
- Collect the seconds in an array, and then `max - min`.

**Answer:** `239`

### 7. How many bytes did the stranger download with `storage.GetObject`?

This is the number for the management and for the data protection officer: how much is gone? Two conditions choose the right events, `add` makes the sum.

- Two tests in one `select`, joined with `and`.
- `.source_ip == "198.51.100.201" and .action == "storage.GetObject"`, then `.request.bytes`.

**Answer:** `43166655`

### 8. How many events of the stranger changed accounts or rights? The actions begin with `iam.Create` or `iam.Attach`

Data are gone, that is bad. But a new account with full rights is worse, because the stranger can come back tomorrow. So look for every change to accounts, and undo all of them.

- Print the actions of the stranger, and read them in order.
- `jq -r 'select(.source_ip == "198.51.100.201") | .action' cloud.json`, and then a grep for the two beginnings.

**Answer:** `3`

## Files for other people

### 9. Write the events of the stranger to `~/stranger.csv`, for a spreadsheet: `time`, `action`, `resource`, `ok`, with these names as the first line

Nobody in the management opens JSON, but everybody opens a spreadsheet. `@csv` makes one line from each array, with all quotes in the right places. The header is an array too, written before the others.

```
jq -rs '["time", "action", "resource", "ok"], (.[] | select(.source_ip == "198.51.100.201") | [.time, .action, .resource, .ok]) | @csv' cloud.json > ~/stranger.csv
```

### 10. `people.json` knows the mail addresses. Write the mail address of every **person** with a failed event to `~/mails.txt`, each one once

People with failed events should hear from you: was that you? The log knows names, the other file knows addresses. `INDEX` turns the list of people into a directory in which you can look up a name.

```
jq -r --slurpfile p people.json '($p[0] | INDEX(.name)) as $dir | select(.ok | not) | $dir[.user.name].mail // empty' cloud.json | sort -u > ~/mails.txt
```

### 11. The trainers want the log for a course. Write `~/course.json` with one event per line, without `source_ip`, and with `"user": "someone"` instead of the real user

Real logs make the best exercises, but they tell a lot about real people. So remove what is not needed, and replace what identifies somebody. You will learn much more about this in lab 15.

```
jq -c 'del(.source_ip) | .user = "someone"' cloud.json > ~/course.json
```

### 12. Write `~/who.sh`: it takes an address and prints the different actions of this address, each one once. Test it with 198.51.100.201 and with 192.0.2.10

The next time, you will ask the same question about another address. With `--arg`, the address stays a value, whatever is in it. Glued into the filter, a quote in the address could change the filter: an injection.

```
printf '%s\n' '#!/bin/bash' "jq -r --arg ip \"\$1\" 'select(.source_ip == \$ip) | .action' ~/cloud.json | sort -u" > ~/who.sh
chmod +x ~/who.sh
~/who.sh 198.51.100.201
~/who.sh 192.0.2.10
```
