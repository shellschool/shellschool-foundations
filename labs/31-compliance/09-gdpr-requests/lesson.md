# GDPR: requests and breaches

## What you'll learn
- The rights of people, and how to recognise them in a normal mail
- To check who is asking, without asking for too much
- To collect, redact and hand over data
- What a processor must do after a breach

This is the state of December 2026, in simple words, and **no legal advice**. The 72 hours and the question "who has to know?" are explained in module 19. Here you do the work behind them.

## The rights
A request needs no form and no magic word. "What do you have about me?", by mail, on the telephone or at the counter, is enough. So everybody in the company must recognise one and pass it on the same day.

| Right | Article | In plain words |
|---|---|---|
| **Access** | 15 | What do you have, why, from whom, and who gets it? With a copy |
| **Correction** | 16 | This is wrong, change it |
| **Deletion** | 17 | Take it out, as far as no law or good reason stands against it |
| **Restriction** | 18 | Keep it, but do not use it until something is clear |
| **Portability** | 20 | Give it to me in a form that a machine can read, so that I can take it somewhere else |
| **Objection** | 21 | Stop this use. For direct marketing, without any exception |

There is one more, article 22: nobody has to accept an important decision that only a machine has made. The UK has made this rule softer in 2026, but a person must still be able to look at it.

## Who is asking?
A request for access is also a nice trick for a thief: "I am Helen, please send me my bank account." So look at it for a moment.

- A known address, a known tone: believe it. Do **not** ask for a passport as a routine.
- **Reasonable doubt**: a new address, great hurry, a question about bank accounts. Then ask for a proof, over a way that you already know. Ask for as little as possible: a call back is better than a copy of the passport.

You need no reason from the person, and the first copy is free. Only obviously unfounded or excessive requests may be refused or cost money, and you have to prove that they are.

## One month
You have **one month**, counted from the day of arrival (article 12). If it is complicated, or if there are many requests, up to two months more, but you must say so within the first month, with the reason.

```
date -d '2026-11-16 1 month' +%F
```

The clock runs from the day when you know who it is, if you had to ask. In the UK, since 2026, the law says so clearly, and the clock may also stop while you wait for an answer to a necessary question about what the person is looking for. Do not wait for the last day.

## Collect it
The record of processing (last lab) tells you where to look. Search by name **and** by mail address **and** by customer number. A search by name finds nothing in a table that only knows numbers.

```
psql harbour --csv -c "SELECT * FROM bookings WHERE customer_id = 3" > ~/requests/marsh/bookings.csv
grep 'Peter Marsh' ~/support/calls.txt
```

Notes and opinions about a person belong to it, too. So write notes that the customer may read.

What you may leave out: letters from your own lawyer, business secrets, and whatever would harm the rights of **other people**. Say that you left something out, and why.

## Take out the others
**Redaction** means: make the data of others unreadable, and give the rest. In text files, replace them:

```
grep 'Peter Marsh' calls.txt | sed -e 's/Ann Whitby/[removed]/g' -e 's/01632 960 104/[removed]/'
```

In a PDF or a picture, a black box on top is not enough: the text below it can often be copied. Remove the text itself, and try afterwards whether you can still find it.

With the copy, the person gets an explanation: purposes, kinds of data, recipients, how long, the rights, and where to complain. Send it over a safe way.

## Deletion has borders
"Delete me from the newsletter" is easy: do it, and check it. "Delete everything" is harder: bookings that the tax law orders you to keep, you keep. Do exactly what was asked. Whoever deletes too much has made a breach himself, because lost data is a breach, too.

If you have passed the data on, tell the recipients about the deletion.

## A breach at a processor
Harbourline runs ShipSync for forty firms. The drivers in it belong to these firms: they are the **controllers**, we are the **processor**. If something happens here:

1. Stop it, and save the logs.
2. Find out who was affected, and what was seen.
3. Tell the **controller**, **without undue delay** (article 33(2)). Not in three days: at once, with what you know.
4. The controller decides about the authority and about the people. His 72 hours begin when **he** becomes aware. Help him.
5. Write it into your own register.

```
grep 'firm=Fulmar-Cargo driver=TH-.* ok' shipsync.log | grep -o 'TH-[0-9]*' | sort -u | wc -l
```

`sort -u` keeps each driver only once. Count people, not lines. And look at the last word of each line: `denied` means that nothing was seen.

**The register of breaches** contains every single one, also those without a risk: the facts, the effects, what was done (article 33(5)). It is the first thing that an authority asks for, and an empty one looks strange.

## Complaints
Sometimes people are not happy with the answer. In the UK, since June 2026, a company must make it easy to complain, confirm a complaint within **30 days**, and answer without undue delay. The person can still go to the authority afterwards.

## Walkthrough
1. Peter: `Thank you, you get it within one month`. Helen: `Please confirm it from the address that we know`.
2. `date -d '2026-11-16 1 month' +%F`: 2026-12-16.
3. Wrong name: Correction. File for another carrier: Portability. Advertising: Objection. Notes: Access. Do not touch: Restriction. List for calls: Deletion.
4. The `psql --csv` line above.
5. The table `visitors`: he was here on 29 October.
6. Lawyer: No. Note of Paige: Yes. Sharing: Yes, but without the data of others.
7. The `grep | sed` line above, with `> ~/requests/marsh/calls.txt`.
8. `psql harbour -c "DELETE FROM newsletter WHERE email = 'ann@whitby-toys.example'"`
9. Six different drivers. TH-07 was denied.
10. Six of your drivers. You decide that. Now.
11. `echo '2026-11-17,drivers seen by another firm,6,Tern Haulage (controller) by telephone' >> ~/breaches/register.csv`
12. `tar -czf ~/requests/marsh.tar.gz -C ~/requests marsh`, then `sed -i '/Peter Marsh/s/$/2026-11-18/' ~/requests/log.csv`

## Further reading
- [The text of the GDPR, article 15](https://gdpr-info.eu/art-15-gdpr/) and [article 33](https://gdpr-info.eu/art-33-gdpr/)
- [European Data Protection Board: guidelines on the right of access](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-012022-data-subject-rights-right-access_en)
- [Information Commission (UK): guidance for organisations](https://ico.org.uk/for-organisations/)
