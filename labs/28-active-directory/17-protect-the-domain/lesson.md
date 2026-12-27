# Protect the domain

## What you'll learn
- Why administrators need several accounts, and what tiers are
- How Protected Users and fine-grained password policies work
- What Windows LAPS does, and how to switch it on
- What to log, and how to be ready for the worst day

## What you defend against
Most attacks do not break Active Directory. They **collect** passwords, hashes and tickets that somebody has left somewhere. When you sign in at a computer, traces of your account stay in its memory. Whoever is administrator there can take them.

So the question is: **who signs in where?**

## Tiers
Sort everything by its power:

| Tier | Contains | Who works there |
|---|---|---|
| **0** | Domain controllers, Entra Connect, the certificate authority, backups of them, Domain Admins | Two or three people |
| **1** | Servers and applications | Server administrators |
| **2** | Workstations, telephones, users | Help desk |

**The rule: an account never signs in on a lower tier.** A Domain Admin account does not touch a laptop, not even for two minutes, not even to help the boss.

Martin therefore has several accounts:

| Account | For |
|---|---|
| `martin.olson` | Mail, web, documents. No rights at all |
| `martin.adm` | Only the domain controllers |

He works on tier 0 from a special, clean computer, a **privileged access workstation** (PAW).

You enforce the rule with a policy for workstations and servers: **Deny log on locally**, **Deny log on through Remote Desktop Services**, and also as a service and as a batch job, for Domain Admins. Do **not** link such a policy to the domain controllers. Otherwise you lock yourself out.

## Few and strong
- Domain Admins has two or three members, plus the built-in Administrator. Its password lies in the safe.
- **Enterprise Admins** and **Schema Admins** are empty until you need them.
- For everything else, delegate, as in lab 7.

**Protected Users** is a group with built-in effects. For its members:

| | |
|---|---|
| NTLM | is not possible any more |
| Kerberos | only with AES, no RC4 |
| Delegation | is not possible |
| TGT | lives 4 hours instead of 10 |
| Remembered password on the computer | none. So no sign-in without a domain controller |

Add your administration accounts, one after the other, and test. Never add accounts of services or computers.

**Unconstrained delegation** lets a server act in the name of everybody who connects to it. It is needed almost never today. Only domain controllers have it by nature:

```
Get-ADComputer -Filter 'TrustedForDelegation -eq $true'
Set-ADComputer FILES01 -TrustedForDelegation $false
```

## Different password rules
The rules in the Default Domain Policy count for all. For administrators you want more. A **fine-grained password policy** (PSO) counts for one group:

```
New-ADFineGrainedPasswordPolicy PSO-Admins -Precedence 10 -MinPasswordLength 16 -LockoutThreshold 10
Add-ADFineGrainedPasswordPolicySubject PSO-Admins -Subjects "Domain Admins"
Get-ADUserResultantPasswordPolicy martin.adm
```
If several reach one person, the one with the **smallest** precedence number wins. It works for users and for **global** groups, not for OUs.

## Windows LAPS
Every computer has a local administrator. If it was installed from the same image everywhere, the password is the same everywhere. One hacked laptop then opens all others. This is the classic way from tier 2 to everything.

**LAPS** (Local Administrator Password Solution) gives each computer its own random password, changes it by itself, and stores it in the computer object in Active Directory, encrypted. Only the people whom you allow can read it. It has been a part of Windows since April 2023. (The old separate program is called legacy LAPS.)

| Step | Command |
|---|---|
| 1. Extend the schema, once | `Update-LapsADSchema` (already done here) |
| 2. Allow the computers to write their own password | `Set-LapsADComputerSelfPermission -Identity Workstations` |
| 3. Allow the help desk to read it, if you like | `Set-LapsADReadPasswordPermission -Identity Workstations -AllowedPrincipals GG-HelpDesk` |
| 4. The policy | Administrative Templates, System, LAPS: **Configure password backup directory**: Active Directory |
| 5. Read one | `Get-LapsADPassword WS-12 -AsPlainText` |

In the console the password is on the tab **LAPS** of the computer. After use, let the computer choose a new one: `Reset-LapsPassword`.

## A log that sees
Without the right settings, the log is silent about the most important things. In the **Default Domain Controllers Policy**, under Advanced Audit Policy Configuration:

| Audit | Shows |
|---|---|
| Kerberos Authentication Service | 4768, 4771 |
| Kerberos Service Ticket Operations | 4769 |
| Security Group Management | 4728, 4732, 4756 |
| User Account Management | 4720, 4724, 4738, 4740 |
| **Directory Service Changes** | 5136, 5137, 5141: which attribute was changed by whom, also of policies |

Send the events to a second system at once. And choose five alarms that really wake somebody up, for example: a new member of Domain Admins, a new GPO, the log was cleared.

## Ready for the worst day
- **Backup** of at least two domain controllers, one copy offline. Practise the restore of the whole forest on paper and in a lab.
- **krbtgt**: change its password twice a year, each time in two steps with at least 10 hours between them. After a break-in into the domain, always.
- Updates for domain controllers within days.
- No internet access from domain controllers.

You cannot do everything in one week. A good order: few administrators, separate accounts, LAPS, tier rule, auditing, service accounts.

## Walkthrough
1. `Remove-ADGroupMember "Domain Admins" -Members mary.oakley`
2. `Add-ADGroupMember "Protected Users" -Members martin.adm`
3. `Get-ADComputer -Filter 'TrustedForDelegation -eq $true'`: FILES01
4. `Set-ADComputer FILES01 -TrustedForDelegation $false`
5. `New-ADFineGrainedPasswordPolicy PSO-Admins ...`, `Add-ADFineGrainedPasswordPolicySubject ...`
6. GPO Tier Rule at Workstations: Deny log on locally: Domain Admins
7. WS-12: sign in as martin.adm: refused
8. `Set-LapsADComputerSelfPermission -Identity Workstations`
9. Edit Workstation Baseline: Configure password backup directory, Active Directory
10. `Invoke-GPUpdate -Computer WS-12`
11. `Get-LapsADPassword WS-12 -AsPlainText`
12. Default Domain Controllers Policy: Audit Directory Service Changes
13. `Get-ADUser krbtgt -Properties PasswordLastSet`: 95 days

## Further reading
- [Enterprise access model, Microsoft](https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-access-model)
- [Windows LAPS overview](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview)
- [Protected Users security group](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/protected-users-security-group)
- [Best practices for securing Active Directory](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory)
