# Case file: the wrong account

## What you'll learn
- How to work on several problems at once without mixing them up
- How to bring evidence from nginx, the application and the database together
- How to repair a cause, and how to prove it
- What still has to be done when everything works again

## Three calls, one system
In the last fourteen labs you looked at the parts one by one. Real problems do not say in which part they live. So first draw the map again, and write next to each part where it keeps its evidence:

| Part | Evidence | Lab |
|---|---|---|
| nginx, web root | access log, error log, settings | 2, 3, 4 |
| nginx, cache | header `X-Cache-Status`, files below `/var/cache/nginx` | 5 |
| Moorings, two copies | `journalctl -u moorings-1 -u moorings-2` | 4, 12 |
| API and its keys | table `api_keys`, journal | 7 |
| database | tables, `created_at` | 8 |
| the way of a request | Wake | 1 |

Do not believe that three calls have one cause. They may have. But work on each of them as if it stood alone, and look for a connection at the end.

## An order that works
1. **Write down** who saw what, and when. Exact times are worth gold.
2. **Repeat it.** A problem that you can repeat is half solved.
3. **Which layer?** Follow the request. The first part that does something wrong is your place.
4. **Which change?** Ask what is new. Most failures come from a change, not from the stars. Comments and dates in the settings help.
5. **Repair the cause**, one change at a time. Two changes at once, and you do not know which one helped.
6. **Prove it**, from the place of the person who called. Then check that the rest still works.

What is more urgent? A page that shows strangers the data of others comes before a page that is slow. Damage that is still growing comes first.

## Reading the traces of a visitor
An access log tells a story, if you follow one address through it:

```
grep 203.0.113.77 /var/log/nginx/moorings.access.log
```

Look at the order, the pauses and the status. Many 404 in one second are a program with a list of names. A 200 between them is a hit. Then often comes a pause: now a person reads what was found. After that, the requests are few and exact, sometimes with another tool.

The access log knows addresses, paths and times. It does not know who was signed in, or which key was used. The application knows that. The time connects both, or better the request ID, if somebody has set it up.

One warning: an address is not a person. Many people can share one, and one person can use many. Write "the address 203.0.113.77" into a report, and not "the thief".

## Keys that nobody remembers
Test keys are born in a hurry and live for ever. They have too many rights, no owner, and they stand in old files. When you find one:

- **Switch it off** instead of deleting it. In the log, its name must still mean something:

```
UPDATE api_keys SET active = false WHERE name = '...';
```

- Look at what was done with it, from the first day that you cannot explain.
- Search for the place where it was found, and remove this place, too.

## After the repair
When everything works again, the work is not over. Somebody has to answer these questions, and write the answers down:

- **What was seen or changed?** Which pages were in the cache, and who fetched them? The access log knows the times.
- **Who must be told?** If data of people was involved, there are laws. In the EU and the UK, the authority has to be told within 72 hours after you know about it, unless there is hardly any risk for the people. A person who is responsible for data protection decides, and you deliver the facts.
- **How do we notice it earlier?** An alarm for many 404 from one address, for errors of the load balancer, for bookings that are far too large.
- **How do we prevent it?** A second pair of eyes for changes, a test after each change, no old files in the web root, keys with an end date.

Such a review looks for causes in the process, not for somebody to blame. Martin wanted to help. That nobody could see his mistake is the real problem.

## Walkthrough
1. Sign in with `-c jar.txt`, open `/account` with `-b jar.txt`, then without.
2. The newest trace of `/account` in Wake.
3. Read `location /` in the settings of nginx, line by line.
4. Take the line out, test, reload. Then delete the files below `/var/cache/nginx`, and ask without a cookie.
5. Ask for the ports twice.
6. `tail /var/log/nginx/moorings.error.log`. If it is empty, load a few pages first.
7. Delete the line with this server, test, reload, load the start page.
8. `SELECT * FROM bookings ORDER BY created_at DESC;`
9. `grep '02:14' FILE`
10. `journalctl -u moorings-1 -u moorings-2 --since '2026-11-18 02:00' --until '2026-11-18 03:00'`
11. `grep` for the address.
12. `UPDATE` with `WHERE`, then `curl` with this key.
13. `rm`, then `curl`.
14. `DELETE` with `WHERE`. Look with `SELECT` first.

## Further reading
- [NIST SP 800-61r3: Incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Google SRE Book: Postmortem culture](https://sre.google/sre-book/postmortem-culture/)
- [ICO: Personal data breaches, a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [OWASP: Cache poisoning](https://owasp.org/www-community/attacks/Cache_Poisoning)
