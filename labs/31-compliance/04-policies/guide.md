# Why the old one fails
## kinds > Four kinds of documents
People say "policy" to everything that is written down. If you mix the four kinds, you get a document of thirty pages that needs a signature for every small change. Ask of each example: what we want, how much exactly, how to do it, or what would be nice?
? Steps with numbers in front of them are a procedure.
? Exact values and versions of technology are a standard. Ideas without a duty are a guideline.
? Access and health data: `Policy`. 14 characters: `Standard`. New colleague and restoring: `Procedure`. Five ideas: `Guideline`.
~ if paper.b.kind == Policy: Will this still be right in five years? Exact numbers belong into another document.
~ if paper.d.kind == Policy: Nobody checks it, and nobody must do it. What is that called?
## bad > A good rule
Read the old policy like a colleague who wants to do everything right. After each rule ask two questions. Can I keep this and still work? And could somebody else check whether I have kept it? There are two pens, one for each kind of failure.
? "Sufficiently", "suitable" and "appropriately" are words that hide the fact that nobody has decided anything.
? A password of 24 characters, by heart, new every 30 days, and nowhere stored: who can do this?
? `Nobody can check this`: 1, 5, 8. `Nobody can keep this`: 2, 4, 7. Rules 3 and 6 are good. Then `Check my marks`.
~ if doc.old.wrong >= 1: One mark is wrong. Rule 3 is strict, but everybody can keep it. Rule 6 even has a telephone number.
## hurts > A good rule
Before you change a rule, find out where it hurts. The help desk has written down every call of October, with the rule and the minutes. Do not count the calls, add up the minutes: a rule with few calls can cost more than one with many.
? The rule is in column 3, the minutes are in column 4. `awk` can keep one sum for each rule.
? `awk -F, 'NR>1 {s[$3]+=$4} END {for (r in s) print s[r], r}' ~/helpdesk/october.csv | sort -rn`
? "change every 30 days" stands at the top, with **195** minutes.
~ ans 6: This is the number of calls. How many minutes is it all together?
~ ans 95: That is the rule with 24 characters. Another one is worse.
~ prog awk
# Write a better one
## trial > A good rule
The Workshop begins with the old wording. Do not change anything yet. Let six colleagues live with it for a month, and read what each of them really does. This is the part that no policy says: what happens on Monday at 06:30?
? Open the `Policy Workshop`, and scroll to the end of the page.
? Press `Let people work with it for a month`, and read all six stories.
~ if pol.runs >= 1: Read the stories. Each one names the rule behind it.
## write > A good rule
Now choose a wording for each of the five rules, and try again. The right one is not the strictest, and not the kindest. It is the one with which Grace, Owen and Dylan can work, and which Mary could check. You may try as often as you like.
? Look for the wording that gives people a way, not only a wall.
? Length: a number that Owen can type with gloves. Storage: a tool. Sharing: a telephone number. Exceptions: a reason and an end.
? `At least 14 characters`, `When somebody may know it`, `In the password manager`, `Never. If somebody needs access`, `Ask for an exception`. Then let them work for a month.
~ if pol.stuck >= 1: Somebody cannot work. Look at the orange stories.
~ if pol.broke >= 1: Somebody goes around a rule. Look at the red stories: what was he trying to do?
~ if pol.change == never: And if a password is in a leak? Ruth asks.
## head > Owner, approval, date
The policy of 2023 had no owner and no date. So nobody looked at it for three years, although everybody knew that it did not work. Three small fields at the top of the page prevent that. They are the first things an auditor reads.
? An owner is one person, who understands the subject.
? The approval comes from the management, not from the author.
? `Martin Olson, IT`, `Mary Oakley, management`, `In one year, or when something changes`.
~ if polmeta.owner == Everybody: What belongs to everybody is done by nobody.
~ if polmeta.ok ~ /Martin/: He has written it. Somebody else must say yes, for the whole company.
## publish > Owner, approval, date
A policy that lies in your own folder counts for nobody. The Workshop has saved the text, with every change that you made. Put it where the colleagues look. Read it once more before: it is only half a page.
? `cat ~/policies/password-policy.md` shows the text. The folder of the intranet is `~/intranet/policies`.
? `cp ~/policies/password-policy.md ~/intranet/policies/`
! cp ~/policies/password-policy.md ~/intranet/policies/
~ if exists(/home/learner/intranet/policies/password-policy.md) && !has(/home/learner/intranet/policies/password-policy.md, /14 characters/): You have published an old version. Finish the wording in the Workshop first, and copy it again.
~ prog cp
# Keep it alive
## remind > Owner, approval, date
An auditor will not ask "do you have a policy?" He will stop somebody in the corridor and ask "where do you find it?" Eleven of fourteen have confirmed so far. Who is missing? Let the computer compare the lists, and write a friendly reminder, not a threat.
? Both lists are sorted, so `comm` can compare them.
? `comm -23 first second` shows the lines that are only in the first list.
? `comm -23 ~/people/staff.txt ~/people/has-read.txt > ~/people/reminder.txt`
! comm -23 ~/people/staff.txt ~/people/has-read.txt > ~/people/reminder.txt
~ cmd /comm -13/: `-13` shows what is only in the second list. Nobody has read it who does not work here.
~ prog comm
## expired > Exceptions
Four people have an exception. All four had a good reason on the day when they got it. But an exception is like milk: look at the date. Compare the column "ends" with today.
? `cat ~/policies/exceptions.csv`, or `column -s, -t ~/policies/exceptions.csv` for a tidy table.
? `awk -F, 'NR>1 && $5<"2026-11-18"' ~/policies/exceptions.csv` shows what is over.
? It is **EX-03**. It ended on 15 August.
~ ans EX-02: This one ends on 31 December. It is still in force.
~ prog awk
## simon > Exceptions
Simon has written to you himself, which is a good sign. Do not be a policeman, and do not be a friend who looks away. Look at the reason for the exception: does it still exist? Then think about tonight, and about the list.
? Where is the new laptop?
? Until tomorrow, something else has to make the risk smaller.
? `No extension`, then `No data of customers on it`, then `Close it with today's date`.
~ if fol.simon.miss >= 2: The section "Exceptions" has the four things that every exception needs.
## real > The paper and the machine
The new policy says 14 characters. But what happens if somebody types a new password with nine? The server does not read the intranet. It reads its own file. Look at what is really demanded there.
? The file is `/etc/security/pwquality.conf`. Everybody may read it.
? `grep minlen /etc/security/pwquality.conf`
? It is **8**.
~ ans 14: That is what the policy says. What does the server say?
~ prog grep
## enforce > The paper and the machine
Bring the two together, and leave the other settings as they are. From now on, nobody has to check by hand whether new passwords are long enough. This is the best kind of rule: one that keeps itself.
? The file belongs to root: `sudo nano /etc/security/pwquality.conf`, or `sudo sed -i`. The password is `shellschool`.
? The line must be `minlen = 14`.
? `sudo sed -i 's/^minlen = 8/minlen = 14/' /etc/security/pwquality.conf`
! sudo sed -i 's/^minlen = 8/minlen = 14/' /etc/security/pwquality.conf
~ if tried(/sed .*pwquality/) && has(/etc/security/pwquality.conf, /^minlen = 8/m): Nothing has changed yet. Did you use `sudo`, and `-i` to change the file itself?
~ prog sudo
