# What hurts him?
## hash > The Pyramid of Pain
Martin did what nearly everybody does first: he took the fingerprint of the file and blocked it. Do exactly the same here, and look at what the attacker does. The clock at the top shows how much work each side has.
? In the pyramid, click on the lowest level, `Hash values`. Nothing else.
? Then press the green button three times. Do not put in new values between the waves.
? After every wave, the log on the right says what happened.
~ if pain.wave >= 3: You have blocked something else as well. Press `Start again`, and choose only `Hash values`.
~ if pain.with.hash >= 1: One wave is over. Let more waves come, until there are three.
## through > The Pyramid of Pain
The first wave was stopped, and Martin was happy. Then the attacker changed one byte. How long did he need for that, and how long did your block help you?
? The clock at the top has a field `Got through`.
? The first wave was stopped, the second and the third had another fingerprint.
? **2** of 3 got through. His extra work: one minute.
~ ans 3: The first one was stopped by your block.
~ ans 0: Look at the field Got through at the top.
## levels > The Pyramid of Pain
What else do you know about him? Quite a lot. Ten things lie on the board. For each of them ask only one question: what must he do, if you recognise it from now on?
? Fingerprints at the far left, ways of working at the far right.
? An artefact is a trace that his program leaves, for example a spelling mistake. The tool is the program itself, in all versions.
? SHA-256 and MD5: hash values. The number and the block: IP addresses. cdn...: domain names. Mozila and the folder: artefacts. kit.exe in all versions: tools. The last two: TTPs.
~ if lane.levels.prog == hash: One fingerprint belongs to one file. Here you recognise the program in all its versions, by its code.
~ if lane.levels.n >= 8: Nearly. Look at the red cards.
## gone > The Pyramid of Pain
Start again, and choose better this time. You have two places. Somewhere in this pyramid is a level that costs him so much that he would rather look for another victim.
? Press `Start again` at the top.
? Which level describes how he works, and not with what?
? Click on `TTPs`, then let a wave come. A second level beside it does no harm.
~ if pain.through >= 1: Something got through. Which level cannot be changed in a day?
~ if pain.stopped >= 2: You stop him, but it does not hurt him enough yet. Look further up.
## cost > The Pyramid of Pain
Compare the two sides. Your rule for this way of working was the most expensive one for you, sixteen hours. But look at what he would have to invest. The log beside the pyramid has the number.
? Look at the last line in the log on the right.
? "He needs ... days to change that."
? **21** days. A changed byte cost him one minute.
~ ans 16: This is your own work, in hours. How long does he need?
# Four corners
## corners > The diamond model
Now another view. Forget the order of events, and look at a single one: the night at Harbourline. Five facts are known. Put each of them to its corner. Then you see what you know, and where your picture is still empty.
? Open the window `Diamond`. Choose a value, then a corner.
? What was attacked? Over which server? With which programs? And the last value tells you something about the person.
? `Laptop WS-12`: Victim. `203.0.113.50`: Infrastructure. `kit.exe` and `tar.exe`: Capability. `Works between 01:00 and 03:00`: Adversary.
~ if dia.us == open: Not complete yet, or one value is in the wrong corner. tar.exe is a normal program, but he used it as a tool.
## pivot > Pivoting
You stand on the corner Infrastructure. One server, one address. Now turn round and ask the other way: who else has met this server? The harbour association has collected the reports of its members.
? Press the small magnifying glass beside `203.0.113.50`, or write the address into the field `Pivot` on the left.
? In the terminal: `grep -l 203.0.113.50 ~/events/*.txt`
? Harbourline and Calder Marine: **2**.
~ ans 1: Besides Harbourline there is another one. Search for the address.
~ prog grep
## chain > Pivoting
A new event has appeared in your list. It has a trace that Harbourline did not have: a domain. So do the same thing again from there. This is how investigators find attacks of which nobody knew that they belong together.
? Click on `Calder Marine` and look at its values.
? Search for `cdn.tide-update.example`.
? The third company is **Seaham Freight**.
~ ans Calder Marine: This is the second one. Which third one shares the domain with it?
~ ans Harbourline: Harbourline has not met this domain. Search for it.
~ prog grep
## common > What a link is worth
It works so well that you go on with every value. Try tar.exe. A new company appears. Read its report carefully before you are happy.
? Search for `tar.exe` in the field `Pivot`.
? In the terminal: `grep -l tar.exe ~/events/*.txt`
? It is **Fernhill Bakery**.
~ ans Harbourline: This is your own event. Which other one has tar.exe?
~ prog grep
## link > What a link is worth
Two attacks, the same tool. A tempting thought: the fourth victim of the same group! But look at which tool it is, at the time of the day, and at who has admitted it.
? Open the first entry in `What follows from it?`
? How many computers have this program?
? No. What everybody has connects nobody.
~ if case.link == open: tar.exe belongs to every Windows. Is that a trace of a special person?
# What we do with it
## tell > What a link is worth
Two people wait for an answer. Mary wants a name, because the newspaper always has one. And the other members want to know what to look for. In both cases, say what you know, and mark what you do not know.
? A shared server and a shared domain connect events. Do they name a person?
? For the warning: what will still be true in three months?
? Mary: three attacks belong together, who sits behind them we do not know. Warning: draft `B`.
~ if case.who == ok: Now the warning. Which draft can somebody turn into an alarm?
~ if case.share == ok: Now the question of Mary.
## models > Four models together
You have met four ways to look at an attack in the last labs. None of them is the best one. Sort six questions, and you will know which one to take next time.
? Second tab of the Sorting Board.
? Steps, ways, worth, connections.
? How far: Kill chain. How exactly, and which ways we do not notice: ATT&CK. Which values are worth the work: Pyramid of Pain. The same people, and what else has used this server: Diamond.
~ if lane.model.n >= 4: Nearly. Look at the red cards.
