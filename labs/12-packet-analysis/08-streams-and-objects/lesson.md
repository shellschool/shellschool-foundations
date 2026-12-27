# Follow a stream, take out the files

## What you'll learn
- To put a conversation together again from its packets
- To read one side alone, and to save it
- To export files from HTTP and FTP, and to check them
- What passwords and attachments look like without encryption

## Follow a stream
A web page, a mail or a file is cut into pieces of at most 1460 bytes. In between there are confirmations, and packets of other people. **Follow** collects the segments of one connection, puts them in order, leaves out repetitions, and shows only the content.

Choose any packet of the connection, right-click it, **Follow > TCP Stream**. The side that opened the connection is red, the other side is blue. On top you choose:

| Control | Use |
|---|---|
| Direction | The entire conversation, or only one side |
| Show data as | **ASCII** for text, **Hex Dump** for a look at the bytes, **Raw** for saving |
| Stream | The number of the connection. With the next number you go to the next conversation |
| Find | Searches in the text |
| Filter Out This Stream | Closes the window and hides this conversation, so that the rest becomes smaller |
| Save as | Writes what is shown into a file |

In the background, the viewer sets the filter `tcp.stream eq 27`. The numbers are given by the viewer, in the order in which connections appear. UDP has streams, too.

If you want a file and not a text, choose **Raw** before you save, and only the direction of the sender. ASCII replaces everything that is not a letter by dots, and the file is broken.

## Export objects
For HTTP you do not have to do this by hand. **File > Export Objects > HTTP** lists every page, picture and file of all connections, with the number of the packet, the server, the type, the size and the name. A click goes to the packet, **Save** writes one file, **Save All** writes all of them to a folder.

FTP and SMB have lists, too. Mind that the list contains what was sent **up** as well: forms and uploads.

On the command line:
```
tshark -r thursday.pcap -q --export-objects http,evidence
```

What you can export, a stranger who listens can export, too.

**Be careful with exported files.** If a recording contains malware, the export writes real malware to your disk. Do not open it. Look with `file` what it is, calculate its hash, and leave everything else to an isolated computer.

## Checking with a hash
`sha256sum` calculates a fingerprint of a file. If the server publishes the fingerprints of its files, you can compare. The same hash means the same content, bit by bit. Another hash means only: **something is different**. An update, an incomplete recording, or somebody who changed the file on its way. Over HTTP the last one is possible without leaving a trace.

## What lies open
These protocols send everything as readable text:

| Protocol | Where you see it |
|---|---|
| HTTP form | In the content of the `POST`: `user=lily&password=...` |
| HTTP Basic | In the line `Authorization: Basic b3dlbjpw...`. It is `name:password` in Base64 |
| FTP | `USER martin`, `PASS ...`, and the file itself in a second connection |
| Telnet | Every key that is pressed |
| SMTP, POP3, IMAP without TLS | Names, passwords, and the whole mail |

**Base64** is an alphabet, not an encryption. It writes any bytes with 64 harmless characters. Anybody can turn it round:

```
echo 'b3dlbjpwaWVyLXNldmVu' | base64 -d
```

In the viewer: right-click a field, **Show Packet Bytes**, Decode as Base64. For HTTP Basic it shows the result in the details already.

The protection is always the same: encrypt the way. HTTPS in place of HTTP, SFTP or FTPS in place of FTP, SSH in place of telnet, mail with TLS. How the encrypted ones look in a recording is the subject of the next lab.

## Mail and attachments
An SMTP connection is a conversation of short lines, see module 11. After `DATA` comes the mail with its header, exactly as it was typed. Attachments are **MIME parts**, separated by a line that is called boundary:

```
Content-Type: text/plain; name="friday.txt"
Content-Transfer-Encoding: base64

TWVldGluZyBvbiBGcmlkYXks...
```

Copy the block between the empty line and the next boundary into a file, or put it between quotes after `echo`, and decode it with `base64 -d`. With a picture or a PDF it works in the same way, if you write the result into a file.

## Findings in a report
Do not write the password into the report. Write that it was readable, in which protocol, and whose account it is, and tell the owner to change it today. Passwords that you have seen are burnt, even if you are the good one.

## Walkthrough
1. Filter `http.request.method == "POST"`. Right-click, Follow, TCP Stream. The last red line
2. Filter `http.authorization`. The line in the details, or `base64 -d`
3. Filter `ftp`, then Follow. RETR is a download, STOR an upload
4. File > Export Objects > FTP-DATA, choose the file, Save
5. File > Export Objects > HTTP
6. The column Size
7. Choose the line, Save
8. Save All, then `sha256sum objects/*`, and compare with `cat /srv/captures/hashes.txt`
9. Filter `smtp`, the line with RCPT TO
10. Follow the stream, copy the two lines that begin with TWVl, and decode them
11. Filter `tcp.port == 4000`, Follow, and choose the other direction
12. The button Filter Out This Stream
13. `tshark -r /srv/captures/thursday.pcap -q --export-objects http,evidence`

## Further reading
- [Wireshark User's Guide: Following protocol streams](https://www.wireshark.org/docs/wsug_html_chunked/ChAdvFollowStreamSection.html)
- [Exporting objects](https://www.wireshark.org/docs/wsug_html_chunked/ChIOExportSection.html)
- [RFC 7617: The Basic HTTP authentication scheme](https://www.rfc-editor.org/rfc/rfc7617)
- [CWE-319: Cleartext transmission of sensitive information](https://cwe.mitre.org/data/definitions/319.html)
