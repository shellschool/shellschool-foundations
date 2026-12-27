# Ask the logs a question

Thirty thousand lines, and you need nine of them. Learn the search language of a SIEM step by step - time, words, fields, stars, AND, OR and NOT.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/04-search) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Time and boxes

### 1. Search for all events of the VPN: `index=vpn`, in the last 24 hours

One box, one day. You see bars for the time, a list of fields on the left, and the lines. That is the view in which an analyst spends half of the day.

- `index=vpn`, and press Enter.
- The time range is already right.

### 2. Now the same for **Yesterday**. How many events are there?

"Yesterday" is a fixed piece of time, from midnight to midnight. If you tell a colleague a number, always say for which time it counts.

- Beside the search field is a list with time ranges.
- Choose Yesterday. The search runs again by itself.

**Answer:** `23`

### 3. How many of them are failed sign-ins? Use the field `action`

You go from the big box to the small one, one condition at a time. Watch the number: 23 becomes less. If it becomes 0, the last condition was wrong.

- The field is called `action`. Click on it on the left to see its values.
- `index=vpn action=failure`, Yesterday.

**Answer:** `19`

## Words and conditions

### 4. In the index `linux`, the word `fail` finds nothing yesterday. Change the word so that it also finds `failed` and `failure`. How many events are there now?

A computer does what you say, not what you mean. `fail` is a word, and in no line does it stand alone. This is one of the most common reasons for wrong reports that say "nothing found".

- A certain sign stands for any letters.
- Put a star behind the word: `index=linux fail*`, Yesterday.

**Answer:** `54`

### 5. How many times did Ruth or Simon sign in to the VPN successfully in the last 7 days?

Two people, one condition. Without the brackets, different SIEMs understand different things. With them, all agree.

- You need three things: the index, the action, and one of two users.
- `index=vpn action=success (user=ruth OR user=simon)`, Last 7 days. OR in capital letters.

**Answer:** `5`

### 6. Search `index=web` for yesterday. From how many different addresses did requests come? The list of fields on the left knows it

You did not have to read a single line for this. The list on the left counts for you. A field with few values is good for sorting, one with many values is good for finding.

- Search `index=web`, Yesterday.
- The number to the right of each field says how many different values it has.

**Answer:** `58`

### 7. Yesterday the portal answered 37 times "not found", status 404. How many are left without the pages that end in `.php`?

Attackers ask for hundreds of `.php` pages that do not exist here. Without them you see the rest: customers who really ran into an error.

- Begin with `index=web status=404`, Yesterday. Then exclude something.
- The field with the page is `uri_path`. A star stands for anything in front of `.php`.

**Answer:** `27`

### 8. In the last 7 days, somebody sent more than 300,000,000 bytes in one single request through the web proxy (`sourcetype=proxy:web`). Which user?

Three hundred million bytes, 300 megabytes, in one request: that is no normal web page. Sizes are one of the best signs for data that leaves the house.

- Fields with numbers can be compared with `>` and `<`.
- `sourcetype=proxy:web bytes_out>300000000`, Last 7 days. Write the number without commas.

**Answer:** `ruth`

## Exactly

### 9. Two people typed a wrong Windows password yesterday, from an address of the office network (`EventID=4625`, `src=10.20.4.0/24`). Simon was one. Who was the other?

A wrong password from an inside address is a typing error, or an attacker who is already in the house. So "from inside?" is one of the first questions, and the network answers it.

- `EventID=4625` is a failed Windows sign-in.
- `EventID=4625 src=10.20.4.0/24`, Yesterday. Then look at the field `user` on the left.

**Answer:** `peter`

### 10. On 12 November, between 22:00 and 22:05, one address opened far more connections through the firewall than all others. Which one?

When you know the minute, take the minute. Five minutes of firewall are easy to read. And here the bars and the list on the left show it at first sight.

- In the list of time ranges, the last entry is "Choose a time...".
- From `2026-11-12 22:00` to `2026-11-12 22:05`, search `sourcetype=fw:traffic`, and click on the field `src`.

**Answer:** `10.20.4.50`

### 11. Mails yesterday: `attachment!=papers.pdf` finds 11, and `NOT attachment=papers.pdf` finds many more. How many?

A mail without an attachment has no field `attachment`. `!=` leaves it out, NOT keeps it. More than one attack has been overlooked because of this small difference.

- Try both, Yesterday, and look at the number of events.
- `index=mail NOT attachment=papers.pdf`

**Answer:** `69`

## Keep it

### 12. You will need the failed VPN sign-ins every morning. Save this search under a name that others understand

In a team, a good saved search is a gift. Somebody else finds it at three in the morning and does not have to think.

- Choose "Saved search", give it the name `Failed VPN sign-ins`, and press Save.

### 13. In the terminal: write the raw lines of yesterday's failed VPN sign-ins into the file `~/vpn.txt`

Sometimes you want to go on with `grep`, `sort` or a script of your own. Then you take the lines with you. The option `-e` is the beginning, `-l` the end.

```
wsearch -e -1d@d -l @d 'index=vpn action=failure' > ~/vpn.txt
```
