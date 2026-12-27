# The interview

Northgate Foods has invited Owen, and you practise with him. Prepare the stories, survive the question to which you do not know the answer, solve a small task on a real log, and ask good questions back.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/14-interview) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The evening before

### 1. Read the invitation in the **Mailbox**. How many minutes will the whole appointment take?

Owen has read the invitation six times, but only the day and the hour. There is much more in it: who will be there, what will happen, and even an offer of help. Read it for him, slowly.

- The mail is from Alison Grey.
- Add up the parts, or read the line in bold.

**Answer:** `90`

### 2. Prepare yourself: the folder `~/northgate` has two texts about the company. What did they catch in time?

Most candidates only know the name of the company. Ten minutes of reading are enough to be different. Two short texts are in the folder. Look for something that has to do with this job, and that you can mention.

- `cat ~/northgate/*.txt`
- The newspaper has a story from October.

**Answer:** `false invoices`

### 3. Put the best story of Owen into four parts, on the **Sorting Board**. Two sentences do not belong in it

"Tell us about a difficult situation." Owen has a good story, but he always begins in the middle and excuses himself at the end. Sort his sentences. Two of them should better stay at home.

- Situation: September.
- Task: nobody else.
- Action: called, wrote down.
- Result: within an hour, a list.
- Leave out: accounting, sorry.

## Eleven o'clock

### 4. The first quarter of an hour: talk with Judith from personnel, in **Talk**

You are Owen now. Judith asks four questions, and all four come in nearly every interview. For each answer you see what she thinks about it. One weak answer is allowed.

- "I plan departures ...", "I read in the newspaper ...", "I like it there ...", "I still know too little about network traffic".

### 5. Now the team: Alison and Peter

Now it gets technical. But look at what is really tested here: can one follow your thoughts, do you say what you do not know, and do you know the limit? The third question is made so that you cannot know the answer.

- "I first asked what is normal ...", "It looks like a guessed password ...", "I do not know it.
- I know that Kerberos ...", "I would not touch it without a written permission".

## The task on the computer

### 6. The practical task. In `~/test/auth.log`: from which address did somebody get in who should not have?

Alison turns the screen round: a log from a mail server, fifteen minutes. Do not read all the lines. First ask who got in at all, then compare: what is normal on this server, and what is different?

- `grep Accepted ~/test/auth.log` shows all who got in.
- Alison and Peter sign in with a key, from 10.8.0.x. One line is different.

**Answer:** `198.51.100.140`

### 7. With which account?

In the same line stands the account. Think about it for a moment: this is no person. An account of a program, with a password that can be guessed, and that works from the internet. Three mistakes in one line.

- Look at the word after `for`.
- `grep 'Accepted password' ~/test/auth.log`

**Answer:** `backup`

### 8. How many times had he failed with this account before?

"How often did he try it before?" asks Peter. The number belongs in the note, because it shows that somebody guessed, and that it was not a colleague who mistyped his password. Count only this account and this address.

- `grep -c` counts the lines that fit.
- `grep -c 'Failed password for backup' ~/test/auth.log`

**Answer:** `23`

### 9. Write your answer into `~/test/answer.txt`: address, account, the time of the success, and what should happen next

Finding it is half of the task. The other half is a note that somebody can use at six in the morning without calling you. From where, which account, when, and what must happen next. Two sentences are enough.

```
echo '198.51.100.140 guessed the password of the account backup: 23 failures, success on 17 Nov at 03:41. Next: lock the account, block the address, check what happened after 03:41, inform the response team.' > ~/test/answer.txt
```

## Until the end, and after it

### 10. "What would you like to know?" Sort your questions on the second board

"What would you like to know?" Now you ask. Whoever says "nothing, thank you" gives away the best part. Nine questions lie on the board. Some tell you how the work really is, some have a better moment, and three of them hurt you.

- Ask it now: shift, teacher, bad day, half a year.
- Later: weekend work, holiday.
- Not like this: what the company does, boss, firewall.

### 11. The last five minutes: third tab of **Talk**

Everybody is tired, and now two questions come that have thrown many people off course. One of them should not be asked at all. The other one is meant kindly, and still you should not say yes at once.

- "I would like to stay with the job ...", then "I would be very happy.
- When I have it in writing ..."

### 12. Two weeks later, there is an answer in the **Mailbox**. React to it

Two weeks later there is a mail. It is not the one that Owen had hoped for. Now it shows who wants to work in this field for a long time. There are three ways to react. One of them opens a door.

- `Thank you, and one question`
