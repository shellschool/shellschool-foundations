# Before you begin
## indep > Who may audit
An audit is worth as much as the freedom of the person who does it. If a bad result would hurt the auditor himself, nobody will believe a good one. Look at the three ideas, and ask each time: would he have to write a finding against himself?
? Martin has built the backups. The consultant has written the handbook.
? Lily has no job in IT, and she has learned how to do it.
? Martin: `No`. Lily: `Yes`. The consultant: `No`.
~ if case.i2.v == No: She does not have to know every command. Independent and trained is enough, and somebody can explain the technology to her.
## open > Before you begin
Martin is not your enemy, and he is not the subject. But a person who is nervous hides things that are harmless. Five minutes at the beginning decide whether you see the real system or a tidy one. Tell him what you do, why you have to look yourself, and what you will not do.
? It is about seven rules, not about him.
? His word is a beginning. What you need can be checked again by somebody else.
? `I compare seven rules`, `What you tell me is a beginning`, `No. I change nothing`.
~ if fol.open.miss >= 2: How would you like to be spoken to, if somebody audited you?
# Look at the source
## r2 > Looking at the source
On this server, whoever is in the group `sudo` can do everything. Mary has approved a list. So there are two lists, and every name that is in only one of them is interesting. Ask the system for its list, not Martin.
? `getent group sudo` shows the members, separated by commas.
? `cat ~/audit/admins-approved.txt` shows who is approved.
? It is **jason**. He is in the group, and not on the list.
~ ans ops: This one is on the approved list.
~ prog getent
## r3 > Looking at the source
The list of Lily says who works here and who has left. The server has its own list. Three seconds of work compare them, and all the same this is one of the most frequent findings in the world: nobody tells the IT when somebody leaves.
? `cat ~/audit/people.csv`: who has the status `left`?
? `getent passwd rose` prints a line, so the account still exists. `sudo passwd -S rose` prints a `P`: the password still works.
? It is **rose**. Her last day was 30 September.
~ ans neil: Neil had left the payment server. On this list, somebody else has left.
~ prog getent
## used > Looking at the source
An open door is one thing. A door through which somebody walked is another one, and Mary must know the difference today, not in the report. The logs of October are in an older file. Look for the name, and look at the address, too. The office is 10.20.4.0/24.
? `grep rose /var/log/auth.log.2`
? The first of the three lines says "Accepted password for rose".
? It was on **2026-10-21**, at 22:36, from an address that is not in the office.
~ ans 2026-09-30: This was her last day at work. The log shows something later.
~ prog grep
## r4 > Looking at the source
You could read the file `/etc/ssh/sshd_config`. But it includes other files, and the last word is not always where you look. Better ask the service itself which values it uses. The option prints about a hundred lines, so search for the right one.
? `sudo sshd -T` prints everything that is in force.
? `sudo sshd -T | grep passwordauth`
? The value is **yes**. So a password alone is enough, and the rule is not kept.
~ ans no: Did you look at another line, for example `permitrootlogin`?
~ prog sshd
# A fair sample
## sample > Sampling
92 nights are not many, but in a large company it would be 9,000. So practise it once. The choice must be random, and the heading is no night. Let the computer choose. If you choose yourself, you take the beginning, the end, and the ones that look interesting.
? `tail -n +2` leaves out the first line, `shuf -n 10` takes ten at random.
? `tail -n +2 /var/log/backup-report.csv | shuf -n 10 > ~/audit/sample.csv`
! tail -n +2 /var/log/backup-report.csv | shuf -n 10 > ~/audit/sample.csv
~ if has(/home/learner/audit/sample.csv, /^night/m): The heading is in the sample. Cut it off before you mix.
~ prog shuf
## failed > Sampling
Look at your ten nights. Is there a failure among them? In six of ten cases there is none, and an auditor who stops here writes "all fine". You have the whole list, so there is no reason to guess. Count all of them.
? The word in the third column is `FAILED`.
? `grep -c FAILED /var/log/backup-report.csv`
? There are **4** failed nights.
~ ans 0: That is perhaps true for your sample. Test the whole list.
~ prog grep
## row > Sampling
One failed night is no disaster, if somebody repeats it. The rule says so. Look at the four dates. Three stand alone, and the next night is fine. One time, two of them stand side by side, and this means that nobody has looked at the report in the morning.
? `grep FAILED /var/log/backup-report.csv` shows the four lines.
? Which two dates are neighbours?
? 6 and 7 September. The second night is **2026-09-07**.
~ ans 2026-09-06: This is the first one of the two. The rule was broken by the one after it.
~ prog grep
## r6 > Looking at the source
A backup that nobody has restored is a hope. There is a small file for the tests, and it was kept well for a while. Then somebody had no time, and after that nobody thought of it any more. When was the last time, and how long ago is this?
? `cat /srv/it/restore-tests.txt`
? The newest entry is at the end.
? It was on **2024-11-07**. That is two years, and the rule says six months.
~ ans 2024-02-20: There is a later one below it.
~ prog cat
# Write and talk
## paper > Working papers
Two rules are left: the length of passwords, and the folder with the contracts. Look at both. Then fill in the paper. One line for each rule, with a fact that a colleague can check without you. And leave the folder as it is, even if your fingers itch.
? R1: `grep minlen /etc/security/pwquality.conf`. R7: `ls -ld /srv/people`: everybody may read it.
? R1 is `ok`, the other six are `fail`. After it, a comma and a few words of evidence.
? For example `sed -i -e 's/^R1,.*/R1,ok,minlen = 14 in pwquality.conf/' ~/audit/working-paper.csv`, and the same for the others, or use `nano`.
! sed -i -e 's/^R1,.*/R1,ok,minlen = 14 in pwquality.conf/' -e 's/^R2,.*/R2,fail,jason is in the group sudo and not on the approved list/' -e 's/^R3,.*/R3,fail,account rose exists on 2026-11-18 and her last day was 2026-09-30/' ~/audit/working-paper.csv
! sed -i -e 's/^R4,.*/R4,fail,sshd -T says passwordauthentication yes/' -e 's/^R5,.*/R5,fail,4 of 92 nights failed and 2026-09-07 was no repetition/' -e 's/^R6,.*/R6,fail,last test on 2024-11-07/' -e 's/^R7,.*/R7,fail,the folder has 755 so everybody can read it/' ~/audit/working-paper.csv
~ if mode(/srv/people, 750): You have repaired something. An auditor changes nothing. Set it back with `sudo chmod 755 /srv/people`, and write it down instead.
~ if has(/home/learner/audit/working-paper.csv, /^R5,ok/im): Four nights failed, and one of them was not repeated the next day.
~ if has(/home/learner/audit/working-paper.csv, /^R1,fail/im): The rule says 14, and the server demands 14. This one is kept.
~ prog sed
## close > The closing meeting
You know it, and they do not. Tell them now, before it stands in a report. Rule, fact, date, and nothing about people. Do not forget what is good. And do not offer to repair it: next year you would have to audit your own work.
? "Martin has forgotten" is a guess. Do you know why the account was open?
? A result can also be a yes.
? `R3: the account rose`, `R1 is kept`, `You get the report by Friday`.
~ if fol.close.miss >= 2: Read the section "The closing meeting" again, and the table with good and bad notes.
