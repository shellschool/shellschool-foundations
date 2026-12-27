# Pain and diamonds

## What you'll learn
- Which of your alarms hurt an attacker, and which only tickle him
- The four corners of an attack
- How to get from one event to the next one: pivoting
- What a shared trace proves, and what it does not

## Indicators
When you have seen an attack, you know things about the attacker: a file, an address, a name. Such a thing by which you can recognise him again is called an **indicator of compromise**, or **IOC**. You put it on a list, and your systems look for it.

This works at once, and nearly without false alarms. But the attacker notices that he does not get through any more. Then he changes something, and your list is old. The question is only: how much work is it for him?

## The Pyramid of Pain
In 2013, the security expert David Bianco drew a pyramid. At the bottom are the things that an attacker changes in a second, at the top the things that really hurt him:

| Level | Example | To change it, he must | In his words |
|---|---|---|---|
| **TTPs** | A document starts a hidden shell | learn another way of working | Tough |
| **Tools** | One program in all its versions | find or write another one, and learn it | Challenging |
| **Network and host artefacts** | A mistake in his User-Agent, a folder that he always uses | change his program | Annoying |
| **Domain names** | cdn.tide-update.example | register a new name, pay, wait | Simple |
| **IP addresses** | 203.0.113.50 | rent another server, use a proxy | Easy |
| **Hash values** | The SHA-256 of a file | change one byte | Trivial |

The lower levels are not useless. They are quick to use and very exact. But whoever only collects hashes and addresses runs behind the attacker forever. For the price of a few minutes of his time, he costs you hours.

The upper levels take you longer: a rule for a way of working must be written, tested and looked after, as you did in the last lab. But it still works in a year.

(The times in the simulation are examples, to show the difference between the levels.)

## The diamond model
The second classic, also from 2013, was made by Sergio Caltagirone, Andrew Pendergast and Christopher Betz. It says: every single event of an attack has four corners.

- **Adversary:** who? Often you only know habits, such as his working hours.
- **Capability:** with what? Malware, tools, tricks.
- **Infrastructure:** over what? Servers, addresses, domains, mail accounts.
- **Victim:** against whom? A person, a computer, a company.

In one sentence: an *adversary* uses a *capability* over some *infrastructure* against a *victim*.

A normal program can be a capability too, if he uses it as a tool. And if you do not know a corner, leave it empty. An empty corner is a question, not a mistake.

## Pivoting
The four corners are connected. You stand on one of them and ask: *what else* belongs to it? This is called a **pivot**, a turn:

- What else has talked to this address?
- Which other victims have met this file?
- Which other domains were registered in the same way?

```
grep -l 203.0.113.50 ~/events/*.txt        which reports have this address?
```

In the window Diamond, a small magnifying glass stands beside every value that is in the right corner. You can also write a value into the field on the left. New events appear in the list.

So one event becomes two, then three. Several events that belong together are called a **campaign**.

## What a link is worth
Two attacks with the same trace do not always belong together. Ask: **how rare is this trace?**

| Shared | Worth |
|---|---|
| A domain that somebody registered for himself | Strong |
| A tool that is not public | Strong |
| An address | Medium. Servers are rented, and next week somebody else has it |
| A tool that everybody can download | Weak |
| A program of Windows | Nothing |

And even three connected attacks do not tell you *who* sits behind them. To name a person, group or country is called **attribution**. It needs many kinds of evidence, and traces can be faked: a time, a language, a foreign word in the code. For your defence you do not need a name. You need to know how he works.

## Four models together
You now have four tools for the same subject. They do not compete:

- **Kill chain:** how far did he get?
- **ATT&CK:** how exactly did he do it, and would we notice it?
- **Pyramid of Pain:** which of our alarms are worth the work?
- **Diamond:** which events belong together?

## Walkthrough
1. Pyramid of Pain: click on `Hash values`, then three times on the button for the next wave.
2. Only the first one was stopped: 2 got through.
3. Board: two fingerprints, two addresses, one domain, two artefacts, one tool, two ways of working.
4. `Start again`, click on `TTPs`, let one wave come: he gives up.
5. He needs 21 days.
6. Diamond: WS-12 is the victim, 203.0.113.50 the infrastructure, kit.exe and tar.exe the capability, the working hours belong to the adversary.
7. Pivot on 203.0.113.50: Harbourline and Calder Marine, so 2.
8. Pivot on cdn.tide-update.example: Seaham Freight.
9. Pivot on tar.exe: Fernhill Bakery.
10. No. What everybody has connects nobody.
11. We do not know who it is. Pass on draft B.
12. Second board: one card for the kill chain, two for ATT&CK, one for the pyramid, two for the diamond.

## Further reading
- [David Bianco: The Pyramid of Pain](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html)
- [The Diamond Model of Intrusion Analysis (PDF)](https://apps.dtic.mil/sti/pdfs/ADA586960.pdf)
