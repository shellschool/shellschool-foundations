# Let the machine do the boring part

Look back at your last alerts. Each time you asked: who is this address, who is this person, was that here before? You know the answers by now, and the questions never change. So let a machine ask them. The hard part is not to build it. The hard part is to know where to stop.

## What you'll learn
- What a playbook is, on paper and in the machine
- The kinds of steps, and their risks
- Conditions, and the person in between
- To test automation before it can do harm
- To watch the machine that watches

## Playbooks
A **playbook** (also **runbook**) says what is done when a certain thing happens, step by step. It begins as a page of paper:

> **Somebody reports a strange mail.** 1. Save the mail with its source. 2. Look up the domain. 3. Who else got it? ...

A good one can be followed by a new colleague, alone, at three in the morning. It says **who may decide** what, whom to call, and when it is finished. Without it, everybody does it a little differently, and one day somebody forgets the partners outside.

What is clear on paper can be given to a machine. The tool for that is called **SOAR** (security orchestration, automation and response). In Watchroom it is the page **Playbooks**: a rule makes an alert, and the steps run by themselves.

## Kinds of steps
| Kind | Examples | Risk if it is wrong |
|---|---|---|
| **Look up** (enrichment) | Whose address? Who is the user? Seen before? | None. It only reads |
| **Write down** | Open a case, inform the analyst | Small: noise |
| **Decide** | Only go on if..., ask a person | |
| **Act** | Block, lock an account, isolate, close an alert | Somebody cannot work. Or an attack is closed unseen |

Begin with **looking up**. It cannot break anything, and it saves the most time: 200 alerts with 12 minutes each are a whole working week in every month.

### Before every action
1. **What if it is wrong?** Who is hit, and does anybody notice?
2. **Can it be undone** in a minute?

| Cheap, easy to undo | Expensive or final |
|---|---|
| Block a known bad address | Cut off a server |
| Isolate one laptop with a clear finding | Lock the account of a director at night |
| Hold back a mail | Set up a computer again |
| **The machine may do it** | **A person decides** |

## Conditions
"Lock everybody who signs in from abroad" sounds safe, until the director is on holiday. Three tools make a playbook careful:

- **Only go on if** something is true: the address is on the list of indicators, the computer is a laptop, the severity is high. Otherwise the playbook stops, and the alert waits for a person. That is not a failure. It is exactly right.
- **Ask a person, and wait.** The machine has collected everything. The person sees it on one page and presses yes or no. This is called **human in the loop**.
- **Never touch**: a list of addresses and accounts that no machine may block. Your own network, partners, the emergency account.

The order matters: first look up, then the condition, then act.

> Somebody who knows your automation can aim it at you. If you block every address with 50 mistakes, he makes 50 mistakes that look as if your best customer had made them.

## Test it
Never let an untested machine lock accounts. Take **old alerts** whose truth you know, and let the playbook run over them without really acting. In Watchroom: "Test with old alerts". You see four numbers:

| Number | You want |
|---|---|
| Attacks stopped | As many as possible |
| **Harm done** | **0** |
| Minutes saved | Nice to have |
| Questions to a person | Few, but not none |

If you must choose: an attack that waits for a person for ten minutes is better than a playbook that stops the company once a week. After that second kind, somebody will switch off all of your automation.

## Watch the machine
A playbook signs in to the firewall, to the mail server, to the directory. For this it has keys, called **tokens**, and they expire. Then the step fails, and everybody believes that the attackers are being blocked.

- Log every step with its result.
- Make an alert if a step fails, and if a playbook has not run for a long time.
- Give each playbook its own account, with only the rights that it needs. Whoever steals the keys of your automation can lock out the whole company.

## Walkthrough
1. Multiply, and divide by 60.
2. Open the playbook and press "Test with old alerts".
3. Add "Ask a person, and wait" before the lock. Remove a step with the bin, move it with the arrow.
4. "Switch it on" is possible after a test.
5. "New playbook...". Look up the address, then "Only go on if" with the right condition, then block.
6. In the results, look for the alert without "The attack was stopped", and without a harmless reason.
7. A condition about our own scanner, then "Close the alert as harmless".
8. Two conditions, one after the other, then isolate.
9. and 10. in Case Files.
11. `cat ~/playbook.log`, or `grep error`.
12. `grep -c` counts lines.

## Further reading
- [Incident Response Playbooks, CISA](https://www.cisa.gov/sites/default/files/2024-08/Federal_Government_Cybersecurity_Incident_and_Vulnerability_Response_Playbooks_508C.pdf): how an official one looks
- [CACAO Security Playbooks 2.0, OASIS](https://docs.oasis-open.org/cacao/security-playbooks/v2.0/security-playbooks-v2.0.html): an open format for playbooks
- [NIST SP 800-61r3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
