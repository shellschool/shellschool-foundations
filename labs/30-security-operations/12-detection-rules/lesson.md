# Write it down for the machine

You found the hidden program in lab 10, by looking. A rule looks too, but every five minutes, on all computers, also at Christmas. Writing good rules is a profession of its own: **detection engineering**. It has more in common with gardening than with magic. You plant a rule, watch what comes, and pull out weeds.

## What you'll learn
- What a Sigma rule consists of
- Selection, filter and condition
- How to test a rule against old data, and why both sides count
- Rules that count over time
- What makes a rule good at three in the morning

## Sigma
**Sigma** is an open format for detection rules. A rule is a text in YAML. A program translates it into the language of your SIEM. So you can use rules that others have written, and yours survive the next change of product.

```yaml
title: Program started from the folder Downloads
logsource:
  category: process_creation
  product: windows
detection:
  selection:
    Image|contains: \Downloads\
    Image|endswith: .exe
  filter_admins:
    user|startswith: adm-
  condition: selection and not filter_admins
falsepositives:
  - setup programs of administrators
level: medium
tags:
  - attack.execution
  - attack.t1204.002
```

| Part | Question |
|---|---|
| `title` | What has happened? Written for a tired person |
| `logsource` | In which logs? `category: process_creation` are the started programs, EventID 1 |
| `detection` | What must stand there? |
| `condition` | How do the parts belong together? |
| `falsepositives` | Which harmless reasons do you know already? |
| `level` | informational, low, medium, high, critical |
| `tags` | Which technique of ATT&CK is it? (module 24) |

In YAML, the **spaces at the beginning** of a line carry the meaning: two more for every step inwards, never a tab.

### detection
You choose the names of the parts yourself. Usually one is called `selection` and the harmless ones `filter`.

- Several **fields** below each other: **all** must fit (AND).
- Several **values** in a list: **one** is enough (OR).

```yaml
  selection:
    ParentImage|endswith: \winword.exe       and
    Image|endswith:
      - \powershell.exe                      this or
      - \cmd.exe                             that
```

After the name of the field you may put a **modifier**:

| Modifier | Fits if |
|---|---|
| none | The whole value is equal. `*` stands for anything |
| `\|contains` | It stands somewhere in it |
| `\|startswith`, `\|endswith` | At the beginning, at the end |
| `\|re` | A regular expression |
| `\|cidr` | An address in this network |
| `\|gt`, `\|gte`, `\|lt`, `\|lte` | Larger, larger or equal, smaller... |
| `\|contains\|all` | All values of the list stand in it |

For programs, `|endswith: \powershell.exe` with the backslash is best. It fits every folder, but not a program called `my-powershell.exe`.

### condition
```yaml
  condition: selection
  condition: selection and not filter
  condition: selection and not 1 of filter_*       none of the parts that begin with filter_
  condition: 1 of selection_*
```

The names must be written exactly as above. A typing error here is the most common mistake.

## Test both sides
A rule can be wrong in two ways:

| | The rule says alert | The rule says nothing |
|---|---|---|
| **It is an attack** | Right | **Missed.** Nobody notices |
| **It is harmless** | **False alert.** Costs time | Right |

Everybody complains about false alerts. Nobody complains about missed attacks, because nobody knows about them. So test every rule **twice**: does it find the attack that you know? And what else does it find in a week of normal life?

"Test it" does exactly this in Watchroom: it lets the rule run over the last seven days.

## Tuning
The first version nearly always finds too much. Then you have three ways:

1. **More exact**: another field, `endswith` instead of `contains`. Always try this first.
2. **A filter** for the harmless thing that you know.
3. **A limit** that is higher.

A filter is a **hole**, and an attacker can climb through it. Make it as small as possible: this one file in this one folder, not "all cmd.exe", not "the laptop of Ruth". Write down why it is there. And after every change, test both sides again.

## Counting over time
A wrong password is nothing. Twenty different names from one address within an hour are an attack. No single event shows this, so the rule must count. In Sigma this is a second document, a **correlation**, separated by three dashes:

```yaml
title: Any failed ssh sign-in
name: ssh_failure
logsource:
  product: linux
  service: sshd
detection:
  selection:
    action: failure
  condition: selection
---
title: One address tries many names with ssh
correlation:
  type: value_count              count different values of a field
  rules:
    - ssh_failure                the rule above, by its name
  group-by:
    - src                        separately for each address
  timespan: 1h
  condition:
    field: user
    gte: 5                       5 or more
level: medium
```

- `type: event_count` counts events: "4 wrong passwords for one user in 10 minutes".
- `type: value_count` counts **different** values: "10 different users for one address".
- For the VPN of Harbourline the logsource is `category: vpn`, for the mail gateway `category: email`. These two are names of Watchroom, not of the official list.

## A good rule at three in the morning
- The title says what happened, not how the rule works.
- Somebody can **do** something with the alert. If the answer is always "aha", switch it off.
- It is about **behaviour**, not only about names. A file is renamed in a second. That a word processor starts a shell is hard to avoid.
- It has an owner, a date and a history. Many teams keep their rules in Git, like a program, and test every change automatically.

## Walkthrough
1. Click on the rule in the list. Look under `selection`.
2. Open the draft, "Test it". The message says which name does not exist.
3. "New rule". Two fields: `ParentImage|endswith` and `Image|endswith` with a list. "Save and switch on".
4. Look at the list on the right.
5. Add a part `filter` and change the condition.
6. Add `level`, `falsepositives` and `tags`.
7. The time stands beside the event.
8. Open the rule and change one line.
9. "New rule". Copy the example, change logsource, names and number.
10. The second number on the right.
11. Open it, change `gte`, and test.

## Further reading
- [Sigma, main page and documentation](https://sigmahq.io/docs/basics/rules.html)
- [Sigma rules on GitHub](https://github.com/SigmaHQ/sigma): thousands of rules to read and learn from
- [Correlation rules, Sigma specification](https://github.com/SigmaHQ/sigma-specification/blob/main/specification/sigma-correlation-rules-specification.md)
- [The Pyramid of Pain, David Bianco](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html): why names and addresses are weak signs
