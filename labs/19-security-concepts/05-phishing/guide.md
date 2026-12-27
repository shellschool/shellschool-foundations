# One mail under the lamp
## sender > Three looks at a mail
This mail makes you nervous, and that is its purpose. Take a breath and look at the sender. The name says `Harbourline IT Service`, but a name can be typed by anybody. The address behind it is harder to hide.
? Open the mail with the subject that begins with `URGENT`.
? Press the button `Details` beside the sender, and read the address letter by letter.
? It comes from **harbourl1ne-support.example**. There is a one where the i should be.
~ ans harbourline-support.example: Look at the letters again, slowly. One of them is a number.
~ ans harbourline.lab: That is our own domain. What stands behind the @ in the details?
## link > Three looks at a mail
The link shows an address that you know. But the text of a link is only paint. What counts is the target. Read the name of the server from the right to the left: the last two parts are the domain that somebody had to register.
? Hold the mouse over the link, without clicking. The target appears at the bottom of the window.
? `https://mail.harbourline.lab.mail-check.example/login`. Everything in front of the last two parts was chosen freely.
? The page belongs to the owner of **mail-check.example**.
~ ans harbourline.lab: This name is only a decoration in the middle. Read from the right.
~ ans mail.harbourline.lab: This is what the text says. Look at the target, at the bottom of the window.
## first > When it has happened
You could delete it. But then all others who got the same mail are alone with it. The button `Report` sends it to the security team, who can block the address for the whole company.
? The red button is above the message.
? Open the mail and press `Report`.
? If you have moved it to another folder, open it there. The button is there, too.
~ if mail.full == trash: You have deleted it. Open the folder `Deleted`, and report it from there.
~ if gave: You typed something into the false page. In real life, you would now change your password. Go back, and report the mail.
# They know your names
## gift > The source of a mail
Here SPF, DKIM and DMARC all say `pass`. That is correct: the mail does come from a large free mail service. The checks say something about the domain, but nothing about the person who opened an account there.
? Open the mail `Are you at your desk?` and press `Details`.
? Would Mary write from `freemail.example`? And would she ask you not to tell anybody?
? After you have seen the details, press `Report`.
~ if mail.gift == reported: Reported. But find out why it is false: open it in the folder `Reported`, and press `Details`.
## reply > The source of a mail
This one is better than the others: the address is exactly the one of Lily. A sender can write any address there, like on a paper envelope. So you have to look at the notes that the servers made.
? Open the mail and press `View source`. Or in the terminal: `less ~/mail/salary.eml`.
? Look for the line that begins with `Reply-To`.
? The answer would go to **lily.bright@staff-files.example**.
~ ans lily.bright@harbourline.lab: This is the address that you see, in `From`. Look for the line `Reply-To`.
~ ans bounce@mailer77.example: This is the address for errors, in `Return-Path`. Look for `Reply-To`.
## check > The source of a mail
Our own mail server has examined the mail and written down three results. Two of them are fine, but for the domain `mailer77.example`. Only one of them compares this with the sender that you see on the screen.
? The lines come after `Authentication-Results`.
? `grep fail ~/mail/salary.eml`
? It is **DMARC**: `dmarc=fail header.from=harbourline.lab`.
~ ans spf: SPF says pass, for `mailer77.example`. Which one says fail?
~ ans dkim: DKIM says pass, for `mailer77.example`. Which one says fail?
## rope > A second way
The most expensive trick of all needs no malware. Somebody has read a real conversation, bought a domain that looks similar, and answered at the right moment. If the money goes out, it is gone. How do you find out the truth?
? Compare the address with the name of the company: `keller-r0pes`.
? Would it help to ask the writer of a false mail if it is false?
? Press `Reply` and choose `Do not answer. Call Keller Ropes on the number in our own files`.
~ if mail.rope.reply == pay: The money is gone. In real life, call the bank within minutes. Press `Reset` to try it again.
~ if mail.rope.reply == ask: He says yes, of course. You asked the thief. Press `Reset` to try it again, and use a way that he does not control.
~ if mail.rope == reported: Reported, good. But 18,400 pounds are due on Friday. Open it in the folder `Reported`, press `Reply` and choose.
## all > Three looks at a mail
Now go through the rest. Be careful in both directions: if you report every mail that is loud or urgent, the security team drowns in work, and the storm warning lands in the bin. Look at the sender, the link, and what it wants.
? Dangerous are: mailbox, gift cards, bank details, and three more.
? Is anybody waiting for a parcel? Do we need parking permits? And you know the one about the salaries already.
? Report `We could not deliver your parcel`, `Your parking permit ends today`, `Salaries 2027`, and the mail of Keller Ropes.
~ if mail.false >= 1: One of the mails that you reported was honest. It is back in the inbox, with the reason in the message. Look at address and link before you press the button.
~ if mail.caught == 5: One is still missing. Did you report Keller Ropes as well?
# Not only by mail
## scenes > Attacks on people
Five short scenes from this week. In each of them, somebody wants something. Give the trick its name, and then find the feeling that it uses. If you know the feeling, you notice it the next time in yourself.
? Open the window `Scenes of the week` (the icon is a folder with a lens).
? A stick on the ground is a bait. A call is vishing, a text message is smishing. Somebody who walks in behind you is tailgating, and a false story is pretexting.
? Feelings: the stick uses curiosity, the bank and the toll use fear, the coffees use politeness, the auditor uses respect.
~ if case.solved == 4: Four are right. One still has a red note.
# When somebody clicked
## paige > A culture in which people speak
Paige did two things today: she typed her password into a false page, and she told you after one hour. The first one can be repaired. The second one is worth more than any product you can buy. What she hears now decides if she tells you the next time.
? Open her mail and press `Reply`.
? She needs two things: that nobody shouts at her, and that somebody tells her what to do now.
? `Thank you for telling me at once`
~ if mail.paige.reply == blame: "I should have said nothing." She will remember that. Press `Reset` to try it again.
~ if mail.paige.reply == wait: The stranger has her password, and he does not wait. Press `Reset` to try it again.
## log > When it has happened
Now look into the log of the mail server. Paige always signs in from her own computer. Every other address is not her. Look also at what the stranger did in the first minute.
? `grep paige ~/logs/mail-signin.log`
? Take away her own address: `grep paige ~/logs/mail-signin.log | grep -v 10.20.4.52`
? At **08:33**, two minutes later. And then he let all her mail be forwarded to himself.
~ ans 08:34: This is the second line of the stranger. When did he come in?
~ prog grep
## culture > A culture in which people speak
Eight months, fourteen people, and the same kind of test. Until March, those who clicked were put to shame. Since April, everybody who reports gets a thank you. Compare the two halves of the table, and also the column with the minutes.
? `cat ~/logs/phishing-tests.csv`. Column 3 is clicked, column 4 is reported.
? In May it was 3 against 3.
? In **2026-06**, 7 people reported it and 2 clicked. The first warning came after 12 minutes.
~ ans 2026-05: Three clicked and three reported. That is equal, not more.
~ ans 2026-04: Three clicked and two reported. Go further down.
