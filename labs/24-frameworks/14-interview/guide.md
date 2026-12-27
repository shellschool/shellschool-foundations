# The evening before
## read > One evening of preparation
Owen has read the invitation six times, but only the day and the hour. There is much more in it: who will be there, what will happen, and even an offer of help. Read it for him, slowly.
? The mail is from Alison Grey.
? Add up the parts, or read the line in bold.
? **90** minutes: 15 with personnel, 45 with the team, and then his questions.
~ ans 60: These are the first two parts. After that there is time for questions.
~ ans 45: This is the part with the team.
## news > One evening of preparation
Most candidates only know the name of the company. Ten minutes of reading are enough to be different. Two short texts are in the folder. Look for something that has to do with this job, and that you can mention.
? `cat ~/northgate/*.txt`
? The newspaper has a story from October.
? They caught **false invoices**, because an employee called back.
~ prog cat
## star > A story in four parts
"Tell us about a difficult situation." Owen has a good story, but he always begins in the middle and excuses himself at the end. Sort his sentences. Two of them should better stay at home.
? What was the situation? Why was it up to him? What did HE do? What came out of it?
? Bad words about others, and doubts about one's own story, go into the last column.
? Situation: September. Task: nobody else. Action: called, wrote down. Result: within an hour, a list. Leave out: accounting, sorry.
~ if lane.star.n >= 6: Nearly. Look at the red cards.
# Eleven o'clock
## hr > What they want to find out
You are Owen now. Judith asks four questions, and all four come in nearly every interview. For each answer you see what she thinks about it. One weak answer is allowed.
? Short, concrete, and with a reason. Did you read something about the company?
? Never speak badly about others. And a real weakness comes with what you do about it.
? "I plan departures ...", "I read in the newspaper ...", "I like it there ...", "I still know too little about network traffic".
~ if talk.hr.result == weak: Too many weak answers. Press `Start again`, and read the reasons.
~ if talk.hr.bad >= 1: One weak answer is allowed. Think of what she writes on her page.
## tech > When you do not know it
Now it gets technical. But look at what is really tested here: can one follow your thoughts, do you say what you do not know, and do you know the limit? The third question is made so that you cannot know the answer.
? Tell your steps, not only the result.
? With the unknown word: say that you do not know it, say what is near it, say how you would find out.
? "I first asked what is normal ...", "It looks like a guessed password ...", "I do not know it. I know that Kerberos ...", "I would not touch it without a written permission".
~ if talk.tech.result == weak: Too many weak answers. Press `Start again`.
~ if talk.tech.know == make: Never invent something. Peter knows the answer.
# The task on the computer
## from > The practical task
Alison turns the screen round: a log from a mail server, fifteen minutes. Do not read all the lines. First ask who got in at all, then compare: what is normal on this server, and what is different?
? `grep Accepted ~/test/auth.log` shows all who got in.
? Alison and Peter sign in with a key, from 10.8.0.x. One line is different.
? `Accepted password` comes from **198.51.100.140**.
~ ans 203.0.113.9: He tried a lot, but he never got in. Look for Accepted.
~ ans 10.8.0.34: This is Peter. He mistyped his password once and then used his key.
~ prog grep
## acc > The practical task
In the same line stands the account. Think about it for a moment: this is no person. An account of a program, with a password that can be guessed, and that works from the internet. Three mistakes in one line.
? Look at the word after `for`.
? `grep 'Accepted password' ~/test/auth.log`
? The account is called **backup**.
~ prog grep
## tries > The practical task
"How often did he try it before?" asks Peter. The number belongs in the note, because it shows that somebody guessed, and that it was not a colleague who mistyped his password. Count only this account and this address.
? `grep -c` counts the lines that fit.
? `grep -c 'Failed password for backup' ~/test/auth.log`
? He failed **23** times.
~ ans 62: These are all failures of all addresses. Only the ones for backup.
~ ans 38: These are the tries of the other address, for accounts that do not exist.
~ prog grep
## note > The practical task
Finding it is half of the task. The other half is a note that somebody can use at six in the morning without calling you. From where, which account, when, and what must happen next. Two sentences are enough.
? The time of the success stands in the line with `Accepted password`.
? Write the file with `echo '...' > ~/test/answer.txt`, or with an editor.
? `echo '198.51.100.140 guessed the password of the account backup: 23 failures, success on 17 Nov at 03:41. Next: lock the account, block the address, check what happened after 03:41, inform the response team.' > ~/test/answer.txt`
! echo '198.51.100.140 guessed the password of the account backup: 23 failures, success on 17 Nov at 03:41. Next: lock the account, block the address, check what happened after 03:41, inform the response team.' > ~/test/answer.txt
~ if exists(/home/learner/test/answer.txt) && !has(/home/learner/test/answer.txt, /next/i): What shall the next shift do? Add a sentence that begins with Next.
~ if exists(/home/learner/test/answer.txt) && !has(/home/learner/test/answer.txt, /3:41/): When did he get in? Take the time from the line with Accepted.
~ prog echo
~ prog nano
# Until the end, and after it
## ask > Your questions
"What would you like to know?" Now you ask. Whoever says "nothing, thank you" gives away the best part. Nine questions lie on the board. Some tell you how the work really is, some have a better moment, and three of them hurt you.
? Second tab of the Sorting Board.
? What stands on the website, you do not ask. And one of the questions shows that he has done something without permission.
? Ask it now: shift, teacher, bad day, half a year. Later: weekend work, holiday. Not like this: what the company does, boss, firewall.
~ if lane.ask.n >= 7: Nearly. Look at the red cards.
## end > Your questions
Everybody is tired, and now two questions come that have thrown many people off course. One of them should not be asked at all. The other one is meant kindly, and still you should not say yes at once.
? Friendly, clear, and back to the work.
? An offer is something that one reads. Say until when you will answer.
? "I would like to stay with the job ...", then "I would be very happy. When I have it in writing ..."
~ if talk.end.result == weak || talk.end.result == fine: There was a weak answer. Press `Start again` and take the calm way both times.
## after > Afterwards
Two weeks later there is a mail. It is not the one that Owen had hoped for. Now it shows who wants to work in this field for a long time. There are three ways to react. One of them opens a door.
? Read the mail to the end. What did they like, and what comes in spring?
? Ask for one single thing that you can improve.
? `Thank you, and one question`
~ if mail.result.reply == angry: Now the door is closed. Choose again.
~ if mail.result.reply == silent: Nothing happens, and that is a pity. Choose again.
