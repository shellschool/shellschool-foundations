# One hour at night: from computer to computer, and out

The drawings of the new quay were offered to somebody else. The recording of one night shows how they left. You read it backwards, from the exit to the first computer, and learn the pattern of moving inside a network.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/13-theft-and-movement) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The exit

### 1. Data has left the house. Open **Statistics > Conversations**, IPv4, and sort by bytes. The largest amount goes to an address that is **known and good**. Which one?

Begin with the overview, and with the largest line. Then ask whether you know it. Many false alarms end here.

- Statistics > Conversations, tab IPv4, click the title Bytes until the largest is at the top.
- files01 sends more than 900 kilobytes to an address. Look it up in `/srv/captures/README.txt`.

**Answer:** `198.51.100.210`

### 2. Another address outside received nearly 200 kilobytes, and nobody knows it. Which one?

Without the known one, the list is short. Two addresses outside are left that Mary's computer has talked to at length. One of them you know from the days before. The other one is new.

- Go down the list. Which address outside has the most bytes after the backup?
- The direction matters: 186 kilobytes went out, only 6 came back.

**Answer:** `203.0.113.142`

### 3. Which computer of ours has sent the data there?

A desk, not a server. And its owner was at home and asleep, more than an hour after midnight.

- The other address in the same line.

**Answer:** `10.20.4.41`

### 4. At what time (UTC) did this upload begin?

Write down the time. From here you go backwards, and each step needs its place in the timeline.

- Filter `ip.addr == 203.0.113.142`, then View > Time Display Format > UTC Time of Day.

**Answer:** `01:44`

## Where it came from

### 5. Now backwards. Thirteen minutes earlier this computer opened a share of files01. Filter `smb2 && ip.src == 10.20.4.41 && ip.dst == 10.20.4.30`. What is the name of the share?

What goes out must first come in. Mary's computer talks to files01 at 01:31, and SMB without encryption tells you everything about it.

- Filter `smb2 && ip.src == 10.20.4.41 && ip.dst == 10.20.4.30`, and look for **Tree Connect**.
- The name stands behind the server: `\\FILES01\...`

**Answer:** `management`

### 6. How many files did it **read** there (Read Request, `smb2.cmd == 8`)?

Now you can say exactly what is lost. That is worth much: the customer, the insurance and perhaps the police will ask.

- `smb2.cmd == 8 && ip.src == 10.20.4.41` shows the Read Requests.
- Three drawings, a report about the soil and an offer.

**Answer:** `5`

### 7. Mary was at home. So is there a program? Look for the fingerprint: when did Mary's computer **first** say hello with a JA4 that ends with `97f8aa674fd9`?

Mary did not do it, so something else on her computer did. You know the fingerprint of the program from Tyler's computer. Does it speak here, too?

- `tls.handshake.ja4 contains "97f8aa674fd9" && ip.src == 10.20.4.41`
- Look at the first line, with UTC Time of Day.

**Answer:** `01:24`

## The way in

### 8. Who was on Mary's computer shortly **before** that? Filter `smb2 && ip.dst == 10.20.4.41 && tcp.dstport == 445`

At 01:24 the program speaks for the first time. So it arrived shortly before. Who had an open connection to this computer?

- Filter `smb2 && ip.dst == 10.20.4.41 && tcp.dstport == 445`.
- A desk talks to another desk, at night.

**Answer:** `10.20.4.45`

### 9. With which **account** did it sign in there?

Not Mary's account and not Tyler's. The one that was used here can do everything, on every computer. And its owner was on holiday.

- In the same list, look at Session Setup with `NTLMSSP_AUTH, User:`.

**Answer:** `jason`

### 10. Before it worked, the password was wrong several times, on several computers. Count the answers with `STATUS_LOGON_FAILURE` (0xc000006d)

The program did not know the password. It tried a few on each computer, and on the fourth one it was lucky. An alarm at the third failure would have rung at 01:15.

- `smb2.nt_status == 0xc000006d`
- Three computers with two failures each, and one with a single one before it worked.

**Answer:** `7`

### 11. Then a file was **written** to Mary's computer, into the share `ADMIN$`. What is it called?

Now the new link of the chain is made. The share ADMIN$ leads into the folder of Windows itself. Eight minutes later the computer reports outwards.

- Write Requests have the number 9: `smb2.cmd == 9`.
- The name ends with .exe and looks like a help program of Windows.

**Answer:** `winhlp.exe`

### 12. Take this file out of the recording as evidence, to `/home/learner/winhlp.exe`: **File > Export Objects > SMB**. Never start such a file

The file is complete in the recording. With it, or with its hash, others can check whether they have it, too. Handle it like poison: save it, name it, never start it.

```
tshark -r /srv/captures/friday-night.pcap -q --export-objects smb,/home/learner
```

### 13. Write the **report**: the whole chain in the right order

Now turn your list round. The first step comes first, and each step explains the next. This is the moment in which single finds become a story that others can follow.

- The server saw **Mary's account on Mary's computer**, so for it everything was in order.
