# Overview
## table > tshark is the Packet Viewer without a window
Before you ask questions, look at what you have. Is every day there, are the times right, is one file much larger than the others?
? `-T` makes a table, `-c` shows the number of packets.
? `capinfos -T -c /srv/captures/week/*`
? The largest one is Thursday with **1162** packets.
! capinfos -T -c -a -u /srv/captures/week/*
~ ans 727: That is Monday. Compare all five lines.
~ cmd /^capinfos (?!.*-T)/: That works, too. With `-T` you get one line per file, which is easier to compare.
## field > From packets to columns
Nobody knows thousands of field names by heart. You only need to know where they are listed.
? `tshark -G fields` prints a long list. Let grep search in it.
? `tshark -G fields | grep -i 'user-agent'`. The third column is the name for filters. If there are several lines, take the one with `http` in the fifth column.
? **http.user_agent**
! tshark -G fields | grep -i 'user-agent'
~ cmd /^tshark -G fields *$/: A long list. Add `| grep -i 'user-agent'`.
# Count
## top > From packets to columns
This is the most important line of the lab. Choose packets, print one field, count equal values, sort by number.
? `tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -e dns.qry.name` prints the names.
? Then add `| sort | uniq -c | sort -rn | head`.
? **scan.old-office.harbourline.lab**
! tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -e dns.qry.name | sort | uniq -c | sort -rn | head -5
~ cmd /-e dns\.qry\.name *$/: These are the names. Now count them: `| sort | uniq -c | sort -rn`
~ cmd /-e dns\.qry\.name *\| *uniq/: uniq counts only equal lines next to each other. Put `sort` before it.
## asker > From packets to columns
A name that does not exist, asked for again and again: somewhere a setting has been forgotten. Who has it?
? Two fields: `-e ip.src -e dns.qry.name`, then sort and count again.
? The line with the largest number has the address, too.
? **10.20.4.60**, the printer
! tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -e ip.src -e dns.qry.name | sort | uniq -c | sort -rn | head -3
~ ans 10.20.4.2: That is the DNS server, which answers. Who asks?
## loop > One question, many files
Is it only on Monday, or always? The shell opens one file after the other for you.
? `for f in /srv/captures/week/*; do ... ; done`, and inside `tshark -r $f -Y '...'`
? The filter: `dns.flags.rcode == 3 && dns.qry.name contains "old-office"`. Count behind `done` with `| wc -l`.
? **66** answers
! for f in /srv/captures/week/*; do tshark -r $f -Y 'dns.flags.rcode == 3 && dns.qry.name contains "old-office"'; done | wc -l
~ ans 100: These are all names that do not exist. Count only the one with old-office.
~ ans 132: Questions and answers together. Only answers have `dns.flags.rcode == 3`.
~ ans 14: That is Monday alone. Now all five files, with a loop.
## agents > One question, many files
A browser from years ago has holes that everybody knows. A list of programs in the network is worth gold, and you get it with one line.
? The loop as before, with `-Y http.request -T fields -e http.user_agent`, and behind `done` the counting.
? One line has the version 14.2, one is a display at the pier. The third is the old one.
? **Tidebrowser/9.0**
! for f in /srv/captures/week/*; do tshark -r $f -Y http.request -T fields -e http.user_agent; done | sort | uniq -c
~ ans pierdisplay/1.3: That is the display at the pier, not a browser. Look for a browser with a low version.
~ ans tidebrowser/14.2: That is the current one, which nearly everybody has.
## whose > One question, many files
Now find the computer. The loop is the same, only filter and field change.
? `-Y 'http.user_agent contains "/9.0"' -T fields -e ip.src`
? It appears on one day only, on Wednesday.
? **10.20.4.44**, Lily has started an old computer once more
! for f in /srv/captures/week/*; do tshark -r $f -Y 'http.user_agent contains "/9.0"' -T fields -e ip.src; done | sort | uniq -c
~ ans 10.20.4.70: That is the camera with the display at the pier.
# Extremes
## slow > One question, many files
Mary said "the list of berths took for ever on Friday". Is it true? Numbers are sorted with `sort -n`.
? The field is `http.time`. The filter `-Y http.time` avoids empty lines.
? The slowest one stands at the end: `| sort -n | tail -1`
? **6.2** seconds
! for f in /srv/captures/week/*; do tshark -r $f -Y http.time -T fields -e http.time -e http.response_for.uri; done | sort -n | tail -2
~ ans 0.008: That is the second slowest. Look at the last line after `sort -n`.
## once > Rare is interesting
Now the other end of the list. Seven names in a week, and six of them are the daily websites of the office.
? `-Y 'tls.handshake.type == 1' -T fields -e tls.handshake.extensions_server_name`
? Count, and look at the smallest number. Or use `sort | uniq -u`.
? **quick-paste.example**
! for f in /srv/captures/week/*; do tshark -r $f -Y 'tls.handshake.type == 1' -T fields -e tls.handshake.extensions_server_name; done | sort | uniq -c | sort -n
~ ans booking.pilotage.example: That one appears five times. Look for the 1.
## cut > tshark is the Packet Viewer without a window
A website where people paste texts, visited once, with an upload of more than 200 kilobytes. Tyler wants to look at it. Give him only these packets, not the whole day.
? `-Y` chooses, `-w` writes. The folder of the recordings is not yours, so write into your home folder.
? `tshark -r /srv/captures/week/4-thu.pcapng -Y 'ip.addr == 203.0.113.55' -w ~/paste.pcapng`
! tshark -r /srv/captures/week/4-thu.pcapng -Y 'ip.addr == 203.0.113.55' -w /home/learner/paste.pcapng
~ if pcapLike(/home/learner/paste.pcapng) && !pall(/home/learner/paste.pcapng, host 203.0.113.55): There is other traffic in your file, too. Filter for `ip.addr == 203.0.113.55`.
~ cmd /4-thu.*> *\S*paste/: That writes the text output. For a recording, use `-w`.
# For others
## stat > Statistics
The menu Statistics exists in the shell, too. This one is the I/O graph as a table.
? `tshark -r /srv/captures/week/4-thu.pcapng -q -z io,stat,60`
? Look for the largest number in the column Bytes, then read the beginning of its interval.
? **420**, the minute of the upload
! tshark -r /srv/captures/week/4-thu.pcapng -q -z io,stat,60
~ ans 480: That is the end of the interval. When does it begin?
~ ans 252953: These are the bytes. Read the interval at the beginning of the line.
## csv > Tables for others
Mary opens it with her spreadsheet and does not have to know what a packet is.
? `-E header=y` makes the title line, `-E separator=,` the commas.
? Questions only: `-Y 'dns.flags.response == 0'`. The order is ip.src, then dns.qry.name.
? `tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -E header=y -E separator=, -e ip.src -e dns.qry.name > ~/names.csv`
! tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -E header=y -E separator=, -e ip.src -e dns.qry.name > /home/learner/names.csv
~ if has(/home/learner/names.csv, /^10\./): The title line is missing: `-E header=y`.
~ if has(/home/learner/names.csv, /^ip\.src\t/): There are tabs between the columns: `-E separator=,`.
~ if has(/home/learner/names.csv, /^dns\.qry/): First the address, then the name.
## week > One question, many files
The last line is a small report that you can run every Friday. Save such lines in a script, and your work of today is done for all weeks to come.
? In the loop: `echo $(basename $f) $(tshark -r $f -Y 'dns.flags.rcode == 3' | wc -l)`
? Behind `done`, write everything into the file: `> ~/week.txt`
? `for f in /srv/captures/week/*; do echo $(basename $f) $(tshark -r $f -Y 'dns.flags.rcode == 3' | wc -l); done > ~/week.txt`
! for f in /srv/captures/week/*; do echo $(basename $f) $(tshark -r $f -Y 'dns.flags.rcode == 3' | wc -l); done > /home/learner/week.txt
~ if has(/home/learner/week.txt, /./) && !has(/home/learner/week.txt, /1-mon/): The name of the file is missing in the lines, or `>` stands inside the loop, where each round overwrites the one before.
~ if has(/home/learner/week.txt, /1-mon\S*\s+(66|14)\b/): Count all names that do not exist, not only the one of the printer.
