# The tree
## parent > The process tree
The alert speaks of PowerShell, but the important word is the one above it. A word processor writes letters. It has no reason to start a shell, and even less to hide it.
? In Bulkhead, click on the detection "Office program starts PowerShell with a hidden command". The process tree opens.
? The line of `powershell.exe` is marked. Its parent stands above it, one step to the left.
? It was **docwriter.exe**.
~ ans mailbox.exe: That is the grandfather. Who stands directly above powershell.exe?
~ ans explorer.exe: Not here. Click on the detection of 14:06 on ws-21.
## doc > The process tree
It began with a click. This is not Tyler's fault: a delivery note at a reception is the most normal thing in the world. That is why it was chosen.
? Click on `docwriter.exe` in the tree, and read the line "Command".
? Behind the program stands the file that it opened.
? **Delivery_note_8841.docm**. The last letter means: with macros.
~ ans tide-update.exe: That comes later. Which document did DocWriter open?
## decode > Hidden commands
Base64 looks like a secret, and is only a costume. You take it off without running anything. The result is one short line, and it tells you where the trail goes on.
? `base64 -d ~/command.txt` decodes. The output looks strange, because every second byte is a zero.
? `iconv` turns UTF-16 into normal text: `base64 -d ~/command.txt | iconv -f UTF-16LE -t UTF-8`.
? It fetches a file from **cdn-sync.example**, and stores it as tide-update.exe in the folder for temporary files.
~ cmd /^cat .*command/: You see the costume. Decode it with `base64 -d`.
~ ans tide-update.exe: That is the name under which it is stored. From which domain does it come?
## unsigned > The process tree
The name wants to be boring: "tide-update" sounds like Tidebrowser. But the real updater lies in C:\Program Files and is signed. This one lies in Temp, and nobody vouches for it.
? In the tree, one line has a red edge.
? Click on it. The details show "not signed", and the folder.
? It is **tide-update.exe**.
~ ans powershell.exe: That one belongs to Windows and is signed. Look for the red edge.
# What does it want?
## ask > Tools that are already there
Three questions within five seconds: who am I, who is the boss here, how does the network look? No person types that fast. It is preparing the next step.
? Below `tide-update.exe` there are several small programs. One of them asks about groups.
? Click on `net.exe` and read the command.
? It asked for **Domain Admins**, the group that may do everything.
~ ans tyler: That is the user in whose name it runs. Which group is in the command of net.exe?
## stay > Staying and calling home
If you only end the program now, it is back in half an hour. Look for this door before you begin to clean.
? `schtasks.exe` makes scheduled tasks. Click on it, or open the tab Autostart.
? Behind `/tn` stands the name of the task.
? The task is called **Tide Update** and runs every 30 minutes.
~ ans schtasks.exe: That is the program that made it. How is the task called?
~ ans TideUpdate: Nearly. That is the folder. The name of the task is written with a space.
## beacon > Staying and calling home
230 small messages since yesterday, also at night, when nobody sits at the reception. Not people, but a heartbeat. In lab 6 the same rhythm was a friend.
? In Watchroom: `sourcetype=proxy:web src=10.20.4.121 domain=cdn-sync.example`.
? Compare the times of three events that follow each other.
? Every **5** minutes, to the second.
~ ans 30: That is how often the scheduled task runs. How often does the program call its server?
~ ans 300: That is seconds. The task asks for minutes.
# Act
## iso > The right order
One click, and the program calls into the void. It is still running, and all its traces are still there. This is why isolation comes first.
? In Bulkhead, open the computer ws-21.
? "Isolate" stands at the top.
? Confirm it with "Do it".
~ if edr.ws-21.respawn: You have ended the program, and the task has brought it back. Now isolate the computer first.
## save > The right order
What is in memory may be the only proof: passwords that it has read, commands that it has received. Memory is lost first, so it is saved first.
? The button is beside "Isolate".
? Press "Collect evidence".
~ if edr.ws-21.quar && !edr.ws-21.took: The program has been ended already, so its memory is gone. Save what is left, and remember the order for the next time.
~ if edr.ws-21.iso: Isolated. Now "Collect evidence", and only then clean.
## hunt > Where else?
The most important question after the first find. The answer is often unpleasant. Better you find it now than somebody else on Friday.
? Click on tide-update.exe in the tree. At the bottom there is a button for the search.
? Or open the page Hunt and paste the SHA-256.
? It has also run on **ws-34**, the laptop of Alan Pierce in dispatch, since 16:12.
~ ans ws-21: That is the one you know. Which one is the second?
~ ans files01: The file lies there, but a server without a sensor is not in this list. On which laptop did it run?
## way > Where else?
Nobody sent Alan a mail. He opened a file in a folder that he uses every day, because it was there. So one laptop became two.
? Click on ws-34, then on the program without a signature. Read the line "File".
? On ws-21 you can see at 15:31 how it was written there.
? It was started from **\\files01\dispatch**, the shared folder of dispatch.
~ ans C:\Users\alan\AppData\Roaming\TideUpdate: There it put its copy afterwards. From where was it started the first time?
## clean > The right order
Now you know everything that you need: two computers, one file, two tasks. Remove them in one go, so that no part can bring back another one.
? First isolate ws-34. Then, on one of the two, click on tide-update.exe and "Lock away the file". That works by hash, for all computers.
? Then the tab Autostart, on both computers: delete the task.
? Check: no program without a signature is running any more, and Autostart is empty on both.
~ if edrclean(ws-21, ws-34): Clean. But ws-34 was in the network all the time. Isolate it as well.
~ if edrclean(ws-21) && !edrclean(ws-34): ws-21 is clean. On ws-34 the task is still there: tab Autostart.
~ if edr.ws-34.iso && quar.tide-update.exe: The file is locked away. Now delete the scheduled tasks, on both computers.
## door > The right order
Perhaps there is a third document on its way to a fourth person. If the server cannot be reached, the next click leads nowhere.
? In Watchroom, page Cases: "New case...", if there is none yet.
? Open the case, "Respond...", "Block an address or a domain".
? Target: `cdn-sync.example`, or `203.0.113.88`.
~ if case.n > 0: Open the case and press "Respond...".
