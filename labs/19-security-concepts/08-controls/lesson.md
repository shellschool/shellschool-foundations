# Spend it well

## What you'll learn
- The kinds of controls, sorted in two ways
- Why you need a mix, and not only walls
- To compare the price of a control with the damage it prevents
- To check whether a control does what is written on it

## What a control is
A **control** (some say safeguard or measure) is everything that makes a risk smaller: a program, a rule, a lock, an exercise. You can sort controls in two ways.

**By what they do:**

| Kind | When it acts | Examples |
|---|---|---|
| **Preventive** | Before. It stops the incident | Second proof at sign-in, updates, a lock, a rule |
| **Detective** | During. It notices the incident | Watching the logs, a camera, an inventory that is compared |
| **Corrective** | After. It limits the damage and repairs it | Backups, an emergency plan, setting a computer up again |

Three more words that you will meet:

- **Deterrent**: it makes somebody give up before he begins, such as a sign or a visible camera.
- **Recovery**: some lists separate it from corrective. It means bringing everything back.
- **Compensating**: it stands in for a control that is not possible.

**By what they are made of:**

| Kind | Examples |
|---|---|
| **Technical** | Encryption, firewall, backup program |
| **Administrative** | Rules, training, contracts, plans, checks of new staff |
| **Physical** | Doors, locks, cameras, an emergency battery |

The standard ISO/IEC 27002 from 2022 lists 93 controls. It uses the same three words preventive, detective and corrective, and it sorts the controls into four groups: organisational, people, physical and technological. The American list, NIST SP 800-53, has more than a thousand. The **CIS Controls** are shorter, and they say what to do first. Later modules look at these lists in detail.

One control can be more than one thing. A camera notices the thief, and it also deters him. Do not fight about words: the question is whether something is missing.

## Why you need a mix
Think of a house with ten locks and nothing else. When a thief comes in through a window, nobody notices it, and nobody knows what is missing.

- Only prevention: whoever comes through has all the time in the world.
- Only detection: you watch very exactly how your data goes away.
- Only correction: you repair the same damage every month.

A good mix covers every important risk at least twice, with **different** controls. If the training fails because the mail was too good, the rule to call back still stops the money. This is defence in depth, seen from the side of the budget.

## Is it worth the money?
Compare three numbers:

1. What does the damage cost, and how often do we expect it?
2. What does the control cost in a year, with the work that it makes?
3. How much smaller does the damage become?

```
Damage without the control:    22,000 a year
Damage with the control:        6,600 a year
It prevents:                   15,400 a year
It costs:                       5,000 a year      worth it
```

Some of the best controls cost nearly nothing. A rule on one page can save 18,400 pounds.

Be careful with a product that promises everything. Ask three questions: **which of my risks** does it make smaller? How would I notice that it does not work? And what does the work with it cost, not only the box?

Not everything can be calculated. Where people could be hurt, or where a law demands something, the price is not the first question.

## Does it really work?
A control on paper protects nobody. Check it from one end to the other:

| Control | The question |
|---|---|
| Updates within 14 days | Which computers do **not** have them, and since when? |
| Alarm | Who gets it? Does this person still work here? What does he do then? |
| Backup | When did somebody last bring something back? |
| List for the key | Is every key back? |

You need only small tools for that:

```
awk -F, 'NR>1 && $2>14' ~/checks/updates.csv      lines with a number larger than 14
grep ',$' ~/checks/room-list.csv                  lines that end with a comma
```

A control that everybody believes in, and that does not work, is worse than none. Without it, you would at least be careful.

## If the right control is not possible
Old machines are a classic. No updates any more, too expensive to replace, too important to switch off. Then you ask: what was the update good for? It should keep an attacker from using a hole. If you cannot close the hole, nobody may get near it: a network of its own, only one single connection, and an eye on it.

This is a **compensating control**. It should be about as strong as the one that it replaces. Write down why you need it, who agreed, and until when. Otherwise the emergency solution is still there in ten years.

## Walkthrough
1. Preventive: second proof, updates, call back, training, lock, battery. Detective: log program, camera. Corrective: backups, emergency plan.
2. Technical: second proof, updates, log program, backups. Administrative: call back, training, emergency plan. Physical: lock, battery, camera.
3. `Budget`, `Start the year` without buying: 136,600 pounds.
4. Only the WonderBox: 128,600. It cost 9,000 and saved 8,000.
5. For example second proof, updates and call back: 4,700 pounds, and the damage is 36,200.
6. For example second proof, updates, call back, training, lock and backups: 10,500 pounds, and the damage is 7,800.
7. The false invoice: the rule to call back stands behind the training.
8. Only the program that watches the logs: the stolen password costs 6,600.
9. `awk -F, 'NR>1 && $2>14' ~/checks/updates.csv`: four computers.
10. `cat ~/checks/alarm.log`: Robert Hunt, whose mailbox does not exist any more.
11. `cat ~/checks/room-list.csv`: the cleaning company has the key since 2026-11-12.
12. The old crane computer gets a network of its own: a compensating control.

## Further reading
- [CIS Critical Security Controls](https://www.cisecurity.org/controls)
- [NIST SP 800-53 Rev. 5: Security and Privacy Controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)
- [ISO/IEC 27002:2022](https://www.iso.org/standard/75652.html)
