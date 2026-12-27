# The way in
## call > Reading a web log
Ruth Larkin has three questions, and no idea of technique. Read her mail first, so that you know for whom you work. Then begin at the edge of the network: the web server. Somebody looked for forgotten files there. A backup that lies around would be a present for him.
? Open the Mailbox, then `cat ~/case/README`.
? `grep '/backup.zip' ~/case/web.log`
? The first field of the line is the address: **192.0.2.201**.
~ ans 203.0.113.80: This address comes later, when he loads his program. Who asked for /backup.zip?
~ prog grep
## shell > Reading a web log
On the evening he only looked. One of his 14 requests got the answer 200: the page for uploads exists. Three hours later he is back. Follow his address through the log and see what he does with this page, and what comes after it.
? `grep '192.0.2.201' ~/case/web.log` shows everything he did.
? After the POST he always asks for the same file, with something behind `?c=`.
? The file is **logo2.php**. It lies between the pictures, but a picture does not end in .php.
~ ans upload.php: This is the page through which the file came in. What did he call afterwards?
~ ans logo.png: This is the real picture of the shop.
~ prog grep
## map1 > The way through a case
Now give these three steps their numbers. Ask for the goal each time. First he is still outside and only looks. Then he uses a hole. Then something stays on the server.
? A list of names, tried one after the other: look under Reconnaissance, Active Scanning.
? For the hole in a public website there is one technique in Initial Access. For the file that stays, search for `shell`.
? `T1595.003` (or `.002`), `T1190` and `T1505.003`.
~ if map.scan == ok && map.hole == ok: Two are right. The third one: a small file on the web server that runs commands.
~ if map.scan == ok: The first one is right. Now the way in: a public application with a hole.
# On the server
## map2 > Reading the programs
He is on the web server, and works quickly: less than ten minutes for four things. He looks around, brings his own tool, makes sure that it starts again and again, and finds a password. Compare `web.log`, `process.csv` and `crontab.txt`.
? /etc/passwd lists accounts. It has no passwords in it, in spite of its name.
? The planner of Linux is called cron. And the password lies in a file, in clear text.
? `T1087.001`, `T1105`, `T1053.003` and `T1552.001`.
~ if map.pass == no || map.pass == tactic: He did not guess and did not read any memory. The password stood in a file: search for `credentials in files`.
~ if map.users == ok && map.tool == ok: Good. Now the planner of Linux, and the password in the file.
## map3 > From one server to the next one
A day later, at two in the morning, he goes on. With the password from config.php he gets to the server that he wanted from the beginning. The last three lines are the way to the data and out of the house.
? From one computer inside to the next one: Lateral Movement.
? Compare the address of the upload with the address from which `/tmp/.s` came.
? `T1021.004`, `T1560.001` and `T1041`.
~ if map.out == no || map.out == tactic: Is it a public storage service, or his own server? Compare the addresses.
~ if map.ssh == ok && map.pack == ok: Now the last line. Where did you see this address before?
# What about us?
## layer > The way through a case
Now comes the part for which Alison gave you this case. Larkfield is a supplier, and Northgate also has a web shop. Would you have noticed the same attack? Put both sheets on the map: what he did, and what your alarms see.
? In the Mapping Table, press `Make a layer from it`.
? In the Coverage Map, open the panel `Open Existing Layer`. There are two files now.
? Open `larkfield.json`, then a new tab, then `northgate.json`.
~ if map.layer >= 1 && map.layer < 10: The layer was made before the table was finished. Press the button once more.
~ if map.layer == 10: The layer is there. Now open both files in the Coverage Map.
## gaps > The way through a case
You know this step from lab 5. One layer shows what he did, the other one what you notice. Take one away from the other, and what remains is the list of your homework.
? New tab, `Create Layer from Other Layers`.
? Look at the letters of the two layers. You need: done, and not noticed.
? Name `gaps`, expression `a and not b`, if a is larkfield. Otherwise `b and not a`.
~ if chart.name == gaps: The name is right. But the fields are not. Which letter belongs to larkfield?
~ if chart.layers >= 2: Both are open. Give the new layer the name gaps.
## many > The way through a case
Count them. Alison will ask for the number, and it also belongs in the report. In the picture some of them are folded in, so better count in the file, or read the line at the bottom right and think.
? The new layer also has entries with the score 0. Do not count these.
? Save the layer, then `jq '[.techniques[] | select(.score == 1)] | length' ~/layers/gaps.json`
? **7** of 10. Northgate would have noticed the cron job, the SSH sign-in and the archive.
~ ans 10: These are all steps. How many of them would Northgate not notice?
~ ans 3: These are the ones that you would notice.
~ prog jq
## rule > Reading the programs
Seven gaps, and time for one. The web shell is a good choice: it stands at the beginning, and nearly all attackers of websites use one. Write the rule. But the shop itself also starts a shell now and then, for a harmless reason.
? What do all four red commands have in common? Look at parent and program.
? `parent is php-fpm` and `program is sh`. Then look at the yellow lines.
? Exception: `command contains /usr/bin/convert`. Then run the rule.
~ if rule.web.missed > 0: At least one command is not found. Is a line too narrow? He will use other commands tomorrow.
~ if rule.web.false > 0: The attack is found. What do the yellow lines have in common?
# Hand it over
## pivot > The way through a case
One more question before you write: does this case stand alone? The association has three reports. Take the trace that is rarest: his server. A tool such as curl would connect you with half of the world.
? `grep` with `-l` shows the files in which something stands.
? `grep -l 203.0.113.80 ~/association/*.txt`
? **Moorfield Crane Hire**. And look at the capability there: a small file in the picture folder, a job every ten minutes.
~ ans calder: There stands 203.0.113.50. Look at the last number.
~ ans calder marine: There stands 203.0.113.50. Look at the last number.
~ ans tidewell: Only curl is the same there, and everybody has curl.
~ prog grep
## advice > Cutting him off
Ruth wants to know what she shall do now. The management wants one word. And the other members want to know what to look for. Four decisions, and for each of them you have learned something in this module.
? On how many ways can he still come back? A deleted file closes only one of them.
? For the door, take the answer with several walls. For the CSF: what did nobody do for 25 hours? For the warning: what will still be true next month?
? Take the server off the network, save its disk, lock the account. Only signed-in users, only pictures, nothing runs. `Detect`. Draft `B`.
~ if case.solved == 3: Three are right. One is left.
~ if case.first == open: What about the planned job, and the password of stock?
## report > Handing over
Now bring everything together on one page. You have the table, the times, the gaps and the other case. Take care with the last field: there it shows whether somebody can live with "not known".
? The times: first command on 15 November at 01:12, theft on 16 November at 02:21.
? Ten steps minus the gaps are the ones that would have been noticed.
? Upload page. `logo2.php`. `stock`. `25` hours. `3`. Not known, the same server was seen at Moorfield Crane Hire.
~ if case.solved == 4: Look into your table for the times, and into the map for the number.
## end > Handing over
The report is on its way, and Ruth has said thank you. Then Alison asks a small question that she asks everybody. There is no trick in it. But the answer tells her whether you will be better in the next case than in this one.
? Her mail came after the report.
? "Nothing" and "everything" are no answers. Find one thing.
? `Ask earlier, and write down from the beginning`
~ if mail.alison.reply == nothing: There is always something. Choose again.
~ if mail.alison.reply == all: One thing, not everything. Choose again.
