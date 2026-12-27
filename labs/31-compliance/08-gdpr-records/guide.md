# Fill in the table
## roles > Who decides?
Begin with the most important question. Not "who has the server?" but "who has decided that this data exists, and what for?" For one of the seven, it is not us: we only keep it for somebody else. And one is decided by two companies together.
? Read the notes. In which one does somebody else type in the names, and decide about them?
? "Both decide together" is a role of its own.
? ShipSync: `Processor`. Trade fair: `Joint controllers`. The other five: `Controller`.
~ if act.news.role == Processor: Postwave is the processor here. We have decided that there is a newsletter.
~ if act.ship.role == Controller: The program is ours. But the haulage firm decides which drivers are in it, and why.
## basis > Six lawful bases
There are six doors, and one of them must be open. Do not take consent by habit: whoever asks must live with a no. Ask what happens if somebody refuses. If the answer is "then it does not work", it was never a real choice.
? Somebody has ordered something: a contract. A law orders something: a legal obligation.
? For the visitor book, a no would be a problem, and no law demands it. What is left?
? Bookings `Contract`, salaries `Contract`, newsletter `Consent`, visitor book `Legitimate interests`, accident book `Legal obligation`, ShipSync `The customer decides`, fair `Consent`.
~ if act.visit.basis == Consent: Would you let somebody in who does not agree? Then it is no free choice.
~ if act.pay.basis == Consent: Could an employee say no, and still get his salary?
## hidden > The record of processing
Every company has a list that nobody talks about, because "only Lily uses it". The database knows all tables. Go through them, and ask for each: are there people in it? And does the record have a line for it? One table has neither names of customers nor of drivers, but it has birthdays.
? `psql harbour -c '\dt'` shows the tables. `psql harbour -c '\d drivers'` shows the columns of one of them.
? `tariffs` has no people in it. All others do. Which one is not in the record?
? It is **applications**.
~ ans tariffs: These are prices. Nobody's name is in it.
~ ans drivers: These are the drivers from ShipSync. They have a line in the record.
~ prog psql
## add > The record of processing
People who want to work here have sent their name, their birthday and their hopes. That is processing like all the others, and it needs a line. They have asked for a contract of work, so the basis is the step before a contract. Use the button above the table.
? Press `Add activity`, and fill in the form.
? The role: who has decided to ask for these data? The basis: they want a contract with us.
? Activity `Job applications`, About whom `People who apply`, Our role `Controller`, Lawful basis `Contract`. Then `Save`.
~ if act.added ~ /applications?[^|]*\|[^|]*\|(\||Processor|Joint)/i: The line is there. The role is wrong or empty. Delete the entry, and add it again.
~ if act.added ~ /Consent/: Somebody who is looking for work can hardly say no. Take the contract that he wants to have.
# Keep less
## old > How long?
Somebody who was rejected in 2023 has a new job by now. We still have his birthday. Our own rule says six months, and it was even written down. But a rule deletes nothing. Count first, so that you know what the next command is going to do.
? The date is in `decided_on`. Six months before today is 18 May 2026.
? `psql harbour -c "SELECT * FROM applications WHERE decided_on < '2026-05-18'"`
? There are **5**.
~ ans 6: One of them has not been decided yet. It has no date at all.
~ ans 4: Look at the one from 27 April 2026 again. It is older than six months, too.
~ prog psql
## purge > How long?
Now use the same condition with `DELETE`. This order is worth remembering for a whole career: first `SELECT`, look at the rows, then change the first word. Edith is still waiting for an answer, and Alan and Claire were rejected only in September.
? `DELETE FROM applications WHERE ...` with exactly the condition of the last task.
? `psql harbour -c "DELETE FROM applications WHERE decided_on < '2026-05-18'"`
! psql harbour -c "DELETE FROM applications WHERE decided_on < '2026-05-18'"
~ if sql(SELECT count(*) = 0 FROM applications): All of them are gone, also Edith, who is still waiting. Reset the lab, and use the condition.
~ if sql(SELECT count(*) = 2 FROM applications): Edith is gone. An empty date is not an old date. Reset the lab.
~ prog psql
# Out of the house
## where > When data leaves the country
Data that moves within the UK and the EEA needs nothing extra. Outside, there must be a bridge: a decision about the country, or a safeguard in a contract. Only one of our seven activities goes further away than Rotterdam. Look closely at the note of this one.
? Rotterdam is in the EEA.
? For the USA, the decision only helps for companies that are on the list.
? Newsletter: `Needs a safeguard`. All others: `Stays in the UK or the EEA`.
~ if act.news.transfer ~ /adequacy/: Only for companies on the list of the Data Privacy Framework. Is Postwave on it?
## contract > A contract with every processor
Postwave has sent a friendly draft. Seven of its nine lines are about data. Five of them are promises that the law wants to see. Two take the control away from us, and they are written so that you like them. Read who decides.
? "To improve its own products" is a purpose of Postwave, not of ours.
? "Decides itself whether Harbourline needs to know" would cost us our 72 hours.
? `Demanded by article 28`: 2, 4, 5, 7, 8. `This must not stay`: 3 and 6. Then `Check my marks`.
~ if doc.dpa.wrong >= 1: Prices and the law of Ohio are business, not data protection. And look at the colours again.
# Decide in writing
## camera > Six lawful bases
"Legitimate interests" is the most flexible basis, so it needs the most honesty. Three questions, three short answers, on paper, before the camera is bought. The second question is the hardest one: is there a way that touches people less?
? The purpose must be concrete: two break-ins.
? Less is more: a smaller picture, fewer hours, fewer days.
? `Notice break-ins`, `A better lock is already there`, `Little: at night`.
~ if fol.lia.miss >= 2: The test does not ask what is useful for us. It asks what is necessary, and what it does to people.
## dpia > Before something risky begins
A new idea is like a crane: it is easier to look at the plan than to repair the damage. The law asks for a closer look if a high risk **for people** is likely. Not for the company. Think of the drivers, not of the gate.
? Faces cannot be changed after a theft. Watching people all day changes how they live.
? A short list with mail addresses is no high risk. But write down why.
? Faces: `Yes, a high risk is likely`. Price requests: `No, but write down why not`. GPS: `Yes, a high risk is likely`.
~ if case.d2.v ~ /Yes/: If you assess everything, nobody reads the assessments any more. What is the worst that can happen here?
## notice > The record of processing
People must learn what happens with their data, in clear words, when you collect it (articles 13 and 14). What belongs into the notice stands in your record already. Compare the list of the demanded points with the page on our website. You can read it, or let the computer do it.
? The list has seven words. Search for each of them in the page: `grep -i WORD ~/website/privacy.html`
? `while read -r x; do grep -qi "$x" ~/website/privacy.html || echo "missing: $x"; done < ~/gdpr/notice-needs.txt`
? The word is **complain**: people must learn that they can go to the authority.
~ ans contact: Lily is named as a contact, with a telephone number.
~ prog grep
## tell > Two laws with nearly the same text
Nobody likes to write down where people can complain about him. Do it anyway: it is demanded, and it makes you believable. In the UK, a company must also have a way for complaints of its own since June 2026. And use the new name of the authority.
? `>>` adds a line at the end of a file. A single `>` would overwrite the whole page.
? `echo '<p>You can complain to us, and to the Information Commission.</p>' >> ~/website/privacy.html`
! echo '<p>You can complain to us, and to the Information Commission.</p>' >> ~/website/privacy.html
~ if has(/home/learner/website/privacy.html, /complain/) && !has(/home/learner/website/privacy.html, /Your rights/): The rest of the page is gone: you have used one `>`. Reset the lab.
~ if has(/home/learner/website/privacy.html, /Information Commissioner/): That was the name until September 2026. Now it is the Information Commission.
~ prog echo
