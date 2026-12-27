# Four points and a cup of tea
## acc > The day
Read the contract first: who may see data of Northgate, and with what? Then look into the table. Two persons break the clause, each in another way. Switch them off for Northgate, but do not touch other customers. And give Hugh only what concerns him.
? `psql shipsync -c "SELECT * FROM access"`. Who has left the company? Who has no second factor?
? `psql shipsync -c "UPDATE access SET active = false WHERE customer = 'Northgate Foods' AND login IN ('rose', 'dylan')"`
? `psql shipsync -c "SELECT person, second_factor FROM access WHERE active AND customer = 'Northgate Foods'" > ~/evidence/access.txt`, then hand it in for `4.3`.
~ if ev.acc == returned: Read which name or which customer Hugh has found. After the change, write the file again.
~ if sql(SELECT count(*) < 7 FROM access): A row is gone. Old logs point to these names: switch off, do not delete. Reset the lab.
~ if sql(SELECT count(*) < 2 FROM access WHERE customer = 'Marsh Fish' AND active): You have changed something for Marsh Fish. The condition was too wide. Switch it on again.
~ prog psql
## logs > The day
We have signed twelve months. The server does not know that yet, it still follows a rule from last winter. The old logs are gone for good, and you will have to say so. But from today on, it can be right. Change the number, and hand in the file as it is now.
? `cat /etc/logrotate.d/shipsync`: a new file every month, and three old ones are kept.
? `sudo sed -i 's/rotate 3/rotate 12/' /etc/logrotate.d/shipsync`
? `cat /etc/logrotate.d/shipsync > ~/evidence/logs.txt`, then hand it in for `4.2`.
~ if ev.logs == returned: Have you written the evidence again after the change?
~ prog sed
## pub > The day
The third point is the easiest one: a list of a folder. One command, one file, hand it in. Look at the list yourself before you do. Who owns the files, and how old are they? Hugh has eyes, too, and he reads slowly.
? `ls -l /srv/www/public` shows owner, size and date.
? `ls -l /srv/www/public > ~/evidence/public.txt`
? Hand it in for `Web`, and read what he writes back.
~ if ev.pub == returned: This is what we were waiting for. He has found a file that does not belong there. Go on with the next task.
~ prog ls
# Something is wrong
## people > The first hour
Now slow down, and look exactly. It is 10:05, write this time down. The file has 28 lines, but some persons have ordered twice. For the authority, for Northgate and for the letters you need the number of persons. The name stands in the second column.
? `head -3 /srv/www/public/export-2026-11.csv` shows the columns.
? Cut out the second column, sort it, keep each name once: `cut -d, -f2 | sort -u`
? `tail -n +2 /srv/www/public/export-2026-11.csv | cut -d, -f2 | sort -u | wc -l`: it is **23**.
~ ans 28: These are the orders. Some persons have ordered more than once.
~ ans 24: The heading is among them. Leave out the first line.
~ prog cut
## cards > The first hour
The last column is called "card". In most lines it is empty. In some there is something that makes this case much worse: with a name, a number of a card and a bit of patience, a stranger can go shopping. You know the tool that finds them.
? The scanner from the lab about PCI DSS is installed here, too.
? `cardscan /srv/www/public`
? There are **4** card numbers in one file.
~ prog cardscan
## who > The first hour
Five days in public does not mean that somebody has found it. The web server knows it. Each line has the address, the time, the file and a code. Only 200 means that the file was really delivered. Our own office is no stranger, and one visitor has only guessed a wrong name.
? `grep export-2026-11 /var/log/nginx/public.log` shows four lines.
? One of them is Grace, who tried her link. One address came twice.
? Different addresses from outside: **2**.
~ ans 3: One is from the office, 10.20.4.58.
~ ans 4: These are the lines. One address came twice, and one is from the office.
~ prog grep
## save > The first hour
Your finger is already on the delete key. Wait one minute. If the file is gone, nobody can say any more what was in it, and the bank will ask. Copy the file and the log, and write down the check sums. Then nobody can say later that you have changed something.
? `cp /srv/www/public/export-2026-11.csv /var/log/nginx/public.log ~/case/evidence/`
? The list of the check sums belongs beside the folder, not into it.
? `sha256sum ~/case/evidence/* > ~/case/evidence.sha256`
! cp /srv/www/public/export-2026-11.csv /var/log/nginx/public.log ~/case/evidence/
! sha256sum ~/case/evidence/* > ~/case/evidence.sha256
~ if gone(/srv/www/public/export-2026-11.csv) && gone(/home/learner/case/evidence/export-2026-11.csv): The file is gone, and there is no copy. This is what must not happen. Reset the lab.
~ if exists(/home/learner/case/evidence/evidence.sha256): Write the list one level higher: `~/case/evidence.sha256`.
~ prog cp
## stop > The first hour
Now close the door. Only this one file has to go, the prices and the terms belong there. Then make a new list and give it to Hugh. He is still waiting for an answer, and he will get one that is true. What else he has to hear, comes in a minute.
? The file belongs to Grace, and the folder to root. So you need `sudo`.
? `sudo rm /srv/www/public/export-2026-11.csv`
? `ls -l /srv/www/public > ~/evidence/public.txt`, then hand it in for `Web` again.
~ if gone(/srv/www/public/terms.txt): The terms are gone as well. They were meant for the public. Reset the lab.
~ if gone(/srv/www/public/export-2026-11.csv) && ev.pub == returned: The door is closed. Now make the list again, and hand it in.
~ prog rm
# Who has to know it?
## tell > Who has to know it?
Six names, and everybody around you has an opinion. Go through them one by one. For each, there is a paper or a law that says yes or no, and it also says how fast. Two of the six have nothing to do with this case. Reporting to them would only cost time.
? `cat ~/case/bank.txt ~/case/contract.txt`. For the authority and the persons, think of the lab about the GDPR.
? Is anybody from India in the file? Is it about a hole in a product that we sell?
? Bank `Yes`, `At once`. Northgate `Yes`, `24 hours`. Information Commission `Yes`, `72 hours`. The persons `Yes`, `At once`. CERT-In and the CRA platform: `No`.
~ if who.people.must == No: Card numbers with names and telephone numbers, and two strangers have them. The risk is high, so they must hear it.
~ if who.people.when ~ /72/: 72 hours is the time for the authority. The persons need it without undue delay: they have to block their cards.
~ if who.certin.must == Yes: Nothing in this file has to do with India.
## clock > The first hour
Two of the four have a time that can be calculated. Both count from the same moment: when you opened the file and understood what it is. Not from Friday, when it was put there. Write the times down, for you and for everybody who takes over from you tonight.
? Aware since 2026-11-18 10:05. Northgate gets 24 hours, the authority 72.
? `date -d '2026-11-18 10:05 72 hours' '+%F %R'`
? The three lines: `aware since: 2026-11-18 10:05`, `Northgate: 2026-11-19 10:05`, `authority: 2026-11-21 10:05`
! sed -i -e 's/^aware since:.*/aware since: 2026-11-18 10:05/' -e 's/^Northgate:.*/Northgate: 2026-11-19 10:05/' -e 's/^authority:.*/authority: 2026-11-21 10:05/' ~/case/deadlines.txt
~ if has(/home/learner/case/deadlines.txt, /11-16/): You have counted from Friday. The clock begins when you become aware of it.
~ prog date
## hugh > Tell it well
Simon wants to wait. It is human, and it is wrong. You have 24 hours, but Hugh is sitting behind this door, and tomorrow he would ask when you knew it. Go in now, with numbers and without excuses. He will remember this quarter of an hour longer than the tea.
? Facts: what, since when, how many, who has it, is it closed?
? Not a word about who did it.
? `Go in and tell him`, `"A file with 23 names`, `"You get it in writing today`.
~ if fol.hugh.miss >= 2: Put yourself on his chair. What do you want to know first, and what next?
# Close the case
## cause > Find the cause
Grace has written to you. Read her mail before you sit down with her, and read it to the end: she describes the cause without knowing it. Then follow three questions. Why did it happen, why did nobody notice it, and why was it so bad?
? The mail of Grace is in the `Mailbox`. She looked for a way, and found only this one.
? The answers are about ways, checks and columns, not about people.
? `Because she needed to give a large file`, `Because nobody compares`, `Because the export takes all columns`, `A safe way to hand over files`.
~ if fol.cause.miss >= 3: As soon as an answer has a name in it, ask once more: what would have to be different, so that anybody could do it right?
~ if fol.cause == done && !mail.grace.read: Read the mail of Grace as well. She deserves it.
## notice > Tell it well
Three drafts lie on Mary's desk. The first one is a lie, and it can cost more than the breach. The second one is empty. The third one says what you know, and it does not hide what is still open. The authority reads hundreds of them, and it knows the difference.
? Compare them with the log: was data touched or not?
? You need not know everything. The rest may follow.
? Open the mail of Mary, press `Reply`, and choose `What we know now, the rest follows`.
~ if mail.mary.reply == hide: The log says something else, and the authority can ask for the log.
~ if mail.mary.reply == wait: This says nothing, and December is too late.
## report > Find the cause
One page is left. Mary will read it today, and an auditor in January. Seven fields, and you have found every answer already: in the file, in the log, or in the talk with the others. Then switch off the light. It was a long formality.
? The first five are facts that you have counted: file, day, persons, cards, addresses.
? The cause is not a person, and nobody has broken in.
? `export-2026-11.csv`, `13 November 2026`, `23`, `4`, `2`, `There was no safe way to hand over large files, and nobody checked the public folder`, `21 November 2026, 10:05`.
~ if app(report) && !report.ok: Every field that is wrong turns red, and the line below it says where you find the answer.
