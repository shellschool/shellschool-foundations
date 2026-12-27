# Sort the toolbox
## fn > What a control is
Before you buy tools, know what they are for. Ask one question for each: does it act **before** something happens, does it **notice** something, or does it **repair** something? Try it. If one is wrong, a note tells you what to think about.
? A lock stops somebody. A camera only sees him. A backup helps afterwards.
? Two of the ten notice something, two of them repair something, and all the others prevent.
? Detective: the program for the logs, and the camera. Corrective: the backups, and the emergency plan. All others: preventive.
~ if sorted.fn == 9: One is still wrong. Look for a red note.
~ if ctl.ups.fn == corrective: The battery takes over in the same second, so the load never hangs in the air. It prevents the damage.
~ if ctl.cam.fn == preventive: It records. Nobody stands behind it and shouts. So does it stop anybody?
## kind > What a control is
Now the second question: what is it made of? A program is technical. A rule, a training or a plan is administrative, because it works through people. What you can touch and what stands in the building is physical.
? Four are technical, three are administrative, three are physical.
? The rule, the training and the plan are made of words. The lock, the battery and the camera are made of metal.
? Technical: second proof, updates, log program, backups. Administrative: call back, training, plan. Physical: lock, battery, camera.
~ if sorted.kind == 9: One is still wrong. Look for a red note.
# One year, again and again
## none > Is it worth the money?
Every control must be measured against something, so begin with zero. Buy nothing and let the year run. Seven things will happen, and you will see how far each of them gets when nobody stops it.
? Open the tab `Budget`, and leave everything as it is.
? Press `Start the year`, and wait until December.
? The damage is **136,600** pounds.
~ ans 11000: This is your budget. The damage is in the box below the last incident.
~ if board.spent > 0: You have bought something. Give it back, by clicking on it again, and start once more.
## box > Is it worth the money?
"Stops 100 per cent of all attacks", says the brochure. It costs nine of your eleven thousand pounds. You could argue with the salesman for a long time. Or you test it, for one year, in the simulation.
? Choose only the WonderBox, and start the year.
? See in how many of the seven incidents it plays a role at all.
? The damage is **128,600** pounds. It stopped one mail. It cost more than it saved.
~ ans 137600: This is damage and controls together. Look at the first number.
~ if board.box == on && board.spent > 9000: You have bought other things, too. This time, only the box.
## cheap > Is it worth the money?
Now without the box. You do not need the whole budget to get rid of most of the damage. Look for controls that are cheap and stop something expensive. The best one of all costs 200 pounds.
? Which three incidents are the most expensive ones? They make up 100,400 pounds.
? Ransomware came through an old hole, the thief of contracts had only a password, and Grace believed a mail.
? `Program that installs all updates`, `Second proof at sign-in`, and the rule to `call back`. Together 4,700 pounds. Then start the year.
~ if board.spent > 5000 && board.loss < 40000: Good result, but it cost more than 5,000 pounds. Give something back, and start again.
~ if board.loss > 1000000: You have changed the controls. Press `Start the year`.
## best > Why you need a mix
Now all of the 11,000 pounds. Something is still expensive: Tyler will delete the wrong folder in November, and nobody can prevent that. Not everything can be stopped. For the rest you need something that repairs.
? Keep the three from the last task. What helps when the plans of the year are gone?
? The battery is expensive, and the storm costs only 7,200 pounds. Leave it out.
? Second proof, updates, call back, training, lock, and the backups. Together 10,500 pounds. Then start the year.
~ if board.loss > 1000000: You have changed the controls. Press `Start the year`.
~ if board.loss < 40000 && board.loss >= 10000: Close. Read which incidents are still red, and look for one control that helps in more than one of them.
## layers > Why you need a mix
Look below each incident, not only at the colour. There it says who stopped it, and who would have been next. A false mail can be so good that every training fails. Then something else must stand between the mail and the money.
? You need both the training and the second control in this year. Then open the tab `The year`.
? Read the line under `The false invoice`: "If that had failed: ..."
? It is the rule to **call back** before you accept a new bank account.
~ ans training: This is the first one. Which one stands behind it?
## watch > Why you need a mix
One question is still open: is it worth it to notice something that you cannot stop? Buy only the program that watches the logs. The password of Paige is stolen all the same. But this time, nobody has three weeks.
? Give all others back. The program costs 5,000 pounds.
? Start the year, and look at `The stolen password` in March.
? It costs **6,600** pounds instead of 22,000. Noticed early is half repaired.
~ ans 22000: This is without the program. Is it bought?
~ if board.spent > 5000: Give all the others back, so that you see what this one does alone.
# Trust, and check
## updates > Does it really work?
Back to our real controls. The rule "updates within 14 days" exists since last year, and everybody believes in it. Martin has made a list. Fourteen days are fine, fifteen are not.
? `cat ~/checks/updates.csv`
? `awk` can compare numbers: `awk -F, 'NR>1 && $2>14' ~/checks/updates.csv`
? There are **4**: backup01, the computer of Owen, the screen in the hall, and the crane computer.
~ ans 5: Exactly 14 days are still allowed.
~ prog awk
## alarm > Does it really work?
The alarm system works perfectly. It noticed an attack on passwords, a full disk, and a new administrator at three in the morning. It told somebody each time. Read the second line of each pair.
? `cat ~/checks/alarm.log`
? The mail server answers: no such mailbox.
? It writes to **robert.hunt@harbourline.lab**. Robert Hunt left the company, and nobody changed the address.
~ ans martin olson: He would have come. But look at who really gets the mail.
## key > Does it really work?
The list for the key costs nothing, and it is a good control. But a list helps only if somebody reads it. One line is not complete.
? `cat ~/checks/room-list.csv`. The last field says when the key came back.
? `grep ',$' ~/checks/room-list.csv` shows lines that end with a comma.
? The cleaning company has it since **2026-11-12**.
~ ans 2026-11-16: This line is complete. Look for one without a time at the end.
~ prog grep
## old > If the right control is not possible
Last case. The best control for a known hole is an update, and here it is not allowed. To do nothing is not an answer, and to switch the crane off is not one either. Think about what the update was good for, and reach the same goal in another way.
? Open `The old crane computer`, and read the last sentence of the problem.
? It needs exactly one connection. So nobody else has to reach it.
? `A network of its own for it, in which only files01 may talk to it`. This is `A compensating control`.
~ if case.old.name ~ /preventive/: That is not wrong. But for a control that replaces another one there is a special word.
