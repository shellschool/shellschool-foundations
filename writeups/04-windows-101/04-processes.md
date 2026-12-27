# Processes and impostors

See what is running, who started it and from where. One program on this laptop pretends to be part of Windows.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/04-processes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why is it so slow?

### 1. The laptop is slow. Which of your programs has used the most processor time?

Every running program is a **process**. The column CPU(s) counts the seconds of work since it started. A program that nobody uses, but with a huge number there, is probably stuck in a loop.

- `Get-Process` shows all. Sort them by `CPU`, the largest first.
- `Get-Process | Sort-Object CPU -Descending | Select-Object -First 5`

**Answer:** `tidetable`

### 2. That program has frozen. End it by its name

A frozen program does not react to the mouse any more. PowerShell can end it. There is no question about unsaved work, so be sure that it is the right one.

```
Stop-Process -Name tidetable
```

## The family tree

### 3. Open the Task Manager and show the processes as a tree

The Task Manager shows the same processes with a mouse. As a tree, it shows who started whom: the **parent** and its children. In this picture, strange relatives are easy to see.

- Above the list is a box: "Show as a tree".
- Tick it, and look at what stands below docwriter.exe.

### 4. `svchost.exe` runs many times. One of them holds the DNS Client, `Dnscache`. What is its process number?

**svchost.exe** is a host for the services of Windows. Many services are not programs of their own, so they live inside one of these hosts. `tasklist /svc` lists who lives where.

- Type `tasklist /svc`. The number stands behind the name.
- To find one line in a long list: `tasklist /svc | Select-String Dnscache`.

**Answer:** `1236`

## The impostor

### 5. One `svchost` does not live in `C:\Windows\System32`. What is its number?

Anybody can call a program svchost.exe. But the real ones always run from `C:\Windows\System32`. So look at the paths, not at the names. In your window, most paths are empty, because those processes belong to the system.

- `Get-Process svchost` has a property called `Path`.
- `Get-Process svchost | Select-Object Id, Path`. One line looks different.

**Answer:** `5148`

### 6. In which folder is that file?

The folder is the first piece of evidence. `C:\Users\Public` can be written by everybody, so attackers like it. No part of Windows has ever lived there.

- You have already seen it in the last list, or ask only for this one: `Get-Process -Id 5148`.
- `(Get-Process -Id 5148).Path` shows the full path. The folder is everything before the file name.

**Answer:** `C:\Users\Public\Libraries`

### 7. Which program started it?

Every process remembers who started it. The real svchost is always started by services.exe. `Get-CimInstance Win32_Process` knows the number of the parent.

- `Get-CimInstance Win32_Process -Filter "ProcessId=5148"` finds it. `| Format-List *` shows everything.
- ParentProcessId is 4688. Now ask who that is: `Get-Process -Id 4688`.

**Answer:** `docwriter`

### 8. Its command line contains an address. Which one?

The **command line** is what was typed to start the program, with all options. Attackers often leave addresses there. For defenders it is the best source of all.

- It stands in the same object: the property is called `CommandLine`.
- `(Get-CimInstance Win32_Process -Filter "ProcessId=5148").CommandLine`

**Answer:** `203.0.113.50`

### 9. Check the signature of the file

Everything that belongs to Windows is signed by Microsoft. A file without a signature, with the name of a Windows program, is the last proof you need.

```
Get-AuthenticodeSignature C:\Users\Public\Libraries\svchost.exe
```

## Act

### 10. As which account does the service program `shipsync` run?

**User Account Control** gives you two windows: the normal one with small rights, and one for administrators. Only the second one may see who owns the processes of others.

- Open **PowerShell (Admin)** from the desktop, and answer Yes.
- There, `Get-Process` knows the parameter `-IncludeUserName`.

**Answer:** `system`

### 11. End the impostor by its number, not by its name

Now end the impostor. If you use the name, you also hit the real hosts, and Windows may stop. The number is unique.

```
Stop-Process -Id 5148
```

### 12. You want to end every `browser` process. Ask first what would happen

A browser has many processes. Before you end several at once, let PowerShell list them. `-WhatIf` changes nothing.

```
Stop-Process -Name browser -WhatIf
```
