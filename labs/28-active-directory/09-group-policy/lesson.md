# Group Policy

## What you'll learn
- What a Group Policy object is, and where it lives
- How to create, edit and link one
- How to set the rules for passwords and lockout
- How to fetch and check policies on a client

## One rule for all
With **Group Policy** you write a setting once, and Windows carries it to hundreds of computers and keeps it there. If a user changes it, the policy sets it back.

A **Group Policy object** (GPO) is a collection of such settings with a name. It has two halves:

| Half | Counts for | Is applied |
|---|---|---|
| **Computer Configuration** | The computer, whoever sits there | At the start |
| **User Configuration** | The person, wherever she sits | At the sign-in |

A GPO does nothing until it is **linked**. You link it to the domain, to an OU, or to a site. It then counts for all accounts inside:

- Computer settings count for the **computer accounts** in this OU.
- User settings count for the **user accounts** in this OU.

This is the most frequent mistake: a GPO with user settings, linked to an OU that contains only computers, does nothing.

## Two consoles
**Group Policy Management** (`gpmc.msc`) shows the objects and their links. Right-click an OU:

- **Create a GPO in this domain, and Link it here...**
- **Link an Existing GPO...**

Right-click a GPO and choose **Edit...**: the **Group Policy Management Editor** opens with the settings.

| Branch | Contains |
|---|---|
| Policies, Windows Settings, Security Settings | Passwords, rights, audit, messages before the sign-in |
| Policies, Administrative Templates | Thousands of settings of Windows and programs. Each one is **Not Configured**, **Enabled** or **Disabled** |
| Preferences | Drives, printers, shortcuts. The user may change them, and they can be aimed at one group |

Read the names twice. "Prohibit access to Control Panel: Disabled" means that access is allowed.

The editor in this lab contains about 60 of the real settings, in the real places. Use the field **Find a setting** if you do not see one.

With PowerShell you can create and link, and write registry settings:

```
New-GPO "Screen Lock"
New-GPLink "Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
$k = "HKCU\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaveTimeOut -Type String -Value 600
```

## Rules for passwords
The rules for the accounts of the domain stand in the **Default Domain Policy**, under Computer Configuration, Policies, Windows Settings, Security Settings, **Account Policies**. They count only in a GPO that is linked to the **domain itself**.

| Setting | At the start | A good value |
|---|---|---|
| Minimum password length | 7 | 12 or more. NIST asks for 15 if the password is the only factor |
| Password must meet complexity requirements | Enabled | Length helps more |
| Maximum password age | 42 days | Long, or no limit at all. Change a password when there is a reason |
| Enforce password history | 24 | 24 |
| Account lockout threshold | 0, never | About 10 |
| Account lockout duration | | 15 minutes |
| Reset account lockout counter after | | 15 minutes |

```
Get-ADDefaultDomainPasswordPolicy
Set-ADDefaultDomainPasswordPolicy harbourline.lab -MinPasswordLength 12
Set-ADDefaultDomainPasswordPolicy harbourline.lab -LockoutThreshold 10 -LockoutDuration 00:15:00 -LockoutObservationWindow 00:15:00
```
A new minimum length counts for new passwords. The old ones stay until they are changed.

Leave everything else out of the two default policies. For all other rules make your own GPOs with clear names. Then you can switch one off without losing the rest.

## How it arrives
Computers and users ask by themselves:

- computer settings at the start, user settings at the sign-in,
- then every **90 minutes**, plus a random time of up to 30 minutes,
- domain controllers every 5 minutes.

Some settings, for example drives, work only at the sign-in. If you do not want to wait:

```
gpupdate /force                 # on the computer itself
Invoke-GPUpdate -Computer WS-12 # from far away
```

## Did it arrive?
```
gpresult /r
```
This is the most useful command of the whole subject. It lists for the computer and for the user:

- **Applied Group Policy Objects**
- the GPOs that were **not** applied, with the reason
- the security groups

As an ordinary user you see only the user half. For the computer half you need an administrator window. `gpresult /h report.html` writes a page with all settings.

Behind most settings there is a value in the registry. Policies write into keys called `Policies`, which ordinary users cannot change:

```
Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
```

## Where a GPO lives
One half is an object in the directory, the other half is a folder in `SYSVOL\harbourline.lab\Policies`, with the GUID of the GPO as its name. All members can read this folder. In old times, passwords could be stored in some preferences there. Never do that: Microsoft published the key that decrypts them.

## Walkthrough
1. `(Get-GPO -All).Count`: 3
2. `(Get-ADDefaultDomainPasswordPolicy).MinPasswordLength`: 7
3. `Set-ADDefaultDomainPasswordPolicy harbourline.lab -MinPasswordLength 12`
4. `Set-ADDefaultDomainPasswordPolicy harbourline.lab -LockoutThreshold 10 -LockoutDuration 00:15:00 -LockoutObservationWindow 00:15:00`
5. `New-GPO "Screen Lock"`
6. Edit: Enable screen saver, Screen saver timeout 600, Password protect the screen saver
7. `New-GPLink "Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
8. WS-12: `gpupdate /force`
9. WS-12: `gpresult /r`: Screen Lock
10. WS-12: the registry says 600
11. New GPO Drive Shipping, linked to Operations: Preferences, Windows Settings, Drive Maps
12. Sign out, sign in as lily.bright
13. Edit Workstation Baseline: Interactive logon: Message title

## Further reading
- [Group Policy overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview)
- [gpresult](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult)
- [NIST SP 800-63B, passwords](https://pages.nist.gov/800-63-4/sp800-63b.html)
