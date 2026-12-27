# Findings, causes and the certificate

A finding is a gift, if you look for its cause. Grade six of them, take opinions out of a report, ask "why" until it stops being about a person, and check on a Windows computer whether the repair is real. Then the certification body comes to visit.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/13-findings-and-certificate) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Six findings

### 1. Open **Findings of the internal audit**. Give each of the six a grade

Lily sees six disasters, Martin sees six trifles. Bring order into it. Three questions: is a rule broken at all? Is it a single slip, or does the thing not work? And how many of how many? The grade decides who has to run, and who can walk.

- Management review and former colleagues: `Major nonconformity`.
- Column: `Opportunity for improvement`.
- The three others: `Minor nonconformity`.

### 2. Lily has written the first draft of a finding. Sort its seven sentences in the **Reader** with four pens

Lily was angry when she wrote it. Four of her sentences are good, three will only start a quarrel. Take the pens, and find the skeleton: the rule, the facts, the meaning. What remains is something that Martin can accept, even if he does not like it.

- `The rule`: 1.
- `The fact`: 3 and 4.
- `What it means`: 6.
- `Take it out`: 2, 5 and 7.
- Then `Check my marks`.

## Ask why

### 3. Now the causes. In **Corrective Actions**, work through NC-1

Everybody knows the answer already: "Martin has forgotten it." It is comfortable, and it changes nothing. Follow the chain further. Each answer opens the next question, until you reach something that can be changed without changing a person.

- `Lock Rose's account`, `Because nobody told Martin`, `Because the list for the last day`, `Lily's checklist opens a ticket`, `After three months, we compare`.

### 4. And NC-2, the backups that nobody missed

Here it is even more tempting: "somebody should have read the report". But a report that says "ok" on 88 of 92 days teaches everybody not to read it. A good action does not ask people to be better than people are. It makes the failure loud.

- `Check that all backups`, `Nobody had read the report`, `Because the backup only writes a file`, `The program sends an alarm`, `We pull the plug`.

## Trust, but look

### 5. Martin says that Mary's computer is repaired: `C:\Audit\claims.txt`. Check claim C-1 in PowerShell with `net accounts`. What is the **lockout threshold** really?

Martin has written "done" behind three claims. He is honest, and he believes it. But a group policy, a restart or a typing mistake can undo a setting. You sit at the computer itself, so ask it. One of the lines in the answer is about how many wrong passwords are allowed.

- Open PowerShell, and type `net accounts`.
- Look for the line `Lockout threshold`.

**Answer:** `never`

### 6. Set it: 10 attempts, 30 minutes. Then write the output of `net accounts` into a file below `C:\Evidence`, and hand it in for C-1

Now make it true, and then prove it. Changing the setting needs the rights of an administrator, reading does not. After the change, write the output into a file, look at it, and hand it in. In this order: a file from before the change would come back.

- Then open the `Evidence Room`, choose `C-1`, choose the file, and press `Hand in`.

### 7. Claim C-2: who is a member of the local group `Administrators`, but should not be?

A local administrator can install everything, switch off the protection, and read the files of all others on this computer. Only two names should be in the group. Let Windows print the members, and compare them with the claim.

- The command is `Get-LocalGroupMember`, and it needs the name of the group.
- `Get-LocalGroupMember Administrators`

**Answer:** `owen`

### 8. Remove him from the group, and hand in the list of the members for C-2

Owen needed to install a printer once. That was in spring. Take him out of the group: his normal account stays, and he can work as before. Then make the list again, because evidence shows the state after the repair, not before it.

- `Get-LocalGroupMember Administrators > C:\Evidence\admins.txt`, then hand it in for `C-2`.

### 9. Claim C-3: hand in the BitLocker status of drive `C:`

Two of three claims were wrong. The third one deserves the same look, no more and no less. If this laptop is left in a train, the encryption decides between "a pity about the laptop" and "a report to the authority". Ask for the status of the drive.

- Look for `Protection Status: Protection On` in the file, then hand it in for `C-3`.

## The visit

### 10. The certification body comes more than once. In **Which visit?**, name the four visits

You do not get a certificate in one day, and you do not keep it by hanging it on the wall. There are four kinds of visits, and each has its own question. Read what Ellen does in each of the four, and give the visit its name.

- In this order: `Stage 1`, `Stage 2`, `Surveillance audit`, `Recertification`.

### 11. For a major nonconformity, Beacon Certification gives **90 days**, counted from today, 18 November 2026. Until which day must the repair be proved?

A major nonconformity has a clock, too. If the repair is not proved in time, the certificate is refused, and a part of the audit begins again. Put the date into the calendar now, and plan backwards: the check of effectiveness needs some weeks as well.

- PowerShell can calculate with dates: `(Get-Date).AddDays(90)`
- If you want to be sure about the first day: `(Get-Date '2026-11-18').AddDays(90)`

**Answer:** `2027-02-16`

### 12. It is January. Ellen Ward is in the yard. Open **Ellen Ward asks questions**

Ellen is friendly, and she sees everything. The people around her are more nervous than necessary. Your job today is not to talk. It is to let others show what they do, to get what she needs, and to stay honest when something is not perfect.

- `You say nothing`, `"I do not know.
- Martin does`, `Look at it together`.
