# Organisational units and delegation

## What you'll learn
- What organizational units are for, and what they are not for
- How to build, move, protect and delete them
- How to delegate one task without giving away the domain
- Where dangerous delegations hide

## What an OU is for
An **organizational unit** (OU) is a folder in the directory. It has three jobs, and only the last two are important:

1. Order for the human eye.
2. **Group Policy** can be linked to it.
3. **Delegation**: somebody gets rights over the objects inside.

| | OU | Group |
|---|---|---|
| An object can be in | exactly one | many |
| Can have policies | yes | no |
| Can give access to a folder | **no** | yes |
| Has a SID | no | yes |

So Paige lies **in** the OU Finance, and she is a member **of** the group GG-Finance. Both are needed.

The built-in containers `Users` and `Computers` look like OUs, but no policy can be linked to them. Nothing of yours should stay there. New computers that join without a plan land in `Computers`. You can point them to a better place:

```
redircmp "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```

## Plan the tree
Do not copy the organisation chart. Ask instead: who looks after these objects, and which settings do they need? A tree that works in many companies:

```
Harbourline
    Admins             accounts for administration, very strict
    Groups
    Servers
    Service Accounts
    Staff              one OU per department, only if they need different policies
    Workstations
    Disabled
```
People and computers are separate, because their policies are different. Three or four levels are enough.

## Build, move, protect
```
New-ADOrganizationalUnit Legal -Path "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
Get-ADUser diana.frost | Move-ADObject -TargetPath "OU=Legal,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
Get-ADComputer WS-22 | Move-ADObject -TargetPath "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```
Every new OU is **protected from accidental deletion**. Without it, one wrong click on Delete takes away 200 accounts. An error that says "Access is denied", although you are an administrator, usually means this protection.

```
Set-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab" -ProtectedFromAccidentalDeletion $false
Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"
```
In the console the tick is on the tab **Object**. You see this tab only after **View**, **Advanced Features**.

If it has happened anyway, the **Active Directory Recycle Bin** brings objects back with all their groups. It must be switched on before the accident, and it cannot be switched off again.

## Delegation
The help desk resets passwords all day. Many companies put these people into Domain Admins, because it is easy. That is like giving the receptionist the key to the safe, so that she can sort the post.

**Delegation** gives one group one task in one OU. The wizard helps:

1. Right-click the OU, **Delegate Control...**
2. Add the **group**, never a single person.
3. Choose the tasks, for example "Reset user passwords and force password change at next logon".

The result is an entry in the permissions of the OU. It is inherited by all objects below. This is what "least privilege" looks like in a domain: exactly the right that the job needs, exactly where it is needed.

The people who do this work do not sign in on the domain controller. They use the same console on their own computer. Microsoft calls these tools **RSAT**, Remote Server Administration Tools.

## Protected accounts
Imagine the help desk could reset the password of Martin's administration account. Then they would be Domain Admins one minute later. Windows prevents this:

- Members of powerful groups are marked with `adminCount = 1`.
- Every 60 minutes, their permissions are overwritten with a strict template, the object **AdminSDHolder**, and inheritance is switched off.

So a delegation on an OU never reaches them. If somebody leaves such a group, the mark stays, and inheritance stays off. Then you must repair it by hand.

## Rights that are too wide
Delegations are hard to see, and they live for ever. Look at them from time to time:

- Console: View, **Advanced Features**, then Properties of the OU, tab **Security**.
- PowerShell: `(Get-Acl "AD:\OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab").Access`
- The classic way: `dsacls "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"`

| Entry | Means | Who has it can |
|---|---|---|
| `GenericAll`, Full control | Everything | Reset passwords, change members, link policies |
| `GenericWrite`, `WriteProperty` | Change attributes | Add members to a group, for example |
| `WriteDacl` | Change the permissions | Give himself everything |
| `WriteOwner` | Become owner | The same, in two steps |
| Reset Password | Set a new password | Become this user |

Attackers draw a map of all these entries and search for a path from a small account to a powerful one. You should know the map before they do.

## Walkthrough
1. Look below Staff: 5
2. `New-ADOrganizationalUnit Legal -Path "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
3. `Get-ADUser diana.frost | Move-ADObject -TargetPath "OU=Legal,OU=Staff,..."`
4. `Get-ADComputer -Filter * -SearchBase "CN=Computers,DC=harbourline,DC=lab"`: WS-22
5. `Get-ADComputer WS-22 | Move-ADObject -TargetPath "OU=Workstations,OU=Harbourline,..."`
6. `Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,..."`: Access is denied
7. `Set-ADOrganizationalUnit ... -ProtectedFromAccidentalDeletion $false`, then delete it
8. Right-click Staff, Delegate Control..., GG-HelpDesk, Reset user passwords
9. WS-12: `Set-ADAccountPassword lily.bright -Reset -NewPassword $p`
10. WS-12: the same with martin.adm: Access is denied
11. `Get-ADUser martin.adm -Properties adminCount`: 1
12. Security of Workstations: chloe.ward
13. Remove her entry

## Further reading
- [Delegating administration with OU objects](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/delegating-administration-by-using-ou-objects)
- [Protected accounts and groups, AdminSDHolder](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/appendix-c--protected-accounts-and-groups-in-active-directory)
- [dsacls](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc771151(v=ws.11))
