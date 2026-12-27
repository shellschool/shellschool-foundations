# Case file: the golden watch

Until now, each lab had one kind of mistake. In real life they come together. One small hole gives the key to the next one, and in the end a watch is gone. In this case you do the whole work: read the logs, find the lines of code, stop the stranger, repair, prove, and report. Use the lessons of this module as a reference. You do not need to know everything by heart.

## What you'll learn

- to put two logs together into one story
- to find the line of code behind each step
- to contain first, and to repair in a good order
- to prove each repair, and to keep it with a test
- to write a short and exact report

## Start with what you know

An investigation begins with one fact: a number, a name, a time. Search for it. The line that you find gives you the next word. Write down each step with its time. This list is called a **timeline**.

| Time | Source | What |
| --- | --- | --- |
| 01:12 | access log | first request from the foreign address |
| ... | ... | ... |

Do not begin with a theory such as "Mary has a bad password". If you look for proofs of a theory, you will find some.

Before you change anything, make a copy of the logs. In this lab they stay where they are. On a real server, old logs are deleted after some days.

```bash
grep number=9 /var/log/lostfound/app.log
grep 203.0.113.58 /var/log/nginx/lostfound.access.log
```

## Two logs, one story

Each log sees only a part.

| Log | Knows | Does not know |
| --- | --- | --- |
| Access log of nginx | every request, address, time, status, size | who was signed in, what the program has decided |
| Log of the program | user, decision, number of the thing | everything that nobody has written down |

Compare the times. If the access log shows a request that changes something, and the program log is silent, then you have found a gap in the logging.

Look at the size of the answers, too. A page that is not allowed has a short answer. A file that went out has its full length.

## The name in a log is a claim

The program writes the name that stands in the session. In Flask, the session is a signed cookie. The browser keeps it, and the signature shows that it was written by somebody who has the key.

So there are three ways to be "mary" in the log:

- to be Mary
- to have her password, or her cookie
- to have the **key**, and to write a cookie yourself

In the first two cases there is a line `login ok` somewhere before. If it is missing, think of the third. The cure is different, too: a new password helps nothing against a stolen key.

## What was taken?

This question is hard, and it is the most important one for other people. If names, phone numbers or addresses were read, the people must be told, so that they can be careful. In many countries there is a law about it, with a short time limit. In Europe and in Britain, the responsible office must usually hear about it within 72 hours.

Count exactly. If you cannot know it, say so, and assume the worse case.

## First contain, then repair

The order is a decision, and you should be able to explain it.

1. **Close the way in.** Otherwise he comes back while you work.
2. **Throw him out.** New keys, new sessions. If you do this first, he can read the new key, too.
3. **Close the holes that he has used**, the most dangerous one first.
4. **Close what he has not used.** You have read the code now. The next one will read it, too.

If the way in needs a long repair, switch the function off for this time. A list without photos is better than an open server.

How dangerous is a hole? Ask two questions: how easy is it, and what does it give? A page that anybody can call, and that gives out a key, is at the top. A missing line in a log gives nothing to the stranger, but it takes your eyes away.

## When a check cannot decide

`int("x")` is an error. Somebody has to decide what an error means. In a check, there is only one good answer: **no**. This is called **fail closed**. A person can still help the few people with a strange receipt.

Look for this pattern when you read code: an `except` or a `catch` that ends with `True`, with `pass`, or with "go on".

## Holes come in chains

The table shows the steps of this case with their place in the OWASP Top 10. Fill the first column in your head while you work.

| Step | Mistake | Category | Lab |
| --- | --- | --- | --- |
| reads a file through the photos | path from outside | A01 | 2, 15 |
| finds the key | secret in the project | A07 | 8, 14 |
| is "mary" | the key signs everything | A07 | 8, 9 |
| reads phone numbers | too many fields in the answer | A01 | 2 |
| opens the box with `x` | an error is a yes | A10 | 11 |
| deletes the entry | no line in the log | A09 | 10 |

None of these holes is large. Break one link, and the chain ends. That is why you repair all of them, and not only the first one: next year, there may be another way to the first link.

## Keep the repair

You have the exact requests of the stranger. There will never be a better moment to write a test. Lab 16 shows how the server runs it before each change.

A good test for a repair has two halves: the bad request is refused, **and** the good one still works.

## The report

A report has readers with little time. One page is enough:

- **What** happened, and when? Three to six lines, with times and time zone.
- **How** was it possible? The causes, not the names of the colleagues.
- **Whom** does it concern? Numbers.
- **What** have we done, and what is still open?
- **What** will we change, so that it does not happen again?

Write what you can prove. "The logs show" is a good beginning of a sentence. "Probably" is allowed, if it is marked as such.

After the report comes the talk with all people involved. Ask what made the mistake easy, and not who made it. If people are afraid, the next hole will be reported late.

> You have attacked and repaired only the applications of this lab. Test foreign systems only with a written permission.

## Walkthrough

1. Find who claimed the watch.
2. Follow the address through the access log, up to the file with the secret.
3. Find the name on the staff page.
4. Count what was read.
5. Repair the photos.
6. Make a new key outside of the project.
7. Limit the answer of the API.
8. Repair the check of the code.
9. Write a line for each deletion.
10. Read on, and repair the script for the browser.
11. Write two tests.
12. Run `retest`.
13. Write the report.

## Further reading

- [NIST SP 800-61 Rev. 3: Incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP: Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [ICO: Personal data breaches, a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
