# From packets to notes
## run > Between packets and nothing
Zeek reads the recording once and writes down what happened. It asks for no file name, so make an empty folder for it first, or your home folder fills with logs.
? `mkdir ~/logs`, then `cd ~/logs`
? `zeek -C -r /srv/captures/saturday.pcap`, then `ls`
! mkdir -p /home/learner/logs; cd /home/learner/logs; zeek -C -r /srv/captures/saturday.pcap
~ if has(/home/learner/conn.log, /^#/): The logs are in your home folder. Go into the folder `logs` first, and run it again there.
~ cmd /^zeek (?!.*-r)/: Zeek needs `-r` before the name of the recording.
## count > The logs
The first lines of the file begin with a hash sign and explain the columns. zeek-cut leaves them out, so what remains can be counted.
? `zeek-cut uid < conn.log | wc -l`
? **283** connections, from 4410 packets
! cd /home/learner/logs; zeek-cut uid < conn.log | wc -l
~ cmd /^wc -l conn\.log/: This counts the lines with `#`, too. Use zeek-cut first.
~ ans 292: There are nine lines with `#` in the file. Use zeek-cut first.
## service > conn.log
In module 8 you learned that port 80 usually means HTTP. Zeek does not trust ports. It looks at how the conversation begins.
? `zeek-cut service < conn.log | sort | uniq -c | sort -rn`
? 60 connections with TLS. Zeek uses the older name for it.
? **ssl**
! cd /home/learner/logs; zeek-cut service < conn.log | sort | uniq -c | sort -rn
~ ans dns: That is close behind, with 56. Look at the line above.
~ ans -: These lines have no recognised protocol. Take the next one.
# How they end
## state > conn.log
A connection that never gets an answer is a question into the dark. Somewhere stands an old address in a setting.
? `zeek-cut conn_state id.orig_h id.resp_h id.resp_p < conn.log | grep S0 | sort | uniq -c`
? 16 lines, all from your own computer to the same address.
? **10.20.4.9**, a server that no longer exists
! cd /home/learner/logs; zeek-cut conn_state id.orig_h id.resp_h id.resp_p < conn.log | grep S0 | sort | uniq -c
~ ans 10.20.4.21: That is the one who asks, your own computer. Whom does it want to reach?
## rej > conn.log
Refused is something else than silent: the server is there, but nobody listens on this port. The printer wants to send mail, and mail01 does not accept it from here.
? The same command with REJ.
? The originator stands in `id.orig_h`.
? **10.20.4.60**, the printer
! cd /home/learner/logs; zeek-cut conn_state id.orig_h id.resp_h id.resp_p < conn.log | grep REJ | sort | uniq -c
~ ans 10.20.4.25: That is mail01, which refuses. Who tries it?
# The odd ones
## long > Questions for every day
Most connections last less than a second. Sort by duration, and look at the very top.
? `zeek-cut duration id.orig_h id.resp_h id.resp_p < conn.log | sort -rn | head`
? The first line has more than 14,000 seconds.
? **198.51.100.23**
! cd /home/learner/logs; zeek-cut duration id.orig_h id.resp_h id.resp_p < conn.log | sort -rn | head -4
~ ans 198.51.100.210: That is the copy at noon, less than a minute. Look one line above.
~ ans 10.20.4.46: That is Owen's computer. Which address outside is on the other side?
## port > Questions for every day
Somebody has chosen a port that firewalls like, for a protocol that they do not like. This may be a clever colleague who works from home, or a tunnel. Ask Owen.
? Add the column `service` to the command before.
? The greeting at the beginning gives it away: **ssh**
! cd /home/learner/logs; zeek-cut duration id.orig_h id.resp_h id.resp_p service < conn.log | sort -rn | head -2
~ ans https: That is what the port suggests. Look at the column `service`.
~ ans ssl: Zeek has not seen TLS here. Look at the line with 8443.
## bytes > Questions for every day
Adding up is a job for awk: a list with one sum for each computer. You can use this line for years.
? `zeek-cut id.orig_h orig_bytes < conn.log | awk '{s[$1] += $2} END {for (h in s) print s[h], h}' | sort -rn`
? At the top stands files01. Compare with the README: a copy at noon.
? **10.20.4.30**
! cd /home/learner/logs; zeek-cut id.orig_h orig_bytes < conn.log | awk '{s[$1] += $2} END {for (h in s) print s[h], h}' | sort -rn
~ ans 10.20.4.46: Owen is second. Sort by number: `sort -rn`.
# From log to log
## mime > The logs
A name can lie, the first bytes of a file seldom do. Zeek writes down what it has seen in the content.
? `zeek-cut uid mime_type < files.log | grep zip`
? The uid begins with a **C** and has 18 characters. Copy it whole: **CzYN1KcMEFac7caDJH**
! cd /home/learner/logs; zeek-cut uid mime_type < files.log | grep zip
~ ans /^F/: This is the number of the file (fuid). The number of the connection begins with C.
## uri > Jumping with the uid
Now take the uid into the other log. It is the same connection, seen from another side.
? `zeek-cut uid host uri < http.log | grep` and the uid.
? The website is free-forms.example.
? **/invoice-1188.pdf**, which is no PDF at all
! cd /home/learner/logs; grep $(zeek-cut mime_type uid < files.log | grep zip | cut -f2) *.log
~ ans free-forms.example: That is the host. The path stands beside it, in `uri`.
## time > conn.log
Seconds since 1970 are good for computers. For your report you want a time that people can read, and that everybody understands in the same way: UTC.
? `zeek-cut -u ts mime_type < files.log | grep zip`
? **10:17**
! cd /home/learner/logs; zeek-cut -u ts mime_type < files.log | grep zip
~ ans 1797675429: These are the seconds since 1970. Use `zeek-cut -u ts`.
## after > Questions for every day
One minute after the download, the computer begins to ask for names that do not exist, one every ten minutes. Perhaps whatever was in the archive looks for its owner.
? `zeek-cut id.orig_h rcode_name query < dns.log | grep NXDOMAIN`
? a1, a2 and a3: **3** names
! cd /home/learner/logs; zeek-cut -u ts id.orig_h rcode_name query < dns.log | grep NXDOMAIN | grep 10.20.4.43
~ ans 4: One of them belongs to our own network (wpad). Count only those below free-forms.example.
~ ans 13: These are the ones of all computers. Only 10.20.4.43, and only free-forms.example.
## json > Questions for every day
Now each line explains itself, but needs more space. People prefer the first form, programs the second. zeek-cut understands only the first.
? `mkdir ~/json`, `cd ~/json`
? `zeek -C -r /srv/captures/saturday.pcap LogAscii::use_json=T`
! mkdir -p /home/learner/json; cd /home/learner/json; zeek -C -r /srv/captures/saturday.pcap LogAscii::use_json=T
~ if has(/home/learner/json/conn.log, /^#/): This is the first form again. Add `LogAscii::use_json=T` at the end.
~ if has(/home/learner/logs/conn.log, /^\{/): You have replaced the logs in `logs`. Go into a folder of its own, `json`, and repeat it there.
