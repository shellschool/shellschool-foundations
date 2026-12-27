# Who would do this?

Seven companies, seven incidents, and seven different kinds of people behind them. Read what they left behind, find out what they wanted, and decide who could be interested in a small shipping company.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/03-threat-actors) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Loud and quiet

### 1. Open **Case Files** and solve the first case, the bakery: who, why, and why this victim

Every case has some pages and three questions below them. Read all pages first. Then choose, and the file tells you whether the evidence supports it. Do not guess from the title: look at what they asked for, and at who else was hit.

- `Criminals who want money`, `Money`, and `The door was open, anybody would do`.

### 2. Was the bakery chosen? How many different addresses did `198.51.100.140` try in that night?

Here is the proof. The internet provider of the bakery has kept the log of that night. The attacker came from `198.51.100.140`. If he only tried the bakery, he chose it. If he tried the whole street, he did not.

- Choose the lines of this source: `grep 'TCP 198.51.100.140:' ~/evidence/bakery/firewall.log`
- The target is field 6 for awk. Cut off the port, sort, and count each address only once.

**Answer:** `64`

### 3. Solve the case of the shipyard

This is the opposite of the bakery in every respect. Nothing was broken, and nobody asked for anything. Think about what it costs to have several people work on one single victim for eight months, and who can afford that.

- `A state or people it pays`, `Secrets`, and `It had to be exactly this one`.

### 4. The engineer always signs in from `192.0.2.14`. On which day did the stranger come for the first time?

The account belonged to the engineer T. Mills. He always works from the same address. So every line with another one is the stranger. Finding the first day matters: everything that happened after it must be checked.

- `grep -v` shows the lines that do **not** contain something.
- `grep -v 192.0.2.14 ~/evidence/shipyard/vpn.log | head -3`

**Answer:** `2026-03-10`

## Three more

### 5. Solve the case of the ferry

Whoever attacks for money wants to stay unknown. These people did the opposite: they announced it, signed it and called the newspaper. Such actions are often timed for a special day.

- `Activists`, `Attention for an idea`, and `It had to be exactly this one`.

### 6. Solve the case of the museum

A tool does the work here, and the person in front of it hardly understands it. That does not make him harmless. For the museum it makes no difference who found the old hole first.

- `A beginner with tools of others`, `Fun and fame`, and `The door was open, anybody would do`.

### 7. Solve the case of the workshop

Nobody broke in here. This person had a key, a password and eleven years of knowledge. Read the dates carefully: between the last day of work and the day on which the account was closed there is a gap.

- `An insider, on purpose`, `Revenge` (or `An advantage in business`), and `It had to be exactly this one`.

### 8. How many files did `creed` copy to a USB stick in October?

Could somebody have noticed it earlier? Look at October. A designer copies files every day, but usually not to a USB stick, and not in the evening. An unusual amount is a signal that a program can watch for.

- Each line has `user=`, `action=`, `file=` and `to=`.
- `grep user=creed ~/evidence/workshop/files.log` shows his lines. Now count only those with `to=usb`.

**Answer:** `173`

### 9. Solve the last two cases: the tax office and the cranes

Two cases without any hacking. In one of them, somebody would give a lot to take back a single click. In the other one, somebody used a door that had been open for years, and knew exactly why.

- Office: `An insider, by mistake`, `Nothing`, `The door was open, anybody would do`.
- Cranes: `A competitor`, `An advantage in business`, `It had to be exactly this one`.

## And we?

### 10. Now for us. Which actor causes the most incidents in `~/evidence/sector.csv`? How many of the 60?

Fear is a bad adviser: newspapers write about spies, because spies are exciting. Numbers are better. This file has 60 incidents at companies like ours. The third column is the actor.

- The columns are divided by commas: `cut -d, -f3`.
- `tail -n +2 ~/evidence/sector.csv | cut -d, -f3 | sort | uniq -c | sort -rn`

**Answer:** `29`

### 11. Complete the last file: whom does Harbourline have to expect, and what do we do first?

Now put it together. Harbourline has no secret engine and no political enemies. So it does not need protection against everything. It needs to be a house where the easy ways are closed.

- `Criminals who want money`, then `An insider, by mistake`, and then `Close easy doors: updates, strong sign-in, backups that are not connected`.
