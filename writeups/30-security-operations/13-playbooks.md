# Let the machine do the boring part

The same three questions for every alert, two hundred times a month. Build playbooks that look things up, block and isolate by themselves, and learn where a person must stay in between.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/13-playbooks) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Jack's idea

### 1. By hand, "who is this address, who is this user, was it here before?" takes 12 minutes. The Watch House has 200 such alerts a month. How many **hours** are that?

A whole working week, every month, for three questions that never change. This is the number that convinces a director. Nobody buys "automation", but everybody understands "one week back".

- 200 times 12 minutes. Then turn minutes into hours.
- 2400 minutes, divided by 60.

**Answer:** `40`

### 2. Open Jack's playbook **Lock out sign-ins from abroad** and test it with the old alerts. How often would it have done **harm**?

The idea is not stupid. It stops all three attackers. But ask Paige, Martin and Mary what they think of it. You can do that before it happens: with old alerts.

- Page Playbooks. Click on "Lock out sign-ins from abroad".
- Press "Test with old alerts". Four numbers appear.

**Answer:** `3`

### 3. Repair it: no harm any more, and all three attacks stopped

All six look the same to the machine: another country, the right password, the second factor accepted. The difference is known only to people. So the machine prepares, and a person decides.

- New steps are added at the end.
- So add "Ask a person, and wait", and move it up with the arrow.
- Then test again.

### 4. Now switch it on

Now it saves time and harms nobody: all facts on one page, one question, ten seconds. Watchroom refuses to switch on a playbook that was never tested. You should do the same.

- Press "Switch it on".

## Your own playbooks

### 5. Make a new playbook for **Many wrong passwords from the internet**. It shall block attackers **without asking anybody**, and never do harm. Test it: at least 4 attacks stopped

Here nobody needs to be asked, if the condition is right. Two of the seven are not attackers: a partner with an old password, and our own scanner. Blocking them would hurt.

- Steps: "Look up the address", "Only go on if" with "the address is on the list of indicators", "Block the address".
- Test.

### 6. One real attack was not blocked by it. It waits for a person now. Which alert?

Four are gone by themselves, and one needs your eyes. That is how it should be. The machine takes what is clear, and you have time for what is not.

- Look at the results of your test, line by line.
- One line is a real attack, and the machine says: "A person looks at it".

**Answer:** `A-1877`

### 7. Another one, for **One computer knocks at many ports**: it shall close the alerts about our own scanner, and only these

Closing an alert is an action, too, and a dangerous one: nobody will ever look at it again. So the condition must be as narrow as possible.

- Test it: four alerts closed, and the one of ws-21 is still open.

### 8. And one for **Hidden program on a computer**: isolate infected **laptops** at once, without asking. Servers and the scripts of the administrators must be left for a person

For a laptop, five minutes make the difference between one infected computer and ten. For a server, the cure can be worse than the illness. So the playbook must know which one it has.

- "Only go on if" the severity is high or critical, "Only go on if" the computer is a laptop, then "Cut off the computer".
- Test.

## Where a person stays

### 9. **Case Files**, "May the machine do it alone?"

There is no list in any book that decides this for you. But two questions do: what if it is wrong, and can it be undone?

- a) Alone, b) Alone, c) Ask a person first, d) Ask a person first, e) Alone, f) Ask a person first.

### 10. Not everything is done by a machine. **Case Files**, "A playbook on paper": what is missing?

Technically, this page is complete. But the people are missing: Karen, who has reported it, and the five partners who were about to pay to a false account.

- "Answer the person who reported it, and warn those who may be harmed outside", "Who may do it, and whom to call if it is the director", "When a new colleague can follow it alone at 3 in the morning".

### 11. The older playbook "Block password attackers" is switched on, but since yesterday it has blocked nobody. Read `~/playbook.log`. What is the reason?

The attackers were not blocked, and everybody believed that they were. This is worse than no automation at all, because without it somebody would have looked.

- `cat ~/playbook.log`. What do the lines with an error have in common?
- `grep error ~/playbook.log`. The reason stands at the end.

**Answer:** `token expired`

### 12. For how many alerts has it failed silently?

Four attackers had a free night and a free day. One small rule, "make an alert if a step fails", would have told you at 02:01.

- Count the lines with an error.
- `grep -c 'result=error' ~/playbook.log`

**Answer:** `4`
