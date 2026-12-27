# Eight alerts before coffee

A list of alerts is like a waiting room. Somebody has a cold, somebody has a broken arm, and somebody is quietly having a heart attack in the corner. **Triage** means: look at everybody briefly, find the heart attack, and only then begin with the rest.

## What you'll learn
- In which order to work
- How to decide with facts: true, benign, false
- The difference between verdict and severity
- When several alerts are one story
- What a trick with the telephone looks like in the logs

## The order
1. **Severity**, as the rule guessed it. Critical first.
2. **Value**: a domain controller before the laptop at the reception.
3. **Still going on?** Somebody who is inside now comes before somebody who failed yesterday.
4. **Several alerts about the same person, address or computer?** That is rarely an accident.

Give every alert a short first look, five minutes at most. In a second round, go deep where it is worth it.

## Five questions
| Question | Where you find it |
|---|---|
| **What** exactly does the rule claim? | In the text of the alert |
| Did that **really happen**? | "Look at the events" |
| **Who** is that? The computer, the person, the address | Click on it: "Who is this?" |
| Is there a **harmless reason**? | Planned work, travels, the normal habit |
| What came **before and after**? | Search the same user or address, an hour wider |

### Planned work
Good companies keep a list of **changes**: who does what, and when. Many alerts explain themselves there. Two warnings:

- The list must fit **exactly**: the same person, computer, time. "Martin does something on Tuesday" is not enough.
- Check the **end** too. A right that was given for one hour must be gone after one hour.

Attackers like planned work, because everybody expects strange things then.

## Three verdicts
| Verdict | Ask | Example |
|---|---|---|
| **True positive** | It happened, and somebody wanted harm | A stranger signs in as Peter |
| **Benign positive** | It happened exactly as claimed, and it was expected | A planned scan |
| **False positive** | It did **not** happen as claimed | The rule looks for a tool, and finds a document with the same letters |

The test for the last two: **is the sentence of the rule true?** "Somebody scans" was true. "Somebody started nc" was not.

Why it matters: a false positive goes to the person who repairs the rules. A benign positive may need an **exception**, for example "sec01, Thursday, 22:00". If you mix them up, a good rule gets broken, or a bad one stays.

## Severity is something else
The verdict says **what** it is. The severity says **how bad** it is.

| | Small damage | Great damage |
|---|---|---|
| **Has worked** | medium | critical |
| **Was stopped** | low | medium |

An attack on the web server that got only error 400 is true, and low. A sign-in that worked, from a stranger, into the file server, is true and critical, whatever number the rule has given it. **You may correct the severity.** That is a part of your work.

## One night, one telephone
Many companies use an app as second factor: after the password, the telephone asks "Is that you?", and you press yes. An attacker who has the password lets it ask. Again, and again, at three in the morning. After the fourteenth time, some people press yes, because they want to sleep, or by mistake. This is called **MFA fatigue** or **push bombing**. In September 2022 it was a part of the attack on Uber: a contractor finally pressed yes.

In the VPN log it looks like this:

```
action=failure user=... mfa="denied by user"        many times, a minute apart
action=success user=... mfa="approved"              once is enough
```

The important thought: the telephone is asked only **after the right password**. So the very first "denied by user" that the owner did not cause himself already means: the password is known. Do not wait for the yes.

What helps: apps that show a number which must be typed (**number matching**), a limit for the questions, and hardware keys. And a rule: more than three times "denied" in ten minutes makes an alert.

## From alert to case
When it is real, make a **case**. All alerts that belong to the same story go into it, also the small ones. An alert that says "medium" may be the most important page of a critical story.

Then **stop it**, as far as you may:

- **Lock the account.** This closes all of its sessions. A new password alone does not throw out somebody who is already signed in.
- Then the rest: which files, which computers, which other accounts from the same address?

And **hand it over**. The second line needs from you: what happened, when, how you know it, what you have done already, what is open. For example:

> 18 Nov, 02:58 to 03:11: 14 requests to Peter's telephone from 203.0.113.66 (VN), denied. 03:12 approved. The visitor got 10.20.9.136 and took 1.9 GB from files01 until 03:41. Account locked at 09:20. Open: what was in the 1.9 GB? Who else was tried from there?

## Walkthrough
1. On the page Alerts, choose "Most severe first".
2. `cat ~/changes.txt`, then "Look at the events". There are two events. Close it as benign positive.
3. Open A-2104 and look at its events. Count the `denied by user`.
4. Click on the address, "Who is this?".
5. In the alert, change the severity, then "Put into a case...", "A new case".
6. "Respond...", "Lock an account".
7. Which address did the visitor get from the VPN? (`assigned`) Search the other alerts for it.
8. Cases, open the case, write a note, and choose the owner.
9. to 12. For each: read the claim, look at the events, look into the list, decide, and write one sentence.

## Further reading
- [ATT&CK T1621, Multi-Factor Authentication Request Generation](https://attack.mitre.org/techniques/T1621/)
- [Implementing Number Matching in MFA Applications, CISA](https://www.cisa.gov/sites/default/files/publications/fact-sheet-implement-number-matching-in-mfa-applications-508c.pdf)
- [Incident Response Recommendations and Considerations, NIST SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Uber security update, September 2022](https://www.uber.com/newsroom/security-update/): the telephone that would not stop, told by the company itself
