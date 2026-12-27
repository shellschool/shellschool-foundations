# Backwards in time
## fake > Attacks without malware
Two mails about the same invoice, two days apart. The second one even quotes the first one. Mary has asked the real Helen: she never had a new bank. So compare the two addresses, letter by letter.
? Open both mails about invoice 5521, and press `Details`.
? One domain is `keller-ropes.example`. The other one looks the same, if you read quickly.
? The false one is **kelier-ropes.example**, with an i.
~ ans keller-ropes.example: This is the real one, with two l. Look at the mail of 12 November.
## rule > Reading several logs together
The writer of the false mail knew the number of the invoice, the sum and the rope. So he had read the mail of 10 November. How? A look at the rules in all mailboxes tells you more than a hundred lines of a log.
? `cat ~/case/mail-rules.txt`
? Four rules are normal. One was made at 22:19, and it copies mails out of the house.
? They go to **box.archive77@freemail.example**.
~ prog cat
## day > Reading several logs together
The rule is in the mailbox of Paige. Either she made it herself, or somebody else was signed in with her name. Look at her sign-ins. She works in the office, and sometimes at home. Everything else is not her.
? `grep 'user=paige' ~/case/signin.log | grep -v 'from=10.20.4.'` takes away the office.
? Her address at home is in the README: 192.0.2.52. Take it away, too. And look only for `ok`.
? For the first time on **2026-11-04 22:17**, from 198.51.100.61. Two minutes later, the rule was made.
~ ans 2026-11-03 23:02: This was a wrong password, from another address. Such tries come every day. Look for `ok`.
~ ans 2026-11-05 22:36: He was here the evening before as well.
~ prog grep
## how > Attacks without malware
He had the right password at the first try. So he did not guess it. Look at what was in the mailbox of Paige on that evening, shortly before 22:17.
? There is a mail from 4 November, 21:51. Where does its link lead?
? Hold the mouse over the link. Read the name from the right.
? It leads to **harbourline-mail.example**. This domain does not belong to us.
~ ans harbourline.lab: This is what the text of the link says. Look at its target.
## taken > Reading several logs together
Until now you know about mails and money. But with her password he could go anywhere where Paige can go. Take the address that you have found, and look for it in the log of the customer portal.
? `grep 198.51.100.61 ~/case/portal-audit.log`
? Look for `action=export`.
? He took **customers-2026.csv**, with 3,100 lines, on 5 November.
~ ans berths-week-46.csv: Paige did this herself, from the office. Look at the address.
~ prog grep
# Ten minutes to ten
## save > Save, then act
You have found enough to act. But first save the logs, because in the next hour many people will change many things. Copies, and a fingerprint for each of them. It takes one minute.
? `mkdir -p ~/evidence`, then copy the four files with `cp`.
? Go to the folder, and write the fingerprints into a file: `sha256sum ... > SHA256SUMS`
? `cp ~/case/*.log ~/case/*.txt ~/evidence/`, then `cd ~/evidence`, then `sha256sum *.log *.txt > SHA256SUMS`
! mkdir -p ~/evidence
! cp ~/case/*.log ~/case/*.txt ~/evidence/
! cd ~/evidence
! sha256sum *.log *.txt > SHA256SUMS
~ if same(/home/learner/evidence/signin.log, /home/learner/case/signin.log) && same(/home/learner/evidence/payment.txt, /home/learner/case/payment.txt): The copies are there. Now the fingerprints: `cd ~/evidence`, then `sha256sum *.log *.txt > SHA256SUMS`.
~ prog cp
## money > Save, then act
In the Incident Desk the clock runs again. The money arrives at about ten, and then somebody empties the account within minutes. Everything else is patient. Think about what cannot wait, and about who is still sitting in the mailbox.
? You have 35 minutes. Do not talk to everybody first.
? The bank first, then the account of Paige.
? `Call the bank: stop payment 88213`, and then `Lock the account of Paige, and end all sessions`.
~ if inc.host.money == encrypted: Too late, the money is gone. Press `Start again`, and call the bank first.
~ if inc.host.money == clean: The money is safe. But the stranger still reads along.
## close > Attacks without malware
The rest needs a good order. A new password alone does not help, because the rule still sends the mails out. But the rule is also your proof. And there are people who should know about it, and one mail that should never be written.
? First save the mailbox, then delete the rule.
? Look into the other mailboxes as well. Tell Mary, and warn Keller Ropes.
? `Save the mailbox`, `New password for Paige`, `Delete the rule`, `Look for the same rule`, `Tell Mary`, `Call Keller Ropes`, and then the `Meeting`.
~ if inc.ev.box == lost: You have deleted the rule before the mailbox was saved. Press `Start again`.
~ if inc.shame > 0: Everybody knows now that it was Grace. Press `Start again`, and leave this mail out.
~ if inc.over && inc.ev.box != saved: The incident is closed, but the mailbox was never saved. Press `Start again`.
# Decisions
## clock > Who must hear about it
The money is back, but the list with 3,100 customers is not. For this second damage, a clock is running since this morning. Calculate it exactly, because the lawyer will ask. It does not stop for the weekend.
? 72 hours are three days.
? Wednesday, 18 November, 09:14, and three days.
? It ends on **2026-11-21 09:14**, a Saturday. So better send it on Thursday.
~ ans 2026-11-23 09:14: These are three working days. The law counts hours, also on the weekend.
~ ans 2026-11-20 09:14: These are only 48 hours.
~ ans 2026-11-08 22:40: The clock does not begin with the theft. It begins when the company knows about it.
## decide > So that it does not work again
Two decisions that no program can make for you. One is about strangers who trusted you with their data. The other one is about a colleague who sits in the next room and has already written her notice.
? Who has the list, and what has he done already with such knowledge?
? Which rule did Grace break? And what did she do in the first minute?
? The authority and also the customers, with a text that helps them. And keep Grace, thank her, and write the missing rule.
~ if case.tell == ok: The customers will hear it from us. Now Grace.
~ if case.grace == ok: Good for Grace, and good for the company. Now the customer list.
## again > So that it does not work again
Four incidents wait in the next year. They look similar, but not the same: the known trick, somebody from inside, a letter on paper, and a password from another website. With 3,000 pounds you can stop all of them, if you choose controls at different places.
? One control for the sign-in, one for the money, one for the data.
? The insurance pays only a part, and the training stops only one of the four.
? `Second proof at every sign-in`, the rule to `call back`, and `Nobody can export more than 100 customers`. Together 2,900 pounds. Then start the year.
~ if board.loss > 1000000: You have changed the controls. Press `Start the year`.
~ if board.loss == 45000: Only the list is still open. What would have stopped Dylan, who has a right to sign in?
## rep > Three questions
Without a report, everything is lost in half a year. Take the facts from the logs and the decisions that you have made. And think about the last field for a moment. It is the most important one.
? The icon `Incident Report` is on the desktop.
? Most answers are in the tasks above: 2026-11-04, 198.51.100.61, 3100.
? Business email compromise, Paige typed her password into a false page, 2026-11-04, 198.51.100.61, 3100, the authority and the customers, call back, and: this is not the question of this report.
~ if app(report): Fill in every field, and press `Submit report`. Wrong fields get a hint.
