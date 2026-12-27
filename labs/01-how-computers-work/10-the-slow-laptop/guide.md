# Find it
## sort > How analysts work
Start with what is unusual. A busy fan means something is using the processor, so sort the list to bring the greediest process to the top.
? Mary says the fan is loud. Which part of the computer gets hot when it works hard?
? Click the title of a column to sort by it.
? Click **CPU** at the top of the list. The first row is now the process that works the hardest.
~ if tm.tab:perf: The graph shows that the CPU is busy, but not why. Go back to Processes and click the CPU column.
## name > Things worth knowing
Three quick checks tell you a lot: the exact spelling, the folder and the publisher. Read the name one letter at a time.
? Open the details of the first row.
? Double-click it. Then read three lines: File, Publisher and Started by.
? Double-click **svch0st.exe**. It has a zero instead of the letter o, it is not signed, and it runs from Mary's own folder.
~ if tm.props:svchost.exe: This one is genuine: System32, signed, started by services.exe. Compare it with the one at the top of the CPU list.
# Look inside
## hexd > How analysts work
Never run a suspicious file to see what it does. Open its folder from Task Manager and look at the bytes instead.
? You need to get to the file itself. Task Manager can take you there.
? In the details, press **Open file location**. In the folder, use the right mouse button on the file.
? Right-click **svch0st.exe** and choose **Open in Hex Viewer**. It starts with MZ, so it is a program.
~ if tm.loc:svch0st.exe: You found the folder. Now right-click the file and choose Open in Hex Viewer.
## flag1 > How analysts work
The readable text inside a program often gives away servers, accounts and settings. Search for a word you expect to find.
? Use the search box in the Hex Viewer.
? Search for the word that every flag starts with. Read what stands around it as well: `pool` and `wallet` are strong hints.
? Type `SHELLSCHOOL` and press Enter. The flag is **SHELLSCHOOL{one_zero_too_many}**.
# Remove it completely
## stop > Things worth knowing
Malware often has a helper that restarts it. Look at **Started by** in the details to find out who. End the helper, or the whole tree.
? End it once and wait a few seconds. What happens?
? Something brings it back. The line **Started by** in its details names the parent.
? The parent is **powershell.exe**. Right-click it and choose **End process tree**. That ends the helper and everything it started.
~ if tm.ended:svch0st.exe && proc(powershell.exe): It will be back in a few seconds. Something starts it again. Who is its parent?
## su > How analysts work
Whatever starts with the computer will come back after a restart. Check the list of start-up apps for something without a publisher.
? Where did you turn off the music helper in lab 6?
? Open the tab **Start-up apps**. One entry has an unknown publisher and points to the same folder.
? Press **Turn off** beside **System Updater**. The name sounds official, and the folder gives it away.
~ if startup.off:HarbourGuard: That is the antivirus. Turn it back on. The bad one has an unknown publisher.
## rm > How analysts work
Now that nothing is using the file, you can delete it from its folder.
? Go back to the folder you opened earlier.
? It is C:\Users\mary\AppData\Roaming\Updater. Deleting works with a right-click, or with the Delete key.
? Right-click **svch0st.exe** and choose **Delete**.
# Write it down
## rep > How analysts work
A finding that nobody can read is a finding that nobody will fix. You can check every answer in the tools you already used.
? Open **Incident Report** from the taskbar. Fill in what you know, and the form marks what does not fit.
? Follow the chain with **Started by**: the miner, then its parent, then the parent of that one. The server is in config.ini in the same folder.
? svch0st.exe, powershell.exe, docwriter.exe, Updater, 203.0.113.50, a start-up entry called System Updater, mining cryptocurrency.
