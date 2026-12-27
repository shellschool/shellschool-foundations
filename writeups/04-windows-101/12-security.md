# Harden this laptop

The protection is off, updates are missing and the disk can be read by anybody. Make this laptop fit for the outside world.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/12-security) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Wake up the guard

### 1. Is the real-time protection of Defender switched on?

Before you trust a protection, ask it how it feels. `Get-MpComputerStatus` shows the state of Microsoft Defender. The window Windows Security shows the same with colours.

- In the administrator window: `Get-MpComputerStatus`. Or read the window that is already open.
- Look for the line RealTimeProtectionEnabled.

**Answer:** `no`

### 2. Switch it on

**Real-time protection** checks each file at the moment when it is opened or saved. The setting has a confusing name: *Disable* realtime monitoring. You want this to be false.

```
[psadmin] Set-MpPreference -DisableRealtimeMonitoring $false
```

### 3. Defender does not look into one folder. Which one?

A scanner that runs but looks away is worse than none, because you feel safe. **Exclusions** are the places where it does not look. Only administrators can see them.

- `Get-MpPreference` shows all settings. There is a line ExclusionPath.
- `(Get-MpPreference).ExclusionPath`

**Answer:** `C:\Users\Public`

### 4. Remove this exclusion

Nobody knows why this exclusion is there. If a program needed it, it would be for one folder of that program, not for a place where everybody can put files.

```
[psadmin] Remove-MpPreference -ExclusionPath C:\Users\Public
```

### 5. The virus patterns are 23 days old. Fetch new ones

Defender knows malware by patterns, and new ones come several times a day. With patterns from last month, it does not know the attacks of this week.

```
[psadmin] Update-MpSignature
```

### 6. Scan the computer. What is the threat called that Defender finds?

Now everything is ready: protection on, exclusion gone, patterns fresh. A scan looks at the files that came in while nobody was watching.

- `Start-MpScan`, then ask what was found.
- `Get-MpThreat` shows the name. The window Windows Security does it, too.

**Answer:** `trojan:win32/labcodec.a`

## Close the doors

### 7. Install the updates that are waiting

An update closes known holes. As soon as it is published, attackers study it to find out what was broken. From then on, the time runs against everybody who has not installed it.

- Press Install now, and answer Yes.

### 8. The old protocol SMB 1 is still on. Switch it off

**SMB 1** is a language for shared folders from the 1980s. It has no encryption, and a hole in it carried the worm WannaCry around the world in 2017. This laptop still speaks it.

```
[psadmin] Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force
```

### 9. This laptop travels a lot. Encrypt drive C:

A laptop is easily left on a train. Without encryption, anybody can take out the disk and read it, without any password. **BitLocker** encrypts all of it. Remember the recovery key: it must not stay on this laptop.

```
[psadmin] Enable-BitLocker -MountPoint C: -RecoveryPasswordProtector
```

## Scripts

### 10. Run `C:\Users\mary\Documents\hello.ps1` in the normal window. Which error comes?

A **script** is a text file with commands, ending with `.ps1`. By default, Windows PowerShell refuses to run any. Try it, and read the error.

- In the normal window, type the path of the script: `C:\Users\mary\Documents\hello.ps1`.
- Look at the last line of the red text, FullyQualifiedErrorId.

**Answer:** `unauthorizedaccess`

### 11. Allow your own scripts, for your account only: `RemoteSigned`

**RemoteSigned** is a good middle way: your own scripts run, downloaded ones need a signature. With the scope CurrentUser, it only changes something for you.

```
[powershell] Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 12. `tide-report.ps1` in Downloads is still blocked. Read it first, then unblock it and run it

This script came from the intranet, so it carries the mark of the web. RemoteSigned still stops it. Before you take the mark away, **read the script**. That is the whole point of the warning.

```
[powershell] Get-Content C:\Users\mary\Downloads\tide-report.ps1
[powershell] Unblock-File C:\Users\mary\Downloads\tide-report.ps1
[powershell] C:\Users\mary\Downloads\tide-report.ps1
```

### 13. Let the screen saver ask for the password: set `ScreenSaverIsSecure` to 1

Two minutes at the coffee machine are enough for somebody to use an open laptop. The screen saver starts after 15 minutes here, but it does not ask for a password.

```
[powershell] Set-ItemProperty 'HKCU:\Control Panel\Desktop' ScreenSaverIsSecure 1
```
