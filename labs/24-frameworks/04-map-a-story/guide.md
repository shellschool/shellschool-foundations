# The door
## from > Reading the night
Martin knows that the laptop was open to the internet for one night. Begin where every sign-in leaves a trace: in the Security log. A failed sign-in is event 4625, and it contains the address of the other side.
? Open the Event Viewer, `Windows Logs`, `Security`. Filter for the event ID 4625.
? Click on one of these events and look for `Source Network Address`.
? They come from **198.51.100.77**. In PowerShell: `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 1 | Format-List Message`
~ ans WIN-7F3K: This is the name of his computer. We look for the address.
~ ans 203.0.113.50: From there he loaded a tool later. Look at event 4625.
~ prog Get-WinEvent
## tries > Reading the night
Somebody who has forgotten his password tries three or four times. How often did this visitor try? The number belongs into the report, because it shows that a person did not do this by hand.
? The Event Viewer shows the number of events above the list, after you have set the filter.
? `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}).Count`
? There are **41**, every twelve seconds one.
~ prog Get-WinEvent
## in > Twins
Now the first two lines of the table. Ask for the goal: with the first one he wants a password, with the second one he wants to come in. Write the number into the field on the right and press Enter. The table tells you when you are close.
? Always the same account, and always another password. You had this in the lab before.
? The door: in the library, look at the page of the tactic Initial Access. Which technique speaks about remote services?
? `T1110.001` for the failed sign-ins, `T1133` for the open door.
~ if map.door == no || map.door == tactic: Remote Desktop has two numbers. This one comes from the internet, so it is the way in: External Remote Services.
~ if map.guess == ok: The first line is right. Now the door: which service was open to the internet?
~ if map.guess == parent: Right family. One user, many passwords: which sister?
# He looks around and gets ready
## look > Six steps
He is in, and does what everybody does in a strange room: he looks around. Both commands only ask, they change nothing. The tactic is Discovery. Now find the exact technique for each question.
? `whoami` asks: which user am I? `net user` asks: which accounts are there?
? In the library, search for `owner` and for `local account`. The first word you know from the full name of the technique.
? `T1033` System Owner/User Discovery, and `T1087.001` Account Discovery: Local Account.
~ if map.who == ok: whoami is right. Now net user: he lists the accounts of this computer.
~ if map.users == ok: net user is right. Now whoami: who is signed in?
~ if map.users == parent: Right family. The accounts of this computer, or of a domain?
## excl > Reading the night
At 01:23 there is no new program, but something changed. The antivirus writes its own log. An exception for a folder means: whatever lies there will not be checked. Which folder has he chosen?
? Event Viewer: `Applications and Services Logs`, `Microsoft`, `Windows`, `Windows Defender`, `Operational`. Event 5007.
? In PowerShell: `(Get-MpPreference).ExclusionPath`
? It is **C:\Users\Public**. Every user may write there.
~ ans kit.exe: This is the file that he puts there afterwards. Which folder is it?
~ prog Get-MpPreference
## def > Twins
The antivirus still runs, all lamps are green, and it does not look into the one folder in which he works. In old reports you find the number T1562.001 for this. Try it, and see what the table says.
? For the change of Defender, search for `disable` in the library.
? For curl: a tool comes from outside to this computer. Search for `ingress`.
? `T1685` Disable or Modify Tools, and `T1105` Ingress Tool Transfer.
~ if map.def == old: This number was replaced in April 2026. The table tells you the new one.
~ if map.def == ok: Right. Now curl: does something come in, or does something go out?
~ if map.tool == tactic: Right goal, wrong way. A file arrives here. Search for `transfer`.
# He wants to come back
## task > Reading the night
His program shall also run tomorrow. Windows has a planner for that, and most people never look into it. The name of the task is chosen so that nobody asks. You see it in event 4698.
? Event Viewer, Security log, event ID 4698.
? `Get-ScheduledTask | Where-Object { $_.Actions.Execute -like '*Public*' }`
? It is called **Tide Update Check**.
~ ans kit.exe: This is the program. What is the name of the task that starts it?
~ prog Get-ScheduledTask
## stay > Twins
Three traces within a minute and a half, and all three have the same goal: to come back. But they are three different ways, and each of them needs its own alarm. Take care with the last two, they are not the same.
? The task has its number under Scheduled Task/Job.
? Event 4720 creates an account. Event 4732 changes an account that exists. For the second one, search for `groups`.
? `T1053.005`, `T1136.001` and `T1098.007`.
~ if map.grp == sister: Right family, Account Manipulation. He puts the account into a local group. Which sister is that?
~ if map.task == ok && map.acc == ok: Two are right. The group: he changes an account that exists already.
~ if map.task == ok: The task is right. Now the account and the group.
# The theft
## out > Twins
Twelve minutes of silence, then he does what he came for. Three lines: he packs, he sends, he cleans up. All three with programs that belong to Windows. That is why the antivirus had nothing to say.
? Packing with a utility: tactic Collection. Sending to a storage service: tactic Exfiltration. Deleting his own file: tactic Stealth.
? Search for `archive`, for `cloud storage` and for `file deletion`.
? `T1560.001`, `T1567.002` and `T1070.004`.
~ if map.out == parent: Right family. A code repository, a text page, or a storage service?
~ if map.out == no || map.out == tactic: Where does curl send the file? To a public storage service. Search for `cloud storage`.
~ if map.pack == ok && map.out == ok: Now the last line. Why does he delete his own file?
## sure > Honest gaps
Colleagues send you notes for your table. They mean well, but not everything in them is evidence. How you deal with them decides whether other people can trust your table.
? Open `How sure are we?` and read the three notes.
? What was seen, and what is only likely? And can one event show two things?
? Note 1: T1566, Phishing. Note 2: leave it out, and note that you looked. Note 3: both.
~ if case.solved == 2: Two are right. One is left.
~ if case.guess != ok && opened.guess: Note 2: the log shows no trace. The table says "this happened".
# Pass it on
## csv > After the mapping
The table on the screen is for you. For others you need a file. The Mapping Table has written one after every line. Have a look at it in the way that a program would read it.
? First all twelve lines must be right.
? The file is `C:\Users\mary\Documents\mapping.csv`.
? `Import-Csv C:\Users\mary\Documents\mapping.csv`
! [psadmin] Import-Csv C:\Users\mary\Documents\mapping.csv
~ if map.n < 12: Not all lines of the Mapping Table are right yet.
~ prog Import-Csv
## layer > After the mapping
Last step: a layer. It contains the same numbers in a form that every ATT&CK map can read, with your notes as comments. Northgate Foods can put it over their own map and see at once: would we have noticed this night?
? Look at the top of the Mapping Table.
? Press the green button.
? `Make a layer from it`. The file is called night-ws12.json.
~ if map.layer >= 1: The layer was made before the table was complete. Press the button once more.
