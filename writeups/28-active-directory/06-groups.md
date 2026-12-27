# Groups, scopes and AGDLP

Rights are given to groups, never to people. Learn which kind of group is for what, give a new team access to one folder, and find somebody who is an administrator without looking like one.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/06-groups) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Which kind of group?

### 1. What is the **scope** of the group `GG-Finance`?

The names at Harbourline tell you the kind: GG stands for global, DL for domain local. But a name is only a promise. The property is the truth.

- `Get-ADGroup GG-Finance`
- Look at the line GroupScope.

**Answer:** `global`

### 2. `DL-Finance-Modify` may change the folder Finance. Who is its only direct member?

A good domain local group has only groups as members, not people. Then its name says what is allowed, and the members say who.

- `Get-ADGroupMember` and the name of the group.
- Only one member is listed, and its class is group.

**Answer:** `gg-finance`

### 3. How many **people** get rights through `DL-Shipping-Modify`, with all groups inside it?

The number that counts for security is not the number of direct members, but the number of people behind them.

- Add one option to `Get-ADGroupMember`, so that it opens all groups inside.
- `(Get-ADGroupMember DL-Shipping-Modify -Recursive).Count`

**Answer:** `10`

### 4. The group `Everyone at Harbourline` cannot be used for rights. What is its **GroupCategory**?

This group is only a list of addresses. Windows does not write it into the token, so a folder with this group in its permissions stays closed. In the console, look at the column Type.

- Its logon name is `all-staff`. In the console you find it in the OU Groups.
- `(Get-ADGroup all-staff).GroupCategory`

**Answer:** `distribution`

## A new team

### 5. Create a **global security** group `GG-Audit` in the OU `Groups`

First the role. "The auditors" is a group of people with the same job, so it is global. Next year other people will be in it, and nothing else has to change.

```
New-ADGroup GG-Audit -GroupScope Global -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
```

### 6. Make `sarah.hill` and `jason.cole` members of `GG-Audit`

Now the people. Several members are written with commas between them.

```
Add-ADGroupMember GG-Audit -Members sarah.hill, jason.cole
```

### 7. Now connect the role with the right: make `GG-Audit` a member of `DL-Finance-Read`

One line connects the role with the right. The folder on FILES01 knows only the group DL-Finance-Read, and you do not have to touch it.

```
Add-ADGroupMember DL-Finance-Read -Members GG-Audit
```

## It does not work!

### 8. Sarah is signed in on WS-12. Try there to open `\\files01\Finance`. What does Windows say about the path?

Sarah signed in this morning, before you made the group. Her token was written then, and nobody changes it afterwards. Users will call you now, and you will know the answer.

- Go to **Remote Desktop**. In the blue bar you see that Sarah is signed in.
- `dir \\files01\Finance`

**Answer:** `denied`

### 9. Sign Sarah out and in again on WS-12. Password `Tide-Table-2026!`

At the new sign-in, the domain writes a fresh list of groups. Later you can check it with `whoami /groups`.

- Sign in as `sarah.hill` with `Tide-Table-2026!`.

### 10. Now read `budget-2027.csv` in this share. How much money does Port get?

Four links of a chain: Sarah, the role, the right, the folder. She has never been written into the permissions of the server.

- `dir \\files01\Finance` shows the files now.
- `type \\files01\Finance\budget-2027.csv`

**Answer:** `109000`

## An administrator in disguise

### 11. Back on DC01. `Domain Admins` has a group as a member that does not belong there. Which one?

Check the powerful groups often. Direct members should be a few administration accounts, each with a name that you can explain.

- `Get-ADGroupMember "Domain Admins"`. The name has a space, so it needs quotes.
- One member has the class group.

**Answer:** `gg-projects`

### 12. How many accounts are Domain Admins in reality, with nested groups?

Administrator and martin.adm are expected. The others are two people from Sales and Port who worked on a project last year. They can open every file and every computer of the company, and probably do not know it.

- The same command as in the third task.
- `Get-ADGroupMember "Domain Admins" -Recursive`

**Answer:** `4`

### 13. Take this group out of `Domain Admins`

Remove the group from Domain Admins, but do not delete it. Perhaps the project still uses it for something harmless. Then ask who added it. The event 4728 would have told you on the same day.

```
Remove-ADGroupMember "Domain Admins" -Members GG-Projects
```
