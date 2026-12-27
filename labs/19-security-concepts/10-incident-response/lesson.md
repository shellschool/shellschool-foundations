# The clock is running

## What you'll learn
- The phases of an incident, and why their order matters
- To contain something without destroying the evidence
- To prove that evidence was not changed
- Whom to tell what, and when

## The phases
An **event** is anything that happens in a system. An **incident** is an event that harms the goals of security, or is about to. When it comes, nobody has time to think about basics. That is why there is a fixed order:

| Phase | Question | Examples |
|---|---|---|
| **Preparation** | Are we ready? | Plan on paper, telephone numbers, backups, practice |
| **Detection and analysis** | Is it real? How far did it get? | Look at the alarm, search all computers for the same traces |
| **Containment** | How do we stop it from spreading? | Cut off, lock accounts, block addresses |
| **Eradication** | How do we remove it completely? | Set up again, new passwords, close the way in |
| **Recovery** | How do we work again? | Give back, restore, watch closely |
| **Lessons learned** | What do we change? | A meeting without blame |

Different guides cut the phases in different places. In April 2025, NIST published Revision 3 of SP 800-61. It does not draw a circle of its own any more, but connects the work with the six functions of the Cybersecurity Framework: Govern, Identify, Protect, Detect, Respond, Recover. The steps for the people at the keyboard stay the same.

In reality you go back and forth. You contain one computer, search again, and find the next one.

## Contain it, but gently
The attacker works while you work. So stop the spread early. But how?

| Way | Good | Bad |
|---|---|---|
| Cut off the network, leave it on | It reaches nobody, and the memory stays | The program still runs on this one computer |
| Pull the plug | Everything stops at once | The memory is gone for ever |
| Watch and wait | You learn more about the attacker | He goes on. Only for experts, and with a decision from above |

Mostly the first one is right. If files are being locked at this second and you cannot cut the network, then pull the plug. Data that is still there is worth more than evidence.

## Evidence
You need to know how it began, what was read, and whether it is over. Insurance companies, authorities and courts ask as well. So before you clean up, save what you will need.

**First what disappears first.** This is called the **order of volatility**:

1. Memory, running programs, open connections: gone when the power goes
2. The disk: gone when you set the computer up again
3. Logs on other computers: gone when they are overwritten, often after some weeks
4. Backups, paper

**Prove that nothing was changed.** Right after saving, calculate a fingerprint, and write it down somewhere else:

```
cd ~/evidence
sha256sum memory.img disk.img > SHA256SUMS
sha256sum -c SHA256SUMS
memory.img: OK
disk.img: OK
```

Then work only with copies, never with the original.

**Write down who had it.** A **chain of custody** is a list: when, from whom, to whom, why. If there is a gap in it, nobody knows what happened in that time. A fingerprint that does not fit any more proves that something did.

And from the first minute, somebody writes a **log of the incident**: time, what was seen, what was done, by whom. In three days nobody will remember it.

## How far did it get?
The alarm shows you one computer. Take its traces (an address, a file name, an entry in the autostart) and search for them **everywhere**. Only when you know all of them, clean up all of them, at the same time.

Otherwise two things happen. The one that you missed begins again next week. And the attacker sees that you have noticed him, and changes his tools.

## Talk
Technology is only one half. The other half is people who do not know what is going on.

| Who | When | What |
|---|---|---|
| The management | At once | What we know, what we do, what we need from you |
| The staff | Early | What to do and what not to do, whom to call |
| Customers, partners | When there are facts, and before the newspaper | What happened, what it means for you, when we write again |
| Authorities | When the law demands it, within the time that it sets | See the next lab |
| The public | One voice, one person | Only facts |

Three rules for every text:

1. **Only what you know.** "We are still examining it" is a good sentence.
2. **No guilty person, no guess who it was.**
3. **Say when the next news comes**, and keep it.

Use a way that the attacker cannot read. If he is in the mail system, the telephone is better.

## Come back
To recover means: everybody works again, on clean systems. A computer on which a stranger had full rights is not repaired, it is set up again. New passwords come from a clean computer. And if you do not close the way in, he comes back through the same door.

Afterwards watch closely for a while. Then sit down together: What happened, and when? What went well? What was missing? What do we change, who does it, until when? Do not ask who is guilty. The next time, you want people to call you again.

## Walkthrough
1. `cat ~/incident/ws-owen.log`: the script was started at 07:58.
2. It calls 203.0.113.50 every minute.
3. `Pull the power plug`, then `Set ws-owen up again`: memory and disk are lost.
4. `Start again`, then `Cut ws-owen off the network` within the first minutes.
5. `Save the memory of ws-owen`, then `Copy the disk of ws-owen`.
6. `cd ~/evidence`, then `sha256sum memory.img disk.img > SHA256SUMS`
7. `Search all computers for the same traces`, then `Cut ws-grace off the network`.
8. `Call Mary`, and `Tell the staff what to do`.
9. `Look at the alarm more closely`, `Close the way in`, set up both computers again, new passwords, then `Give both computers back`.
10. `Meeting: what happened, what went well, what do we change?`
11. Mailbox, Paige: `What we know, what we do, and when we write again`.
12. `cd ~/handover`, then `sha256sum -c SHA256SUMS`: `signin.log` was changed, probably in March, when nobody knows who had it.

## Further reading
- [NIST SP 800-61 Rev. 3: Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-86: Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [NCSC: Incident management](https://www.ncsc.gov.uk/collection/incident-management)
