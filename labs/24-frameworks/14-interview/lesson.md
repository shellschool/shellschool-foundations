# The interview

## What you'll learn
- To prepare an interview in one evening
- To tell your story in four parts
- What to say when you do not know the answer
- To solve a practical task so that others can follow you
- To ask questions back, and to deal with a refusal

## What they want to find out
Nobody expects a beginner to know everything. In an interview, the other side wants to answer three questions:

1. **Can this person do it, or learn it?** That is why there are tasks and technical questions.
2. **Will this person tell us when something goes wrong?** In security, this is worth more than knowledge.
3. **Do we want to spend an early shift with this person?**

And you want to find out something as well: is this a place where you can learn?

## One evening of preparation
- **The invitation.** Who will be there, how long, is there a task? If you need something so that you can take part well, such as a quiet room, more time or a step-free entrance, say so. That is normal.
- **The company.** Read its website and the news. You need two things: what does it live from, and what has happened lately?
- **The advertisement.** Take every condition, and think of one example from your work for it.
- **Three stories.** A difficult situation, a mistake, something you are proud of.
- **Your own work.** Look at your portfolio again. They will ask about it.

If the interview is by video, try the sound and the picture the day before.

## A story in four parts
"Tell us about a time when ..." For such questions there is a simple form, **STAR**:

| Part | Question | How long |
|---|---|---|
| **Situation** | Where and when? | Two sentences |
| **Task** | What was up to you? | One sentence |
| **Action** | What did *you* do? | The longest part |
| **Result** | What came out, and what did you learn? | Two sentences |

Say *I* where it was you, and *we* where it was the team. Leave out bad words about others and excuses.

## When you do not know it
It will happen. There is a good answer in three parts:

> "I do not know that. I know that ... *(what is near it)*. I would look it up in ... and then try ..."

Never invent something. The person who asks knows the answer. One invented answer makes him doubt the ten right ones.

And there is one question that sounds harmless: *"Could you get into ...?"* The right answer always contains the word **permission**.

## The practical task
Often you get a log, a small network or a piece of code. They look at your way, not only at the result.

1. Read the task to the end.
2. Say what you will do, then do it.
3. First count, then look at single lines.
4. If you get stuck, say what you have tried.
5. Write the result so that the next shift can use it.

For a log of sign-ins with SSH, these lines help:

```
grep -c 'Failed password' ~/test/auth.log                       how many failures?
grep 'Accepted' ~/test/auth.log                                 who got in?
grep 'Failed password' ~/test/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c
```

`Accepted publickey` means: signed in with a key. `Accepted password` means: with a password. Look at what is normal on this server, then at what is different.

A good note has four parts: from where, which account, when, and **what happens next**.

> 198.51.100.140 guessed the password of the account backup (23 failures, then success on 17 Nov at 03:41). Next: lock the account, block the address, check what happened after 03:41, inform the response team.

## Your questions
"What would you like to know?" is not politeness. It is part of the interview. Good questions:

- What does a normal shift look like?
- Who will teach me in the first three months?
- What was the last bad day, and what did you change after it?
- How will you know after half a year that I was the right person?

Do not ask what stands on the first page of their website. Money, holidays and contract are important. Their best place is when there is an offer. If they ask you earlier, answer calmly.

**Questions that they should not ask:** family plans, religion, illness, age. In many countries, a decision based on them is forbidden. You need not answer. Lead back to the work in a friendly way.

## Afterwards
- Write down which questions were asked. This is the best preparation for the next interview.
- An offer: ask for it in writing, read it, and answer by the agreed day.
- A refusal: it happens to everybody, and more often than people tell you. Say thank you, and ask for *one* thing that you can improve.

Practise aloud, with a friend or in front of a wall. In your head, every answer is good.

## Walkthrough
1. 90 minutes.
2. `cat ~/northgate/news.txt`: false invoices.
3. Board: September and holiday, nobody else, called and wrote down, found within an hour and a list. Leave out accounting and "sorry".
4. Judith: short and with a reason, the newspaper, towards something, network traffic.
5. Alison and Peter: steps, a guess with a reason, "I do not know it" with a way, permission.
6. `grep 'Accepted password' ~/test/auth.log`: 198.51.100.140.
7. The account is backup.
8. `grep -c 'Failed password for backup from 198.51.100.140' ~/test/auth.log`: 23.
9. The note as above, in `~/test/answer.txt`.
10. Ask now: shift, teacher, bad day, half a year. Later: weekend work, holiday. Not like this: the other three.
11. Friendly back to the work, and time to read the contract.
12. "Thank you, and one question".

## Further reading
- [National Careers Service (UK): interview advice](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)
- [National Careers Service (UK): the STAR method](https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method)
