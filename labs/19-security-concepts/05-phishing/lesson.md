# A friendly stranger

## What you'll learn
- What social engineering is, and which feelings it uses
- How to read the sender, the link and the source of a mail
- Why a check that passes does not make a mail honest
- What to do when somebody has clicked

## Attacks on people
**Social engineering** means to trick people into doing something that they would not do otherwise. It is often easier than any attack on a computer. The idea is old: in 1925 a man named Victor Lustig sold the Eiffel Tower to a scrap dealer. He needed no tools, only a letter, a suit and a secret.

| Name | How it reaches you |
|---|---|
| **Phishing** | A false mail to very many people |
| **Spear phishing** | A false mail that was written for exactly you |
| **Business email compromise** (BEC) | A false or stolen mailbox of a boss or a supplier asks for money |
| **Vishing** | A telephone call |
| **Smishing** | A text message |
| **Baiting** | Something that you find, such as a USB stick |
| **Tailgating** | Somebody walks in behind you |
| **Pretexting** | An invented story: the auditor, the technician, the new colleague |

They all press the same buttons: **fear** ("your account will be deleted"), **hurry** ("until noon"), **respect** ("I am from the audit"), **politeness**, **curiosity**, **hope for money**. And often **secrecy**: "please do not tell the others". This last one should ring every bell. Honest people do not mind if you ask a colleague.

## Three looks at a mail
**1. Who sent it?** The name can be typed by anybody. What counts is the address, and in the address the part behind the @. Read it slowly, letter by letter:

| Looks like | Is |
|---|---|
| harbourline | harbourl**1**ne, with a one |
| keller-ropes | keller-r**0**pes, with a zero |
| harbourline.lab | harbourline-support.example, a different domain |

**2. Where does the link lead?** The text of a link can be anything, even another address. Hold the mouse over it, and the program shows the target at the bottom of the window. On a phone, press and hold the link.

Read the name of a server **from the right**:

```
https://mail.harbourline.lab.mail-check.example/login
        ------------------- -------------------
        chosen freely       somebody registered this domain
```

Everything up to the first single slash belongs to the name. The last two parts decide here: this page belongs to the owner of `mail-check.example`. (Some countries use three parts, such as `name.co.uk`.)

**3. What does it want?** Would this person ask for this, in this way? A password, a code, money, gift cards, an attachment that must be opened today: stop, and check it in another way.

Bad spelling was a good sign once. Today many false mails are written perfectly. And a mail that is loud and urgent can be honest: a storm warning, for example.

## Attachments
Look at the **last** ending of a file name. `delivery-note.pdf.exe` is a program that wants to look like a document. Many computers hide the last ending, so switch it on. An attached web page (`.html`) is popular as well, because it can show a false sign-in without any website.

## The source of a mail
Every mail carries an envelope with notes from the servers. Mail programs hide it. Choose `View source` (other programs call it "Show original" or "View message source"). Here it is shortened:

```
Return-Path: <bounce@mailer77.example>
Received: from mailer77.example (mailer77.example [203.0.113.142])
        by mx.harbourline.lab ...
Authentication-Results: mx.harbourline.lab;
        spf=pass smtp.mailfrom=mailer77.example;
        dkim=pass header.d=mailer77.example;
        dmarc=fail header.from=harbourline.lab
From: "Lily Bright" <lily.bright@harbourline.lab>
Reply-To: <lily.bright@staff-files.example>
```

| Line | Tells you |
|---|---|
| `Received` | Which server handed the mail over. The top one was written by our own server, so you can trust it |
| `From` | What you see as the sender. The writer of the mail chooses it |
| `Reply-To` | Where your answer goes. It can be a different place |
| **SPF** | May this server send mails for the domain in the envelope (`mailfrom`)? |
| **DKIM** | Does the signature of the domain `header.d` fit? |
| **DMARC** | Do SPF or DKIM fit to the domain that you **see** in `From`? |

In this example, SPF and DKIM pass, but for `mailer77.example`. Only DMARC compares it with the sender that you see, and says no.

And the other way round: a swindler who owns `keller-r0pes.example` can set up all three correctly. **Pass means: it comes from this domain. It does not mean: it is honest.**

## A second way
For money, passwords and data there is one rule that beats all others: **check it in a second way that the writer does not control.** Call the supplier on the number that you have had for years, not on the one in the mail. Walk to Mary's office. If it is genuine, nobody will be angry.

Good companies make it a fixed rule: a new bank account is never accepted without a call, no matter who asks. Then nobody has to decide under pressure.

## When it has happened
Everybody clicks one day. Then every minute counts:

1. **Tell the security team at once.** Not in the evening.
2. Change the password, on another computer, everywhere where it was used.
3. The team ends all open sessions and looks into the log: who signed in, from where, and were there new rules that forward mail?
4. Warn the others who got the same mail.

## A culture in which people speak
Look at the numbers in this lab. When those who clicked stood on the notice board, the first warning came after hours, or never. When every report was answered with a thank you, it came within minutes.

A **security culture** is what people do when nobody is watching. You do not get it with fear. It grows when

- reporting is easy, one button, and somebody answers,
- a mistake is a reason to help, and not to punish,
- the bosses follow the same rules,
- rules are so good that nobody wants to walk around them.

False mails as a test can help to measure. Use them to see how fast warnings come, not to hunt people.

## Walkthrough
1. Open the mail, press `Details`: `harbourl1ne-support.example`, with a one.
2. The link shows our mail server, but leads to `mail-check.example`.
3. Press `Report`.
4. The gift cards come from `freemail.example`. Look at the details, and report it.
5. `View source` of the salary mail: `Reply-To` is `lily.bright@staff-files.example`.
6. In the same place: `dmarc=fail`.
7. Keller Ropes: `Reply`, then `Do not answer. Call Keller Ropes on the number in our own files`.
8. Report the mails of Keller Ropes, about the salaries, the parcel and the parking permit.
9. Scenes: the stick is baiting (curiosity), the bank is vishing (fear), the coffees are tailgating (politeness), the toll is smishing (fear), the auditor is pretexting (respect).
10. Paige: `Thank you for telling me at once`.
11. `grep paige ~/logs/mail-signin.log | grep -v 10.20.4.52`: at 08:33.
12. `cat ~/logs/phishing-tests.csv`: in June, 7 reported and 2 clicked.

## Further reading
- [NCSC: Phishing attacks, defending your organisation](https://www.ncsc.gov.uk/guidance/phishing)
- [NIST SP 800-177 Rev. 1: Trustworthy Email](https://csrc.nist.gov/pubs/sp/800/177/r1/final)
- [NIST SP 800-50 Rev. 1: Building a Cybersecurity and Privacy Learning Program](https://csrc.nist.gov/pubs/sp/800/50/r1/final)
- [The man who sold the Eiffel Tower](https://en.wikipedia.org/wiki/Victor_Lustig)
