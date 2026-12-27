# Read the list
## count > Program or process?
A **process** is a program that is running. One program can run many times at once. `svchost.exe` is a host for background services, so several copies are normal.
? The list is long. Type part of the name in the box at the top left.
? With `svchost` in the filter box, only those rows are left. Now count them.
? There are **8**. Each one hosts a different group of system services.
## loc > Three questions
Every process comes from a file. System programs should live in a system folder, so checking the location is a fast test. Double-click a row, or select it and press Details.
? Open the details of any svchost.exe and look for the line that names a file.
? Double-click a row to open the details. The path is C:, then a folder, then another folder, then the file.
? The file is C:\Windows\System32\svchost.exe, so the folder is **System32**. The same name anywhere else would be suspicious.
~ ans Downloads: Look at the line File in the details window.
~ ans windows: Nearly. Which folder inside Windows?
# Follow the family
## tree > The family tree
Processes start other processes, so they form a family. The starter is the **parent**. The tree view puts each child under its parent.
? Look above the list, next to the filter box.
? A tick box changes the view. Clear the filter first, so you can see everything.
? Tick **Show as a tree**. Children now sit below the process that started them.
## parent > The family tree
If a parent makes no sense, something is wrong. A document that starts a command shell is a classic warning sign. The browser's parent is what you see when you double-click an icon on the desktop.
? Find the first browser.exe in the tree, then look at the line it hangs from.
? You can also open its details and read **Started by**. The other three browser processes were started by the first one.
? It is **explorer.exe**, the desktop. That is normal: you double-click an icon, and the desktop starts the program.
~ ans browser.exe: That is the parent of the browser tabs. Who started the first browser.exe?
~ ans services.exe: That one starts background services. Follow the line up from the first browser.exe.
# Take control
## end > Life and death
Ending a process stops it at once, and unsaved work is lost. That is fine for a music player. It is not fine for a system process, and Task Manager will warn you.
? Find it in the list first. Its name is tunes.exe.
? Click the row, then use the red button above the list. You will be asked to confirm.
? Select **tunes.exe**, press **End process**, and press **End process** again in the question that appears.
## start > Starting by itself
Programs can ask to start whenever you sign in. Malware loves this, because it survives a restart. Analysts call it **persistence**. The third tab lists every program that does it.
? Ending it now does not stop it from coming back tomorrow. There is a tab for that.
? The third tab, **Start-up apps**, lists everything that starts when Mira signs in.
? Open **Start-up apps** and press **Turn off** beside **Tunes helper**.
~ if startup.off:HarbourGuard: That is the antivirus. Turn it back on, and look for the music helper.
~ if startup.off:Mailbox: That is the mail program. Turn it back on, and look for the music helper.
## guard > Three questions
Security software that is running but out of date gives false comfort. The Description line in the details often says more than the name.
? The antivirus here is called HarbourGuard.
? Go back to the Processes tab and open the details of harbourguard.exe. Read the description to the end.
? It says "Last updated **214** days ago". It cannot recognise anything that was written since then.
