# Who started whom?

On a Windows computer, hundreds of programs run at any time, and most of their names mean nothing to you. You do not have to know them all. Ask another question: **who started it?** Programs have parents. A strange child of a normal parent is one of the best alarms there is.

The computer in this lab is simulated, and the "malware" is a name and some log lines. Nothing here can do any harm.

## What you'll learn
- What an EDR sees, and how to read a process tree
- How to decode a hidden command without running it
- How a program stays on a computer, and how it calls home
- To find the other computers
- The right order: isolate, save, search, clean

## The sensor
An **EDR** (endpoint detection and response) is a sensor on every computer. A classic antivirus asks "do I know this file?". An EDR writes down what programs **do**: who starts whom, which files they write, whom they call. It can also act: end a program, lock a file away, cut the computer off.

Here it is called Bulkhead. In a ship, a bulkhead is a wall that keeps the water in one room. The best known products are built the same way: detections, a list of computers, a process tree, and buttons to respond.

## The process tree
```
mailbox.exe
  docwriter.exe                Delivery_note_8841.docm
    powershell.exe             -WindowStyle Hidden -EncodedCommand ...
      tide-update.exe          not signed
        schtasks.exe           /create /tn "..."
        whoami.exe
```

Read it from the top: a mail, a document from it, and the document starts a command program. Documents can contain small programs, **macros**. The ending `.docm` means "document with macros".

What makes a line suspicious?

| Look at | Normal | Strange |
|---|---|---|
| **Parent** | explorer.exe: a person has clicked | A word processor, a mail program or a web server starts a shell |
| **Folder** | `C:\Program Files`, `C:\Windows` | `Temp`, `AppData`, `Downloads`, a share |
| **Signature** | Signed by a known maker | None. Not a proof, only a sign |
| **Command** | Readable | Encoded, hidden window |
| **Name** | | Nearly like a known one: `tide-update` for Tidebrowser |
| **Time** | While somebody works | At night, or seconds after a mail was opened |

No single line is a proof. Three of them together are.

### Tools that are already there
Look at the last lines of the tree: `whoami`, `net`, `ipconfig`, `schtasks` all belong to Windows. Attackers like them, because they need to bring nothing along, and an antivirus does not object. This is called **living off the land**. Administrators use the same tools. The parent makes the difference.

`net group "Domain Admins" /domain` asks: who may do everything here? After a question like that, the next targets are chosen.

## Hidden commands
PowerShell accepts a command as **base64** (`-EncodedCommand`). That is no encryption, only another way to write it. The text inside is UTF-16, so every second byte is a zero. You can read it without running it:

```
base64 -d ~/command.txt | iconv -f UTF-16LE -t UTF-8
```

`iwr` is short for `Invoke-WebRequest`: fetch something from the web. Never paste such a command into a real PowerShell to "see what it does".

## Staying and calling home
**Persistence** means: the program comes back after a restart. The usual places are a **scheduled task**, the keys `Run` in the registry, a service, the startup folder. Module 4, lab 10 shows them all. If you miss it, you clean the same computer again tomorrow.

**Beacon**: the program calls its owner regularly, for example every five minutes, with a small message: "I am still here. Is there any work?" The server that it calls is named **C2**, command and control. In the log of the proxy you see the same domain, the same size, the same distance in time, also at three in the morning. You know this rhythm from lab 6. There it was the monitor. So ask each time whose rhythm it is.

## Where else?
One computer is never the end of the search. Take every trace that you have, and search all computers for it:

| Trace | Finds |
|---|---|
| Hash of the file (**SHA-256**) | The same file under any name |
| Domain or address | Other files that belong to the same owner |
| Name of the task, path | Copies that were changed a little |

The hash is like a fingerprint of the content. One changed byte makes a new one. That is why you do not search for the hash alone.

## The right order
1. **Isolate.** The computer can no longer call out, and nobody can command it. The EDR still reaches it. Nothing is destroyed, and you can undo it with one click.
2. **Save the evidence.** Memory, running programs, connections, files. What is only in memory is gone when the program ends or the computer restarts.
3. **Search** for the same traces on all others, and isolate these too.
4. **Clean**: lock away the file, delete the persistence. Not before you know them all: whoever pulls out one weed at a time warns the others.
5. **Block** the domain and the address for the whole house.
6. **Then ask**: how did it come in? What did it see? Which passwords were used on this computer?

Many teams do not clean such a computer at all, but set it up again from scratch. That is safer, because you never know whether you have found everything. The plan for a whole incident is in module 19, lab 10.

For a laptop you may decide about the isolation alone. For a server, call Mary Oakley first.

## Walkthrough
1. Bulkhead, page Detections. A click on the one of 14:06 opens the tree. The parent stands above the marked line.
2. Click on `docwriter.exe` in the tree and read its command.
3. Use the line with `base64` and `iconv` in the terminal.
4. In the tree it has a red edge. The details say "not signed".
5. Click on `net.exe`.
6. Click on `schtasks.exe`, or open the tab Autostart.
7. Watchroom: `sourcetype=proxy:web src=10.20.4.121 domain=cdn-sync.example`.
8. Bulkhead, computer ws-21, "Isolate".
9. "Collect evidence".
10. Click on the program without a signature, "Search all computers for this file".
11. Click on the second computer, and look at the path of the program.
12. Isolate it. Then "Lock away the file", and delete the task on both computers in the tab Autostart.
13. Watchroom, Cases, "New case...", then "Respond...", "Block an address or a domain".

## Further reading
- [ATT&CK T1059.001, PowerShell](https://attack.mitre.org/techniques/T1059/001/) and [T1053.005, Scheduled Task](https://attack.mitre.org/techniques/T1053/005/)
- [Sysmon, Microsoft](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon): the free program that writes such process events
- [NIST SP 800-83r1, Guide to Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
- [Identifying and Mitigating Living Off the Land Techniques, CISA and partners](https://www.cisa.gov/resources-tools/resources/identifying-and-mitigating-living-land-techniques)
