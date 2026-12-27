# Case file: the Friday payment

## What you'll learn
- To rebuild an attack from several logs, step by step
- To save evidence first and act quickly all the same
- To decide who must hear about a breach
- To turn an incident into better protection

This is the last lab of the module. It needs a little of everything: mail, logs, evidence, the clock, controls and a report. There is nothing new to learn by heart. This page is a map for the case.

## Three questions
Every investigation answers the same questions, in this order:

1. **What do we know for sure?** Keller Ropes did not get any money. Grace has paid. So the money is somewhere else.
2. **How was it possible?** Go backwards in time. Each step needs the one before it.
3. **Is it still going on?** Whoever could read mails yesterday can probably do it today as well.

Do not begin with "who was it". You will probably never know, and you do not need it to close the door.

## Attacks without malware
In a **business email compromise**, nothing is broken. The attacker uses things that are allowed:

| Step | What he does | Trace |
|---|---|---|
| 1 | Sends a false sign-in page | The mail, its link |
| 2 | Signs in with the stolen password | An unknown address in the sign-in log |
| 3 | Makes a rule that copies mails to him, or hides answers | The list of rules in the mailbox |
| 4 | Reads for days or weeks | Nearly nothing |
| 5 | Writes at the right moment, from a domain with one other letter | The address of the sender |
| 6 | Waits for the money | The bank account |

Step 3 is the one that most people forget. **A new password does not remove a rule.** The mails still go out. So look for rules, open sessions, new devices and new accounts.

## Reading several logs together
One log tells one part of the story. The parts fit together by time, by address and by account. Take a trace from one log and look for it in the next:

```
grep 'user=paige' ~/case/signin.log | grep -v 'from=10.20.4.'     sign-ins from outside
grep 198.51.100.61 ~/case/portal-audit.log                        the same address in the portal
```

Know what is normal. Paige sometimes works from home, so not every address from outside is a stranger. The file `README` tells you her address there.

And be careful with failed tries. `wrong password` from somewhere in the world is daily noise. Look for `ok`.

Write a small table while you work: time, what happened, where it stands. That table is half of your report.

## Save, then act
Copy the logs before you change anything, and write down the fingerprints:

```
mkdir -p ~/evidence
cp ~/case/*.log ~/case/*.txt ~/evidence/
cd ~/evidence
sha256sum *.log *.txt > SHA256SUMS
```

Then look at what cannot wait. A bank transfer can sometimes be stopped, but only as long as the money has not arrived, and that is a matter of hours or minutes. So call the bank first. Everything that waits patiently comes later.

Do not delete the rule in the mailbox before the mailbox was saved. The rule is the proof.

## Who must hear about it
Money is one thing, the customer list is the other. It is personal data, and so the clock of the GDPR runs (this is no legal advice):

- Risk for the people unlikely: write it down.
- A risk: tell the authority, where possible within 72 hours after you became aware of it.
- A high risk: also tell the people.

72 hours are three days, and Saturday and Sunday count.

## So that it does not work again
Go through the chain and ask at each step: what would have stopped it here? Then choose controls at **different** steps, because the next attack will look a little different. It may come as a letter on paper, or from somebody inside.

And look at the people. Grace made a mistake for which no rule existed, and she spoke at once. That gave you one hour. How the company treats her decides how much time you will have the next time.

## Walkthrough
1. `helen@kelier-ropes.example`: an i instead of an l.
2. `cat ~/case/mail-rules.txt`: copies go to box.archive77@freemail.example.
3. `grep 'user=paige' ~/case/signin.log | grep -v 'from=10.20.4.'`: 198.51.100.61, for the first time on 2026-11-04 at 22:17.
4. The mail `Your mailbox will be locked tonight`: its link leads to harbourline-mail.example.
5. `grep 198.51.100.61 ~/case/portal-audit.log`: an export of customers-2026.csv with 3,100 lines.
6. `mkdir -p ~/evidence`, copy the four files, and write `SHA256SUMS`.
7. Incident Desk: `Call the bank` first, then `Lock the account of Paige`.
8. `Save the mailbox of Paige`, then new password, delete the rule, look into all mailboxes, tell Mary, call Keller Ropes, and the meeting.
9. The 72 hours end on 2026-11-21 at 09:14, a Saturday.
10. Decisions: the authority and the customers. Grace stays.
11. Control Board: second proof, call back, and the limit for exports: 2,900 pounds.
12. The report. The last field has no name in it.

## Further reading
- [FBI: Business email compromise](https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams/business-email-compromise)
- [NCSC: Business payment fraud](https://www.ncsc.gov.uk/section/respond-recover/ml-business-payment-fraud)
- [MITRE ATT&CK T1114.003: Email Forwarding Rule](https://attack.mitre.org/techniques/T1114/003/)
