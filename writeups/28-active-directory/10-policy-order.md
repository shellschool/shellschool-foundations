# Which policy wins?

Several policies say different things about the same setting. Learn the order, the exceptions, and how to find out in one minute why a policy does not arrive.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/10-policy-order) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Five minutes or ten?

### 1. Look at the OU `Finance`: which policy has **precedence 1** there?

The console has already worked out the order for you. The list shows everything that reaches this OU, the winner at the top.

- Click the OU Finance, then the tab **Group Policy Inheritance**.
- In PowerShell: `Get-GPInheritance -Target "OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`

**Answer:** `finance strict`

### 2. On WS-14, as Paige: after how many seconds does her screen lock?

Staff says 600, Finance says 300. Paige lies in Finance, which is closer to her. So 300 is written last.

- In the Remote Desktop window, ask the registry of Paige.
- `Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"`

**Answer:** `300`

## The missing rule

### 3. `gpresult /r` lists policies that were filtered out. Which one was **Denied (Security)**?

Always begin on the computer of the person who complains. The output tells you not only what was applied, but also what was refused, and why.

- On WS-14: `gpresult /r`
- Read the part "were not applied because they were filtered out".

**Answer:** `usb block`

### 4. Which group may **apply** this policy?

Denied (Security) means: this account does not have the permission to apply the policy. So look at the list of those who have it.

- In the console: click USB Block, tab **Scope**, Security Filtering.
- In PowerShell: `Get-GPPermission "USB Block" -All`. Look for GpoApply.

**Answer:** `gg-port`

### 5. Let the group `GG-Finance` apply it, too

The rule was made for the port and forgotten for everybody else. Finance with its payment data needs it even more.

```
Set-GPPermission "USB Block" -TargetName GG-Finance -TargetType Group -PermissionLevel GpoApply
```

### 6. Fetch the policies on WS-14. The rule about USB sticks must arrive at Paige

Paige has been in the group GG-Finance for years, so a refresh is enough. If the group were new, she would have to sign in again.

```
[ws12] gpupdate /force
```

## No exceptions

### 7. Mary decides: ten minutes for everybody, no exceptions. **Enforce** the link of `Staff Screen Lock` at the OU `Staff`

A normal link is a suggestion that a department can overwrite. An enforced link is an order. You set it at the link, not at the GPO itself.

```
Set-GPLink "Staff Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Enforced Yes
```

### 8. Fetch again on WS-14: Paige now has 600 seconds

Finance Strict still exists and still says 300. But the enforced policy is applied after it. The other settings of Finance Strict keep working.

```
[ws12] gpupdate /force
```

### 9. One OU below `Staff` **blocks inheritance**. Which one?

An OU with this switch is like a door with the sign: no advertising. The console marks it with (!).

- Look at the tree in the console, below Staff.
- Or ask each OU for GpoInheritanceBlocked with `Get-GPInheritance`.

**Answer:** `sales`

### 10. Which policy reaches this OU in spite of the block?

Because of the block, Sales has not received the rule about USB sticks or the night updates. One policy still comes through since your last change.

- Click Sales, tab **Group Policy Inheritance**.
- Only one line is left. It says Enforced.

**Answer:** `staff screen lock`

### 11. Nobody remembers why Sales is special. Switch the block off

Such blocks are often made for one afternoon of testing. After that, every new rule of the company silently misses this department.

```
Set-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -IsBlocked No
```

## Order and place

### 12. Two wallpapers are linked to `Operations`. Change the link order so that `Winter Wallpaper` wins

Both are linked to the same OU, so the level is no help. The list is applied from the bottom to the top, and number 1 has the last word.

```
Set-GPLink "Winter Wallpaper" -Target "OU=Operations,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Order 1
```

### 13. `Updates at Night` has only computer settings, but it is linked to people. Link it to the OU where the workstations are

There are only user accounts below Staff. A computer setting finds nobody there who could use it. gpresult called it Empty for Paige.

```
New-GPLink "Updates at Night" -Target "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```
