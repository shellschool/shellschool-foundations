# Watch a program talk to the kernel

## What you'll learn
- The line between programs and the operating system
- How to see everything a program does
- How analysts catch a program that lies

## Two modes
The CPU runs code in one of two modes:

- **User mode.** Your programs. They can use their own memory and nothing else.
- **Kernel mode.** The operating system. It can touch everything.

A program that wants to open a file, send data or start another program must ask. That request is a **system call**. The CPU switches to kernel mode, the kernel checks the rights of the user, does the work, and switches back.

Because every request goes through one gate, that gate is the perfect place to watch.

## What the operating system does
| Job | Examples |
|---|---|
| Processes and threads | Start, stop, schedule |
| Memory | Hand it out, keep programs apart |
| Files | Names, folders, permissions |
| Devices | Drivers for the screen, keyboard, network card |
| Network | Connections, ports, packets |
| Security | Users, rights, logging |

## Tracing
A tracer records each call: who made it, what they asked for, and what happened. On Linux the classic tool is `strace`. On Windows it is Process Monitor. Security products do the same thing all day and call it **EDR**, endpoint detection and response.

The skill is filtering. A quiet computer makes thousands of calls a second. Narrow it to one program, then ask one question: *does this fit what the program is for?*

## Infostealers
The app in this lab copies a common kind of malware, the **infostealer**. It does something useful so you keep it, and quietly reads browser passwords, cookies and wallets. The theft takes about a second.

## Walkthrough
1. Press Start recording.
2. Open Weather Now.
3. In the tracer, choose weather.exe in the program list.
4. Scroll through. It reads `...\Tidebrowser\User Data\Saved Logins.db`, then connects to 203.0.113.50:8443.
5. Select the ReadFile line for Saved Logins.db and press Block this.
6. Press Refresh in Weather Now. The read now shows ACCESS DENIED, and nothing is sent.

## Further reading
- [MITRE ATT&CK T1555.003: Credentials from Web Browsers](https://attack.mitre.org/techniques/T1555/003/)
- [strace](https://strace.io/)
