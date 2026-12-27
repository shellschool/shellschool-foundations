# Case 0063: the paid invoice

## What you'll learn
- To work on a case with your own plan
- To go from the damage back to the cause
- To say who is affected, and who is not
- To hand over evidence and a report that others can use

This lab has no new tool. It puts together what you have learned: overview, filters, streams, TLS from the outside, the search for connections, and saving. The walkthrough tells you where to look, not what you will find.

## The case
On Thursday, 14 January 2027, Cranmore Timber received a letter from mary@harbourline.lab. It said that the bank details had changed. They paid invoice 2031, 18,400, to the new account. Mary has not written this letter.

You have:

| File | Content |
|---|---|
| `/srv/captures/case63.pcap` | All traffic at the switch, 08:30 to 10:00 UTC |
| `/srv/captures/case63.pcap.sha256` | Its fingerprint, made by Martin directly after the recording |
| `/srv/captures/README.txt` | Who is who |

This kind of fraud is called **business email compromise**. Somebody gets into a real mailbox, reads who has to pay what, and sends a letter at the right moment. No malicious program is needed.

## A plan
**1. Check the evidence.** If the file has changed since it was recorded, everything that follows is worthless. `sha256sum -c FILE.sha256` compares.

**2. Begin with what you know for sure.** Here it is a letter to a customer. Mail between servers often runs without encryption, so you can find it and read it.

**3. Go backwards.** Each answer gives the next question:

| You know | You ask |
|---|---|
| The letter | Where was it written? |
| The address of the writer | What else did it do here, since when, and how much did it take? |
| It could log in | How did it get the password? |
| The way of the password | Who else walked this way? |

**4. Look at the rest.** Is there anything that does not fit? Does it belong to the case or not? Write down both.

**5. Save.** Copy only what belongs to the case. The recording contains the traffic of six people, and most of it is nobody's business.

**6. Report.** For people who have never seen a packet.

## Reading letters in a recording
A letter between servers uses SMTP on port 25. You know the commands from module 11:

| Line | Tells you |
|---|---|
| `MAIL FROM:` | Where answers go. Can be invented |
| `RCPT TO:` | One line for each person who gets it |
| `DATA` | Then comes the letter: header, empty line, text |

The **header** has more than a mail program shows. Many servers add from where the letter was written, for example `X-Originating-IP`. Lines that your **own** server has written can be trusted. Everything else can be invented by the sender.

Right-click, **Follow > TCP Stream** shows the whole conversation.

## Words for the report
- Facts first: time in UTC, address, what was done
- "Somebody at 203.0.113.0/24" is a fact. "A hacker from abroad" is a guess
- Separate **affected** (data was lost) from **touched** (has seen it, nothing was lost)
- Say what you do not know
- End with measures: today, this week, this year

> A password that you find in a recording is still a secret. Do not write it into the report, only that it was sent.

## After the report
Today: change the password, **end all sessions**, check whether the mailbox forwards letters to somebody, call the customer and the bank. This week: a second factor for the webmail, a warning to everybody, and the false domain on the block list. This year: the rule that nobody changes bank details without a call to a known number.

In the UK such cases are reported to Report Fraud, in the USA to the Internet Crime Complaint Center (IC3). The faster, the better: banks can often stop a payment only within hours.

## Walkthrough
1. `sha256sum -c`, with the file that Martin made
2. Filter `smtp`, look for the server of the customer, then Follow > TCP Stream
3. In the same letter: the header
4. Filter this address and port 443, with the time of day in UTC
5. Statistics > Conversations, IPv4. Mind the direction
6. Filter `http.request && ip.src ==` Mary's address, and look for an unusual host
7. In the same list: a request with POST
8. Filter `http.host ==` the false name
9. Filter `smtp` again, and look at the first letter of the morning
10. In this conversation, count the lines `RCPT TO`
11. Filter this address, and look at both directions
12. A filter with two addresses and `||`, then File > Export Specified Packets
13. Put your notes in order, open the app Report

## Further reading
- [NIST SP 800-61 Rev. 3: Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-86: Guide to Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [FBI: Business Email Compromise](https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams/business-email-compromise)
- [MITRE ATT&CK: Phishing, Spearphishing Link (T1566.002)](https://attack.mitre.org/techniques/T1566/002/)
