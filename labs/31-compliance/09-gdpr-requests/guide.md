# Somebody asks
## who > Who is asking?
Both mails ask for the same thing, and both quote a right that really exists. Read them like a detective, but a friendly one. Which address do we know? Who is in a hurry, and what is he especially interested in? Then answer both, because silence is wrong in both cases.
? Compare the addresses with the customers: `psql harbour -c "SELECT name, email FROM customers"`
? Peter writes from his known address. Asking him for a passport would be too much.
? Peter: `Thank you, you get it within one month`. Helen: `Please confirm it from the address that we know`.
~ if mail.helen.reply == send: You have just sent the data of Helen to a stranger. That is a breach. Reset the lab, and ask first.
~ if mail.peter.reply == form: You know him, and he writes from his usual address. More proof is only allowed if there is a doubt.
## due > One month
Lily writes the date of arrival on every request, because the law counts from it. One month sounds long. But the data lies in four places, somebody is on holiday, and one paper must go to the lawyer. Put the last day into the calendar now.
? `date -d` understands "1 month" after a day.
? `date -d '2026-11-16 1 month' +%F`
? It is **2026-12-16**.
~ ans 2026-12-14: These are four weeks. The law says one month.
~ ans 2026-11-19: 72 hours are for a breach. A request has a month.
~ prog date
## rights > The rights
Nobody writes "I exercise my right under article 21". People write about invoices, calls and advertising. If the front desk does not recognise the right behind the words, the month runs and nobody knows. Read each sentence, and ask what the person wants to happen.
? Wrong data shall be corrected. "What have you written" wants to see it.
? A file for another carrier must be readable for a machine. "Do not touch, do not delete" is a break.
? From top to bottom: `Correction`, `Portability`, `Objection`, `Access`, `Restriction`, `Deletion`.
~ if right.b.r ~ /15/: He wants more than to read it: another company shall work with it.
~ if right.c.r ~ /17/: The address is still needed for the bookings. Only the advertising must end.
# Collect it
## book > Collect it
Begin with the database. The table of the bookings does not know the name Peter Marsh, it only knows the number 3. This is why a search by name alone is never enough. Write the result into his folder, in a form that he can open with any program.
? `psql harbour -c "SELECT * FROM customers"` shows his number.
? `--csv` prints with commas instead of lines, and `>` writes it into a file.
? `psql harbour --csv -c "SELECT * FROM bookings WHERE customer_id = 3" > ~/requests/marsh/bookings.csv`
! psql harbour --csv -c "SELECT * FROM bookings WHERE customer_id = 3" > ~/requests/marsh/bookings.csv
~ if has(/home/learner/requests/marsh/bookings.csv, /710[135]/): There are bookings of other customers in this file. Add `WHERE customer_id = 3`.
~ prog psql
## more > Collect it
He is in the table of customers, of course, and his bookings are safe. But he was also here in person, in October, and somebody wrote it down. Look at the other tables. In a real company you would ask the record of processing, which has a line for each of them.
? `psql harbour -c '\dt'` lists the tables. There are four.
? Look into the two that are left: `psql harbour -c "SELECT * FROM visitors"`
? It is **visitors**: he was here on 29 October.
~ ans newsletter: Look again: there are only Tom and Ann in it.
~ ans bookings: You have that one already.
~ prog psql
## decide > Collect it
Now the difficult papers. One is from our lawyer, one is a bit embarrassing, and in one there is a second person. The rule is simple: he gets what is about him. The exceptions are few, and "embarrassing" is not one of them.
? What a lawyer tells his own client is protected.
? An opinion about Peter is data about Peter.
? Lawyer: `No`. Note of Paige: `Yes`. Sharing a container: `Yes, but without the data of others`.
~ if case.p2.v == No: It is not nice to read. But is it about anybody else?
## calls > Take out the others
Three of the five lines are about Peter. In one of them, Ann appears with her telephone number. Peter may know that he wanted to share a container, but Ann's data are hers. Take the lines, replace what belongs to her, and look at the result before you go on.
? `grep 'Peter Marsh' ~/support/calls.txt` finds the lines.
? `sed -e 's/Ann Whitby/[removed]/g'` replaces her name everywhere in the line. The number needs a second `-e`.
? `grep 'Peter Marsh' ~/support/calls.txt | sed -e 's/Ann Whitby/[removed]/g' -e 's/01632 960 104/[removed]/' > ~/requests/marsh/calls.txt`
! grep 'Peter Marsh' ~/support/calls.txt | sed -e 's/Ann Whitby/[removed]/g' -e 's/01632 960 104/[removed]/' > ~/requests/marsh/calls.txt
~ if has(/home/learner/requests/marsh/calls.txt, /Whitby/): Her name is still there. It appears twice in this line: add a `g` at the end of the replacement.
~ if has(/home/learner/requests/marsh/calls.txt, /960 104/): The telephone number is still there.
~ prog sed
## erase > Deletion has borders
Ann knows exactly what she wants: no newsletter, and everything else stays. Do that, and only that. If you delete the customer as well, her bookings hang in the air, and Grace cannot write an invoice any more. Look first, then delete.
? `psql harbour -c "SELECT * FROM newsletter"` shows her line.
? `DELETE FROM newsletter WHERE email = '...'`
? `psql harbour -c "DELETE FROM newsletter WHERE email = 'ann@whitby-toys.example'"`
! psql harbour -c "DELETE FROM newsletter WHERE email = 'ann@whitby-toys.example'"
~ if sql(SELECT count(*) = 0 FROM newsletter): Tom is gone as well, and he wanted to stay. The condition was missing. Reset the lab.
~ prog psql
# Somebody has seen too much
## seen > A breach at a processor
Grace Holland writes that she looked at "some drivers". Some is no number. The log knows it exactly: who, which driver, and whether it worked. Count each driver only once, and only those that she could really see.
? The numbers of Tern Haulage begin with `TH`. The last word of a line is `ok` or `denied`.
? `grep 'firm=Fulmar-Cargo driver=TH-.* ok' ~/breaches/shipsync.log` shows 8 lines. Some drivers appear twice.
? With `| grep -o 'TH-[0-9]*' | sort -u | wc -l` behind it, there are **6**.
~ ans 8: These are the lines. Two drivers were opened twice.
~ ans 7: One of them was denied. She has not seen it.
~ prog grep
## tern > A breach at a processor
In module 19, we were the controller and had to think about the authority. This time the data belongs to somebody else. Frank does not know anything yet, and his clock begins with your call. Be quick, be exact, and leave the decision to him.
? Say what is certain: how many, which data, since when it is closed.
? Who is the controller here? He decides about the authority.
? `Another firm could see six`, `You decide that`, `Now, because you have just`.
~ if fol.tern.miss >= 2: Who decides about these drivers, Frank or we? The table of roles in the last lab helps.
## write > A breach at a processor
The register of breaches is the memory of the company. Two lines are in it, both harmless, and both with a reason. This one needs a line, too, although we were not the controller. Use the same form, so that it can be read by a program next year.
? `cat ~/breaches/register.csv` shows the four columns: date, what, people, who was told.
? `echo '...' >> file` adds one line at the end.
? `echo '2026-11-17,drivers seen by another firm,6,Tern Haulage (controller) by telephone' >> ~/breaches/register.csv`
! echo '2026-11-17,drivers seen by another firm,6,Tern Haulage (controller) by telephone' >> ~/breaches/register.csv
~ if !has(/home/learner/breaches/register.csv, /^2026-03-12/m): The old lines are gone. You need `>>`, two of them. Reset the lab.
~ if has(/home/learner/breaches/register.csv, /^2026-11-17,.*,.*,.*,/m): There is a comma too many in your line. A comma separates the columns.
~ prog echo
## done > Collect it
The answer is ready, four weeks before the last day. Pack the folder, so that nothing gets lost on the way, and close the request in the log. In real life you would now send it over a safe way, together with the explanation of his rights.
? `tar -czf archive.tar.gz folder` packs a folder. `-C` says in which place it lies.
? `tar -czf ~/requests/marsh.tar.gz -C ~/requests marsh`
? The line in the log ends with a comma. `sed -i '/Peter Marsh/s/$/2026-11-18/' ~/requests/log.csv` writes the date behind it.
! tar -czf ~/requests/marsh.tar.gz -C ~/requests marsh
! sed -i '/Peter Marsh/s/$/2026-11-18/' ~/requests/log.csv
~ if has(/home/learner/requests/log.csv, /access,,2026/): One comma is enough. The line had one at the end already.
~ prog tar
