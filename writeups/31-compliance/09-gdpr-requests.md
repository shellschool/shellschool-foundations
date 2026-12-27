# GDPR: requests and breaches

"What do you know about me?" One mail, one month, and data in four places. Find out who is really asking, collect everything, take out what belongs to others, and answer. Then somebody has seen names that he should not have seen, and this time we are not the controller.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/09-gdpr-requests) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Somebody asks

### 1. Read the two requests in the **Mailbox**. Answer both: one of them you believe, for the other one you need a proof first

Both mails ask for the same thing, and both quote a right that really exists. Read them like a detective, but a friendly one. Which address do we know? Who is in a hurry, and what is he especially interested in? Then answer both, because silence is wrong in both cases.

- Peter: `Thank you, you get it within one month`.
- Helen: `Please confirm it from the address that we know`.

### 2. Peter's request arrived on 16 November 2026. By which day must he have the answer?

Lily writes the date of arrival on every request, because the law counts from it. One month sounds long. But the data lies in four places, somebody is on holiday, and one paper must go to the lawyer. Put the last day into the calendar now.

- `date -d` understands "1 month" after a day.
- `date -d '2026-11-16 1 month' +%F`

**Answer:** `2026-12-16`

### 3. People do not write "article 15". In **Which right is it?**, find the right behind each sentence

Nobody writes "I exercise my right under article 21". People write about invoices, calls and advertising. If the front desk does not recognise the right behind the words, the month runs and nobody knows. Read each sentence, and ask what the person wants to happen.

- From top to bottom: `Correction`, `Portability`, `Objection`, `Access`, `Restriction`, `Deletion`.

## Collect it

### 4. Collect Peter's data. Write all his **bookings** from the database into `~/requests/marsh/bookings.csv`

Begin with the database. The table of the bookings does not know the name Peter Marsh, it only knows the number 3. This is why a search by name alone is never enough. Write the result into his folder, in a form that he can open with any program.

```
psql harbour --csv -c "SELECT * FROM bookings WHERE customer_id = 3" > ~/requests/marsh/bookings.csv
```

### 5. In which other **two** tables does he appear? One is `customers`. Give the other one

He is in the table of customers, of course, and his bookings are safe. But he was also here in person, in October, and somebody wrote it down. Look at the other tables. In a real company you would ask the record of processing, which has a line for each of them.

- `psql harbour -c '\dt'` lists the tables. There are four.
- Look into the two that are left: `psql harbour -c "SELECT * FROM visitors"`

**Answer:** `visitors`

### 6. Three papers are doubtful. Decide in **Does Peter get this?**

Now the difficult papers. One is from our lawyer, one is a bit embarrassing, and in one there is a second person. The rule is simple: he gets what is about him. The exceptions are few, and "embarrassing" is not one of them.

- Lawyer: `No`.
- Note of Paige: `Yes`.
- Sharing a container: `Yes, but without the data of others`.

### 7. Write the three lines about Peter from `~/support/calls.txt` into `~/requests/marsh/calls.txt`, but without the name and the telephone number of Ann Whitby

Three of the five lines are about Peter. In one of them, Ann appears with her telephone number. Peter may know that he wanted to share a container, but Ann's data are hers. Take the lines, replace what belongs to her, and look at the result before you go on.

```
grep 'Peter Marsh' ~/support/calls.txt | sed -e 's/Ann Whitby/[removed]/g' -e 's/01632 960 104/[removed]/' > ~/requests/marsh/calls.txt
```

### 8. Ann Whitby has written, too. Do in the database what she wants, and nothing more

Ann knows exactly what she wants: no newsletter, and everything else stays. Do that, and only that. If you delete the customer as well, her bookings hang in the air, and Grace cannot write an invoice any more. Look first, then delete.

```
psql harbour -c "DELETE FROM newsletter WHERE email = 'ann@whitby-toys.example'"
```

## Somebody has seen too much

### 9. Now the breach. Read the mail of Grace Holland, and then `~/breaches/shipsync.log`. How many **different** drivers of Tern Haulage has Fulmar Cargo really seen?

Grace Holland writes that she looked at "some drivers". Some is no number. The log knows it exactly: who, which driver, and whether it worked. Count each driver only once, and only those that she could really see.

- The numbers of Tern Haulage begin with `TH`. The last word of a line is `ok` or `denied`.
- `grep 'firm=Fulmar-Cargo driver=TH-.* ok' ~/breaches/shipsync.log` shows 8 lines. Some drivers appear twice.

**Answer:** `6`

### 10. These are not our drivers. Open **Tern Haulage is on the telephone**

In module 19, we were the controller and had to think about the authority. This time the data belongs to somebody else. Frank does not know anything yet, and his clock begins with your call. Be quick, be exact, and leave the decision to him.

- `Another firm could see six`, `You decide that`, `Now, because you have just`.

### 11. Every breach goes into our own list. Add one line to `~/breaches/register.csv`: the date `2026-11-17`, what happened, `6` people, and that Tern Haulage was told

The register of breaches is the memory of the company. Two lines are in it, both harmless, and both with a reason. This one needs a line, too, although we were not the controller. Use the same form, so that it can be read by a program next year.

```
echo '2026-11-17,drivers seen by another firm,6,Tern Haulage (controller) by telephone' >> ~/breaches/register.csv
```

### 12. Peter's folder is complete. Pack it as `~/requests/marsh.tar.gz`, and write today's date, `2026-11-18`, into his line in `~/requests/log.csv`

The answer is ready, four weeks before the last day. Pack the folder, so that nothing gets lost on the way, and close the request in the log. In real life you would now send it over a safe way, together with the explanation of his rights.

```
tar -czf ~/requests/marsh.tar.gz -C ~/requests marsh
sed -i '/Peter Marsh/s/$/2026-11-18/' ~/requests/log.csv
```
