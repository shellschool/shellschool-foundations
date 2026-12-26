# Harden this laptop

## What you'll learn
- How to check and repair the virus protection
- Why updates, encryption and old protocols matter
- What an execution policy is good for, and what not
- A short list for every Windows computer

## Microsoft Defender
Every Windows comes with a virus scanner. It is good, as long as it runs and nobody has told it to look away.

```
Get-MpComputerStatus
```

| Line | Should be |
|---|---|
| `RealTimeProtectionEnabled` | True. Checks each file when it is opened |
| `AntivirusSignatureAge` | 0 or 1 days |
| `IsTamperProtected` | True. Other programs cannot switch it off |
| `QuickScanAge` | A few days |

| Command | Does |
|---|---|
| `Set-MpPreference -DisableRealtimeMonitoring $false` | Switches the protection on. A double negative: *disable* is *false* |
| `Update-MpSignature` | Fetches new patterns |
| `Start-MpScan -ScanType QuickScan` | Scans the usual places. `FullScan` looks everywhere |
| `Get-MpThreat` | Shows what was found |
| `Get-MpPreference` | All settings, with the exclusions |

**Exclusions** are places where Defender does not look. Some programs need them. Attackers add their own folder, because it is quieter than switching the scanner off:
```
(Get-MpPreference).ExclusionPath
Remove-MpPreference -ExclusionPath C:\Users\Public
```

What Defender finds goes into **quarantine**: a locked box, from which it cannot run.

## Updates
Most attacks use weaknesses for which an update already exists. Windows gets its large update on the second Tuesday of each month, **Patch Tuesday**. Each update has a number that starts with KB.

`Get-HotFix` lists the installed ones. A computer that has not restarted for weeks has probably not finished installing.

## Encrypt the drive
**BitLocker** encrypts the whole drive. The key is kept in a small chip, the **TPM**, which gives it out only if the computer starts normally. If somebody takes the disk out, they see only noise.

```
Get-BitLockerVolume
Enable-BitLocker -MountPoint C: -RecoveryPasswordProtector
```
The **recovery key** has 48 digits. You need it when the hardware changes or the TPM becomes suspicious. Keep it somewhere else, never on the laptop. Companies store it in their directory automatically.

Encryption does not help against malware: while Windows runs, the drive is open.

## Old protocols
**SMB 1** is the version of file sharing from the 1980s. In 2017, the worm WannaCry used a hole in it to spread around the world. Nothing modern needs it.
```
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol
Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force
```

## Execution policies
By default, Windows PowerShell does not run script files at all. The **execution policy** decides:

| Policy | Allows |
|---|---|
| Restricted | No scripts. The default on Windows clients |
| AllSigned | Only scripts with a signature |
| **RemoteSigned** | Your own scripts. Downloaded ones only with a signature |
| Unrestricted | Everything, with a question for downloads |
| Bypass | Everything, no questions |

```
Get-ExecutionPolicy -List
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```
The scope CurrentUser needs no administrator rights.

It is a **seat belt, not a lock**. Anybody can start `powershell -ExecutionPolicy Bypass -File x.ps1`. It protects you from starting something by accident.

RemoteSigned looks at the mark in the stream `Zone.Identifier`. So a downloaded script needs one more step: **read it**, and if you trust it, use `Unblock-File`.

To run a script in the current folder, write `.\` in front: `.\hello.ps1`. PowerShell does not search the current folder by itself, so that nobody can slip you a false `notepad.ps1`.

## A list for every laptop
| Step | Done with |
|---|---|
| Updates installed, restarted | Windows Update |
| Defender on, no strange exclusions | `Get-MpComputerStatus`, `Get-MpPreference` |
| Firewall on for all profiles | `Get-NetFirewallProfile` |
| Drive encrypted, key kept elsewhere | `Get-BitLockerVolume` |
| Daily work without administrator rights | `Get-LocalGroupMember Administrators` |
| Screen locks by itself | Settings, or the registry |
| No SMB 1, no Telnet, no Remote Desktop if nobody needs it | see above |
| Logs for programs and PowerShell | the lab about event logs |
| A backup that was tested | the module Linux administration, lab 12 |

For companies, Microsoft and the Center for Internet Security publish long lists of recommended settings, called **baselines** and **benchmarks**.

## Walkthrough
1. `(Get-MpComputerStatus).RealTimeProtectionEnabled`: False, so no
2. `Set-MpPreference -DisableRealtimeMonitoring $false`
3. `(Get-MpPreference).ExclusionPath`: C:\Users\Public
4. `Remove-MpPreference -ExclusionPath C:\Users\Public`
5. `Update-MpSignature`
6. `Start-MpScan`, `Get-MpThreat`: Trojan:Win32/LabCodec.A
7. Windows Security, Windows Update, Install now
8. `Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force`
9. `Enable-BitLocker -MountPoint C: -RecoveryPasswordProtector`
10. Normal window: `Documents\hello.ps1`: UnauthorizedAccess
11. `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`
12. `Get-Content Downloads\tide-report.ps1`, `Unblock-File Downloads\tide-report.ps1`, `.\Downloads\tide-report.ps1`
13. `Set-ItemProperty 'HKCU:\Control Panel\Desktop' ScreenSaverIsSecure 1`

## Further reading
- [About execution policies](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies)
- [BitLocker overview](https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/)
- [Windows security baselines](https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines)
