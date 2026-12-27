# Karen reports a mail

Every working day, somebody forwards a mail to the SOC and asks: "Is this real?" It is the most common report of all, and one of the most valuable. For behind one report there are nearly always ten people who got the same mail and said nothing, and one who has typed a password.

How to recognise such a mail is in module 19, lab 5. Here you learn what a SOC does **with the report**.

## What you'll learn
- How to take a mail apart without touching it
- The four questions: who got it, who clicked, who typed, what happened then
- How to go from one trace to the next
- What to stop first, and whom to call

## Take it apart
Look, do not click. You need:

| Trace | Where |
|---|---|
| Sender, domain | In the details, or `From:` in the source |
| Address of the sending server | `Received:` in the source |
| Real target of the link | Hover, or `href="..."` in the source |
| Subject | To find the same mail in other mailboxes |
| Attachment | Its name and its hash, never by opening it |

**The text of a link is only paint.** It may say `mail.harbourline.lab` and lead to `mail.harbourline-support.example`. The domain is read from the right: `harbourline-support.example` is what somebody has bought, everything in front of it is free.

**SPF, DKIM and DMARC say "pass".** That only proves that the mail really comes from `harbourline-support.example`. Anybody can buy a domain and set it up correctly. "Real sender" does not mean "honest sender".

If you must open a page, do it in a **sandbox**: a separate computer that can be thrown away. And remember that the attacker can see your visit.

### Writing it safely
In notes and chats, write such names so that nobody can click on them by mistake: `hxxps://mail.harbourline-support[.]example`. This is called **defanging**. Watchroom understands both forms.

## The four questions
```
got it  >  opened it  >  typed something  >  account used
```

Each step has its own log. Each time, the number becomes smaller, and the matter becomes more urgent.

| Question | Log | Search |
|---|---|---|
| Who **got** it? | Mail gateway | `index=mail sender=*evil.example action=delivered` |
| Who **opened** the page? | Web proxy | `sourcetype=proxy:web domain=mail.evil.example` |
| Who **typed** something? | Web proxy | `... method=POST` |
| Was the account **used**? | VPN, sign-ins | `index=vpn src=...` or `user=...` |
| What did he **do** then? | Mail, files | `sender=...`, time after the sign-in |

- **GET** fetches a page. **POST** sends a form. The log does not say what was in it. So assume that it was the password.
- `delivered` means that it was in the mailbox. `quarantined` means that the gateway has held it back.

### From one trace to the next
The attacker changes the subject and the domain in the second wave. His server often stays the same. So search for the **address** as well: `src=203.0.113.201`, in all logs. Every new trace that you find is searched again. This is called **pivoting**, and you stop when nothing new appears.

## What they do with a mailbox
A stolen mailbox of a real person is worth more than any false address. Three things are typical:

- A mail to **customers and partners**: "We have a new bank account." This is **business email compromise**, and it costs companies more money than ransomware in many years.
- A mail to **colleagues**, from the inside. They trust it.
- A **rule** in the mailbox, which hides the answers.

So always look at what left the mailbox after the sign-in.

## The right order
1. **The account.** Lock it, or give a new password **and** a new second factor. Both close all sessions. Also for people whose telephone said no: the password is known.
2. **The door.** Block the domain and the address, so that nobody else can type.
3. **The mails.** Take them out of all mailboxes, both waves.
4. **The people outside.** Partners who got a false bank account must hear it **now**, by telephone, on a number from your own files. Not by mail: the attacker may read along.
5. **The report**, the lesson learned, a rule for the next time.

Steps 1 to 4 belong together and are done within an hour. Money that has left the bank is hard to get back after a day.

## The person who reported
Answer **always**, quickly, and with a thank you. Say what it was, and what happened because of the report. Never ask why it took so long, and never name the people who clicked. A company in which people report within minutes has a better alarm system than any you can buy.

## Walkthrough
1. In the Mailbox, open "Your mailbox is almost full" and look at the target of the link. Or `grep href ~/mail/sample.eml`.
2. `index=mail sender=*harbourline-support.example`, time range Today. Look at `action`.
3. `index=mail src=203.0.113.201`, field `sender`.
4. `sourcetype=proxy:web domain=mail.harbourline-*.example`, field `user`.
5. Add `method=POST`.
6. `index=vpn src=203.0.113.201`.
7. `index=mail sender=simon.hale@harbourline.lab`, after 08:19.
8. Cases, "New case...". Under "Indicators and people" add one after the other.
9. In the case: "Respond...", "Lock an account" or "New password and new second factor".
10. "Respond...", "Block an address or a domain".
11. "Respond...", "Take mails from a sender out of all mailboxes". A domain is enough.
12. Martin's mail comes when the accounts are closed.
13. Answer Karen.

## Further reading
- [Phishing attacks: defending your organisation, NCSC UK](https://www.ncsc.gov.uk/guidance/phishing)
- [ATT&CK T1566.002, Spearphishing Link](https://attack.mitre.org/techniques/T1566/002/)
- [NIST SP 800-177r1, Trustworthy Email](https://csrc.nist.gov/pubs/sp/800/177/r1/final): what SPF, DKIM and DMARC can do, and what not
- [Business Email Compromise, FBI](https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams/business-email-compromise)
