# Processes and the task manager

## What you'll learn
- What a process is and what it owns
- How to read a process list without panicking
- The three questions analysts ask about any process

## Program or process?
A **program** is a file on disk. A **process** is that program running. It has:

- a **process ID** (PID), a number that is unique while it runs
- its own private memory
- one or more **threads**, the parts that actually run on a core
- open files and network connections
- a **user** it runs as, which decides what it may touch
- a **parent**, the process that started it

## The family tree
Processes start other processes, so they form a tree. When you double-click an icon, the desktop (`explorer.exe`) is the parent. Background services all hang under `services.exe`.

| Process | Normal parent | Normal place |
|---|---|---|
| `services.exe` | `wininit.exe` | `C:\Windows\System32` |
| `svchost.exe` | `services.exe` | `C:\Windows\System32` |
| `lsass.exe` | `wininit.exe` | `C:\Windows\System32`, only ever one |
| `explorer.exe` | (exited) | `C:\Windows` |

`svchost.exe` is a host for services. Having many is normal.

## Three questions
For any process you do not know:

1. **Where** is the file? System names outside System32 are suspicious.
2. **Who** started it? A document that starts a shell is suspicious.
3. **What** is it doing? High CPU, disk or network use for no clear reason is suspicious.

## Life and death
A process can be **running**, **ready** and waiting for a core, or **blocked** and waiting for something like the disk. Ending a process throws away anything it had not saved. End a critical one, such as `lsass.exe`, and the whole computer stops. Try it here. Do not try it at work.

## Starting by itself
Programs can ask to start every time you sign in. That is handy for a chat app, and perfect for malware, which needs to survive a restart. Analysts call this **persistence**.

## Walkthrough
1. Type svchost in the filter box: 8 rows.
2. Double-click one. The file is in C:\Windows\System32.
3. Clear the filter and tick Show as a tree. The first browser.exe hangs under explorer.exe.
4. Select tunes.exe and press End process.
5. Open Start-up apps and turn off Tunes helper.
6. Open the details of harbourguard.exe: last updated 214 days ago.

## Further reading
- [MITRE ATT&CK T1057: Process Discovery](https://attack.mitre.org/techniques/T1057/)
- [MITRE ATT&CK T1547.001: Registry Run Keys / Startup Folder](https://attack.mitre.org/techniques/T1547/001/)
