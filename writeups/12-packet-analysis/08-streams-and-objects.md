# Follow a stream, take out the files

A conversation is cut into many packets. Put it together again, read what was said, and save the files that were sent. You also see what a stranger on the way gets for free when nobody encrypts.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/08-streams-and-objects) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Passwords on the cable

### 1. Lily (10.20.4.44) signs in on the intranet. Find her `POST` request, and follow the TCP stream. Which password does she use?

A login form is sent with POST. Over HTTP, its fields travel as plain text. Whoever stands on the way reads them, like a postcard.

- Filter `http.request.method == "POST"`, and choose the line from 10.20.4.44.
- Right-click it, Follow, TCP Stream. The red text comes from Lily's computer.

**Answer:** `Seagull-and-chips-9`

### 2. Owen opens the page of the printer. His browser sends name and password in the line **Authorization: Basic**. What is his password?

Many printers, cameras and routers use the oldest login of the web. The browser sends name and password with every single request, written in Base64. It only looks secret.

- Filter `http.authorization`, and open Hypertext Transfer Protocol in the details.
- The line is `Authorization: Basic b3dlbjpwaWVyLXNldmVu`. Decode it: `echo 'b3dlbjpwaWVyLXNldmVu' | base64 -d`

**Answer:** `pier-seven`

## Files over FTP

### 3. Martin (10.20.4.43) uses FTP. Follow the connection to port 21. Which file does he **download**?

FTP uses one connection for the commands, and a new one for every file. The commands tell you what to look for.

- Filter `ftp`, choose a line, and follow the stream.
- RETR (retrieve) is a download, STOR (store) an upload.

**Answer:** `berths-week49.csv`

### 4. Get this file out of the recording. Save its content as `/home/learner/berths-week49.csv`

The file went through its own connection, without any decoration. So its content is the whole stream. The viewer has a list for this protocol, too.

- The other way: filter `ftp-data`, follow the stream, Show data as Raw, Save as.

## Files over HTTP

### 5. Open the list of all files that were sent over HTTP: **File > Export Objects > HTTP**

The viewer has put together every page, every picture and every form of this quarter of an hour. It takes one click, for you and for everybody else who listens.

- The command line can do it, too, see the last task.

### 6. How many bytes does the file `tide-table-december.pdf` have?

The size helps to recognise a file, and to see if it is complete. If the server announced more bytes than the list shows, a part is missing in the recording.

- The column Size, in the line with tide-table-december.pdf.

**Answer:** `766`

### 7. Save the picture `harbour.png` in your home folder

Choose, save, done. In the viewer you can also look at it with Preview, without writing it to the disk.

- Then Save, and leave the name as it is: `/home/learner/harbour.png`

### 8. Tyler downloaded a program, and the server published the hashes of its files in `/srv/captures/hashes.txt`. Save all objects, and compare. Which file is **not** the one from the server?

Somebody on the way could have replaced the program by another one, and neither the browser nor Tyler would have noticed. With the hashes from the server you can check it afterwards.

- Save All writes the files into the folder `objects`. Then `sha256sum objects/*` in the terminal.
- `cat /srv/captures/hashes.txt` shows the list of the server. Compare the first characters of each line.

**Answer:** `crane-tool.zip`

## Mail and chat

### 9. Martin sends a mail through mail01. To which address?

Mail servers talk to each other in short English lines. Without TLS, sender, receiver and every word lie open.

- Filter `smtp`, and look for the line with RCPT TO.
- RCPT is short for recipient, the receiver.

**Answer:** `anna@freightpost.example`

### 10. The mail has an attachment. Follow the stream, copy the block of letters and decode it. What is the **word of the day** for the gate?

Attachments are Base64, because old mail servers could only carry letters. The block stands between an empty line and the next boundary.

- Follow the SMTP stream. Below `filename="friday.txt"` there are two lines, which begin with TWVl and aGUg.
- Put both together between quotes: `echo 'TWVl...' | base64 -d`

**Answer:** `lantern`

### 11. Tyler and Owen use a small chat on port 4000. Follow it, and show **only the side of Owen** (10.20.4.46)

In long conversations it helps to read only one side. For saving a file it is a must, because otherwise the questions of the other side get into the file.

- `yes, until four` and `will do` are left.

### 12. You have seen this conversation. Take it out of the list with **Filter Out This Stream**, and go on with the rest

This is a way to work through an unknown recording: look at a conversation, decide that it is harmless, take it out. What remains gets smaller and smaller.

- The filter line then contains `!(tcp.stream eq 27)`.

### 13. The same on the command line: save all HTTP objects of the recording into the folder `~/evidence` with **tshark**

On a server without windows, or for a hundred recordings, the command line is the better way.

```
tshark -r /srv/captures/thursday.pcap -q --export-objects http,evidence
ls evidence
```
