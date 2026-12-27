# Footprints on the website

A web server that can be reached from the internet is attacked every day. Most of it fails, and you may forget it. The art is to find the one request among thousands that did **not** fail. You need only four fields for that: address, page, status and size.

How such attacks work, and how to build pages that resist them, is the subject of modules 14 and 22. Here you look at them from the other side: what do they leave behind?

## What you'll learn
- To read an access log like a story in chapters
- Four attacks and their footprints
- To decide with status and size whether it worked
- To find the attacker again under another address

## A line of the access log
```
203.0.113.180 - - [16/Nov/2026:03:05:02 +0000] "GET /track?ref=HL-7701%27 HTTP/1.1" 500 178 "-" "dirsweep/1.4"
```

| Part | In Watchroom | Here |
|---|---|---|
| Who | `src` | 203.0.113.180 |
| When | `_time` | 03:05:02 UTC |
| How, and which page | `method`, `uri`, `uri_path` | GET, `/track`, with a parameter `ref` |
| What did the server say | `status` | 500, error in the server |
| How much did it send | `bytes` | 178 |
| Program of the visitor | `useragent` | dirsweep/1.4 |

The **user agent** is what the visitor says about himself. An attacker may write "Firefox" there. Many do not take the trouble, or forget it on the second day.

### Signs in a web address
Some characters may not stand in an address and are written with a per cent sign:

| Written | Means | | Written | Means |
|---|---|---|---|---|
| `%20` or `+` | space | | `%2f` | `/` |
| `%27` | single quote `'` | | `%2e` | `.` |
| `%3d` | `=` | | `%2c` | `,` |

In Watchroom: `| eval u=urldecode(uri)`. Attackers like to encode even letters that do not need it, so that simple rules do not see them.

## Four chapters
### 1. Looking for doors
Hundreds of paths from a list: `/admin`, `/old.zip`, `/test.bak`. Footprint: **one address, many different paths, almost all 404, very fast**.

```
index=web status=404 | stats count dc(uri_path) as paths by src | where paths>50
```

Look at what was **not** 404. `200`: he has found something. `403`: it exists, but is forbidden. `301` or `302`: sent on to another page.

### 2. SQL injection
The page puts what the visitor types directly into a question to the database. Footprint in the address: a quote (`'`, `%27`), and words such as `UNION SELECT`, `ORDER BY`, `OR 1=1`, and `--` at the end.

The way is nearly always the same:

1. One quote: does the page break? **500** means yes.
2. `ORDER BY 5`, `9`, `7`, `6`: how many columns does the question have? The status jumps between 200 and 500.
3. `UNION SELECT ...`: attach a question of his own.
4. The names of the tables, then their content.

### 3. Path traversal
The page hands out files, and the visitor climbs out of the folder: `file=../../../../etc/passwd`. Footprint: `../`, `%2e%2e%2f`, and names of files that do not belong to a website.

### 4. Guessing passwords
Many **POST** to `/login` from one address, with the same status and the same size. The one that is different is the success: often `302` or `303` instead of `401`.

## Did it work?
This is the question that Hannah will ask. The number of attempts does not matter.

| Look at | Sign that it failed | Sign that it worked |
|---|---|---|
| **Status** | 400, 401, 403, 404 | 200, or 302 after a sign-in |
| **Size** | Always the same small number | Much larger than normal |
| **Time** | Goes on trying | Stops trying, or comes back for exactly this one page |

Status alone is not enough. A `200` can be a friendly page that says "no such booking". So compare the **size** with normal answers of the same page:

```
index=web uri_path=/track status=200 | stats avg(bytes) max(bytes)
```

3,400 bytes is a booking. 286,412 bytes is something else.

### The second address
When somebody has found a hole, he comes back, or sells it. Then it is one single request, without noise, from an address that you have never seen. Search for what stayed the same: the tool, the odd text in the address, the size of the answer.

## What next?
- **Block** the addresses. That is a bandage, not a cure.
- **Tell the person who can repair it**, exactly: page, parameter, time, proof. "The website was hacked" does not help anybody.
- **What was taken?** Names, mail addresses and telephone numbers of customers are personal data. From now on, a clock is running: in the EU and the UK, the authority must hear of it within 72 hours. See module 19, lab 11.
- **How long already?** Your logs begin on 11 November. Say so.

## Walkthrough
1. "Choose a time...": 2026-11-16 to 2026-11-17. `index=web NOT src=10.20.4.5 | timechart span=1h count`.
2. Look into this hour, field `src`.
3. Field `useragent`.
4. `src=203.0.113.180 NOT status=404`, before 03:05.
5. The first request after 03:05.
6. `src=203.0.113.180 uri_path=/track | sort -bytes`.
7. `| eval u=urldecode(uri) | table _time u bytes`.
8. `uri_path=/download OR uri_path=/login`, in brackets, field `status`.
9. Search for the user agent instead of the address.
10. `grep dirsweep ~/case/access.log > ~/case/evidence.log`, then `wc -l`.
11. Alert A-2301: severity, then "Put into a case...".
12. "Respond...", twice.
13. Lily's mail comes after that.

## Further reading
- [OWASP Top 10:2025, A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)
- [CWE-89, SQL Injection](https://cwe.mitre.org/data/definitions/89.html) and [CWE-22, Path Traversal](https://cwe.mitre.org/data/definitions/22.html)
- [ATT&CK T1595.003, Wordlist Scanning](https://attack.mitre.org/techniques/T1595/003/) and [T1190, Exploit Public-Facing Application](https://attack.mitre.org/techniques/T1190/)
