# Which policy wins?

## What you'll learn
- The order in which policies are applied
- What Enforced and Block Inheritance do
- How security filtering works, and the trap in it
- A checklist for policies that do not arrive

## Last one wins
Policies are applied in a fixed order. If two say something about the same setting, the **later one overwrites** the earlier one. Settings that do not contradict each other are added up.

| Step | Level | Remember |
|---|---|---|
| 1 | **L**ocal policy of the computer | |
| 2 | **S**ite | |
| 3 | **D**omain | |
| 4 | **OU**, from the outer to the inner one | |

People remember it as **LSDOU**. So the OU closest to the account wins.

```
harbourline.lab        Default Domain Policy
  Staff                Screen lock 600
    Finance            Screen lock 300   <- Paige gets this one
```
If several GPOs are linked to the same OU, the **link order** decides. They are applied from the bottom up, so **number 1 wins**.

The console shows the result for an OU on the tab **Group Policy Inheritance**. Precedence 1 at the top is the winner. In PowerShell:

```
(Get-GPInheritance -Target "OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab").InheritedGpoLinks
```

## Two exceptions
| | Where | Effect |
|---|---|---|
| **Block Inheritance** | On an OU | Policies from above do not come in |
| **Enforced** | On a link | This policy is applied last, and no OU below can overwrite or block it |

If both meet, **Enforced wins**. If two enforced policies contradict each other, the one from the higher level wins. That is the opposite of the normal order.

```
Set-GPLink "Staff Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Enforced Yes
Set-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -IsBlocked No
Set-GPLink "Winter Wallpaper" -Target "OU=Operations,..." -Order 1
```
Use both rarely. Each exception makes the next search for an error longer. In the console, a blocked OU has a mark with an exclamation sign.

## Security filtering
A GPO counts only for accounts that have two permissions on it: **Read** and **Apply group policy**. At the start, **Authenticated Users** has both, so it counts for everybody in the OU.

To limit a GPO to one group:

1. Tab **Scope**, Security Filtering: remove Authenticated Users, add the group.
2. Tab **Delegation**: give Authenticated Users, or Domain Computers, the permission **Read**.

Step 2 is the trap. Since a security update in 2016 (MS16-072), the **computer** fetches the user policies, with its own account. If it cannot read the GPO, nobody gets it, and it disappears without a word.

```
Get-GPPermission "USB Block" -All
Set-GPPermission "USB Block" -TargetName GG-Finance -TargetType Group -PermissionLevel GpoApply
```

## People or computers
| The GPO contains | Link it where |
|---|---|
| User settings | the user accounts are |
| Computer settings | the computer accounts are |

A GPO with only computer settings on an OU with only people shows up in `gpresult` as **Not Applied (Empty)** for the user.

The exception is **loopback processing**, a computer setting. With it, a computer applies the user settings of **its own** OU to everybody who signs in there. In the mode Replace instead of their own ones, in the mode Merge in addition. It is made for training rooms, terminals in the hall, and terminal servers.

## Why does it not arrive?
Work through this list, always beginning on the client:

| Question | How to check |
|---|---|
| Is the GPO in the list Applied? | `gpresult /r` |
| Is it filtered, and why? | The same output: see below |
| Does another policy win? | `gpresult /v`, or the tab Group Policy Inheritance |
| Is it linked, and is the link enabled? | Tab Scope |
| Is the account in the OU? | `whoami /fqdn`, and the first line of each half of gpresult |
| New group? | Sign out and in again. For computers: restart |
| Does the computer reach a domain controller? | `nltest /dsgetdc:harbourline.lab` |

| Reason in gpresult | Means |
|---|---|
| Not Applied (Empty) | The GPO has nothing for this half |
| Denied (Security) | Security filtering |
| Disabled (GPO) | This half of the GPO is switched off |
| Denied (WMI Filter) | A filter on a property of the computer says no |

If the GPO is not mentioned at all, it is not linked above this account.

## Walkthrough
1. Tab Group Policy Inheritance of Finance: Finance Strict
2. WS-14: `gpresult /v`, or the registry: 300
3. WS-14: `gpresult /r`: USB Block
4. `Get-GPPermission "USB Block" -All`: GG-Port
5. `Set-GPPermission "USB Block" -TargetName GG-Finance -TargetType Group -PermissionLevel GpoApply`
6. WS-14: `gpupdate /force`
7. `Set-GPLink "Staff Screen Lock" -Target "OU=Staff,..." -Enforced Yes`
8. WS-14: `gpupdate /force`
9. The mark at the OU Sales
10. `Get-GPInheritance` for Sales: Staff Screen Lock
11. Right-click Sales, Block Inheritance
12. OU Operations: Winter Wallpaper, Move link up
13. `New-GPLink "Updates at Night" -Target "OU=Workstations,..."`

## Further reading
- [Group Policy processing and precedence](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing)
- [MS16-072: the computer must be able to read the GPO](https://learn.microsoft.com/en-us/archive/blogs/askds/deploying-group-policy-security-update-ms16-072-kb3163622)
- [Loopback processing of Group Policy](https://learn.microsoft.com/en-us/troubleshoot/windows-server/group-policy/loopback-processing-of-group-policy)
