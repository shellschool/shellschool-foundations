# The window
## open > The window from top to bottom
Every analysis begins with a file. The list fills with lines, one per packet, and the status line at the bottom says how many there are.
? The window Packet Viewer is open already. If not, its icon is on the desktop.
? Menu File, Open. The button with the arrow in the tool bar does the same.
? Choose `/srv/captures/office.pcap` from the list.
~ if pk.file && pk.file != /srv/captures/office.pcap: That is another file. Open `/srv/captures/office.pcap`.
## panes > The window from top to bottom
List, details, bytes: the same packet at three depths. When you click a field, you see where it stands in the packet. This is how people learn protocols, one click after the other.
? Look for a line with DNS in the column Protocol, and click it.
? In the part below, click the small arrow in front of Domain Name System. Then open Queries, and the line with the name below it.
? Click the line that begins with **Name:**. On the right, its bytes light up.
~ if frame.DNS && !layer.dns: This is a DNS packet. Now open the line Domain Name System in the part below.
~ if layer.dns && !field.dns.qry.name: Good. Now open Queries, then the line below it, and click Name.
# Time
## clock > Time in three ways
Logs, colleagues and cameras speak of times of the day, not of seconds since the beginning. If you change the format, you can put them side by side.
? View > Time Display Format > Date and Time of Day.
? Ctrl+G, or Go > Go to Packet, takes you to a packet by its number.
? Packet 100 was recorded at **09:01:35**
! tshark -r /srv/captures/office.pcap -t ad -Y 'frame.number == 100'
~ ans 92.007729: That is the number of seconds since the beginning. Change the format of the time first.
~ ans 92: That is a number of seconds. Choose Date and Time of Day in View > Time Display Format.
~ if pk.time == ad: The format is right. Now go to packet 100 with Ctrl+G.
## pause > Time in three ways
In this format, the time column shows how long nothing happened before a packet. Sorted by it, the longest pause stands at the end. In an office at nine in the morning, a pause of half a minute is normal. In the middle of a download it is not.
? View > Time Display Format > Seconds Since Previous Captured Packet.
? Then click the title Time. The arrow shows the direction of the sorting.
? The largest value is 43.497. So the answer is **43** seconds.
! tshark -r /srv/captures/office.pcap -T fields -e frame.time_delta | sort -n | tail -1
~ ans 41: There are two longer ones. Click the title Time, and look at the very end of the list.
~ ans 0: Those are the shortest pauses. Press End to see the other end of the list.
~ if pk.time == dd: That format counts from the last packet that is displayed. It works, too, as long as no filter is set.
# Columns and colours
## column > Columns
A column shows one field of all packets at once. For a question about web pages, the address of the page is worth more than the length of the packet.
? A click on the title No. puts the packets back in order. Then type `http.request` into the filter line and press Enter.
? Choose a line, open Hypertext Transfer Protocol, and open the first line in it, the one with GET.
? Right-click Request URI, and choose Apply as Column.
~ if col.http.request.full_uri: That is the full address, a good column, too. The task asks for Request URI, some lines above it.
~ if frame.HTTP && !layer.http: Open the line Hypertext Transfer Protocol in the details first.
~ if layer.http && !col.http.request.uri: Now open the line that begins with GET, and right-click Request URI.
## page > Columns
The answer 404 means "not found". Somebody has an old link. Nobody complained about it, but the recording knows.
? Empty the filter line. Which answers do not say 200 OK?
? The filter `http.response.code == 404` finds the answer. The request stands just above it when the filter is empty.
? Martin's computer asked for **/berths/12**
! tshark -r /srv/captures/office.pcap -Y 'http.response.code == 404' -T fields -e http.response_for.uri
~ ans /berths: This page exists. Look at the request just before the answer with 404.
~ ans /berths/7: Berth 7 exists. Which request got the answer 404?
~ ans 404: That is the code of the answer. Which page was asked for?
## color > Colours
rcode is the result in a DNS answer, and 3 means: there is no such name. A colour makes these lines jump out at you, while you still see everything around them.
? View > Coloring Rules, then the plus sign. A new line appears at the top.
? Type a name on the left, and `dns.flags.rcode == 3` as the filter. The two small fields choose the colours of text and background.
? Click OK. The lines with the answer "No such name" have your colour now.
~ if pk.rule ~ /^dns$/: This rule colours all DNS packets. Add the condition: `dns.flags.rcode == 3`
~ if pk.rule && !pk.rule ~ /rcode/: Your rule is in the list. The task asks for the filter `dns.flags.rcode == 3`.
## old > Colours
A computer asks for a server that was switched off long ago, again and again. That is a leftover in some setting. An attacker who listens would like it, because he could answer in the place of the old server.
? Your coloured lines are among the first 20 packets.
? Read the name in the column Info.
? It is **old-server.harbourline.lab**
! tshark -r /srv/captures/office.pcap -c 20 -Y 'dns.flags.rcode == 3' -T fields -e dns.qry.name
~ ans files01.harbourline.lab: This name exists. Look for the lines with No such name.
~ ans web01.harbourline.lab: This name exists. Look for the lines with No such name.
# Find and note
## find > Find, mark, comment
A filter shows what fits and hides the rest. A search jumps to the place and leaves everything around it visible. For the question "what happened before this?", the search is better.
? Ctrl+F opens the line for searching.
? Choose Packet bytes on the left and String on the right, type `harbour-master`, and press Find.
? The viewer jumps to packet **38**. A print job travels over the network in plain text.
! tshark -r /srv/captures/office.pcap -Y 'frame contains "harbour-master"'
~ if pk.find ~ /harbour/ && pk.no: The status line and the marked row show where you are now. Which number has it?
~ ans 60: That is the end of the address of the printer. The number of the packet stands in the first column.
## mark > Find, mark, comment
Marks are for you, for today. Comments are for the next person. In a week, you are the next person yourself.
? Choose the packet, then Edit > Mark/Unmark Packet, or Ctrl+M.
? Then Edit > Packet Comment, or Ctrl+Alt+C.
? Write for example: `Berth plan sent to the printer in plain text`, and click OK.
~ if pk.marked >= 1 && !pk.comment: The packet is marked. Now the comment: Edit > Packet Comment.
~ if pk.comment >= 1 && !pk.marked: The comment is there. Now mark the packet with Ctrl+M.
## save > Find, mark, comment
The file in /srv/captures belongs to somebody else and stays as it is. Never write into the original. Your notes go into a copy, in a format that can store them.
? File > Save As.
? Type `/home/learner/office-notes.pcapng`, and leave the type at pcapng.
? If your comment does not contain the word printer, change it with Ctrl+Alt+C and save again.
~ if pcapLike(/home/learner/office-notes.pcapng, /./): The file is there, but no comment about the printer is in it. Write the comment to the packet, and save once more.
~ if pk.saved ~ /\.pcap$/: That is the old format, and it cannot store comments. Save as .pcapng.
# Your own workshop
## names > Names in place of numbers
The recording contains the DNS answers, so the viewer knows which name belongs to which address. It changes only what you see. In a report, write both, because a name can point somewhere else tomorrow.
? View > Name Resolution > Resolve Network Addresses.
? Then look for 203.0.113.77. The filter `ip.addr == 203.0.113.77` shows its lines.
? It is **news.harbourtimes.example**, a newspaper.
! tshark -r /srv/captures/office.pcap -q -z hosts
~ ans www.quayweather.example: That is 203.0.113.20. Use the filter `ip.addr == 203.0.113.77`.
## profile > Profiles
You have built a window for web questions. In a profile, it is there again with one click, and the profile Default stays as it was.
? Click on Profile: Default at the bottom right, then New. Name it `Web`.
? Type `http.request` into the filter line, then click the plus sign behind it, and give the button a name.
? The new button stands at the end of the filter line. A click on it applies the filter.
~ if pk.profile == Web && !pk.button: The profile is there. Now type `http.request` into the filter line, and click the plus sign.
~ if pk.button == http.request && pk.profile != Web: The button is there, but in the profile Default. Create the profile `Web`, it takes a copy of everything with it.
