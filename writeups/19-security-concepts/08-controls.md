# Spend it well

You have 11,000 pounds and a year full of trouble in front of you. Learn what kinds of controls there are, buy some, press start, and see what the year costs you.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/08-controls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Sort the toolbox

### 1. Open **Control Board**, tab `Kinds of controls`. Choose for all ten: preventive, detective or corrective

Before you buy tools, know what they are for. Ask one question for each: does it act **before** something happens, does it **notice** something, or does it **repair** something? Try it. If one is wrong, a note tells you what to think about.

- Detective: the program for the logs, and the camera.
- Corrective: the backups, and the emergency plan.
- All others: preventive.

### 2. And what are they made of: technical, administrative or physical?

Now the second question: what is it made of? A program is technical. A rule, a training or a plan is administrative, because it works through people. What you can touch and what stands in the building is physical.

- Technical: second proof, updates, log program, backups.
- Administrative: call back, training, plan.
- Physical: lock, battery, camera.

## One year, again and again

### 3. Tab `Budget`. Buy nothing, and start the year. How large is the damage?

Every control must be measured against something, so begin with zero. Buy nothing and let the year run. Seven things will happen, and you will see how far each of them gets when nobody stops it.

- Open the tab `Budget`, and leave everything as it is.
- Press `Start the year`, and wait until December.

**Answer:** `136,600`

### 4. The salesman calls again. Buy only the WonderBox, and start the year. How large is the damage now?

"Stops 100 per cent of all attacks", says the brochure. It costs nine of your eleven thousand pounds. You could argue with the salesman for a long time. Or you test it, for one year, in the simulation.

- Choose only the WonderBox, and start the year.
- See in how many of the seven incidents it plays a role at all.

**Answer:** `128,600`

### 5. Give the box back. With 5,000 pounds at most, bring the damage below 40,000

Now without the box. You do not need the whole budget to get rid of most of the damage. Look for controls that are cheap and stop something expensive. The best one of all costs 200 pounds.

- `Program that installs all updates`, `Second proof at sign-in`, and the rule to `call back`.
- Together 4,700 pounds.
- Then start the year.

### 6. Now use the whole budget. Bring the damage below 10,000

Now all of the 11,000 pounds. Something is still expensive: Tyler will delete the wrong folder in November, and nobody can prevent that. Not everything can be stopped. For the rest you need something that repairs.

- Second proof, updates, call back, training, lock, and the backups.
- Together 10,500 pounds.
- Then start the year.

### 7. Look at **The false invoice** in this year. Training stopped it. Which other control would have stopped it, if Grace had believed the mail?

Look below each incident, not only at the colour. There it says who stopped it, and who would have been next. A false mail can be so good that every training fails. Then something else must stand between the mail and the money.

- You need both the training and the second control in this year. Then open the tab `The year`.
- Read the line under `The false invoice`: "If that had failed: ..."

**Answer:** `call back`

### 8. Give everything back and buy only the program that watches the logs. What does the stolen password cost now, instead of 22,000?

One question is still open: is it worth it to notice something that you cannot stop? Buy only the program that watches the logs. The password of Paige is stolen all the same. But this time, nobody has three weeks.

- Give all others back. The program costs 5,000 pounds.
- Start the year, and look at `The stolen password` in March.

**Answer:** `6,600`

## Trust, and check

### 9. Does it work? The rule says: updates within 14 days. How many computers break it?

Back to our real controls. The rule "updates within 14 days" exists since last year, and everybody believes in it. Martin has made a list. Fourteen days are fine, fifteen are not.

- `cat ~/checks/updates.csv`
- `awk` can compare numbers: `awk -F, 'NR>1 && $2>14' ~/checks/updates.csv`

**Answer:** `4`

### 10. The alarm rang three times, and nobody came. To whom did it write?

The alarm system works perfectly. It noticed an attack on passwords, a full disk, and a new administrator at three in the morning. It told somebody each time. Read the second line of each pair.

- `cat ~/checks/alarm.log`
- The mail server answers: no such mailbox.

**Answer:** `robert.hunt@harbourline.lab`

### 11. Somebody still has the key of the server room. Since which day?

The list for the key costs nothing, and it is a good control. But a list helps only if somebody reads it. One line is not complete.

- `cat ~/checks/room-list.csv`. The last field says when the key came back.
- `grep ',$' ~/checks/room-list.csv` shows lines that end with a comma.

**Answer:** `2026-11-12`

### 12. Open **The old crane computer** and decide

Last case. The best control for a known hole is an update, and here it is not allowed. To do nothing is not an answer, and to switch the crane off is not one either. Think about what the update was good for, and reach the same goal in another way.

- `A network of its own for it, in which only files01 may talk to it`.
- This is `A compensating control`.
