# Services, the invisible workers

Repair a service that does not start, stop what nobody needs, and find the one that was installed for the wrong reasons.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/05-services) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two kinds of rights

### 1. Is the printer service `Spooler` running? Show it

A **service** works in the background, without a window. The **Print Spooler** collects everything that is sent to a printer. When printing does not work, this is the first place to look.

```
[powershell] Get-Service Spooler
```

### 2. Try to restart it in your normal window, and read the error

Everybody may look at services, but only administrators may change them. Mary is an administrator, and still her normal window is not allowed to. Windows gives the full rights only to a window that asked for them.

```
[powershell] Restart-Service Spooler
```

### 3. Restart it with administrator rights

Now the right way. **PowerShell (Admin)** asks for permission first. That question is called User Account Control. It stops programs from taking administrator rights in secret.

```
[psadmin] Restart-Service Spooler
```

## Repair

### 4. One service should start by itself, but does not run. Which one?

A service with the start type Automatic should be running. If it is stopped, something went wrong. Two conditions together find it.

- You need two properties: `StartType` and `Status`.
- `Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' }`

**Answer:** `gatecam`

### 5. Why does it not start? Which file is missing?

`Start-Service` only says that it did not work. The reason stands in the **System** log. The Service Control Manager writes event 7000 when a service fails to start.

- You can search the log for an event number: `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7000}`.
- Add `-MaxEvents 1 | Format-List` to read the whole message.

**Answer:** `gatecam.ini`

### 6. Somebody renamed that file. Repair it and start the service

Look into the folder. The settings are still there, but under another name. Perhaps somebody wanted to "clean up". `C:\Program Files` is protected, so you need the administrator window.

```
[psadmin] Rename-Item "C:\Program Files\Harbourline\GateCam\gatecam.old" gatecam.ini
[psadmin] Start-Service GateCam
```

### 7. Make sure that Windows restarts `GateCam` by itself when it crashes

Services crash. Windows can start them again by itself, but you have to say so. In the window Services, this is on the page Recovery.

```
[psadmin] sc.exe failure GateCam reset= 86400 actions= restart/60000
```

## Clean up

### 8. Which service depends on the Remote Procedure Call service `RpcSs`? Name the one that prints

Services need each other. Before you stop one, look at who depends on it. `RpcSs` is the extreme case: without it, nearly nothing works.

- `Get-Service` has a parameter for this: `-DependentServices`.
- `Get-Service RpcSs -DependentServices`. Which one has to do with printers?

**Answer:** `spooler`

### 9. Nobody needs `RemoteRegistry`, and `TideKiosk` is no longer used. Disable `TideKiosk`

Every running service is a door that could have a weakness. The kiosk in the lobby was removed last year, its helper was forgotten. **Disabled** means: nobody can start it any more, not even by hand.

```
[psadmin] Set-Service TideKiosk -StartupType Disabled
```

### 10. One running service pretends to belong to Windows. In which folder is its program?

Now look at the programs behind the services. Real Windows services run from `C:\Windows\System32`, and installed ones from `C:\Program Files`. Which one lives somewhere else?

- `Get-Service` does not show the path. `Get-CimInstance Win32_Service` does.
- `Get-CimInstance Win32_Service | Select-Object Name, PathName`. Read the paths, not the names.

**Answer:** `C:\ProgramData\WinUpd`

### 11. How many days ago was it installed? The System log knows, event 7045

Windows writes down each new service: **event 7045** in the System log, with the name, the program and the account. It is one of the most useful events for defenders.

- `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7045}` shows when it happened.
- Compare the date with today, 18 November 2026.

**Answer:** `2`

### 12. Stop this service and remove it

First stop it, then delete the entry. Windows PowerShell 5.1 has no command for deleting, so the classic program has to help. The file stays on the disk. In a real case, you would keep it as evidence.

```
[psadmin] Stop-Service WinUpdHelper
[psadmin] sc.exe delete WinUpdHelper
```
