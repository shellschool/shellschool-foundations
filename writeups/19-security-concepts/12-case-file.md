# Case file: the Friday payment

18,400 pounds went to a stranger, and nobody broke anything. Follow the traces back for two weeks, stop what can still be stopped, decide who must know about it, and make sure that it does not work a second time.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/12-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Backwards in time

### 1. Two mails talk about invoice 5521, and one of them is false. From which domain does the false one come?

Two mails about the same invoice, two days apart. The second one even quotes the first one. Mary has asked the real Helen: she never had a new bank. So compare the two addresses, letter by letter.

- Open both mails about invoice 5521, and press `Details`.
- One domain is `keller-ropes.example`. The other one looks the same, if you read quickly.

**Answer:** `kelier-ropes.example`

### 2. The false mail answers a real conversation. So somebody was reading. To which address did a rule copy all mails about invoices?

The writer of the false mail knew the number of the invoice, the sum and the rope. So he had read the mail of 10 November. How? A look at the rules in all mailboxes tells you more than a hundred lines of a log.

- `cat ~/case/mail-rules.txt`
- Four rules are normal. One was made at 22:19, and it copies mails out of the house.

**Answer:** `box.archive77@freemail.example`

### 3. When did a stranger sign in to the mailbox of Paige for the first time?

The rule is in the mailbox of Paige. Either she made it herself, or somebody else was signed in with her name. Look at her sign-ins. She works in the office, and sometimes at home. Everything else is not her.

- `grep 'user=paige' ~/case/signin.log | grep -v 'from=10.20.4.'` takes away the office.
- Her address at home is in the README: 192.0.2.52. Take it away, too. And look only for `ok`.

**Answer:** `2026-11-04 22:17`

### 4. 26 minutes earlier, Paige got a mail. To which domain did its link lead?

He had the right password at the first try. So he did not guess it. Look at what was in the mailbox of Paige on that evening, shortly before 22:17.

- There is a mail from 4 November, 21:51. Where does its link lead?
- Hold the mouse over the link. Read the name from the right.

**Answer:** `harbourline-mail.example`

### 5. He did not only read. What did he take from the customer portal? Give the name of the file

Until now you know about mails and money. But with her password he could go anywhere where Paige can go. Take the address that you have found, and look for it in the log of the customer portal.

- `grep 198.51.100.61 ~/case/portal-audit.log`
- Look for `action=export`.

**Answer:** `customers-2026.csv`

## Ten minutes to ten

### 6. Before you change anything: copy the three logs and the rules to `~/evidence`, and write their fingerprints into `~/evidence/SHA256SUMS`

You have found enough to act. But first save the logs, because in the next hour many people will change many things. Copies, and a fingerprint for each of them. It takes one minute.

```
mkdir -p ~/evidence
cp ~/case/*.log ~/case/*.txt ~/evidence/
cd ~/evidence
sha256sum *.log *.txt > SHA256SUMS
```

### 7. Now act, in the **Incident Desk**. The money arrives at ten o'clock. Save it, and throw the stranger out

In the Incident Desk the clock runs again. The money arrives at about ten, and then somebody empties the account within minutes. Everything else is patient. Think about what cannot wait, and about who is still sitting in the mailbox.

- `Call the bank: stop payment 88213`, and then `Lock the account of Paige, and end all sessions`.

### 8. Finish the work: nothing of him may stay, the right people know about it, and the evidence is complete. Then close the incident

The rest needs a good order. A new password alone does not help, because the rule still sends the mails out. But the rule is also your proof. And there are people who should know about it, and one mail that should never be written.

- `Save the mailbox`, `New password for Paige`, `Delete the rule`, `Look for the same rule`, `Tell Mary`, `Call Keller Ropes`, and then the `Meeting`.

## Decisions

### 9. The company knows about the stolen data since today, 18 November, 09:14. When do the 72 hours end?

The money is back, but the list with 3,100 customers is not. For this second damage, a clock is running since this morning. Calculate it exactly, because the lawyer will ask. It does not stop for the weekend.

- 72 hours are three days.
- Wednesday, 18 November, 09:14, and three days.

**Answer:** `2026-11-21 09:14`

### 10. Open **Decisions**. Who must be told, and what about Grace?

Two decisions that no program can make for you. One is about strangers who trusted you with their data. The other one is about a colleague who sits in the next room and has already written her notice.

- The authority and also the customers, with a text that helps them.
- And keep Grace, thank her, and write the missing rule.

### 11. Mary gives you 3,000 pounds, so that this never works again. Open the **Control Board** and bring the damage to zero

Four incidents wait in the next year. They look similar, but not the same: the known trick, somebody from inside, a letter on paper, and a password from another website. With 3,000 pounds you can stop all of them, if you choose controls at different places.

- `Second proof at every sign-in`, the rule to `call back`, and `Nobody can export more than 100 customers`.
- Together 2,900 pounds.
- Then start the year.

### 12. Fill in the **Incident Report**

Without a report, everything is lost in half a year. Take the facts from the logs and the decisions that you have made. And think about the last field for a moment. It is the most important one.

- Business email compromise, Paige typed her password into a false page, 2026-11-04, 198.51.100.61, 3100, the authority and the customers, call back, and: this is not the question of this report.
