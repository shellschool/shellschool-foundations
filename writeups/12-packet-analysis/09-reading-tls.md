# Encrypted, and still telling: reading TLS

Most traffic is encrypted today. You cannot read the content, but you can see names, versions, certificates and the fingerprint of the program. And with the keys of your own browser you can open your own connections.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/09-reading-tls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Names and versions

### 1. Every TLS connection begins with a **Client Hello**. How many of them are in the recording?

The first message of a TLS connection must be readable, because both sides do not have a common key yet. Count these messages, and you know the number of connections.

- Type the filter `tls.handshake.type == 1`.
- The status line counts them.

**Answer:** `23`

### 2. The Client Hello names the website in plain text (SNI). Which website did Paige (10.20.4.42) visit **twice**?

You cannot see which articles Paige has read. But the name of the newspaper stands in plain text in the first message. For many questions that is enough, and for privacy it matters.

- Add her address: `tls.handshake.type == 1 && ip.src == 10.20.4.42`
- Compare the names behind SNI.

**Answer:** `news.harbourtimes.example`

### 3. One device still speaks **TLS 1.0**, which nobody should use any more. In the Server Hello, `tls.handshake.version` is 0x0301. Which address of ours is the client?

TLS 1.0 is from 1999. It has known weaknesses, and browsers have refused it for years. Old devices in a corner do not know that. Nobody updates them, and nobody looks.

- The server decides about the version, so look at the Server Hello: type 2.
- `tls.handshake.type == 2 && tls.handshake.version == 0x0301`

**Answer:** `10.20.4.60`

### 4. How many connections use **TLS 1.3**? The real version stands in the extension supported_versions of the Server Hello: `tls.handshake.extensions.supported_version == 0x0304`

TLS 1.3 disguises itself as 1.2, so that old boxes on the way let it pass. Whoever looks only at the field Version gets a wrong answer.

- Two conditions: a Server Hello, and the extension with 0x0304.
- `tls.handshake.type == 2 && tls.handshake.extensions.supported_version == 0x0304`

**Answer:** `13`

## Certificates

### 5. With TLS 1.2, the certificate can be read. Martin visits booking.pilotage.example (198.51.100.40). Who has **issued** the certificate of this website? Give the common name

Up to TLS 1.2, the server shows its passport to everybody on the way. In it you find for whom it is, who has signed it, and until when it is valid.

- `tls.handshake.certificate && ip.src == 198.51.100.40`, and open Transport Layer Security down to Certificates.
- Open the first certificate, then issuer. The common name stands behind id-at-commonName.

**Answer:** `Harbour Trust CA 3`

### 6. Until which day is this certificate valid?

Expired certificates are one of the most common reasons for "the website does not work". In a recording you can check this without visiting the page.

- In the same certificate, open the line **validity**.
- notBefore is the first day, notAfter the last.

**Answer:** `2027-04-01`

### 7. Another server shows a certificate for `localhost`, which it has issued itself. Which address **outside** is it?

A passport that somebody has signed himself. On a test server at home nobody cares. On a machine in the internet that our computers visit every few minutes, it is strange.

- Search in the texts of all certificates: `x509sat.uTF8String == "localhost"`
- The certificate comes from the server, so look at the column Source.

**Answer:** `203.0.113.199`

## The fingerprint

### 8. Browsers always send the name of the website. Which **two** of our computers open connections to this server without any name? Tyler's is one. Which is the other?

A browser knows the name, because you typed it. A program that goes straight to an address without a name does not behave like a browser. Combined with the odd certificate, this is worth a closer look.

- Client Hellos without the field: `tls.handshake.type == 1 && !tls.handshake.extensions_server_name`
- Look at the column Source in the lines to 203.0.113.199.

**Answer:** `10.20.4.46`

### 9. Look at the fingerprint **JA4** of these Client Hellos, at the end of the handshake in the details. What is it?

You cannot read what this program says. But you can describe how it says hello, and this description is the same on every computer.

- Choose a Client Hello to 203.0.113.199, and open Transport Layer Security down to the Handshake Protocol.
- The last lines are in square brackets, because the viewer has calculated them. One begins with JA4.

**Answer:** `t13i130800_f57a46bbacb6_97f8aa674fd9`

### 10. Turn it round: hunt for this fingerprint in the whole recording. How many connections has this program opened?

Tomorrow the server may have another address. The program will still say hello in the same way. So you search for the fingerprint, not for the address.

- Right-click the JA4 line, Apply as Filter, Selected.
- Or type `tls.handshake.ja4 == "t13i130800_f57a46bbacb6_97f8aa674fd9"`.

**Answer:** `7`

## Your own connection

### 11. Now your own connection. Give the viewer the key log `/home/learner/keys.log`: **Edit > Preferences > Protocols: TLS**

curl has written down the keys of one connection for you. The viewer finds the right one by the random number in the Client Hello, and opens the packets.

- In the list, some lines have HTTP in the column Protocol now.

### 12. Filter for `http` and read what you sent yourself. Which `X-Api-Key` was in the request?

Now you see what TLS had protected. The key in this request would be a present for an attacker. Over HTTP, everybody on the way would have had it.

- Filter `http`, and choose the line with GET.
- Open Hypertext Transfer Protocol, or right-click, Follow, TLS Stream.

**Answer:** `hl-4471-blue-buoy`

### 13. Do the same with **tshark**: the option is `-o tls.keylog_file:keys.log`. Print only the field `http.request.full_uri` of your request

The same preference exists on the command line. With it you can filter, follow and export decrypted content in scripts.

```
tshark -r /srv/captures/friday.pcap -o tls.keylog_file:keys.log -Y http.request -T fields -e http.request.full_uri
```
