# The steps
## order > Seven steps
Before you look into the logs, you need the map. Each step is only possible when the one before it has succeeded. So do not try to remember the order. Think it through: what must have happened already?
? Take a card and then choose a column, or drag it.
? He collects information, builds, sends. Then somebody opens it. And then?
? Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and control, Actions on objectives.
~ if lane.order.n >= 5: Two cards have changed places. Look at the red ones.
~ if lane.order.exploit == 5: Installation means that he settles in. For that his code must run already.
# He looks and sends
## recon > Reading the traces
Everybody may read a website, and that is no attack. But at 22 o'clock most customers of a shipping company are asleep, and five pages in three minutes is quick. Look at the hours in the log.
? The time stands in the brackets: day, month, year, hour.
? `grep '09/Nov/2026:22' ~/case/web.log`
? All five lines come from **198.51.100.61**.
~ ans 192.0.2.37: This visitor read the page with the team as well, but at noon. Look at the night of the 9th.
~ prog grep
## page > Reading the traces
The order of the pages tells you what he wanted. Which one did he open first? It tells you why the mail went to Tyler and not to somebody else: on this page stands who works with the cranes.
? The lines of the log are sorted by time. Take the first one of this address.
? `grep '^198.51.100.61' ~/case/web.log | head -1`
? The first page was **/team.html**.
~ ans /contact.html: This was the second one.
~ ans /press/new-crane-2026.html: This was the last one. It gave him the subject for his mail.
~ prog grep
## deliver > Reading the traces
Three days later the weapon arrives. How do you find it between all the normal mails? Look at the attachments. A delivery note has no reason to contain a program.
? A `.docm` is a document with macros. A `.docx` has none.
? `grep docm ~/case/mail.log`
? It arrived at **08:41**, from info@crane-parts.example.
~ ans 08:09: This one was rejected, and it was for Owen.
~ prog grep
# He settles in
## exploit > Reading the traces
Eleven minutes later, Tyler opened the attachment. The file `process.csv` shows which program started which other one. Read it from top to bottom like a story, with the third column as the parent and the fourth as the child.
? `cat ~/case/process.csv`
? Look for the line with powershell.exe in the fourth column. Who stands in the third?
? It was **docwriter.exe**, the program for documents.
~ ans mailbox.exe: It started DocWriter, because Tyler opened the attachment. Who started PowerShell?
~ ans explorer.exe: This is the desktop. It starts the programs on which Tyler clicks himself.
~ prog cat
## install > Reading the traces
When Tyler switches off his laptop, PowerShell ends. The attacker wants to be there tomorrow as well. So he puts a program into a place that Windows reads at every sign-in. You know it from Windows 101: the Run key.
? Look for `CurrentVersion\Run` in the commands.
? `grep Run ~/case/process.csv`
? The command writes **tidesvc.exe** into the key. It lies in a folder that sounds harmless.
~ ans reg.exe: This is the tool that wrote the key, a normal part of Windows. Which program stands in the key?
~ ans TideSync: This is the name of the entry. Which file does it start?
~ prog grep
## c2 > Reading the traces
His program is there, but it needs orders. It cannot be called from outside, because the firewall does not let anybody in. So it calls itself, from inside, like every browser does. That is why it stands in the log of the proxy.
? Normal surfing is GET. Programs that send something use POST.
? `grep POST ~/case/proxy.log | head`
? The server is **cdn.tide-update.example**. The name sounds like an update. Attackers like such names.
~ ans 10.20.4.66: This is the laptop of Tyler. Which server does it ask?
~ prog grep
## beat > Reading the traces
Look at the times of these requests, one below the other. A person clicks when he wants to. This does not look like a person. Such a rhythm is one of the best signs of a program that calls home.
? `grep POST ~/case/proxy.log | head -5`
? 08:53:10, 09:03:10, 09:13:10 ...
? There are always **10** minutes between them.
~ ans 600: These are seconds. The question is about minutes.
~ prog grep
## act > Reading the traces
All these requests were small, 312 bytes each. One request is different. The last field shows how many bytes left the house. Sort by this field, and the theft stands at the end.
? `sort -n -k7` sorts by the seventh field, as numbers.
? `sort -n -k7 ~/case/proxy.log | tail -1`
? On 17 November at 19:31, **48210112** bytes went out. That is about 48 megabytes.
~ ans 312: This is the size of a normal beacon. Look for the largest one.
~ ans 48: Write the whole number of bytes, as it stands in the log.
~ prog sort
# Look at the whole
## events > A chain can break
You have a trace for nearly every step. Put them on the second board. One card is about the step that nobody sees: Martin found the time in the properties of the file.
? Choose the tab `Our case`.
? Which card shows that code of the attacker runs for the first time? And which one shows that he settles in?
? Reconnaissance: 22:14. Weaponization: 23:05. Delivery: 08:41. Exploitation: 08:52:30. Installation: 08:52:51. Command and control: from 08:53. Actions: both cards of 17 November.
~ if lane.events.n >= 6: Nearly. Read the red cards once more.
~ if lane.events.beat == act: Only 312 bytes each time. Is that theft, or a question?
## days > How long was he there?
From the opening of the file to the Run key it took 30 seconds. Nobody can react so fast. But after that, the attacker had time, and so did you. How much?
? Delivery: 12 November, 08:41. Theft: 17 November, 19:31.
? Count the days from the 12th to the 17th.
? **5** full days, and nearly eleven hours. In all this time the beacon was in the log.
~ ans 6: The sixth day was not complete.
~ ans 8: Do not begin with the visit on the website. Begin with the mail.
## break > A chain can break
Now turn it round. Three attacks are planned for the next year, each on another way. Look for measures that stop an attack at a step which all three have in common. And because every measure fails sometimes, a second one shall wait behind it.
? A camera does not help against mails. Which steps come in all three attacks, whatever the way in is?
? All three must install a program, and all three must call home.
? Buy `Block unknown and new domains` and `Only allowed programs may start`, together 4,100 pounds. Then press `Start the year`.
~ if board.stopped == 3: All three are stopped, but at least one of them by a single measure. The year shows what would have happened if it had failed. Look for a pair that works against all three.
~ if board.ran >= 1: At least one attack got through. Look in the year at which steps it passed.
## limits > Where the chain does not fit
A model is a tool, and every tool is made for something. The chain was made for strangers with malware. Look at three cases, and say honestly where it does not help you.
? Open `Does the chain fit?` and read the three cases.
? Did Dylan have to break in? Did the stranger in the mail service install anything? And does "installation" tell Martin what to look for?
? Colleague: only the last one. Password: no weapon, no malware, no installation. Two attacks: installation says nothing about how it was done.
~ if case.solved == 2: Two are right. One is left.
~ if case.solved == 1: One is right. Ask for the others: which of the seven steps did really happen?
