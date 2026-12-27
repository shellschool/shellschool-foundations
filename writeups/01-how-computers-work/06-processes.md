# Processes and the task manager

Read a live process list like an analyst, follow who started what, and learn which ones never to touch.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/06-processes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read the list

### 1. How many copies of svchost.exe are running?

A **process** is a program that is running. One program can run many times at once. `svchost.exe` is a host for background services, so several copies are normal.

- The list is long. Type part of the name in the box at the top left.
- With `svchost` in the filter box, only those rows are left. Now count them.

**Answer:** `8`

### 2. Open the details of one and find the folder it runs from

Every process comes from a file. System programs should live in a system folder, so checking the location is a fast test. Double-click a row, or select it and press Details.

- Open the details of any svchost.exe and look for the line that names a file.
- Double-click a row to open the details. The path is C:, then a folder, then another folder, then the file.

**Answer:** `System32`

## Follow the family

### 3. Show the processes as a tree

Processes start other processes, so they form a family. The starter is the **parent**. The tree view puts each child under its parent.

- Tick **Show as a tree**.
- Children now sit below the process that started them.

### 4. Which process started the browser?

If a parent makes no sense, something is wrong. A document that starts a command shell is a classic warning sign. The browser's parent is what you see when you double-click an icon on the desktop.

- Find the first browser.exe in the tree, then look at the line it hangs from.
- You can also open its details and read **Started by**. The other three browser processes were started by the first one.

**Answer:** `explorer.exe`

## Take control

### 5. End the music player

Ending a process stops it at once, and unsaved work is lost. That is fine for a music player. It is not fine for a system process, and Task Manager will warn you.

- Select **tunes.exe**, press **End process**, and press **End process** again in the question that appears.

### 6. Stop its helper from starting with the computer

Programs can ask to start whenever you sign in. Malware loves this, because it survives a restart. Analysts call it **persistence**. The third tab lists every program that does it.

- Open **Start-up apps** and press **Turn off** beside **Tunes helper**.

### 7. The antivirus is running, but something about it is wrong. What?

Security software that is running but out of date gives false comfort. The Description line in the details often says more than the name.

- The antivirus here is called HarbourGuard.
- Go back to the Processes tab and open the details of harbourguard.exe. Read the description to the end.

**Answer:** `214`
