# A friendly stranger

Your mailbox is full, and half of it wants something from you. Read addresses, links and headers, keep the honest mails, stop a false invoice, and help a colleague who clicked.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/05-phishing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One mail under the lamp

### 1. Open the mail about your **mailbox that will be deleted**. From which domain does it really come?

This mail makes you nervous, and that is its purpose. Take a breath and look at the sender. The name says `Harbourline IT Service`, but a name can be typed by anybody. The address behind it is harder to hide.

- Open the mail with the subject that begins with `URGENT`.
- Press the button `Details` beside the sender, and read the address letter by letter.

**Answer:** `harbourl1ne-support.example`

### 2. Where does its link really lead? Give the domain that somebody had to register

The link shows an address that you know. But the text of a link is only paint. What counts is the target. Read the name of the server from the right to the left: the last two parts are the domain that somebody had to register.

- Hold the mouse over the link, without clicking. The target appears at the bottom of the window.
- `https://mail.harbourline.lab.mail-check.example/login`. Everything in front of the last two parts was chosen freely.

**Answer:** `mail-check.example`

### 3. Report this mail

You could delete it. But then all others who got the same mail are alone with it. The button `Report` sends it to the security team, who can block the address for the whole company.

- If you have moved it to another folder, open it there.
- The button is there, too.

## They know your names

### 4. "Mary" wants gift cards. All three checks of this mail are `pass`, and it is false all the same. Find out why, and report it

Here SPF, DKIM and DMARC all say `pass`. That is correct: the mail does come from a large free mail service. The checks say something about the domain, but nothing about the person who opened an account there.

- After you have seen the details, press `Report`.

### 5. The mail about the **salaries 2027** shows the right address of Lily. To which address would your answer go?

This one is better than the others: the address is exactly the one of Lily. A sender can write any address there, like on a paper envelope. So you have to look at the notes that the servers made.

- Open the mail and press `View source`. Or in the terminal: `less ~/mail/salary.eml`.
- Look for the line that begins with `Reply-To`.

**Answer:** `lily.bright@staff-files.example`

### 6. Which of the three checks in its source has the result `fail`?

Our own mail server has examined the mail and written down three results. Two of them are fine, but for the domain `mailer77.example`. Only one of them compares this with the sender that you see on the screen.

- The lines come after `Authentication-Results`.
- `grep fail ~/mail/salary.eml`

**Answer:** `dmarc`

### 7. 18,400 pounds, and a new bank. What do you do with the mail of **Keller Ropes**? Press `Reply` and choose

The most expensive trick of all needs no malware. Somebody has read a real conversation, bought a domain that looks similar, and answered at the right moment. If the money goes out, it is gone. How do you find out the truth?

- Press `Reply` and choose `Do not answer.
- Call Keller Ropes on the number in our own files`.

### 8. Six of the mails are dangerous. Report the rest, and leave the honest ones alone

Now go through the rest. Be careful in both directions: if you report every mail that is loud or urgent, the security team drowns in work, and the storm warning lands in the bin. Look at the sender, the link, and what it wants.

- Report `We could not deliver your parcel`, `Your parking permit ends today`, `Salaries 2027`, and the mail of Keller Ropes.

## Not only by mail

### 9. Not everything comes by mail. Open **Scenes of the week**, and judge all five

Five short scenes from this week. In each of them, somebody wants something. Give the trick its name, and then find the feeling that it uses. If you know the feeling, you notice it the next time in yourself.

- Feelings: the stick uses curiosity, the bank and the toll use fear, the coffees use politeness, the auditor uses respect.

## When somebody clicked

### 10. There is a new mail from Paige. Answer her in a way that helps her and the company

Paige did two things today: she typed her password into a false page, and she told you after one hour. The first one can be repaired. The second one is worth more than any product you can buy. What she hears now decides if she tells you the next time.

- `Thank you for telling me at once`

### 11. She typed her password at 08:31. When did a stranger use it for the first time?

Now look into the log of the mail server. Paige always signs in from her own computer. Every other address is not her. Look also at what the stranger did in the first minute.

- `grep paige ~/logs/mail-signin.log`
- Take away her own address: `grep paige ~/logs/mail-signin.log | grep -v 10.20.4.52`

**Answer:** `08:33`

### 12. Every month, Martin sends a harmless false mail to all. In which month did more people report it than click on it, for the first time?

Eight months, fourteen people, and the same kind of test. Until March, those who clicked were put to shame. Since April, everybody who reports gets a thank you. Compare the two halves of the table, and also the column with the minutes.

- `cat ~/logs/phishing-tests.csv`. Column 3 is clicked, column 4 is reported.
- In May it was 3 against 3.

**Answer:** `2026-06`
