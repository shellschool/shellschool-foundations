# Loud and quiet
## bakery > The people behind the threat
Every case has some pages and three questions below them. Read all pages first. Then choose, and the file tells you whether the evidence supports it. Do not guess from the title: look at what they asked for, and at who else was hit.
? Read the pages `The note` and `Other victims`.
? They have a price, a deadline and a support desk. And the other victims have nothing in common.
? `Criminals who want money`, `Money`, and `The door was open, anybody would do`.
~ if case.bakery.aim ~ /exactly/: A dentist, a school, tents. Was the bakery really chosen?
## spread > Traces in logs
Here is the proof. The internet provider of the bakery has kept the log of that night. The attacker came from `198.51.100.140`. If he only tried the bakery, he chose it. If he tried the whole street, he did not.
? Choose the lines of this source: `grep 'TCP 198.51.100.140:' ~/evidence/bakery/firewall.log`
? The target is field 6 for awk. Cut off the port, sort, and count each address only once.
? `grep 'TCP 198.51.100.140:' ~/evidence/bakery/firewall.log | awk '{print $6}' | cut -d: -f1 | sort -u | wc -l` gives **64**.
~ ans 1: Then the bakery would have been chosen. Look at the addresses behind the arrow.
~ cmd /sort -u.*firewall.*wc|wc -l/: If the number is larger than 64, you count tries and not addresses. Use `cut -d: -f1` and `sort -u`.
## shipyard > What to look at
This is the opposite of the bakery in every respect. Nothing was broken, and nobody asked for anything. Think about what it costs to have several people work on one single victim for eight months, and who can afford that.
? Read `The tools` and `The experts`.
? No money was asked, the programs were written for this shipyard, and he copied drawings.
? `A state or people it pays`, `Secrets`, and `It had to be exactly this one`.
## since > Traces in logs
The account belonged to the engineer T. Mills. He always works from the same address. So every line with another one is the stranger. Finding the first day matters: everything that happened after it must be checked.
? `grep -v` shows the lines that do **not** contain something.
? `grep -v 192.0.2.14 ~/evidence/shipyard/vpn.log | head -3`
? The first sign-in from 198.51.100.66 was on **2026-03-10**.
~ ans 2026-01-05: On this day it was the engineer himself, from 192.0.2.14.
~ prog grep
# Three more
## ferry > The people behind the threat
Whoever attacks for money wants to stay unknown. These people did the opposite: they announced it, signed it and called the newspaper. Such actions are often timed for a special day.
? Read the text on `The page`.
? They do not want money, they want the ships to change.
? `Activists`, `Attention for an idea`, and `It had to be exactly this one`.
## museum > The people behind the threat
A tool does the work here, and the person in front of it hardly understands it. That does not make him harmless. For the museum it makes no difference who found the old hole first.
? Read the `Chat`, and look at what the tool tries in the `Log`.
? He wants a screenshot for the wall of fame. And the tool knocks at doors that do not exist.
? `A beginner with tools of others`, `Fun and fame`, and `The door was open, anybody would do`.
~ if case.museum.who ~ /Criminals/: For two days he had full rights beside the ticket sales, and he did not touch them.
## workshop > The people behind the threat
Nobody broke in here. This person had a key, a password and eleven years of knowledge. Read the dates carefully: between the last day of work and the day on which the account was closed there is a gap.
? Look at the page `Personnel`, and at what was deleted on 2 November.
? He did it on purpose. And the reason is in the words of his colleagues.
? `An insider, on purpose`, `Revenge` (or `An advantage in business`), and `It had to be exactly this one`.
## copied > Traces in logs
Could somebody have noticed it earlier? Look at October. A designer copies files every day, but usually not to a USB stick, and not in the evening. An unusual amount is a signal that a program can watch for.
? Each line has `user=`, `action=`, `file=` and `to=`.
? `grep user=creed ~/evidence/workshop/files.log` shows his lines. Now count only those with `to=usb`.
? `grep user=creed ~/evidence/workshop/files.log | grep -c to=usb` gives **173**.
~ ans 182: These are the copies to USB of all people. Choose only the lines of creed.
~ prog grep
## quiet > Mistakes count too
Two cases without any hacking. In one of them, somebody would give a lot to take back a single click. In the other one, somebody used a door that had been open for years, and knew exactly why.
? Tax office: was there an attacker at all?
? Cranes: look at the page `Address`. Who used the prices?
? Office: `An insider, by mistake`, `Nothing`, `The door was open, anybody would do`. Cranes: `A competitor`, `An advantage in business`, `It had to be exactly this one`.
~ if case.office == ok: One is done. Now the cranes: whose address opened the offers?
~ if case.tender == ok: One is done. Now the tax office: what did the colleague want?
# And we?
## most > Who comes to us?
Fear is a bad adviser: newspapers write about spies, because spies are exciting. Numbers are better. This file has 60 incidents at companies like ours. The third column is the actor.
? The columns are divided by commas: `cut -d, -f3`.
? `tail -n +2 ~/evidence/sector.csv | cut -d, -f3 | sort | uniq -c | sort -rn`
? Criminals are first, with **29** of 60. Mistakes of the own staff follow with 17.
~ ans 17: This is the second place: mistakes of the own staff. What is in the first line?
~ prog cut
## us > Who comes to us?
Now put it together. Harbourline has no secret engine and no political enemies. So it does not need protection against everything. It needs to be a house where the easy ways are closed.
? Open the last case, `And who comes to Harbourline?`
? The first and the second place are in your list from the last task.
? `Criminals who want money`, then `An insider, by mistake`, and then `Close easy doors: updates, strong sign-in, backups that are not connected`.
~ if case.us.first ~ /too small/: The bakery had 40 people. The program that found it did not ask for the size.
