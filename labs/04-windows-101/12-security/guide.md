# Wake up the guard
## stat > Microsoft Defender
Before you trust a protection, ask it how it feels. `Get-MpComputerStatus` shows the state of Microsoft Defender. The window Windows Security shows the same with colours.
? In the administrator window: `Get-MpComputerStatus`. Or read the window that is already open.
? Look for the line RealTimeProtectionEnabled.
? It says False. So the answer is **no**: nobody is watching.
~ ans yes: Read the line RealTimeProtectionEnabled once more.
~ ans true: Read the line RealTimeProtectionEnabled once more.
## on > Microsoft Defender
**Real-time protection** checks each file at the moment when it is opened or saved. The setting has a confusing name: *Disable* realtime monitoring. You want this to be false.
? In Windows Security, it is a switch under "Virus and threat protection".
? With PowerShell: `Set-MpPreference -DisableRealtimeMonitoring $false`
! [psadmin] Set-MpPreference -DisableRealtimeMonitoring $false
~ cmd /disablerealtimemonitoring \$?true/i: True means: yes, disable it. You want `$false`.
~ cmd /disablerealtimemonitoring (false|0)\b/i: The value is `$false`, with a dollar sign.
## exc > Microsoft Defender
A scanner that runs but looks away is worse than none, because you feel safe. **Exclusions** are the places where it does not look. Only administrators can see them.
? `Get-MpPreference` shows all settings. There is a line ExclusionPath.
? `(Get-MpPreference).ExclusionPath`
? It is **C:\Users\Public**, the folder in which everybody may write.
~ ans c:\users: One folder deeper: `(Get-MpPreference).ExclusionPath`
~ if mp-pref && !ran(Get-MpComputerStatus): The normal window does not show exclusions. Use PowerShell (Admin).
## rex > Microsoft Defender
Nobody knows why this exclusion is there. If a program needed it, it would be for one folder of that program, not for a place where everybody can put files.
? `Add-MpPreference` adds, so what takes away?
? `Remove-MpPreference -ExclusionPath C:\Users\Public`
! [psadmin] Remove-MpPreference -ExclusionPath C:\Users\Public
~ cmd /set-mppreference -exclusionpath/i: That sets a new list. To take one away: `Remove-MpPreference -ExclusionPath C:\Users\Public`.
## sig > Microsoft Defender
Defender knows malware by patterns, and new ones come several times a day. With patterns from last month, it does not know the attacks of this week.
? The noun is `MpSignature`.
? `Update-MpSignature`
! [psadmin] Update-MpSignature
## scan > Microsoft Defender
Now everything is ready: protection on, exclusion gone, patterns fresh. A scan looks at the files that came in while nobody was watching.
? `Start-MpScan`, then ask what was found.
? `Get-MpThreat` shows the name. The window Windows Security does it, too.
? It is **Trojan:Win32/LabCodec.A**. The name has three parts: kind, system, family.
~ ans free-codec.exe: That is the file. What does Defender call it? `Get-MpThreat`
# Close the doors
## upd > Updates
An update closes known holes. As soon as it is published, attackers study it to find out what was broken. From then on, the time runs against everybody who has not installed it.
? Open Windows Security and choose Windows Update on the left.
? Press Install now, and answer Yes.
## smb > Old protocols
**SMB 1** is a language for shared folders from the 1980s. It has no encryption, and a hole in it carried the worm WannaCry around the world in 2017. This laptop still speaks it.
? `Get-SmbServerConfiguration` shows it, `Set-SmbServerConfiguration` changes it.
? `Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force`
! [psadmin] Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force
## bit > Encrypt the drive
A laptop is easily left on a train. Without encryption, anybody can take out the disk and read it, without any password. **BitLocker** encrypts all of it. Remember the recovery key: it must not stay on this laptop.
? In Windows Security it is under Drive encryption. With PowerShell it is `Enable-BitLocker`.
? `Enable-BitLocker -MountPoint C: -RecoveryPasswordProtector`
! [psadmin] Enable-BitLocker -MountPoint C: -RecoveryPasswordProtector
# Scripts
## pol > Execution policies
A **script** is a text file with commands, ending with `.ps1`. By default, Windows PowerShell refuses to run any. Try it, and read the error.
? In the normal window, type the path of the script: `C:\Users\mary\Documents\hello.ps1`.
? Look at the last line of the red text, FullyQualifiedErrorId.
? It is **UnauthorizedAccess**: running scripts is disabled on this system.
~ ans securityerror: That is the category, one line higher. Look at FullyQualifiedErrorId.
~ ans commandnotfoundexception: Then the path was wrong. Try `C:\Users\mary\Documents\hello.ps1`.
## rs > Execution policies
**RemoteSigned** is a good middle way: your own scripts run, downloaded ones need a signature. With the scope CurrentUser, it only changes something for you.
? The command is `Set-ExecutionPolicy`.
? `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`
! [powershell] Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
~ cmd /set-executionpolicy (unrestricted|bypass)/i: That allows everything, also from the internet. Choose `RemoteSigned`.
~ cmd /set-executionpolicy remotesigned\s*$/i: Without a scope, it changes the setting for the whole computer. Add `-Scope CurrentUser`.
## unb > Execution policies
This script came from the intranet, so it carries the mark of the web. RemoteSigned still stops it. Before you take the mark away, **read the script**. That is the whole point of the warning.
? Read it with `Get-Content`. Then `Unblock-File`. Then run it, with `.\` in front.
? In the normal window: `Get-Content Downloads\tide-report.ps1`, then `Unblock-File Downloads\tide-report.ps1`, then `.\Downloads\tide-report.ps1`.
! [powershell] Get-Content C:\Users\mary\Downloads\tide-report.ps1
! [powershell] Unblock-File C:\Users\mary\Downloads\tide-report.ps1
! [powershell] C:\Users\mary\Downloads\tide-report.ps1
~ if nostream(C:\Users\mary\Downloads\tide-report.ps1, Zone.Identifier) && !read(/C/Users/mary/Downloads/tide-report.ps1): You unblocked it without reading it! Have a look now: `Get-Content Downloads\tide-report.ps1`.
~ if read(/C/Users/mary/Downloads/tide-report.ps1) && stream(C:\Users\mary\Downloads\tide-report.ps1, Zone.Identifier): It only prints the tides. Now `Unblock-File Downloads\tide-report.ps1`, then run it.
## lock > A list for every laptop
Two minutes at the coffee machine are enough for somebody to use an open laptop. The screen saver starts after 15 minutes here, but it does not ask for a password.
? It is a registry value, so you know the command: `Set-ItemProperty`.
? The path has a space: `'HKCU:\Control Panel\Desktop'`.
? `Set-ItemProperty 'HKCU:\Control Panel\Desktop' ScreenSaverIsSecure 1`
! [powershell] Set-ItemProperty 'HKCU:\Control Panel\Desktop' ScreenSaverIsSecure 1
