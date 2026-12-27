# Where are the people?
## count > Classes of data
Before you can protect data about people, you must know where it is. A mail address is a good trace, because it nearly always belongs to a person. Let the computer search through all files, and print only the names of those in which it finds one.
? `grep -r` goes through all folders below, `-l` prints only the names of files, and `-E` allows patterns.
? `grep -rlE '[a-z.]+@[a-z.-]+' ~/share`
? There are **3** files: customers.csv, orders.csv and newsletter.csv.
~ ans 13: This is the number of lines. How many files are it?
~ prog grep
## classes > Classes of data
Now sort. Four classes, and for each of them a question: what happens if a stranger reads it, to us and to the people in it? Do not give everything the highest class. If everything is important, nobody pays attention any more.
? The price list is on the website. The berths are for all who work here.
? Customers and visitors are people: only for those who need it. Illnesses and bank accounts are for very few.
? Price list `Public`, berths `Internal`, customers and visitor book `Confidential`, sick notes and bank accounts `Restricted`.
~ if data.cust.cls == Restricted: Seven people work with it every day. That is not the class for a few named persons.
~ if data.berths.cls == Public: No secret, but it was not made for the outside either. There is a class in between.
## special > Personal data
Some data can hurt a person for a whole life: an illness, a religion, a political opinion. The GDPR calls them special categories, and it is forbidden to use them without a very good reason. Which file is it?
? Look at the names of the files: `ls ~/share`
? Which of them tells something about the health of colleagues?
? It is **sick-notes.csv**.
~ ans customers.csv: Names and telephone numbers are personal data, but no special category.
## close > Classes of data
You have just given this file the highest class. But a class is only a word, if nobody acts on it. Look at the rights of the file, and compare them with the sentence "only Lily may read it". In this lab, you are its owner.
? `ls -l ~/share/sick-notes.csv`. The last three characters are for everybody.
? Only the owner may read and write: 6 for him, 0 for the group, 0 for all others.
? `chmod 600 ~/share/sick-notes.csv`
! chmod 600 ~/share/sick-notes.csv
~ if mode(/home/learner/share/sick-notes.csv, 640): The group can still read it. Only the owner: 600.
~ prog chmod
# Keep less
## principles > The GDPR in outline
Three colleagues have an honest question. None of them wants to do harm. You do not need a lawyer for the answer, only the principles from the lesson. Ask each time: why did we get this data, do we need it, and for how long?
? The visitors gave their number for one certain reason.
? The form asks for more than it needs. The applications lie there nine years too long.
? Advertising: `Purpose limitation`. Form: `Data minimisation`. Applications: `Storage limitation`.
~ if case.ads == ok && case.form == ok: Two are right. For the applications: how long does one need them?
## old > Keep less
The rule says 90 days, and there are visitors from April in the folder. Old data is a present for every thief, and it helps nobody. Let `find` do the work. But look first, and delete afterwards, because `-delete` does not ask.
? `find ~/share/visitors -name '*.csv' -mtime +90` shows files that are older than 90 days.
? If the list is right, add `-delete` at the end.
? `find ~/share/visitors -name '*.csv' -mtime +90 -delete`
! find ~/share/visitors -name '*.csv' -mtime +90
! find ~/share/visitors -name '*.csv' -mtime +90 -delete
~ if gone(/home/learner/share/visitors/2026-11.csv): That was too much, the files of the last weeks are gone as well. Press `Reset` to bring them back.
~ cmd /^find .*-mtime -90/: A minus means younger than 90 days. You need the plus.
~ prog find
## less > Keep less
The university is a good partner, and its question is a good one. But for counting containers it needs no names. Give it exactly the columns that it needs. Then nobody can lose something there that it should never have had.
? `head -2 ~/share/orders.csv` shows the columns. The container is 1, the weight is 4, the country is 5.
? `cut -d, -f1,4,5` keeps only these columns.
? `cut -d, -f1,4,5 ~/share/orders.csv > ~/stats.csv`
! cut -d, -f1,4,5 ~/share/orders.csv > ~/stats.csv
~ if has(/home/learner/stats.csv, /@/): The mail addresses are still in it. Leave out column 3.
~ if has(/home/learner/stats.csv, /Ellis/): The names are still in it. Leave out column 2.
~ prog cut
# What do you know about me?
## request > Classes of data
Everybody may ask a company what it knows about him, and normally it has one month for the answer. A company that does not know where its data is has a problem now. You have cleaned up, so it takes you a minute. A search by name does not find everything: the newsletter list knows him only by his mail address. In a real request, search for the address, too.
? Search in all folders, and do not care about capital letters: `grep -ri`.
? `grep -ri 'tom ellis' ~/share`
? There are **5** lines: one in the customers, two orders, one invoice, one visit in October.
~ ans 6: The visit in April should be deleted by now. Do the task with the visitor book first.
~ ans 4: One is missing. Did you search in all folders, with `-r`?
~ prog grep
## answer > The GDPR in outline
He wants everything to be deleted. And he wants his containers on the ship on Friday. Both together do not work, and he probably does not know that. Go through the kinds of data: what must you keep, what do you need, and what can go?
? Look at the rules in `~/rules/retention.txt`. What does it say about invoices?
? The newsletter and the old visits can go. The invoices must stay, because a law demands it.
? `Here is what we have, and what we delete`
~ if mail.ellis.reply == all: Also the invoices? The tax office will ask for them. And what about his containers on Friday? Press `Reset` to try it again.
~ if mail.ellis.reply == no: His data does not belong to you. He has a right to this answer. Press `Reset` to try it again.
# The clock
## clock > 72 hours
In Martin's mail there are four times. The laptop was lost on Friday. On Monday morning Jason had a bad feeling. But when did the **company** know that it is really gone? From this moment on the clock runs, day and night.
? It counts when Jason told Martin: Monday, 16 November, 14:20.
? 72 hours are exactly three days, so the end is at the same time of the day.
? They end on **2026-11-19 14:20**, a Thursday.
~ ans 2026-11-16 18:30: This would be three days after the loss. But the clock begins when the company becomes aware of it.
~ ans 2026-11-19 09:15: On Monday morning Jason still thought that it was in the office. When was it clear?
~ ans 2026-11-20 08:30: On Tuesday the railway only confirmed it. The company knew it before.
## breaches > 72 hours
Not every breach has to be reported, and not every one may stay a secret. The question is always the same: what can happen to the **people** in the data? Unlikely, possible, or high: that decides who must be told.
? The first laptop: can anybody read what is on it?
? The list: false mails are possible, but the addresses are nearly public. The sick notes: 54 people know something very private.
? Laptop: `Only write it down in our own list`. List: `Tell the authority within 72 hours`. Sick notes: `Tell the authority within 72 hours, and also the people`.
~ if case.lap == ok && case.web == ok: Two are right. Put yourself in the place of Dylan.
~ if case.lap.d ~ /authority/: The disk is encrypted, and there is a backup. What could happen to anybody?
## notice > 72 hours
The authority does not expect a novel, and also no perfect investigation. It wants to know in time what happened, whom it concerns, and what you do about it. Compare the three drafts with the list in the lesson.
? "Later" is wrong, because the clock runs. "Small" is wrong, because fourteen bank accounts are not small.
? A good notice says what happened, which data, how many people, what could follow, what you have done, and whom to ask.
? `What we know now, and the rest will follow`
~ if mail.notice.reply == later: In December the 72 hours are long over. You may send the details later, but not the first message. Press `Reset` to try it again.
~ if mail.notice.reply == small: Names and bank accounts of fourteen people, not encrypted. The authority will ask why you thought that this is small. Press `Reset` to try it again.
