# Passwords on the cable
## login > Follow a stream
A login form is sent with POST. Over HTTP, its fields travel as plain text. Whoever stands on the way reads them, like a postcard.
? Filter `http.request.method == "POST"`, and choose the line from 10.20.4.44.
? Right-click it, Follow, TCP Stream. The red text comes from Lily's computer.
? The last red line contains `password=`, and behind it **Seagull-and-chips-9**
! tshark -r /srv/captures/thursday.pcap -Y 'http.request.method == "POST"' -O urlencoded-form
~ ans lily: That is the name. The password stands behind `password=`.
~ if pk.follow && pk.filter ~ /stream/: Read the red part. The fields of the form stand below the empty line.
## basic > What lies open
Many printers, cameras and routers use the oldest login of the web. The browser sends name and password with every single request, written in Base64. It only looks secret.
? Filter `http.authorization`, and open Hypertext Transfer Protocol in the details.
? The line is `Authorization: Basic b3dlbjpwaWVyLXNldmVu`. Decode it: `echo 'b3dlbjpwaWVyLXNldmVu' | base64 -d`
? The result is `owen:pier-seven`, so the password is **pier-seven**
! echo 'b3dlbjpwaWVyLXNldmVu' | base64 -d
~ ans b3dlbjpwaWVyLXNldmVu: That is the Base64 form. Decode it with `base64 -d`.
~ ans owen:pier-seven: Name and password together. Which part is the password?
# Files over FTP
## ftp > What lies open
FTP uses one connection for the commands, and a new one for every file. The commands tell you what to look for.
? Filter `ftp`, choose a line, and follow the stream.
? RETR (retrieve) is a download, STOR (store) an upload.
? He downloads **berths-week49.csv**
! tshark -r /srv/captures/thursday.pcap -Y ftp
~ ans photos-mole.zip: That one he uploads, with STOR. Look for RETR.
## save > Export objects
The file went through its own connection, without any decoration. So its content is the whole stream. The viewer has a list for this protocol, too.
? File > Export Objects > FTP-DATA. Choose berths-week49.csv, then Save.
? The name in your home folder must be `/home/learner/berths-week49.csv`.
? The other way: filter `ftp-data`, follow the stream, Show data as Raw, Save as.
~ if exists(/home/learner/berths-week49.csv): The file is there, but its content is not right. Save it once more from the list FTP-DATA, or as Raw.
~ if pk.exported ~ /berths-week49/: Save it with the path `/home/learner/berths-week49.csv`.
# Files over HTTP
## list > Export objects
The viewer has put together every page, every picture and every form of this quarter of an hour. It takes one click, for you and for everybody else who listens.
? Menu File, Export Objects, HTTP.
? The command line can do it, too, see the last task.
~ if pk.objects == ftp-data: That is the list for FTP. Now the same menu with HTTP.
## size > Export objects
The size helps to recognise a file, and to see if it is complete. If the server announced more bytes than the list shows, a part is missing in the recording.
? The column Size, in the line with tide-table-december.pdf.
? **766** bytes
! tshark -r /srv/captures/thursday.pcap -q --export-objects http,/tmp/look
! ls -l /tmp/look
~ ans 8816: That is the picture harbour.png.
## picture > Export objects
Choose, save, done. In the viewer you can also look at it with Preview, without writing it to the disk.
? In the list HTTP, click the line harbour.png.
? Then Save, and leave the name as it is: `/home/learner/harbour.png`
~ if pk.objects == http && !pk.exported: Click the line with harbour.png, then the button Save.
## hash > Checking with a hash
Somebody on the way could have replaced the program by another one, and neither the browser nor Tyler would have noticed. With the hashes from the server you can check it afterwards.
? Save All writes the files into the folder `objects`. Then `sha256sum objects/*` in the terminal.
? `cat /srv/captures/hashes.txt` shows the list of the server. Compare the first characters of each line.
? Three fit. **crane-tool.zip** does not: it begins with 5a3c, the server says 9b0c.
! tshark -r /srv/captures/thursday.pcap -q --export-objects http,/tmp/all
! sha256sum /tmp/all/harbour.png /tmp/all/tide-table-december.pdf /tmp/all/rates-2027.csv /tmp/all/crane-tool.zip
! cat /srv/captures/hashes.txt
~ ans harbour.png: Its hash begins with d77e in both lists. Compare the others.
~ ans rates-2027.csv: Its hash begins with f040 in both lists. Compare the others.
# Mail and chat
## mail > Mail and attachments
Mail servers talk to each other in short English lines. Without TLS, sender, receiver and every word lie open.
? Filter `smtp`, and look for the line with RCPT TO.
? RCPT is short for recipient, the receiver.
? **anna@freightpost.example**
! tshark -r /srv/captures/thursday.pcap -Y smtp
~ ans martin@harbourline.lab: That is the sender, MAIL FROM. The receiver stands behind RCPT TO.
## attachment > Mail and attachments
Attachments are Base64, because old mail servers could only carry letters. The block stands between an empty line and the next boundary.
? Follow the SMTP stream. Below `filename="friday.txt"` there are two lines, which begin with TWVl and aGUg.
? Put both together between quotes: `echo 'TWVl...' | base64 -d`
? The last line says: Word of the day for the gate: **LANTERN**
! tshark -r /srv/captures/thursday.pcap -q -z follow,tcp,ascii,$(tshark -r /srv/captures/thursday.pcap -Y smtp -T fields -e tcp.stream | head -1) | grep -A1 '^TWVl' | tr -d '\r\n' | base64 -d
~ ans friday: That is the name of the file. Decode its content.
~ ans 2.14: That is the room. The word stands in the second line.
## side > Follow a stream
In long conversations it helps to read only one side. For saving a file it is a must, because otherwise the questions of the other side get into the file.
? Filter `tcp.port == 4000`, choose a line, Follow, TCP Stream.
? The first field on top is the direction. Choose the one that begins with 10.20.4.46.
? `yes, until four` and `will do` are left.
~ if pk.follow == 27 && !pk.followside: The conversation is open. Now choose the direction in the first field on top.
~ if pk.follow == 27 && pk.followside == 0: That is Tyler's side. Owen has the address 10.20.4.46.
~ if pk.follow && pk.follow != 27: That is another conversation. Close it, and filter `tcp.port == 4000`.
## out > Follow a stream
This is a way to work through an unknown recording: look at a conversation, decide that it is harmless, take it out. What remains gets smaller and smaller.
? The button is at the bottom of the window with the stream.
? The filter line then contains `!(tcp.stream eq 27)`.
~ if pk.filter ~ /^tcp\.stream eq/: Now the list shows only this conversation. You want the opposite: open it again, and click Filter Out This Stream.
## shell > Export objects
On a server without windows, or for a hundred recordings, the command line is the better way.
? The option is `--export-objects`, followed by the protocol, a comma and the folder.
? `tshark -r /srv/captures/thursday.pcap -q --export-objects http,evidence`
! tshark -r /srv/captures/thursday.pcap -q --export-objects http,evidence
! ls evidence
~ cmd /--export-objects http *$/: The folder is missing, right after a comma: `http,evidence`
~ cmd /--export-objects evidence/: First the protocol, then the folder: `http,evidence`
