# Ask the logs a question

A SIEM is a very large box of lines with a search field on top. You can type a word and hope. Or you can ask a question. Between the two lie about ten small rules, and this lab has them all.

## What you'll learn
- Why the time range comes first
- Words, phrases, fields and stars
- AND, OR, NOT, and why brackets matter
- Numbers, networks and exact times
- How to look at the fields instead of reading lines

## The language
Every maker of a SIEM has its own language. The one in Watchroom works like the best known of them, **SPL**. The ideas are the same everywhere:

| | Watchroom, SPL | KQL (Microsoft) | Elasticsearch, in the search bar |
|---|---|---|---|
| Field has a value | `user=grace` | `where user =~ "grace"` | `user : "grace"` |
| Both | `a=1 b=2` | `where a == 1 and b == 2` | `a : 1 and b : 2` |
| One of two | `a=1 OR a=2` | `where a in (1, 2)` | `a : (1 or 2)` |
| Begins with | `uri=/admin*` | `where uri startswith "/admin"` | `uri : /admin*` |
| Next step | `\| stats count by user` | `\| summarize count() by user` | in a chart, or with ES\|QL |

If you know one, you learn the next one in a day.

## Time first
Beside the search field you choose the **time range**. Do it first. A short range is fast and easy to read. And most searches that "find nothing" have the wrong time.

| Range | Means |
|---|---|
| Last 24 hours | From this minute yesterday until now. It moves with the clock |
| Today | From midnight until now |
| Yesterday | From midnight to midnight. The number stays the same, however often you ask |
| Choose a time... | From and to, for example `2026-11-12 22:00` |

Distances can be typed as well: `-4h` is four hours ago, `-7d` seven days ago, `@d` midnight today, `-1d@d` midnight yesterday. All times are **UTC**.

Above the events you see **bars**: how many events in each piece of time. Click on a bar, and you look into this piece only. That is the fastest way into a story.

## Words and phrases
```
failed                       lines with the word failed, in small or capital letters
"unknown user"               exactly these two words, side by side
failed oracle                both words, anywhere in the line
```

Only **whole words** count. `fail` does not find `failed`. For that you need the **star**, which stands for any letters:

```
fail*                        fail, failed, failure, failing
```

Put the star at the end of a word if you can. A star at the beginning (`*ed`) works, but a real SIEM must then read every single line, and that takes long.

## Fields
A word is searched in the whole line. `grace` finds her sign-ins, and also every mail to her, and every page with her name. A **field** says what the word means:

```
user=grace                   she did it
index=vpn action=failure     failed sign-ins of the VPN
status=404                   the page was not found
```

- The **name** of a field must be written exactly: `user`, not `User`.
- The **value** does not care about capital letters.
- A value with a space needs quotation marks: `reason="bad password"`.
- `attachment=*` means: this field exists, with any value.

Begin every search with an **index** or a **sourcetype**. Then the SIEM looks into one box instead of all.

### Which fields are there?
On the left of the events, Watchroom shows the fields that it has found, and how many **different values** each one has. Click on a field, and you see the most common values with their share. Often this is the answer already, without reading one single line. A click on a value adds it to your search.

Click on the small arrow in front of an event to see all of its fields.

## Several conditions
| You write | It means |
|---|---|
| `a=1 b=2` | Both. The word AND may be left out |
| `a=1 OR a=2` | One of them is enough |
| `a IN (1, 2, 3)` | The same, shorter |
| `NOT a=1` | Everything else |
| `a!=1` | The field exists, and it has another value |

AND, OR and NOT must be written in **CAPITAL LETTERS**. In small letters they are normal words, and Watchroom will search for the word "or".

**Always use brackets with OR.** Languages differ in what they join first. With brackets you never have to know:

```
index=vpn action=success (user=ruth OR user=simon)
```

### NOT and != are not the same
Many mails have no attachment. So:

```
attachment!=papers.pdf       mails that have another attachment
NOT attachment=papers.pdf    these, and also all mails without any attachment
```

If you want to leave something out, `NOT` is usually what you mean.

## Numbers and networks
```
bytes_out>300000000          more than 300 million bytes
status>=500                  all errors of the server
src=10.20.4.0/24             every address of the office
NOT src=10.20.4.0/24         everybody else
```

`10.20.4.0/24` means the 256 addresses from 10.20.4.0 to 10.20.4.255. If this is new for you, see module 8, lab 6.

## A good way to search
1. **Which log** knows the answer? Take its index.
2. **When?** Set the time range.
3. Look at a few events, and at the fields on the left.
4. Add **one** condition after the other, and watch the number of events fall.
5. Nothing left? Take the last one away again. Then you know which one was wrong.

## Keep it
A search that you need again gets a **name**: "Save as...", "Saved search". Good names say what the search answers, not how it works: "Failed VPN sign-ins", not "test2".

And there is a command for the terminal. It is the same search, but you can go on with all tools of Linux:

```
wsearch 'index=vpn action=failure'                        the last 24 hours
wsearch -e -1d@d -l @d 'index=vpn action=failure'         -e earliest, -l latest: yesterday
wsearch -e -7d@d -o csv '... | stats count by user' > a.csv
```

Put the search into **single quotes**. Otherwise the shell takes the bar and the star for itself.

## Walkthrough
1. Type `index=vpn` and press Enter.
2. Choose Yesterday. The number of events stands above the bars.
3. Add `action=failure`.
4. Search `index=linux fail`, then put a star behind the word.
5. Choose Last 7 days. Use brackets around the two users.
6. Search `index=web` for yesterday. On the left, the number beside `src` is the number of different values.
7. Add `status=404 NOT uri_path=*.php`.
8. Use `>`. Then look at the field `user` on the left.
9. Search `EventID=4625 src=10.20.4.0/24`, Yesterday.
10. Choose "Choose a time...", set both times, and look at the field `src`.
11. Compare the two searches in the index `mail`.
12. Search again for the failures, then "Save as...", "Saved search".
13. Use `wsearch` with `-e` and `-l`, and send the output into the file with `>`.

## Further reading
- [Search Reference, Splunk](https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference): the language that this one resembles
- [Kusto Query Language overview, Microsoft](https://learn.microsoft.com/en-us/kusto/query/)
- [Kibana Query Language, Elastic](https://www.elastic.co/docs/reference/query-languages/kql)
