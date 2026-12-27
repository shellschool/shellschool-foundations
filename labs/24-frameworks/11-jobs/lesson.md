# Jobs in security, and how a day feels

## What you'll learn
- Six fields of work, and what people do there
- What typical decisions look like in three of them
- Why job titles say so little, and what helps instead
- How the NICE Framework describes work

## Not one job, but many
In films, security is one person with a hood. In reality it is a team in which most people never attack anything. These are six large fields:

| Field | What people do | A typical question |
|---|---|---|
| **Security operations** | Watch alarms, sort them, write down cases. Often in shifts, in a **SOC** (security operations centre) | Is this alarm real? |
| **Incident response** | Come when it is real and large. Limit it, save evidence, lead | How far did he get? |
| **Penetration testing** | Look for holes with written permission, prove them, explain them | What could somebody do here? |
| **Security engineering** | Build and run the protection: sign-in, networks, logging | How do we make this safe for 900 people? |
| **Governance, risk, compliance** (**GRC**) | Rules, risks, evidence, suppliers, auditors | Is that written down, and is it true? |
| **Application security** | Help developers to build safe programs | What could go wrong in this design? |

There are more: forensics, threat intelligence, awareness and training, protection of machines, cryptography, management. And in a small company, one person does a bit of everything.

You will often hear **blue team** for the people who defend and **red team** for those who attack to test. If both work together on purpose, it is called **purple**.

## Three days
**In operations**, you decide a lot, quickly, and you are never alone. Most alarms are false. The work consists of three things: check instead of believing, follow the plan when it gets serious, and write down everything, because in eight hours somebody else sits on your chair.

**In testing**, you may attack, but only what is allowed in writing. You show as little as necessary, stop at once when something breaks, and spend a large part of the week writing. The report is what the customer pays for.

**In GRC**, you talk, ask and write. You find out what is really true, make rules that people can follow, and help the management to decide. You do not need to program for it. But you must understand what the technical people tell you.

All three have something in common: **writing clearly, being honest about what you do not know, and earning trust.**

The folder `~/weeks` has one example week of each. You can sort the activities by their minutes:

```
sort -t, -k2 -n ~/weeks/soc-analyst.csv         -t, the comma separates, -k2 second column, -n as numbers
```

These are the weeks of three people, and no statistic. Ask others for theirs.

## Titles are advertisement
Nobody checks what a company writes above an advertisement. *Security Engineer* can be a builder, a writer of rules or a helpdesk with a new sign. So:

1. **Read the tasks**, not the title. Which verbs stand there: watch, test, build, advise, write?
2. **Count.** How many of the tasks are about security at all?
3. **Ask** in the interview: "What does a normal week look like?"

## Common names for work
Because titles say so little, NIST has made a common language for work: the **NICE Framework**. It does not describe jobs, but **work roles**. A real job often consists of two or three of them.

It has 5 categories and 42 work roles (version 2.2.0 from April 2026). Every role has a number, such as PD-WRL-001, and lists of three kinds of statements:

- **Tasks** (T): what is done
- **Knowledge** (K): what one must know for it
- **Skills** (S): what one must be able to do

*Penetration tester* does not stand there as a title. The task "Perform authorized penetration testing on enterprise network assets" belongs to a role with another name. You will find it. In the next lab, you use these lists for your own plan.

In Europe there is a relative, the **ECSF** of ENISA, with 12 role profiles.

## How people get there
There is no single door. People come from the helpdesk, from administration, from software development, from the police, from law, from teaching, or with a degree. What they had in common: they could already do something, and they had begun to learn the rest on their own.

Some truths that belong to it:

- A first job in security is often not called so. A year at the helpdesk teaches you how people really work with computers.
- Shifts and being on call are normal in some fields, and unknown in others. Ask.
- Some fields need checks of your past, for example in the public sector.
- Nobody can promise you a job. But you can make it easy for others to see what you can do. This is what the next labs are about.

## Walkthrough
1. Sorting Board: two cards for each field.
2. Early shift: check the holiday, note and suggest an exception, follow the plan, say what you know and what not, hand over in writing.
3. `grep -c 'result=real' ~/weeks/night-shift.log`: 2.
4. Tester: only in writing, two test accounts, stop at once, the rating stays and is explained.
5. `sort -t, -k2 -n ~/weeks/penetration-tester.csv | tail -1`: write the report.
6. GRC: look at three examples, one page, exception with protection and end and name, two decisions.
7. Ninja: security operations. Engineer: GRC. Expert: hardly a security job.
8. Work Roles: Vulnerability Analysis, PD-WRL-007.
9. Defensive Cybersecurity, PD-WRL-001.
10. Security Control Assessment stands under Oversight and Governance, OG-WRL-012.
11. The last tab has no wrong answers.

## Further reading
- [NICE Framework online, with all work roles (NICCS)](https://niccs.cisa.gov/tools/nice-framework)
- [NIST: NICE Framework, current versions](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions)
- [ENISA: European Cybersecurity Skills Framework](https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf)
