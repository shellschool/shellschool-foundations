# Encrypted, and still telling: reading TLS

## What you'll learn
- What stays visible when the content is encrypted
- To read names, versions and certificates
- JA3 and JA4, the fingerprint of a program
- To open your own connections with a key log

How TLS works inside, with keys and certificates, is the subject of the module about cryptography. Here you look at it from the outside, as somebody who has a recording.

## What stays visible
More than nine of ten web pages are loaded over HTTPS. An observer cannot read the pages, forms, cookies and passwords. But the envelope has to be readable, or nobody could deliver it:

| Visible | Where |
|---|---|
| Both IP addresses and ports | In every packet |
| Time, duration, number and size of the packets | In every packet |
| The question for the name | DNS, if it is not encrypted itself |
| The **name of the website** | In the first message, the Client Hello, as **SNI** (Server Name Indication) |
| The version of TLS and the ciphers | In both Hello messages |
| The **certificate** of the server | Only up to TLS 1.2 |
| A **fingerprint** of the program | Calculated from the Client Hello |

SNI is needed because one server often has a hundred websites. It must know which certificate to show, before the encryption begins. A newer extension, Encrypted Client Hello (ECH), hides this name, too. You will meet it more and more.

## The handshake in a recording
| Line | Means |
|---|---|
| `Client Hello (SNI=...)` | "I would like to talk to this website, and I know these versions and ciphers" |
| `Server Hello, Change Cipher Spec, Application Data` | TLS 1.3: from here on everything is encrypted |
| `Server Hello, Certificate, Server Key Exchange, ...` | TLS 1.2: the certificate can be read |
| `Application Data` | The content, encrypted |
| `Encrypted Alert` | Usually the friendly goodbye |

Useful filters:

| Filter | Shows |
|---|---|
| `tls.handshake.type == 1` | All Client Hellos, one per connection |
| `tls.handshake.extensions_server_name contains "bank"` | Connections to names with this word |
| `tls.handshake.type == 2` | All Server Hellos |
| `tls.handshake.certificate` | Packets with a readable certificate |
| `tls.alert_message` | Alerts, for example when a client does not trust the certificate |

### Which version is it?
The field **Version** in the Hello messages is misleading. TLS 1.3 writes "TLS 1.2" there, because old devices in the middle would otherwise throw the connection away. The truth stands in the extension **supported_versions**. The client lists what it knows, and the server names the one that is used: `0x0304` is TLS 1.3.

TLS 1.0 (`0x0301`) and 1.1 (`0x0302`) have been forbidden since 2021 (RFC 8996). If you find them, it is often an old printer, a camera or a forgotten server.

## Certificates
In TLS 1.2, open **Certificate** in the details. Important are:
- **subject** and the names: for whom is it?
- **issuer**: who has signed it?
- **validity**: from when to when?

If subject and issuer are the same, the server has written its passport itself. It is **self-signed**. In your own network that can be harmless. On a server in the internet, together with the name `localhost` or an invented company, it is a warning sign, because many attack tools make such certificates by themselves.

## JA3 and JA4
In the Client Hello, a program lists its versions, ciphers and extensions. Each program has its own habits: this browser offers 15 ciphers, that script library 13 others. If you write down these habits in a short form, you have a **fingerprint of the program**, not of the person and not of the computer.

**JA3** (2017) is a hash of these lists in the order in which they are sent. Since 2023, browsers mix the order of the extensions on purpose, so JA3 changes all the time. **JA4** sorts the lists first, and is readable:

```
t13d1514h2_8daaf6152771_bc9a4605e104
```

| Part | Means |
|---|---|
| `t` | TLS over TCP. `q` is QUIC |
| `13` | The highest version offered is TLS 1.3 |
| `d` | With the name of the website (domain). `i` is without |
| `15`, `14` | Number of ciphers and extensions |
| `h2` | The first protocol offered is HTTP/2. `00` is none |
| the two hashes | Ciphers, and extensions with signature algorithms |

What is it good for? If you know that one computer has a malicious program, take its JA4 and search the whole network for it. The address of the attacker may change every day, his program does not. Security teams share lists of such values.

But be fair: programs with the same library have the same fingerprint, and an attacker can imitate a browser. It is a hint that leads you to the right place.

## The key log
You want to see what your own program sends? Then let the program help. Firefox, Chrome, curl and many others write the keys of each connection into a file, if the environment variable **SSLKEYLOGFILE** is set:

```
export SSLKEYLOGFILE=~/keys.log
curl https://www.quayweather.example/api/tides
```

The file has lines like this one: a label, the random number from the Client Hello, and the secret:
```
CLIENT_TRAFFIC_SECRET_0 48dffa45e94e... 9e710af5e2c7...
```

Tell the viewer where it is: **Edit > Preferences > Protocols > TLS > (Pre)-Master-Secret log filename**. Then lines with HTTP appear in the middle of the TLS packets, and **Follow > TLS Stream** shows the text. On the command line it is `tshark -o tls.keylog_file:keys.log`.

This is not breaking the encryption. One end gives its keys away voluntarily. Connections of other people stay closed, because you do not have their keys. Even the private key of the server does not help with modern connections, that is called **forward secrecy**.

Treat a key log like a password list: whoever has the recording and the file can read everything. Delete it when you are done, and unset the variable.

> In this lab, only the connection with a key log is really encrypted with these keys. The content of all other connections is random bytes.

## Walkthrough
1. Filter `tls.handshake.type == 1`
2. Add `&& ip.src == 10.20.4.42`, and read the names behind SNI
3. `tls.handshake.type == 2 && tls.handshake.version == 0x0301`. The Server Hello goes **to** the client
4. `tls.handshake.type == 2 && tls.handshake.extensions.supported_version == 0x0304`
5. `tls.handshake.certificate && ip.src == 198.51.100.40`. Open Certificates, then issuer
6. In the same place: validity, notAfter
7. `x509sat.uTF8String == "localhost"`
8. `tls.handshake.type == 1 && !tls.handshake.extensions_server_name && ip.dst == 203.0.113.199`
9. In the details of such a packet, the last lines of the handshake: `[JA4: ...]`
10. Right-click the line, Apply as Filter, Selected
11. Edit > Preferences, Protocols: TLS, choose the file, OK
12. Filter `http`, right-click, Follow, TLS Stream
13. `tshark -r /srv/captures/friday.pcap -o tls.keylog_file:keys.log -Y http.request -T fields -e http.request.full_uri`

## Further reading
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [RFC 8996: Deprecating TLS 1.0 and TLS 1.1](https://www.rfc-editor.org/rfc/rfc8996)
- [JA4+ network fingerprinting, description and code](https://github.com/FoxIO-LLC/ja4)
- [Wireshark Wiki: TLS and the key log](https://wiki.wireshark.org/TLS)
