# D3FEND and good alarms

## What you'll learn
- The seven tactics of the defenders
- How an attack and a defence meet at the same thing
- To write a rule, test it, and make it better
- To count over time, when single lines say nothing
- Why an alarm that rings too often is as bad as none

## Seven words for the defence
**D3FEND** is the counterpart of ATT&CK: a collection of *defences*, with names, numbers and definitions. It also comes from MITRE. The library here has version 1.6 from August 2026.

| Tactic | In plain words | Example |
|---|---|---|
| **Model** | Know what you have | A list of all computers and accounts |
| **Harden** | Make it harder beforehand | Updates, second proof, encryption |
| **Detect** | Notice it | Look at sign-ins, programs, traffic |
| **Isolate** | Keep things apart | Networks, firewalls, only allowed programs |
| **Deceive** | Lay a trap | A false file or a false account with an alarm |
| **Evict** | Throw him out | Lock the account, end the program |
| **Restore** | Bring it back | Files from the backup, new passwords |

A defence has a number that begins with `D3-`, such as D3-MFA for *Multi-factor Authentication*.

## Where attack and defence meet
Between both lists stands a third idea: the **digital artefact**. That is a thing on which both sides work: a password, a file, a process, network traffic.

Password spraying *tries out* passwords. Multi-factor Authentication *makes the password alone worthless*. Both touch the artefact "password". So D3FEND can answer the question: "Here is an attack. What works on the same thing?"

In the Defence Library, open the second tab and enter an ATT&CK number. The list is a source of ideas, not an order. Not every defence in it is sensible for you, and some connections are very general. You still have to think: does this stop exactly this attack, and can we do it?

## From an idea to a rule
A **detection** is a rule that a program applies to all events: if this and this fits, call somebody. Every rule can be wrong in two ways:

| | The rule calls | The rule is silent |
|---|---|---|
| It is an attack | Found | **Missed** |
| It is normal work | **False alarm** | Right |

Good rules are written in three steps:

1. **Begin wide.** What do all variants of the attack have in common? `powershell -enc`, `powershell -EncodedCommand` and `powershell -W Hidden -ENC` all contain `-enc`. (Big and small letters make no difference here.)
2. **Look at the false alarms.** What do *they* have in common? Perhaps one program that is allowed to do this.
3. **Make a narrow exception.** Not "everything that Martin does", but "started by Tide Agent".

Never write a rule that fits only the one attack that you have in front of you. Tomorrow the file has another name. The same is true for the name of a user, a computer or an address. Rule Bench refuses such rules, even if the numbers are right, and tells you why.

```
All of these must fit      program is powershell.exe
                           command contains -enc
But none of these          parent is ...
```

## Counting over time
Some attacks do not show in a single line. Everybody mistypes a password. But one address with failures for twelve *different* users in five minutes, that is spraying.

```
result is fail
at least 6 different user, for the same address, within 10 minutes
```

Choose the numbers by looking at normal days. In the canteen, three people may mistype within some minutes. Six different ones hardly ever.

And think about *what* you count. Eleven failures from one address can be one person after the holidays. Count users, not lines.

## Sigma
Different products have different languages for rules. **Sigma** is an open format in which people exchange them. A program translates it for each product. Rule Bench saves your rules in this style, in `~/rules`:

```
title: Hidden PowerShell
logsource:
    category: process_creation
    product: windows
detection:
    selection:
        command|contains: '-enc'
    filter:
        parent: '...'
    condition: selection and not filter
tags:
    - attack.t1059.001
```

(In real Sigma rules the fields have the names of the log source: `Image`, `ParentImage`, `CommandLine`. The tag connects the rule with the ATT&CK map. Counting over time needs an additional correlation rule. Here it is only a comment.)

## An alarm needs care
- **Too many alarms.** After the tenth one, people click them away. This is called **alert fatigue**, and it has cost many companies the one alarm that mattered.
- **No alarm at all.** Is everything quiet, or is the rule broken? Test it like a smoke detector: do the harmless version of the attack yourself, agreed beforehand, and see whether it rings.
- **Exceptions grow.** Look at them every few months. An exception for a person or a whole folder is a door for attackers.

## Walkthrough
1. Defence Library: click on all seven tactics once.
2. Sorting Board: list in Model, second proof and updates in Harden, alarm in Detect, own network and allowed programs in Isolate, false file in Deceive, lock and end in Evict, backup in Restore.
3. Second tab, T1110.003.
4. Under Deceive: Decoy User Credential, D3-DUC.
5. A rule that nobody reads any more finds nothing.
6. `command contains -enc`: both attacks, and 4 false alarms from Tide Agent.
7. Exception: `parent is tideagent.exe`.
8. `result is fail`: 28 lines.
9. At least 6 different user, for the same address, within 10 minutes.
10. `host is box.cloudstore.example`, `method is PUT`, but not `user is backup` and not `agent starts with Tidebrowser`.
11. `cat ~/rules/hidden-powershell.yml`: attack.t1059.001.
12. Test it yourself, and no exception for a whole person.

## Further reading
- [MITRE D3FEND](https://d3fend.mitre.org/)
- [Sigma: the open format for detection rules](https://sigmahq.io/)
- [ATT&CK: Detection strategies](https://attack.mitre.org/detectionstrategies/)
