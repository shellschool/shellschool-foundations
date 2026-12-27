# Case 0063: the paid invoice

A customer has paid 18,400 to an account that is not ours. The letter with the new bank details came from Mary, but Mary has never written it. You have one recording, one hour and a half, and everything that you have learned in this module.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/17-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The letter

### 1. First the evidence itself. Is the recording still the one that Martin made? Check it against `/srv/captures/case63.pcap.sha256`

Before you open anything: is this really the file that was recorded? In front of a bank or a court, this is the first question.

```
sha256sum -c /srv/captures/case63.pcap.sha256
```

### 2. Find the letter with the new bank details, on its way from mail01 to the customer. Which **account number** does it name?

The letter is the one thing that you know for certain. It left mail01 without encryption, so it stands in the recording, word for word.

- Filter `smtp && ip.addr == 198.51.100.150`. This is the server of the customer.
- Right-click one of the lines, Follow, TCP Stream. There are two letters. Only one speaks about money.

**Answer:** `5520-1187-03`

### 3. From which address was this letter **written**?

mail01 has noted for each letter where its writer sat. For Mary's own letters, this would be 10.20.4.41.

- Read the header in the same stream, above the text.
- The line is `X-Originating-IP`.

**Answer:** `203.0.113.90`

## The stranger

### 4. When did this address open the **webmail** (port 443 of mail01) for the first time? (UTC)

Now you have an address, and everything that it did here is evidence. First the beginning.

- Filter `ip.addr == 203.0.113.90`, and show the time as UTC Time of Day.
- It first tried port 22, without success. Then came port 443.

**Answer:** `09:05`

### 5. How many kilobytes went **from mail01 to this address** altogether? Round to a whole number, 1 kB = 1000 bytes

The content is encrypted. But whoever only writes one letter does not need to load so much. He has read, and probably looked for invoices.

- Statistics > Conversations, IPv4, the line with 203.0.113.90.
- Two columns have bytes for one direction each. You need the one from mail01 outwards.

**Answer:** `232`

## The password

### 6. He knew Mary's password. So how did he get it? Look at what Mary's computer did **before** 09:05. What is the name of the false website?

Encrypted webmail, a long password, and yet he came in at the first attempt. So he knew it. Passwords are most often lost where people type them in.

- Filter `http.request && ip.src == 10.20.4.41`, and look at the hosts.
- One name looks like ours, but it is not. It ends with `.example` and has a hyphen.

**Answer:** `harbourline-mail.example`

### 7. At what time (UTC) was her password sent to it?

Between looking at a page and giving away a password lies one click. In HTTP this click is a POST.

- In the same list, look for POST.

**Answer:** `08:52`

### 8. Who **else** of our people has opened this page?

One found victim is no reason to stop. Who else was on this page, and what did they do there?

- Filter `http.host == "harbourline-mail.example"`.
- The other source has only a GET. This person has looked, and typed nothing.

**Answer:** `10.20.4.44`

## The bait

### 9. What led them there? Find the letter with the link. From which **mail address** did it claim to come?

Nobody types such an address by hand. There must have been a link, and links come by mail.

- Filter `smtp`, and look at the first conversation of the morning.
- Behind `MAIL FROM:` stands the address of the sender.

**Answer:** `support@harbourline-mail.example`

### 10. How many people at Harbourline got this letter?

These people need a warning today, because the letter is still in their mailboxes.

- In the same conversation, each person has a line of its own: `RCPT TO:`.

**Answer:** `4`

### 11. One more thing. At 08:35 another address, 192.0.2.201, knocked at ten ports of mail01. How many of them **answered**?

Not everything that is strange belongs to your case. Check it, write one sentence about it, and go on.

- Filter `ip.addr == 192.0.2.201`, and look at both directions.

**Answer:** `0`

## The end

### 12. Save the evidence for the bank and the police: only the packets with **203.0.113.90** or **198.51.100.66**, as `/home/learner/case63-evidence.pcapng`

The recording contains a morning of six people. The bank and the police need two addresses of it. Do not give away more.

```
tshark -r /srv/captures/case63.pcap -Y 'ip.addr == 203.0.113.90 || ip.addr == 198.51.100.66' -w /home/learner/case63-evidence.pcapng
```

### 13. Write the **report** for Mary and the bank

Mary has to call a bank, a customer and four colleagues. She needs clear sentences, and she must be able to trust each of them.

- An address is not a person.
- Write what was done from there, and nothing more.
