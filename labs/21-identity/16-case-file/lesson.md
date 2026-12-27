# The second Lily

## What you'll learn
- How to put the steps of an attack on accounts in order
- What to look for in an account that was taken over
- How to change the rules, and prove that they work
- What belongs into a report

## Everything together
This is the last lab of the module. There is nothing new to learn first. You need the pieces of the other labs, and one habit: write down what you find, with the time.

| You see in the log | It means | You know it from |
|---|---|---|
| One wrong password on many accounts | **Spraying** | The lab on guessing |
| `second-failed` | The password was right, the second proof was not | One-time codes |
| Many `push-sent` in a row | **Push fatigue** | The lab on push questions |
| `method-added` from a strange address | He builds his own key | Second proofs |
| `consent` | An application has got access | The lab on OAuth |
| `login` with a strange address | He is inside | The first lab |

## A picture of the time
Attacks on accounts nearly always have the same five steps:

1. **Find a password.** Guess, spray, buy a leak, or a false page.
2. **Pass the second proof.** Tire the person, take the phone number, or relay the code.
3. **Stay.** Add an own second proof, connect an application, set a new recovery address, forward the mail.
4. **Take.** Read what this person may read.
5. **Go on.** Use the account to reach the next one.

Beginners look at steps 1 and 2 and forget step 3. Then the password is new, and the intruder is still there.

An important point is step 4. Locker did nothing wrong. Lily works in the pay office, and her role may read the list of salaries. For the program, the stranger *was* Lily. Good access control cannot help if the wrong person has the right account. But it decides how much he gets. With the account of Mary he would have got two payslips.

## The commands
```
grep 'ip=192.0.2' /var/log/harbour-id/auth.log         # one group of addresses
grep 'user=lily' /var/log/harbour-id/auth.log | tail -30
sudo hidctl show lily                                  # what hangs on this account
sudo hidctl sessions
sudo hidctl apps                                       # connected applications, of everybody
```

To clean an account: `end`, `new-password`, `drop-method`, `drop-app`. The page `sudo hidctl --help` lists them all.

**Clean the account, do not switch it off.** Lily has to work. The question on her phone belongs to her and can stay, as soon as the rule with the number is on.

## Prove it
A new setting is only a belief until you have tested it. This line sends 25 wrong passwords and prints the status of each:

```
for i in $(seq 25); do
  curl -s -o /dev/null -w '%{http_code} ' -H 'Content-Type: application/json' \
    -d '{"user": "mary", "password": "wrong"}' https://id.harbourline.lab/api/login
done
```

You want to see 401 at the beginning and 429, "too many requests", at the end. You may do this here because it is your own server. Do it once, and tell your colleagues before.

## The report
A report is read by people who have no time and no terminal. It answers:

- What happened, when, and how do we know?
- What was taken, and who must be told?
- What did we do?
- What will we change, so that it does not happen again?

Write facts, not blame. "Lily pressed Yes after seven questions, and the system allowed any number of them" is a fact. "Lily was careless" is an opinion, and it hides the real cause.

In many countries you must also report the theft of personal data to an authority, in the European Union and in the United Kingdom within 72 hours after you know about it, unless a risk for the people is unlikely. Salaries with names are personal data. Tell the person in your company who is responsible for this at once.

## Walkthrough
1. `grep 'ip=192.0.2'`, then count the names with `sort -u | wc -l`.
2. `grep second-failed`
3. `grep 'push-answer user=lily'`. Compare the time with `evidence/lily.txt`.
4. The line of 06:30: read `method=`. Lily says that she has no app for codes.
5. `grep 'event=consent'`
6. `evidence/locker.log`: only the addresses from outside.
7. `end`, `new-password`, `drop-method` and `drop-app` for lily.
8. `new-password` for the one whose second proof held.
9. `sudo hidctl apps`: who else has the strange application?
10. Three settings against guessing, then restart.
11. Two settings for the phone, then restart.
12. The loop from "Prove it".
13. The app **Incident Report**. Keep your notes next to it.

**Mistakes to avoid**
- Changing the password and feeling finished.
- Searching only for the address that you know. He came back from another one.
- Forgetting Tyler. His second proof held, but his password is known.

## Further reading
- [NIST SP 800-61 Rev. 3, Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NCSC: Recovering a hacked account](https://www.ncsc.gov.uk/guidance/recovering-a-hacked-account)
- [ICO: Personal data breaches, a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [MITRE ATT&CK: Multi-Factor Authentication Request Generation](https://attack.mitre.org/techniques/T1621/)
