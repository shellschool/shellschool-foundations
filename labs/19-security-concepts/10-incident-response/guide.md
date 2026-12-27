# 08:05
## when > The phases
An alarm is only a claim. First find out if it is real, and how it began. The log of the computer is short, and it reads like a story: a file arrives, and some minutes later somebody opens it.
? `cat ~/incident/ws-owen.log`
? Look for the line in which a program is started with a file from the folder Downloads.
? At **07:58**, wscript.exe ran the file invoice-7731.js. An invoice is not a script.
~ ans 07:52: At this time the file was only saved. When was it started?
~ ans 08:05: This is the alarm. It began earlier.
~ prog cat
## talk > The phases
You know this pattern: the same address, at the same second of every minute. The program asks its master for orders. This address is your most important trace, because every other infected computer calls it as well.
? Look at the lines with `connection`.
? `grep connection ~/incident/ws-owen.log`
? It is **203.0.113.50**.
~ prog grep
## panic > Contain it, but gently
Owen is afraid and wants it to be over. His idea sounds good, and many people do it like this. In the Incident Desk every step costs minutes, and you see what it does. Follow his advice now, and watch the counter of the evidence.
? In the group `Contain`, press `Pull the power plug of ws-owen`.
? Then `Set ws-owen up again from a clean source`, in the group `Remove and recover`.
? Look at the right side: the memory and the disk are gone. Nobody can find out any more what was read.
~ if inc.ev.mem == lost: The memory is gone. Now the second half of his advice: `Set ws-owen up again from a clean source`.
# Again, and better
## contain > Contain it, but gently
Start again. The clock is back at 08:05. In twelve minutes the program will begin to lock the files on `files01`. You may look around a little, but not for long. Stop it so that it reaches nobody and still keeps its memory.
? Press `Start again` at the top right, and confirm.
? Looking closely costs 5 minutes. Then you should act.
? `Cut ws-owen off the network`. The computer stays on.
~ if inc.host.files == encrypted: Too late, files01 is locked. Press `Start again`, and cut the computer off in the first minutes.
~ if inc.plug > 0: The plug stops it, but it also destroys the memory. Press `Start again`.
## evidence > Evidence
The computer sits alone now, and it cannot hurt anybody. You have time for the evidence. The memory lives only as long as there is power, the disk is patient. If you begin with the disk, forty minutes pass, and in that time anything can happen.
? What disappears first?
? First the memory, then the disk.
? `Save the memory of ws-owen`, and then `Copy the disk of ws-owen`.
~ if inc.ev.mem == lost: The memory is gone already. Press `Start again`.
~ if inc.image > 0 && !inc.mem: You began with the disk. It worked this time, but the memory should come first. Press `Start again` for the right order.
~ if earlier(image, mem): Both are saved, but in the wrong order. Press `Start again`: what disappears first comes first.
## hash > Evidence
Two files, and maybe a court will look at them in a year. How do you prove then that nobody has changed them? With a fingerprint that you write down today. Go to the terminal.
? The files are in `~/evidence`. If the folder is empty, first save memory and disk in the Incident Desk.
? `sha256sum` prints the fingerprints, and `>` writes them into a file.
? `cd ~/evidence`, then `sha256sum memory.img disk.img > SHA256SUMS`
! cd ~/evidence
! sha256sum memory.img disk.img > SHA256SUMS
~ cmd /sha256sum (?!.*>)/: You see them now, but they are not written down. Add `> SHA256SUMS`.
~ prog sha256sum
# Not alone
## scope > How far did it get?
One alarm does not mean one computer. Search for the traces that you know: the address, the file, the entry in the autostart. Hurry, because in the second half of the morning something may wake up of which nobody knows yet.
? In the group `Find out` there is a step that searches everywhere.
? It finds a second computer. What do you do with it?
? `Search all computers for the same traces`, and then `Cut ws-grace off the network`.
~ if inc.scope > 0: There it is: ws-grace. Cut it off, before it begins.
~ if inc.event.second: ws-grace has begun as well. Press `Start again`, and search earlier.
## tell > Talk
While you work, fourteen people sit in front of their computers and have the same mail in their mailbox. And Mary should not hear about it from a customer. The world outside can wait until there are facts.
? One person must be able to decide. And all the others must know what they should not open.
? Mary and the staff. Not the internet.
? `Call Mary`, and `Tell the staff what to do`.
~ if inc.post > 0: The post is out, and it names a guilty person. This cannot be taken back. Press `Start again`.
~ if inc.mary > 0: Mary knows it. Now the staff.
~ if inc.staff > 0: The staff knows it. Now Mary, who decides about the rest.
# Back to work
## clean > Come back
Now remove it completely. Both computers get a new start from a clean source. A cleaned system is never quite sure. New passwords, because the old ones are in strange hands. And the door through which it came must be closed, or you meet again next week.
? The disk must be saved before you set the computer up again.
? For the way in, you must have looked at the alarm more closely.
? `Set ws-owen up again`, `Set ws-grace up again`, `New passwords`, `Close the way in`, and then `Give both computers back`.
~ if inc.wipe > 0 && !inc.wipegrace: ws-grace is still infected. It must be set up again, too.
~ if inc.ev.disk == lost: The computer was set up again before its disk was saved. Press `Start again`.
~ if inc.wipegrace > 0 && !inc.hole: The way in is still open. The next mail of this kind comes for sure.
## end > Come back
Everybody works again, and you would like to go home. One step is left, and most companies leave it out. Three questions: what happened, what went well, what do we change? Not among them: who was it.
? The last step is in the group `Afterwards`.
? If something went wrong on your way, `Start again` is not a shame. In reality this is called an exercise.
? `Meeting: what happened, what went well, what do we change?` Then read `Looking back` on the right side.
~ if inc.over && inc.ev.mem != saved: The incident is closed, but the memory was never saved. Press `Start again`, and save it before you set the computer up again.
~ if inc.over && inc.ev.disk != saved: The incident is closed, but the disk was never saved. Press `Start again`.
~ if inc.over && inc.host.files != ok: The incident is closed, but files01 was hit. Press `Start again`, and be faster.
## press > Talk
Paige has three drafts. One of them hides everything, one of them says far too much, and one is right. Imagine that you are the customer, and read each of them twice: today, and in a week, when everybody knows more.
? If you deny it and it comes out, nobody believes you any more.
? Do you know that it was a state? Do you know that no data was stolen?
? `What we know, what we do, and when we write again`
~ if mail.press.reply == deny: Two people have already heard of it. Tomorrow it is in the newspaper, together with this mail. Press `Reset` to try it again.
~ if mail.press.reply == guess: Count the guesses: a state, professionals, no data stolen. And it blames a colleague. Press `Reset` to try it again.
## custody > Evidence
One last thing, from last year. The police give evidence back that lay in a cupboard for a year. On the first day somebody had written down the fingerprints. Do they still fit? If not, the list of people tells you where the gap is.
? Go to the folder: `cd ~/handover`
? `sha256sum -c SHA256SUMS`
? **signin.log** has FAILED. In March somebody had "only a quick look", and nobody knows who. In front of a court, this file is worth nothing any more.
~ ans firewall.log: This one is OK. Look for FAILED.
~ ans custody.txt: This is the list of people. It says when it could have happened. Which piece of evidence was changed?
~ cmd /sha256sum -c .*handover/: The names in the list have no folder. Go there first: `cd ~/handover`.
