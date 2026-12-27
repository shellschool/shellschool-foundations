# The clock is running

Five past eight, and the alarm rings. Every step costs minutes, and the attacker does not wait. Contain it, keep the evidence, talk to the right people, and bring the company back.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/10-incident-response) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## 08:05

### 1. Read `~/incident/ws-owen.log`. At what time did Owen start the file that began it all?

An alarm is only a claim. First find out if it is real, and how it began. The log of the computer is short, and it reads like a story: a file arrives, and some minutes later somebody opens it.

- `cat ~/incident/ws-owen.log`
- Look for the line in which a program is started with a file from the folder Downloads.

**Answer:** `07:58`

### 2. Which address does the new program call, once every minute?

You know this pattern: the same address, at the same second of every minute. The program asks its master for orders. This address is your most important trace, because every other infected computer calls it as well.

- Look at the lines with `connection`.
- `grep connection ~/incident/ws-owen.log`

**Answer:** `203.0.113.50`

### 3. Owen says: "Pull the plug, set it up again, done!" Try exactly this in the **Incident Desk**, and see what is lost

Owen is afraid and wants it to be over. His idea sounds good, and many people do it like this. In the Incident Desk every step costs minutes, and you see what it does. Follow his advice now, and watch the counter of the evidence.

- Look at the right side: the memory and the disk are gone.
- Nobody can find out any more what was read.

## Again, and better

### 4. Press `Start again`. This time, stop the program before it reaches `files01`, without losing the memory

Start again. The clock is back at 08:05. In twelve minutes the program will begin to lock the files on `files01`. You may look around a little, but not for long. Stop it so that it reaches nobody and still keeps its memory.

- `Cut ws-owen off the network`.
- The computer stays on.

### 5. Save the evidence: first what disappears first, then the rest

The computer sits alone now, and it cannot hurt anybody. You have time for the evidence. The memory lives only as long as there is power, the disk is patient. If you begin with the disk, forty minutes pass, and in that time anything can happen.

- `Save the memory of ws-owen`, and then `Copy the disk of ws-owen`.

### 6. Two files lie in `~/evidence` now. Write their fingerprints into `~/evidence/SHA256SUMS`

Two files, and maybe a court will look at them in a year. How do you prove then that nobody has changed them? With a fingerprint that you write down today. Go to the terminal.

```
cd ~/evidence
sha256sum memory.img disk.img > SHA256SUMS
```

## Not alone

### 7. Is it only this one computer? Search for the traces everywhere, and act on what you find

One alarm does not mean one computer. Search for the traces that you know: the address, the file, the entry in the autostart. Hurry, because in the second half of the morning something may wake up of which nobody knows yet.

- `Search all computers for the same traces`, and then `Cut ws-grace off the network`.

### 8. Two groups of people must know about it now. Tell them, and tell nobody else yet

While you work, fourteen people sit in front of their computers and have the same mail in their mailbox. And Mary should not hear about it from a customer. The world outside can wait until there are facts.

- `Call Mary`, and `Tell the staff what to do`.

## Back to work

### 9. Now remove it everywhere: both computers, the passwords, and the way in. Then give the computers back

Now remove it completely. Both computers get a new start from a clean source. A cleaned system is never quite sure. New passwords, because the old ones are in strange hands. And the door through which it came must be closed, or you meet again next week.

- `Set ws-owen up again`, `Set ws-grace up again`, `New passwords`, `Close the way in`, and then `Give both computers back`.

### 10. Close the incident with a meeting. Evidence saved, servers untouched: if your run was different, start again

Everybody works again, and you would like to go home. One step is left, and most companies leave it out. Three questions: what happened, what went well, what do we change? Not among them: who was it.

- `Meeting: what happened, what went well, what do we change?` Then read `Looking back` on the right side.

### 11. Paige has a question in the **Mailbox**. Choose the text that she can send to the customers

Paige has three drafts. One of them hides everything, one of them says far too much, and one is right. Imagine that you are the customer, and read each of them twice: today, and in a week, when everybody knows more.

- `What we know, what we do, and when we write again`

### 12. An older case came back from the police. Which of the three files in `~/handover` is not the original any more?

One last thing, from last year. The police give evidence back that lay in a cupboard for a year. On the first day somebody had written down the fingerprints. Do they still fit? If not, the list of people tells you where the gap is.

- Go to the folder: `cd ~/handover`
- `sha256sum -c SHA256SUMS`

**Answer:** `signin.log`
