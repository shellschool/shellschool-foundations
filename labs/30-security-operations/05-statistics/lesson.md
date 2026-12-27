# Count, add, compare

A line tells you what happened once. A table tells you what is normal, and what is not. The step from lines to a table is one sign: the **pipe** `|`. You know it from the Linux terminal. What comes out on the left goes in on the right.

```
index=vpn action=failure | stats count by country | sort -count
```

Read it aloud: take the failed VPN sign-ins, count them for each country, and sort by the number, largest first.

## What you'll learn
- `stats`: counting, adding, different values, first and last
- `sort`, `head`, `top` and `rare`
- `eval` and `where`: calculate, and filter the result
- `timechart`: numbers over time
- `rex` and `lookup`: get more out of a line, and put more in

## stats
`stats` makes a table from events. First what to calculate, then `by` and the fields that make the rows.

| You write | You get |
|---|---|
| `stats count` | One number |
| `stats count by user` | One row for each user |
| `stats count by src, user` | One row for each pair |
| `stats dc(user) by src` | How many **different** users for each address (**distinct count**) |
| `stats values(user) by src` | Which ones |
| `stats sum(bytes_out) by user` | Added up |
| `stats avg(bytes), max(bytes)` | Average, largest value |
| `stats earliest(_time) as _time` | The first one. `latest` gives the last one |

- With `as` you give the result a name: `stats sum(bytes_in) as bytes by user`.
- Watchroom keeps time as a number of seconds. If you call the result `_time`, it is shown as a date.
- An event without the `by` field is **not counted**, and there is no warning. If the table is empty, look at one event: does the field exist?

> `count` and `dc` together tell the story of an attack. 500 attempts for 1 name: somebody guesses the password of one person. 24 attempts for 24 names: somebody tries one password with everybody. You will meet the second one in lab 9.

## Order
```
| sort -count                largest first
| sort user                  A to Z
| head 5                     only the first five rows
| dedup user                 only the newest event of each user
```

And two shortcuts:

- `top user`: count, sort, the first ten, with their share in per cent. `top limit=3 user` gives three.
- `rare domain`: the same from the other end.

**Do not forget the other end.** The top of a list is normal work. An attack is something that hardly anybody does, so it is often at the bottom: one computer that asks for a strange name, one page that was opened twice, one program that exists on one laptop only.

## Calculate and filter again
`eval` makes a new field:

```
| eval gb=round(bytes_out/1e9, 1)                       1e9 is a one with nine zeros
| eval where_from=if(country="GB", "home", "abroad")
```

`where` keeps only the rows for which something is true. It works on the table that you have just made:

```
index=windows EventID=4625 | stats count by user | where count>4
```

Before the first pipe, there is no `count` yet. That is why this condition stands at the end. But everything that **can** stand before the first pipe should stand there: a real SIEM then has to read much less.

In `eval` and `where`, texts need quotation marks: `where country="GB"`. Without them, GB would be the name of a field.

## Over time
```
index=web | timechart span=1h count                     one row per hour
index=network action=blocked | timechart span=1d count by dest_port
```

`span` is the width of a step: `10m`, `1h`, `1d`. Every step gets a row, also the empty ones. With `by`, every value gets a column of its own.

Then click on **Chart**. The eye finds in one second what a table hides: a peak in the night, a line that breaks off, a step that comes every five minutes to the second.

| Question | Kind of chart |
|---|---|
| How does it change? | Columns or lines over time |
| Who has the most? | Bars, sorted |
| How much is it now? | One big number |

## Get more out of a line
Sometimes the thing that you need is in the middle of a text. `rex` cuts it out with a regular expression, as in lab 3, but only for this one search:

```
uri_path=/track | rex field=uri "ref=(?<ref>HL-\d+)" | top ref
```

`field=uri` says where to look. Without it, `rex` looks in the whole line.

## Put more into a line
The log knows an address or a short name. You want to know who that is. `lookup` asks a list:

```
| lookup users user OUTPUT name, job                    list, column that must be equal, columns to add
| lookup assets ip AS src OUTPUT name, owner            in the list it is called ip, in the event src
```

Watchroom has two lists. `users`: user, name, job, computer, kind. `assets`: ip, name, role, owner, value, os. This is called **enrichment**. It turns "10.20.4.116" into "the laptop of Grace Holt, accounts". An alert with this information is understood in seconds, not in minutes.

## Step by step
A long search is never written in one piece. Write the filter, look. Add one pipe, look. If the table is suddenly empty, the last step was wrong.

## Walkthrough
1. Yesterday: `index=vpn action=failure | stats count by country`.
2. Last 7 days, `by src`, then `| sort -count`.
3. `stats dc(user)`, only for this address.
4. `stats sum(bytes_in) as bytes by user`, sorted.
5. Search the one event, and divide by a billion with `eval`.
6. Count by user, then `| where count>4`.
7. `| top domain`.
8. `| rare domain`, last 7 days.
9. `| timechart span=1h count`, Yesterday, then Chart. Or sort it.
10. `action=blocked`, `span=1d`, `count by dest_port`, last 7 days.
11. `stats latest(_time) as _time`.
12. `rex` with the example above, then `top`.
13. `lookup users user OUTPUT job`, then `top job`.

## Further reading
- [stats command, Splunk Search Reference](https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference)
- [summarize operator, Kusto Query Language](https://learn.microsoft.com/en-us/kusto/query/summarize-operator): the same idea in another language
- [ES|QL, STATS command, Elastic](https://www.elastic.co/docs/reference/query-languages/esql/commands/stats-by)
