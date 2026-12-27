# The draft
## read > For whom is it?
Martin wrote this at four in the afternoon after a bad night, and it shows. Read it once like Mary, once like the security team of Northgate, and once like somebody who shall repair the laptop. What is missing for each of them?
? The file is in `~/report`.
? `cat ~/report/draft.md`
! cat ~/report/draft.md
~ prog cat
## sentence > A finding with ATT&CK
There are two ways to use ATT&CK badly: only numbers, or no numbers at all. Three versions of the same finding lie on the table. Look for the one with which another team could check whether the same thing happened to them.
? Open `Before it goes out`, first entry.
? Which version has a time, an action, a purpose, a number and a piece of evidence?
? Version `C`.
~ if case.sentence == open: Imagine you get this sentence from another company. Could you look for the same thing in your own logs?
## map > A finding with ATT&CK
Now the numbers. Martin wrote them down from memory, and he learned them two years ago. A wrong number is worse than none, because the reader looks for the wrong thing. Four of nine must be corrected. Read each line and ask for the goal.
? The lines with a red mark are the ones to look at. Two of them are twins from lab 4.
? One password for many, or many for one? From inside, or from the internet? Which number has replaced T1562.001? And does the data go to his own server, or to a storage service?
? `T1110.001`, `T1133`, `T1685` and `T1567.002`.
~ if map.n == 8: One is left. Look for the red mark.
~ if map.n >= 6: Good. Go on with the lines that have a red mark.
## table > A finding with ATT&CK
A table in the report gives the overview in ten seconds. The Mapping Table has saved your corrected version as CSV. Let the computer turn it into Markdown, because whoever types numbers by hand makes mistakes.
? A Markdown table has a heading, then a line with `|---|---|---|`, then the rows.
? Write the first two lines with `echo`, and the rows with `awk -F, 'NR > 1 {print ...}'`.
? The whole command stands in the lesson, below *A finding with ATT&CK*. With `>` it goes into `~/report/table.md`.
! echo '| Time | Technique | Name |' > ~/report/table.md
! echo '|---|---|---|' >> ~/report/table.md
! awk -F, 'NR > 1 {print "| " $1 " | " $2 " | " $3 " |"}' ~/report/mapping.csv >> ~/report/table.md
~ if exists(/home/learner/report/table.md) && !has(/home/learner/report/table.md, /T1133/): The table has no T1133. Is the Mapping Table correct already?
~ if exists(/home/learner/report/table.md) && !has(/home/learner/report/table.md, /---/): The second line is missing: `|---|---|---|`. Without it, Markdown does not see a table.
~ prog awk
# What can go out
## mit > From the number to the recommendation
"More security", writes Martin at the end. Mary cannot order that anywhere. Look for a measure that helps against the first two steps at once: the guessed password, and the service that was open. Both pages have a list.
? Open T1110.001 in the library and scroll to `Mitigations`. Then do the same with T1133.
? Only one number stands in both lists.
? **M1032**, Multi-factor Authentication.
~ ans M1027: Password Policies stands only on the page of the guessed password.
~ ans M1035: Limit Access to Resource Over Network stands only on the page of the open door.
## defang > Defanging
The addresses of the attacker must go out, because the others shall look for them. But as they stand there, every mail program makes links of them. Pull their teeth: `http` becomes `hxxp`, and points get brackets.
? `sed` can do both replacements in one command, separated by a semicolon.
? A point is a special sign in sed. Write `\.` when you mean a real point.
? `sed 's/http/hxxp/; s/\./[.]/g' ~/report/iocs-raw.txt > ~/report/iocs.txt`
! sed 's/http/hxxp/; s/\./[.]/g' ~/report/iocs-raw.txt > ~/report/iocs.txt
~ if exists(/home/learner/report/iocs.txt) && has(/home/learner/report/iocs.txt, /https?:/): There is still a live `http` in the file.
~ if exists(/home/learner/report/iocs.txt) && !has(/home/learner/report/iocs.txt, /\[\.\]/): The points need brackets as well: `[.]`
~ prog sed
## people > Without blame
Martin is angry with himself, and a little with Mary. In the report this helps nobody. What was the cause? A rule in the router that nobody else has checked. Make a new file, `final.md`, in which this stands, and in which no person is blamed.
? Copy the draft and change it with an editor, or replace the words with `sed`.
? The words `Martin`, `stupid` and `as always` must go. The router is the cause, so it stays.
? `sed 's/Martin made a stupid mistake in the router/A wrong rule in the router was not noticed/; s/ as always//' ~/report/draft.md > ~/report/final.md`
! sed 's/Martin made a stupid mistake in the router/A wrong rule in the router was not noticed/; s/ as always//' ~/report/draft.md > ~/report/final.md
~ if exists(/home/learner/report/final.md) && !has(/home/learner/report/final.md, /router/i): The router is gone as well. But it is the cause, so it must stay in.
~ if exists(/home/learner/report/final.md) && has(/home/learner/report/final.md, /as always/): "As always" is still there. That is a reproach, not a fact.
~ if exists(/home/learner/report/final.md) && has(/home/learner/report/final.md, /martin/i): The name still stands there. Write what happened, not who did it.
~ prog sed
~ prog cp
## links > Defanging
The report itself has two live links as well. In a normal text you cannot put brackets around every full stop, or it becomes unreadable. It is enough here to change the beginning of the address.
? Change `http` to `hxxp` in `final.md`.
? `sed -i` changes the file itself. The `g` at the end changes all places.
? `sed -i 's/http/hxxp/g' ~/report/final.md`
! sed -i 's/http/hxxp/g' ~/report/final.md
~ if !exists(/home/learner/report/final.md): There is no final.md yet.
~ prog sed
# How sure, and for whom
## sure > How sure are you?
"This was certainly a foreign state." It sounds strong, and it is the weakest sentence of the whole report. If a reader asks "how do you know that?", there is no answer. Look at what you really know.
? Second entry in `Before it goes out`.
? A good sentence has a word for the certainty, a reason and a limit.
? The second one: it is likely that it belongs together with Calder Marine, because address and tool are the same. Who sits behind it, we do not know.
~ if case.sure == open: One of these sentences claims too much, one says nothing. The third one has a reason.
## cert > How sure are you?
Now bring your report into order. The sentence with "certainly" goes out. And a line comes in that will save somebody a lot of time in two years: with which version of ATT&CK did you work?
? `sed -i '/certainly/d' FILE` deletes every line with this word.
? `echo '...' >> ~/report/final.md` adds a line at the end. Take two of these: `>>`. A single one deletes everything.
? `echo 'Mapped to MITRE ATT&CK for Enterprise, version 20.2.' >> ~/report/final.md`
! sed -i '/certainly/d' ~/report/final.md
! echo 'Mapped to MITRE ATT&CK for Enterprise, version 20.2.' >> ~/report/final.md
~ if exists(/home/learner/report/final.md) && !has(/home/learner/report/final.md, /certainly/i): The sentence is gone. Now the version of ATT&CK.
~ if exists(/home/learner/report/final.md) && has(/home/learner/report/final.md, /ATT&CK/): The version is there. The sentence with "certainly" still has to go.
~ prog sed
~ prog echo
## tlp > Who may read it?
Three readers get three versions. Each of them must know how far he may pass it on. If nobody says anything, one of them puts it on a website, and another one does not even dare to tell his own boss.
? The three entries that begin with `Version` in `Before it goes out`.
? A community, an organisation with its clients, or only the people in the room?
? Association: `TLP:GREEN`. Northgate: `TLP:AMBER`. Meeting: `TLP:RED`.
~ if case.tlpnorth == open: They shall also inform their customers. +STRICT would forbid that.
~ if case.tlpall == ok && case.tlpnorth == ok: The last one: who may hear it?
## page > For whom is it?
At last the page that is written at the end and read at the beginning. Mary has two minutes. No numbers of techniques, no jargon. What happened, how, how long, what we did not see, and what comes first.
? Open the `Incident Report`. Use your table for the times.
? In: 01:21. Last trace: 01:46. And did an alarm ring in that night?
? Got into the laptop and stole documents. Open remote access with a guessed password. `25` minutes. `0` steps noticed. Second proof first, and close it to the internet.
~ if case.tlpred == ok: Count the minutes from the sign-in at 01:21 to the last trace at 01:46.
