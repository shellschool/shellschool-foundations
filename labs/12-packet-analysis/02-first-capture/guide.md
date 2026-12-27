# Start and stop
## cards > Start and stop
A computer can have many network cards, real ones and virtual ones. On a wrong card you wait for ever. So the first question is always: which ones are there?
? The option is a capital D, like in devices.
? `tcpdump -D`
! tcpdump -D
~ cmd /tcpdump -d\b/: The small -d does something else. Use the capital -D.
~ cmd /^ip /: That works, too. tcpdump has its own list, with the special name any: `tcpdump -D`
## right > Start and stop
Whoever can listen to a network card can read the passwords of others. So Linux allows it only to the administrator. Reading a finished file is no problem.
? Repeat the command with `sudo` in front.
? `sudo tcpdump -i eth0 -c 5`
! sudo tcpdump -i eth0 -c 5
~ cmd /^tcpdump -i eth0/: Permission refused, as expected. Now with `sudo` in front.
~ cmd /^sudo tcpdump(?!.*-c)/: Without `-c 5` it does not stop by itself. Press Ctrl+C, and add the option.
~ cmd /-c ?(?!5\b)\d+/: The task asks for 5 packets: `-c 5`.
## numbers > Names or numbers
In the last output, port 80 was called http, and an address had a name. Nobody promised that this is true. With numbers you see what really stands in the packet.
? The option is `-n`.
? `sudo tcpdump -i eth0 -n -c 5`
! sudo tcpdump -i eth0 -n -c 5
~ cmd /tcpdump .*-N/: The capital -N does something else. You need the small one.
~ prog tcpdump
## stop > Start and stop
In daily work you do not know how many packets will come. You start, do something, watch, and stop. The three numbers at the end tell you if anything was missed.
? Leave out `-c`: `sudo tcpdump -i eth0 -n`
? Wait until some lines have appeared, then press Ctrl+C.
? At the end it must say: 0 packets dropped by kernel.
~ cmd /tcpdump .*-c/: With `-c` it stops by itself. Leave it out this time, and use Ctrl+C.
## any > Start and stop
On a server with several cards you often do not know which way a packet takes. `any` listens everywhere, also on lo, and names the card and the direction in every line.
? The name of the interface is `any`.
? `sudo tcpdump -i any -n -c 5`
! sudo tcpdump -i any -n -c 5
~ cmd /tcpdump .*-i all/: The name is `any`, not all.
# Reading lines
## first > Reading a line
Now a recording that somebody else made. You get the same output from it as from a card, as often as you like, and without sudo.
? Type the command from the task, and look at the first line.
? In a DNS question, the name stands behind `A?`.
? **web01.harbourline.lab**
! tcpdump -n -r /srv/captures/morning.pcap -c 8
~ ans dns1: That is who is asked. The name that is asked for stands behind `A?`.
~ ans web01: Nearly. Write the whole name, as it stands in the line.
## port > Reading a line
Address and port stand together, separated by a dot. The first four numbers are the address, the fifth is the port. Many people read this wrong at first.
? Line 3 has `Flags [S]`, the beginning of a TCP connection.
? In front of the arrow stands `10.20.4.46.` and one more number.
? **49469**, a high number, taken by chance for this connection.
! tcpdump -n -r /srv/captures/morning.pcap -c 3
~ ans 80: That is the port of the server, behind the arrow. Which one stands in front of it?
~ ans 46: That is the end of the address 10.20.4.46. The port is the number after it.
~ ans 55729: That is the port of the DNS question in line 1. Look at line 3.
## total > Reading a file
Before you read, ask how much it is. With 135 packets you can read everything. With 13 million you need filters and statistics.
? There is an option that only counts. It is a word with two dashes.
? `tcpdump -r /srv/captures/morning.pcap --count`
? **135** packets
! tcpdump -r /srv/captures/morning.pcap --count
~ ans 136: One line of the output says that the file is read. That is no packet. Use `--count`.
## date > More or less detail
At nine in the morning of which day? A report needs the date. tcpdump has five ways to print the time, and they all have the same letter, repeated.
? The table under Time in the lesson lists them.
? Try `-tt`, `-ttt` and `-tttt`, and compare.
? It is the letter t four times: **-tttt**
! tcpdump -n -tttt -r /srv/captures/morning.pcap -c 2
~ ans -tt: That prints the seconds since 1970. It contains the date, but nobody can read it.
~ ans -ttt: That prints the time since the line before. One more t.
~ ans -t: That prints no time at all.
# Deeper
## mac > More or less detail
The Ethernet header is left out normally. You need it when two devices claim the same IP address, or when you want to know the maker of a card.
? The option is `-e`.
? In line 4, web01 answers. The sender stands in front of the arrow.
? **00:26:b9:4d:8f:14**
! tcpdump -ne -r /srv/captures/morning.pcap -c 4
~ ans 3c:52:82:af:45:2e: That is Owen's card. In line 4, web01 is the sender, so its address stands in front of the arrow.
~ ans 00:26:b9:93:11:02: That is dns1, from lines 1 and 2. Look at line 4.
## ttl > More or less detail
The TTL protects the network from packets that run in circles. It also tells you something about the sender, because every system starts with its own favourite number.
? Add `-v`, and look at the first packet. It comes from 10.20.4.46.
? In the round brackets stands `ttl` and a number.
? **128**, so Owen probably uses Windows, and no router lies between him and the place of the recording.
! tcpdump -nv -r /srv/captures/morning.pcap -c 1
~ ans 64: That is the TTL of the servers. Look at a packet that comes from 10.20.4.46.
## text > Looking into the packet
Now you read what was meant for somebody else. The page is harmless. But a password would lie here in exactly the same way.
? The option for text is `-A`. The page comes in packet 7.
? `tcpdump -n -A -r /srv/captures/morning.pcap -c 7`, and read the last lines.
? High water today at 06:12 and **18:37**
! tcpdump -n -A -r /srv/captures/morning.pcap -c 7
~ ans 06:12: That is the first one. The task asks for the second.
## hexa > Looking into the packet
Under all the friendly text there are only bytes. If you can find one field by its place, you can find all of them. The next lab builds filters in this way.
? `tcpdump -n -X -r /srv/captures/morning.pcap -c 1`. Look at the row 0x0000.
? Two digits are one byte: 45 is place 0, 00 is place 1, and so on. Place 8 and 9 stand together in the fifth group.
? The fifth group is `8011`. 80 is the TTL (128), and **11** is the protocol, 17 in decimal.
! tcpdump -n -X -r /srv/captures/morning.pcap -c 1
~ ans 80: That is place 8, the TTL: 0x80 is 128. One byte further.
~ ans 8011: That is two bytes, place 8 and 9. Write only the second one.
~ ans 17: Right in decimal. Write it as it stands in the output, with two hexadecimal digits.
