# The cyber kill chain

## What you'll learn
- The seven steps of an attack, and what happens in each
- Which trace each step leaves, and in which log
- Why an attacker needs all steps, and you need only one
- Where this model stops being useful

## Seven steps
In 2011, three people of the company Lockheed Martin published a paper about attacks on their network. They had seen that these attacks always ran in the same order, and borrowed a word from the military: a **kill chain** is the row of steps from finding a target to hitting it.

| Step | What the attacker does | Where you may see it |
|---|---|---|
| 1. **Reconnaissance** | Collects information about the victim: names, partners, systems | Log of the website, often nowhere |
| 2. **Weaponization** | Builds the weapon at home, for example a document with a hidden program | Nowhere. At most later, in the properties of the file |
| 3. **Delivery** | Sends it: by mail, website, USB stick | Mail server, proxy |
| 4. **Exploitation** | His code runs for the first time, through a hole or through a person who clicks | Log of programs |
| 5. **Installation** | Settles in, so that a restart does not throw him out | Log of programs, registry, scheduled tasks |
| 6. **Command and control** (C2) | His program asks him for orders | Proxy, firewall, DNS |
| 7. **Actions on objectives** | Does what he came for: steal, encrypt, destroy | File server, proxy, and often the customers |

(Weaponization is American spelling. The names of the steps are always written like this.)

## A chain can break
Each step needs the one before it. If the mail does not arrive, nobody can open it. If the program cannot call home, he cannot give orders. So for you it is enough to stop **one** step.

Two rules follow from this:

- **The earlier, the cheaper.** A blocked mail costs nothing. A blocked connection to the outside means: his program is already in the house, and somebody has to clean up.
- **Never rely on one link.** Each measure fails sometimes. So put measures at different steps. If one does not work, the next one waits. This is **defence in depth**.

And when you have stopped an attack at step 6, do not only be happy. Ask why steps 3, 4 and 5 went through.

## Reading the traces
For every step you need another log. They fit together by time and by the address of the computer.

**Website**, one line per request. The first field is the address of the visitor, the seventh is the page:

```
198.51.100.61 - - [09/Nov/2026:22:14:03 +0000] "GET /... HTTP/1.1" 200 5120

grep '09/Nov/2026:22' ~/case/web.log                 only 22:00 to 22:59 on 9 November
```

**Mail:** `grep docm ~/case/mail.log` finds documents with macros. A **macro** is a small program inside of a document.

**Programs.** In `process.csv` each line has time, user, parent, program and command. The **parent** is the program that started the other one. A program for documents that starts PowerShell is nearly always an attack.

**Proxy.** All web requests of the office go through it. The last field is the number of bytes that were sent *out*:

```
2026-11-12 08:53:10 10.20.4.66 POST http://... 200 312

grep 10.20.4.66 ~/case/proxy.log | grep POST         what did this computer send?
sort -n -k7 ~/case/proxy.log | tail -3               the three largest requests
```

Small requests with the same distance in time are a **beacon**, like the light of a lighthouse. People do not surf like that. Programs do.

## How long was he there?
The time between the first success of an attacker and the moment when somebody notices him is called **dwell time**. In this case, a few seconds were enough for steps 4 and 5. But then he waited for days, until the evening of the theft. During all this time the beacon was in the log, and nobody looked.

This is normal. Delivery to installation takes minutes. What follows takes days or weeks. There lies your chance.

## Where the chain does not fit
The model is from 2011, and made for one kind of attack: a stranger brings malware into a network. It does not fit well when

- somebody is **inside already**, such as a colleague with normal rights,
- a **stolen password** is enough, and nothing is installed at all,
- you want to know **how** something was done. "Installation" can be a Run key, a scheduled task or a new service. For an alarm this is a great difference.

So use the chain for the question "how far did he get?", and to explain an attack to other people. For the question "how exactly?" there is ATT&CK, in the next lab.

There are newer relatives, such as the **Unified Kill Chain** with 18 phases, which mixes the chain with ATT&CK. You will meet the name. The idea stays the same.

## Walkthrough
1. Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and control, Actions on objectives.
2. `grep '09/Nov/2026:22' ~/case/web.log`: 198.51.100.61.
3. The first of the five pages is `/team.html`.
4. `grep docm ~/case/mail.log`: 08:41:07.
5. `grep powershell ~/case/process.csv`: the parent is docwriter.exe.
6. The next lines: tidesvc.exe writes itself into the Run key.
7. `grep 10.20.4.66 ~/case/proxy.log | grep POST`: cdn.tide-update.example.
8. 08:53:10, 09:03:10, 09:13:10: ten minutes.
9. `sort -n -k7 ~/case/proxy.log | tail -1`: 48210112 bytes.
10. Second board: one card for each step, two for the last one.
11. From 12 November 08:41 to 17 November 19:31: five full days.
12. Control Board: `Block unknown and new domains` and `Only allowed programs may start`, together 4,100 pounds. Then start the year.
13. Does the chain fit?: only the last step, no weapon, and it does not say how.

## Further reading
- [Lockheed Martin: Cyber Kill Chain](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html)
- [The paper of 2011 (PDF): Hutchins, Cloppert, Amin](https://www.lockheedmartin.com/content/dam/lockheed-martin/rms/documents/cyber/LM-White-Paper-Intel-Driven-Defense.pdf)
