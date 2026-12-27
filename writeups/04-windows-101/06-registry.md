# The registry, memory of Windows

Walk through the database that holds every setting, change one safely, and read the traces that people and programs leave there.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/06-registry) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look around

### 1. The registry is a drive in PowerShell. Go to `HKCU:\Software` and list it

In PowerShell the registry is a drive, like C:. **HKCU** holds the settings of the person who is signed in. Keys are like folders, so the commands are the ones you know.

```
cd HKCU:\Software
Get-ChildItem
```

### 2. To whom is this Windows registered? Look for `RegisteredOwner`

**HKLM** holds the settings of the computer. Everybody may read most of it. The values of a key are its properties, and `Get-ItemProperty` shows them.

- The path has a space in "Windows NT", so it needs quotes.
- `Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'`

**Answer:** `harbourline it`

### 3. User Account Control is a value called `EnableLUA`. Of which type is it?

Every value has a type. Switches are usually numbers: 0 is off, 1 is on. The classic program `reg` shows the type in the middle column.

- `reg query` and the path. No colon after HKLM here.
- `reg query HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System`

**Answer:** `reg_dword`

## Change something

### 4. Windows hides the ending of file names. Switch that off: set `HideFileExt` to 0

A file called `invoice.pdf.exe` looks like `invoice.pdf` when Windows hides the endings. That trick has worked since the year 2000. So switch the hiding off. This key belongs to Mary, and she may change it.

```
Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced HideFileExt 0
```

### 5. Make a key `HKCU:\Software\Harbourline` with a value `Berth` that contains 4

Programs keep their settings in a key of their own, under Software. You make one in two steps: first the key, then the value in it.

```
New-Item HKCU:\Software\Harbourline
Set-ItemProperty HKCU:\Software\Harbourline Berth 4
```

### 6. Try to do the same in `HKLM:\SOFTWARE`, without administrator rights

HKLM is for the whole computer, so only administrators may change it. Try it in the normal window. This border is the reason why an attacker with a normal account goes for HKCU first.

```
New-Item HKLM:\SOFTWARE\Harbourline
```

## Read the traces

### 7. Which version of ShipSync is installed? The key `Uninstall` lists all programs

Every program that was installed properly leaves a key under **Uninstall**, with name, version and maker. That is how tools make a list of the software on a thousand computers.

- List the keys: `Get-ChildItem HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall`.
- Read the values of one: `Get-ItemProperty` and the path with `\ShipSync` at the end.

**Answer:** `2.3.0`

### 8. Which value in Mary's `Run` key starts a program from a hidden folder?

Programs in a **Run** key start when the person signs in. Two of them are here. The mail program lives in `C:\Program Files`, where it belongs. And the other one?

- `Get-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run`
- AppData is hidden, and every program may write there without asking.

**Answer:** `tidesync`

### 9. Remove this value, and only this one

Delete only the value, not the key. If you removed the key Run, the mail program would not start any more either.

```
Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run TideSync
```

### 10. Open the **Registry Editor**. What did Mary type last into the box Run (Windows+R)?

Windows remembers what people type after Windows+R. Every entry has a letter, and **MRUList** gives the order, the newest first. This helps to answer: what did the person do before it happened?

- In the Registry Editor, open the arrows step by step, or paste the path into the line at the top.
- MRUList is `cbda`. So the newest entry is the one with the letter c.

**Answer:** `\\files01\share`

### 11. May people use Remote Desktop on this computer? Read `fDenyTSConnections`

With **Remote Desktop**, somebody can work on this computer from another one. It is a favourite way in for attackers. The value is called "deny connections", so read it carefully: 1 means yes, deny them.

- Read the value: `Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server'`.
- fDenyTSConnections is 1. Deny? Yes.

**Answer:** `no`

## Safety net

### 12. Export your key `HKCU\Software\Harbourline` to a file called `harbourline.reg`

There is no undo in the registry. A **.reg file** is a backup of a key as plain text. Make one before every change that you are not sure about.

```
reg export HKCU\Software\Harbourline C:\Users\mary\harbourline.reg
```

### 13. Delete the key, then bring it back from the file

Only a backup that you have tested is a backup. So delete the key and bring it back.

```
Remove-Item HKCU:\Software\Harbourline
reg import C:\Users\mary\harbourline.reg
```
