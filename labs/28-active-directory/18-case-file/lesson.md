# Case file: the night of the 17th

## What you'll learn
- How to work through an incident in a domain
- How to follow a chain of events backwards
- In which order to react
- What belongs into the report

This lab uses everything from this module. There is little new here. Take your time, and write down what you find.

## The situation
It is Wednesday, 18 November 2026, shortly after nine. Jason has compared the list of Domain Admins with that of yesterday. There is one account more. Nobody in the team has created it.

You know two things about the network: WS-18 is the PC in the sales office. The service account `svc-sql` belongs to the database on SQL01, and only there.

## Work backwards
Begin with the thing that you have, and ask for each step: who did this, from where, and how did he get the right to do it?

| Question | Where |
|---|---|
| Which account is new? | `whenCreated`, `Get-ADGroupMember -Recursive` |
| Who made it? | Event 4720, Subject |
| Who put it into the group? | Event 4728 |
| From where did this person sign in? | Event 4768, Client Address |
| How did he get this account? | Events 4769 and 4771 before that |
| What else did he do? | New GPOs, permissions, event 4662 |

Some useful lines:

```
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720,4728} | Format-List
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match 'svc-sql' | Format-List
Get-GPO -All | Sort-Object CreationTime -Descending | Select-Object DisplayName, CreationTime
dsacls "DC=harbourline,DC=lab"
```
Make a time line, with one row per event. It is the backbone of the report.

## Typical backdoors in a domain
An attacker who has reached the top prepares his return. Look for:

- new accounts, and old ones that were enabled again
- members of powerful groups, also nested ones
- rights at the domain object, at OUs and at AdminSDHolder
- new or changed GPOs
- new service principal names, and delegation settings
- trusts and certificates
- a stolen key of `krbtgt`: a golden ticket leaves nothing in the directory

## React in the right order
1. **Understand** how far he came, as fast as you can. Save the logs on another system.
2. **Contain.** Cut off his computer and his accounts, all at nearly the same time. Take the PC off the network, but do not switch it off: its memory is evidence.
3. **Remove** every backdoor.
4. **New keys.** Passwords of all accounts that he had. If he copied the whole directory, that means everybody, and `krbtgt` twice.
5. **Watch.** He will try again.
6. **Report and learn.**

Do not work from a computer that he may control. And talk by telephone, not by mail: perhaps he reads it.

Disabling a computer account stops new sign-ins with it. Tickets that already exist continue until they end. That is why you also pull the network cable.

## The new key of krbtgt
```
Set-ADAccountPassword krbtgt -Reset -NewPassword $p
```
Whatever you type, the domain controller replaces it with a random one. The domain accepts tickets of the **last two** keys. So after the first change the stolen key still works. Wait at least 10 hours, the life of a ticket, and change it a second time.

## The report
People read it who were not there. Short sentences, times, facts, no blame:

1. What happened, in three sentences
2. The time line
3. What was reached, and what was not
4. What we did
5. What we change, so that it does not happen again

If personal data was reached, the law may ask you to inform an authority quickly. Under the GDPR it is 72 hours.

## Walkthrough
1. `Get-ADGroupMember "Domain Admins" -Recursive`: support.desk
2. `Get-ADPrincipalGroupMembership support.desk`: GG-ServerAdmins
3. Event 4720: svc-sql
4. Event 4768 for svc-sql: 10.20.4.118, `nslookup`: WS-18
5. Event 4769 with 0x17: ben.foster
6. Events 4771: 11
7. `Get-GPO -All | Sort-Object CreationTime`: Windows Update Helper
8. Its settings: PowerShell Script Block Logging
9. `Disable-ADAccount support.desk`, `svc-sql`, `WS-18$`
10. `Remove-ADGroupMember "Domain Admins" -Members GG-ServerAdmins`
11. `Remove-GPO "Windows Update Helper"`
12. Event 4662 is a DCSync: `dsacls "DC=harbourline,DC=lab" /R support.desk`
13. New passwords for ben.foster and krbtgt
14. The report

## Further reading
- [NIST SP 800-61 Rev. 3, incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Resetting the krbtgt password](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password)
- [Detecting and mitigating Active Directory compromises, ASD and partners](https://www.cyber.gov.au/business-government/detecting-responding-to-threats/detecting-and-mitigating-active-directory-compromises)
