# Who has stopped talking?
## silent > Silent sources
Before you trust a search, check that everybody still talks. A silent source makes no noise and no alert. That is what makes it dangerous.
? The page Sources puts the silent ones on top, with a red mark.
? Its last line came days ago, and the others talked minutes ago.
? It is **fin01**, the server for the invoices.
~ ans dc01: dc01 talks all the time. Look for the red mark "Silent".
~ ans crane01: The crane controller has never sent anything. It is not in the list at all. Look for one that has stopped.
## since > Silent sources
Write the time down exactly. From this minute on you are blind for this server, and in a report you must say so.
? Click on fin01 in the list.
? The line "Last line" shows date and time.
? It was **2026-11-15 02:17:01**, in the night of Sunday.
~ ans 2026-11-15: The day is right. The task also asks for the time.
~ ans 02:17: The time is right. Write the date in front of it.
## mean > Silent sources
The invoice server is one of the most valuable ones. It may be a stopped service, or it may be somebody who did not want to be seen. From here you cannot know.
? Is "no line" the same as "nothing happened"?
? The first answer must not claim more than you know. The second one must bring you closer to the reason, today.
? "I cannot say anything about this server since that night", and "Call the owner of the server today, and check the server itself".
~ if case.silent.do == Cut the server off from the network: Then nobody can write invoices, and you still do not know the reason. That comes only when you know more.
# Which log knows it?
## match > Where logs come from
Every log is a witness who saw only one corner of the street. Good analysts know which witness to ask, and do not ask the wrong ones.
? The first tab says in one line what each log sees.
? Who checks passwords? Who sees programs? Who hands out pages? Who carries mail?
? Passwords: Sign-in log. DocWriter: Process log. /prices: Web server log. False invoice: Mail gateway. Gigabytes: Firewall. Name: DNS log.
~ if app(dossier) && case.match != ok: Read the question under each wrong choice. It points at the right witness.
## script > In Watchroom
Started programs of administrators are worth a look: this is normal work, and an attacker who has stolen the account would look nearly the same. Knowing the normal scripts helps you to see the strange one.
? Which index has started programs? The lesson has an example with this account.
? Search `user=adm-owen EventID=1` in the last 7 days, and find 16 November, 13:39.
? The command ends with `C:\Admin\user-report.ps1`, so the file is **user-report.ps1**.
~ ans check-disks.ps1: That one ran at another time. Look for 13:39 on 16 November.
~ ans powershell.exe: That is the program that runs the script. The script stands behind `-File`.
## page > In Watchroom
A complaint without details is normal. The log has the details, if you know the time. The error rate of a web server is also an early sign of attacks, as you will see in lab 11.
? The mail says Monday, 16 November, a minute or two after 17:00.
? Search `index=web status=500` in the last 7 days. Which one has this time?
? At 17:01:50 somebody asked for **/prices**, and the server answered 500.
~ ans /: That error was at 16:31, half an hour earlier.
~ ans /static/app.js: That error was in the evening. The customer spoke of a minute or two after 17:00.
## names > In Watchroom
**NXDOMAIN** means "this name does not exist". Most of them are typing errors. Hundreds of them from one computer are a sign of malware that tries out names.
? You need the DNS log. It is in the index `network`. Choose the time range Yesterday.
? Search `index=network answer=NXDOMAIN`. The number of events stands above the bars.
? There are **9**.
~ ans 47: Is the time range right? The task asks for yesterday only.
~ ans 0: Write NXDOMAIN without a mistake, and choose the time range Yesterday.
# How well do we see?
## blind > Nothing happened, or nobody looked?
This is the most dangerous number in a SOC. Zero events, but not because it is quiet: this server does not send its started programs at all. And it holds the passwords of everybody.
? Search `sourcetype=win:sysmon host=dc01` in the last 7 days.
? Compare with `sourcetype=win:sysmon host=ws-25`. There is a lot.
? For dc01 there are **0**.
~ ans /^[1-9]\d{3}$/: These are all kinds of lines of dc01. The task asks only for started programs, `sourcetype=win:sysmon`.
## oldest > How long, how much, how expensive
Watchroom keeps one week for Harbourline. If an attack began earlier, its beginning is gone. Now you know what to say when Mary asks "how did they get in?".
? Choose the time range All time.
? Search `* | stats earliest(_time) as _time`.
? The oldest line was written on **2026-11-11**.
~ ans 2026-11-18: That is today. Look for the oldest line, not the newest one.
## big > How long, how much, how expensive
The biggest box is rarely the most useful one. But it is the one that you pay for. When money is short, look here first for lines that nobody has ever needed.
? `top` counts the values of a field and puts the biggest one first.
? Search `* | top index` in the last 7 days.
? **network** has the most, about 45 per cent.
~ ans web: That is number two. Look at the first line of the table.
## connect > How long, how much, how expensive
You do not need everything. You need answers. For each of the four questions there is one source in the list, and together they fit into the budget.
? Read Martin's mail. Then go to Sources and scroll to "Not connected yet".
? Ask for each source: which of the four questions does it answer? Two of them are far too big, and answer none.
? Connect "Started programs on dc01", "Sign-ins to the mail in the browser", "Audit log of Tallybook on fin01" and "Crane controller, through its gateway". That is 6 GB.
~ if miss.gb > 8: That is more than 8 GB a day. Take away what answers none of the four questions.
~ if miss.print == on && miss.gb <= 8: The printer answers none of the four questions. You have room for it, but keep the four others in mind.
## never > What a good line looks like
A log is read by many people and copied to many places. Treat it as if a stranger could read it one day, and then write only what this stranger may know.
? What could somebody do who reads the line? Sign in? Pay?
? Line 1 has no secret in it. Lines 2 and 3 do.
? Line 1 is good. Lines 2 and 3 must be changed. Instead of the card number: the order number, and at most the last four digits.
~ if case.never.one == Must be changed: Look for the secret in line 1. There is none: the wrong password is not written there.
