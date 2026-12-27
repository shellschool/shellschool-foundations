# Findings, causes and the certificate

## What you'll learn
- To grade a finding, and to write it so that nobody can argue with it
- Correction, cause, corrective action, effectiveness
- To check a repair on a Windows computer
- What happens when the certification body comes

This describes the usual practice for ISO/IEC 27001, as of December 2026, in our own words. It is no legal advice.

## How serious is it?
A **nonconformity** means: a requirement is not met. The requirement can come from the standard, from the law, from a contract, or from your own rules.

| Grade | Meaning | Consequence |
|---|---|---|
| **Major nonconformity** | A whole requirement is missing, or a control does not work at all | No certificate until it is repaired **and** checked |
| **Minor nonconformity** | A single slip in a system that works | A plan is enough, checked next time |
| **Opportunity for improvement** | No rule is broken. An idea | You may take it or leave it |

Many small slips at the same place can become a major one: they show that the system does not work there. This is why the number belongs into a finding: "four of five" is something else than "one of forty".

## Writing a finding
A finding has three parts:

1. **The rule** (criterion): what should be, with its number
2. **The fact** (evidence): what is, where, when, and how large the sample was
3. **What it means** (effect): why it matters

What does not belong into it: opinions about people, comparisons with your last company, and the solution. The solution is found by those who have to live with it.

Read it aloud. If somebody can answer "that is not true", there is no evidence in it. If somebody can answer "so what?", the effect is missing.

## Ask why until it is not a person
Clause 10.2 of ISO/IEC 27001 describes what happens next:

1. **Correction**: repair the case, today. Look whether there are more of the same kind.
2. **Cause**: ask "why?" several times. This is sometimes called the "five whys", but it can also be three.
3. **Corrective action**: change something, so that the cause is gone.
4. **Effectiveness**: look after some time whether it has helped.
5. **Record** all of it.

If the answer to a "why" is a name, ask on. "Martin has forgotten it." Why could he forget it, and why did nobody notice? The **root cause** is something that you can change: a missing line in a checklist, a program without an alarm, two lists that nobody compares.

| Weak action | Strong action |
|---|---|
| A mail: "please be more careful" | A step without which the case cannot be closed |
| Somebody checks by hand every day | A machine raises an alarm |
| A longer policy | A setting that makes the mistake impossible |

## Check the repair
"Done" is a claim. Before you close a finding, look at the source. On Windows, PowerShell gives you files as evidence, in the same way as the terminal does on Linux:

```
net accounts                                              rules for passwords and locking
net accounts /lockoutthreshold:10 /lockoutduration:30     set them (as administrator)
Get-LocalGroupMember Administrators                       who is a local administrator?
Remove-LocalGroupMember -Group Administrators -Member NAME
manage-bde -status C:                                     is the disk encrypted? (as administrator)
net accounts > C:\Evidence\lockout.txt                    write the output into a file
(Get-Date).AddDays(90)                                    a date in the future
```

`Lockout threshold: Never` means that somebody can try passwords for ever. In a company with a domain, these settings come from a group policy, and a local change is undone after a while. Then the policy is the place to repair it.

## The certification body comes
Certificates are issued by **certification bodies**, which are themselves checked by a national accreditation body (UKAS in the UK). The rules for their audits stand in ISO/IEC 17021-1.

| Visit | When | Question |
|---|---|---|
| **Stage 1** | First | Is the system ready? Scope, Statement of Applicability, risks, internal audit, management review |
| **Stage 2** | Some weeks later | Does it really work? Talks, records, samples |
| **Surveillance audit** | At least once in each calendar year, the first one within 12 months after the decision | Is it still alive? A part of it, and the old findings |
| **Recertification** | Before the three years end | Everything once more |

The auditor recommends, and the certification body decides. How many days you get for a major nonconformity is up to the certification body. Often it is around 90 days.

## Talking to an auditor
- Answer the question that was asked. Not more, and not less.
- "I do not know, but Martin does" is a good answer.
- Let people speak for themselves. The auditor wants to know what they know.
- Never lie, never change a record. One forged line costs more than ten findings.
- If you do not agree, talk about the fact and the rule. Every certification body has a way for objections.

## Walkthrough
1. Management review and former colleagues: Major. Training record, change, policy: Minor. Column: Opportunity.
2. Rule: 1. Fact: 3, 4. What it means: 6. Take it out: 2, 5, 7.
3. Lock the account and look for others. Nobody told Martin. The list has no line for the IT. A ticket. Compare after three months.
4. Check and restore. Nobody read the report. No alarm. An alarm, also when nothing comes. Pull the plug.
5. `net accounts`: Never.
6. `net accounts /lockoutthreshold:10 /lockoutduration:30`, then `net accounts > C:\Evidence\lockout.txt`
7. `Get-LocalGroupMember Administrators`: owen.
8. `Remove-LocalGroupMember -Group Administrators -Member owen`, then write the list into a file.
9. `manage-bde -status C: > C:\Evidence\disk.txt`
10. Stage 1, Stage 2, Surveillance audit, Recertification.
11. 90 days after 18 November 2026: 2027-02-16.
12. Say nothing. "I do not know". Look at it together.

## Further reading
- [ISO: certification, how it works](https://www.iso.org/certification.html)
- [ISO/IEC 17021-1: requirements for certification bodies](https://www.iso.org/standard/61651.html)
- [Microsoft: manage-bde status](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/manage-bde-status) and [Get-LocalGroupMember](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/get-localgroupmember)
