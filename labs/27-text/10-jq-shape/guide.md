# Smaller and grouped
## short > Build a new object
An event of a cloud has a lot of fields, and you need three. Curly braces build a new object from the pieces that you choose. It is easier to read, and other people do not see more than they need.
? Curly braces, and inside of them the keys, separated by commas.
? `time` and `action` keep their names. For the user: `user: .user.name`.
? `jq -c '{time, action, user: .user.name}' cloud.json`
! jq -c '{time, action, user: .user.name}' cloud.json
~ cmd /^jq '\{/: Right, but each event takes several lines. Add `-c`.
~ cmd /\{time, action, user\}/: `user` is an object itself. Take only the name: `user: .user.name`.
~ cmd /^jq .*'\.time, \.action/: That gives loose values. Put them into curly braces, with names.
## group > Group
Who does how much, and who fails how often? `group_by` makes one pile per account, and `map` turns each pile into one line of your report. A program that suddenly fails often is either broken or in the wrong hands.
? You need all events at once: `-s`. Then `group_by(.user.name)`.
? In each pile, the name is `.[0].user.name`, the number `length`, and the failed ones `map(select(.ok | not)) | length`.
? `jq -s 'group_by(.user.name) | map({user: .[0].user.name, events: length, failed: map(select(.ok | not)) | length})' cloud.json > ~/summary.json`
! jq -s 'group_by(.user.name) | map({user: .[0].user.name, events: length, failed: map(select(.ok | not)) | length})' cloud.json > ~/summary.json
! cat ~/summary.json
~ cmd /^jq (?!-\w*s).*group_by/: Without `-s`, jq sees only one event at a time. Add `-s`.
~ if exists(/home/learner/summary.json) && !has(/home/learner/summary.json, /events/): The keys should be called `user`, `events` and `failed`.
~ if has(/home/learner/summary.json, /"events"/) && !has(/home/learner/summary.json, /"failed"/): Now add the third key, `failed`: `map(select(.ok | not)) | length`.
## ips > Group
A service runs on one server, so it always has the same address. `unique` leaves each address once. An account with two addresses is a finding, and for a service it is a serious one.
? The same piles as before. Collect the addresses of each pile.
? `ips: map(.source_ip) | unique`
? `jq -sc 'group_by(.user.name) | map({user: .[0].user.name, ips: map(.source_ip) | unique}) | .[]' cloud.json` shows two addresses for svc-deploy. The strange one is **198.51.100.201**.
~ ans 10.20.4.25: That is the usual one, our own server app01. Which is the other one?
## region > Group
Cloud providers have data centres in many **regions**. Intruders like to work in one that the owner never uses, because nobody looks there. Many companies therefore block all other regions.
? Count the events per region.
? `jq -r .region cloud.json | sort | uniq -c`
? Nearly everything happens in eu-north. The other one is **ap-south**.
~ ans eu-north: That is our normal region. Which one appears only a few times?
# When and how much
## start > Everything at once: slurp
The first event answers the question that everybody asks: since when? In this form of writing, times can be compared as text, so `min` finds the earliest one.
? Choose the events of the stranger and take only the time.
? `map(select(.source_ip == "198.51.100.201").time) | min`, with `-s`.
? `jq -rs 'map(select(.source_ip == "198.51.100.201").time) | min' cloud.json` prints 2026-11-18T**01:20:11**Z.
~ cmd /^jq (?!-\w*s).*\bmin\b/: `min` needs an array. Read all events into one, with `-s`.
~ ans 05:08:33: That is the first event of the whole log. Choose the events of 198.51.100.201.
## dur > Time
To calculate with times, turn them into seconds with `fromdate`. Then the length is the biggest minus the smallest. Most break-ins into cloud accounts are quick, because the steps are automated.
? `.time | fromdate` gives seconds.
? Collect the seconds in an array, and then `max - min`.
? `jq -s 'map(select(.source_ip == "198.51.100.201").time | fromdate) | max - min' cloud.json` prints **239**.
~ cmd /\.time\) \| max - min/: Texts cannot be subtracted. Turn them into seconds first, with `fromdate`.
## bytes > Everything at once: slurp
This is the number for the management and for the data protection officer: how much is gone? Two conditions choose the right events, `add` makes the sum.
? Two tests in one `select`, joined with `and`.
? `.source_ip == "198.51.100.201" and .action == "storage.GetObject"`, then `.request.bytes`.
? `jq -s 'map(select(.source_ip == "198.51.100.201" and .action == "storage.GetObject").request.bytes) | add' cloud.json` prints **43166655**, about 43 MB.
~ cmd /&&/: jq does not know `&&`. Write the word `and`.
~ cmd /select\(\.action == "storage\.GetObject"\)\.request\.bytes/: Without the address, you also ask for the normal events. Add the condition with `and`.
## rights > What the numbers say
Data are gone, that is bad. But a new account with full rights is worse, because the stranger can come back tomorrow. So look for every change to accounts, and undo all of them.
? Print the actions of the stranger, and read them in order.
? `jq -r 'select(.source_ip == "198.51.100.201") | .action' cloud.json`, and then a grep for the two beginnings.
? CreateUser, AttachPolicy and CreateAccessKey: these are **3**.
~ ans 1: There is more than the new account. It also got rights and a key.
~ ans 6: ListUsers and ListRoles only read. Count what begins with Create or Attach.
# Files for other people
## csv > From JSON to CSV
Nobody in the management opens JSON, but everybody opens a spreadsheet. `@csv` makes one line from each array, with all quotes in the right places. The header is an array too, written before the others.
? With `-s`, first the header, then a comma, then all events.
? `["time", "action", "resource", "ok"], (.[] | select(...) | [.time, .action, .resource, .ok]) | @csv`
? `jq -rs '["time", "action", "resource", "ok"], (.[] | select(.source_ip == "198.51.100.201") | [.time, .action, .resource, .ok]) | @csv' cloud.json > ~/stranger.csv`
! jq -rs '["time", "action", "resource", "ok"], (.[] | select(.source_ip == "198.51.100.201") | [.time, .action, .resource, .ok]) | @csv' cloud.json > ~/stranger.csv
~ if has(/home/learner/stranger.csv, /\\"/): There are backslashes in the file. Add `-r`.
~ if lines(/home/learner/stranger.csv, 25): The events are there, but the first line with the names is missing.
~ if exists(/home/learner/stranger.csv) && has(/home/learner/stranger.csv, /10:|11:/): These are events of other people too. Choose the address first.
## mail > Two files
People with failed events should hear from you: was that you? The log knows names, the other file knows addresses. `INDEX` turns the list of people into a directory in which you can look up a name.
? Read the second file with `--slurpfile p people.json`. It is then `$p[0]`.
? `($p[0] | INDEX(.name)) as $dir`, then choose the failed events, then `$dir[.user.name].mail // empty`.
? `jq -r --slurpfile p people.json '($p[0] | INDEX(.name)) as $dir | select(.ok | not) | $dir[.user.name].mail // empty' cloud.json | sort -u > ~/mails.txt`
! jq -r --slurpfile p people.json '($p[0] | INDEX(.name)) as $dir | select(.ok | not) | $dir[.user.name].mail // empty' cloud.json | sort -u > ~/mails.txt
~ if has(/home/learner/mails.txt, /null/): Services have no mail address, so you get null. Leave them out with `// empty`.
~ if has(/home/learner/mails.txt, /lily/): Lily has no failed event. Choose with `select(.ok | not)` first.
~ if has(/home/learner/mails.txt, /(mary@\S+\n)[\s\S]*\1/): Each address only once, please: `| sort -u`.
## safe > Build a new object
Real logs make the best exercises, but they tell a lot about real people. So remove what is not needed, and replace what identifies somebody. You will learn much more about this in lab 15.
? One filter deletes a key, another one sets a value.
? `del(.source_ip)` and `.user = "someone"`, with a pipe between them.
? `jq -c 'del(.source_ip) | .user = "someone"' cloud.json > ~/course.json`
! jq -c 'del(.source_ip) | .user = "someone"' cloud.json > ~/course.json
~ if has(/home/learner/course.json, /"name":"someone"/): The whole user should become the text someone: `.user = "someone"`.
~ if has(/home/learner/course.json, /^\{\n/): One event per line, please. Add `-c`.
~ if exists(/home/learner/course.json) && has(/home/learner/course.json, /source_ip/): The addresses are still in there. `del(.source_ip)` removes them.
## script > jq in a script
The next time, you will ask the same question about another address. With `--arg`, the address stays a value, whatever is in it. Glued into the filter, a quote in the address could change the filter: an injection.
? In the script, `$1` is the address. Hand it over: `--arg ip "$1"`.
? In the filter, use `$ip`: `select(.source_ip == $ip) | .action`. Then `sort -u`.
? Copy the script from the lesson into `~/who.sh`, then `chmod +x ~/who.sh`, `~/who.sh 198.51.100.201` and `~/who.sh 192.0.2.10`.
! printf '%s\n' '#!/bin/bash' "jq -r --arg ip \"\$1\" 'select(.source_ip == \$ip) | .action' ~/cloud.json | sort -u" > ~/who.sh
! chmod +x ~/who.sh
! ~/who.sh 198.51.100.201
! ~/who.sh 192.0.2.10
~ if has(/home/learner/who.sh, /198\.51\.100\.201/): The address should not stand in the script. Take it from `$1`.
~ if exists(/home/learner/who.sh) && !has(/home/learner/who.sh, /--arg/): Hand the address to jq with `--arg ip "$1"`.
~ if has(/home/learner/who.sh, /--arg/) && !tried(/who\.sh 1/): Now run it: `~/who.sh 198.51.100.201`. If permission is denied, use `chmod +x ~/who.sh`.
~ if said(/who\.sh 198/, /CreateUser/) && !tried(/who\.sh 192/): That works. Now the second one: `~/who.sh 192.0.2.10`.
