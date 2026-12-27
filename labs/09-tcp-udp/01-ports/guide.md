# One address, many doors
## two > One address, many programs
The IP address leads to the computer, the port leads to the program on it. On web01, two web servers run side by side. Ask both, and look at the answers.
? `curl` gets a web page. The port stands behind the name, after a colon.
? First `curl http://web01/`, then the same with `:8080` behind web01.
? `curl http://web01/` and `curl http://web01:8080/`
! curl http://web01/
! curl http://web01:8080/
~ cmd /^curl .*web01 8080/: The port belongs directly to the name, with a colon: `http://web01:8080/`
~ if typed(/^curl .*web01:8080/) && !typed(/^curl .*web01\/?( |$)/): That is the page of Paige. Now get the old one, too, without a port.
## hidden > One address, many programs
You wrote no port, but the packet had one. No TCP segment can exist without it. The program adds the usual number for the kind of address that you typed.
? `curl` has an option that makes it talk about what it does.
? `curl -v http://web01/`. Look at the lines that begin with a star.
? `* Connected to web01 (10.20.4.20) port 80`. The answer is **80**
! curl -v http://web01/
~ ans 443: That is the number for `https://`. You typed `http://`.
~ ans 8080: That was the second address, where you typed the port yourself.
# Names and ranges
## list > The list on your computer
Nobody knows all the numbers. Linux has a small phone book with the usual ones, and `getent` looks things up in it.
? The command is `getent services` with a name or a number.
? `getent services imaps`
? It prints `imaps 993/tcp`, so the port is **993**
! getent services imaps
~ ans 143: That is IMAP without encryption. The question is about `imaps`, with an s at the end.
~ ans 995: That is POP3 with encryption.
## name > The list on your computer
The names in the list are official, and some are not what people say every day. Everybody calls this service RDP, the remote desktop of Windows.
? The same command works with a number.
? `getent services 3389`
? The name is **ms-wbt-server**
! getent services 3389
~ ans /^rdp$/i: Everybody says RDP, and you are right about the service. But which name is written in the list?
~ ans /remote ?desktop/i: That is what it does. Which name is written in the list?
## max > One address, many programs
In the header, there are 16 bits for the port. You know from the module about IP addresses how many values fit into a number of bits. Counting begins with 0.
? 16 bits have 2 to the power of 16 values. The highest one is one less.
? `echo $((2**16 - 1))`
? 65536 values, from 0 to **65535**
! echo $((2**16 - 1))
~ ans 65536: So many values there are. But the first one is 0, so what is the last one?
~ ans 1023: That is the end of the well-known ports.
~ ans 49151: That is the end of the registered ports.
## root > Three ranges
Can you put up your own web server on port 80? The program `nc -l` waits on a port. The low numbers are protected, so that nobody on a shared computer can pretend to be the web server.
? Type `nc -l 80`, exactly like that, and read the answer.
? Without sudo. The message is in English and has two words after `nc:`.
? `nc: Permission denied`. The answer is **Permission denied**
! nc -l 80
~ if nc-listen == 80: With sudo it works, because root may do it. Stop it with Ctrl+C, and try without sudo.
~ ans /in use/i: That comes when another program already has the port. What happens without sudo?
## eph > Three ranges
When you connect to a server, the answer must find its way back to your program. So your side gets a port as well, a free one from a range that the system keeps for this. It is used only as long as the connection lives.
? The setting is a value of the kernel. `sysctl` reads it.
? `sysctl net.ipv4.ip_local_port_range`
? It shows two numbers, 32768 and 60999. The first one is **32768**
! sysctl net.ipv4.ip_local_port_range
~ ans 60999: That is the last number of the range.
~ ans 49152: So says IANA, and Windows does it like that. Look what your Linux uses.
## ranges > Three ranges
Which range a port is in tells you a lot in a log: 443 is a service, 51914 is almost certainly somebody's client side. The borders are 1023 and 49151.
? Open the Port Trainer on the desktop, and choose the kind "Which range?" above the question.
? Up to 1023 is well-known, up to 49151 is registered, the rest is dynamic.
? Five right answers are enough. They do not have to be in a row.
~ if ports.right >= 5 && ports.range < 5: Right answers, but of another kind. Choose "Which range?" above the question.
# Knock and see
## moved > A number is not a promise
Any program can use any port. Many administrators move SSH away from 22, so that the robots of the internet fill the logs less. For you it means: look, do not guess.
? `nc -zv` tests if a port is open. It takes a range, too.
? `nc -zv gate01 2200-2230`. One of the lines is different.
? Port 2222 says `succeeded!`. The answer is **2222**
! nc -zv gate01 2200-2230
~ ans 22: There it is not any more. Test the ports from 2200 to 2230.
~ cmd /^ssh gate01/: Your client knocks at 22, but nobody is there any more. Find the new port with `nc -zv gate01 2200-2230`.
## twins > TCP and UDP count separately
TCP and UDP are two houses, and each has its own door 5000. Here, a display for the pier uses one, and a receiver for ship positions uses the other. Knock at both.
? `nc` uses TCP. With the option `-u` it uses UDP.
? `echo hello | nc web01 5000`, then `echo hello | nc -u -w 1 web01 5000`
? With `-u`, the answer is **position received**
! echo hello | nc web01 5000
! echo hello | nc -u -w 1 web01 5000
~ ans /pier|display/i: That is the program on the TCP side. Send the line with `nc -u`.
~ if typed(/nc web01 5000/) && !typed(/nc -\w*u/): That was TCP. And now the other house: `nc -u`.
## label > A number is not a promise
What happens when you talk to the wrong program? curl speaks HTTP, and behind port 22 sits SSH. Both say something, and nobody understands anybody. When you see this message in real life, think of the wrong port first.
? Write the port behind the name, as you did with 8080.
? `curl http://web01:22/`
? The message is `Received HTTP/0.9 when not allowed`. That is how curl says: this is no web server.
! curl http://web01:22/
~ cmd /^curl (-v )?https/: Without the s, please. `curl http://web01:22/`
## train > The numbers to know
In logs, firewalls and exams you see the numbers without names. If you know about twenty of them, you read twice as fast. Go for ten right answers.
? Port Trainer, and one of the kinds "Service to number" or "Number to service".
? The table is in the lesson, and in the tab "The list".
? Five right answers of each kind, or ten of one.
~ if ports.wrong && ports.right < 5: The cards that went wrong come back soon. The tab "The list" helps.
## fix > The numbers to know
The list of the office has a mistake, and a wrong list is worse than none. Somebody who opens the firewall by this list opens the wrong port. Compare the lines with what you have learned.
? Look at the two protocols for reading mail.
? 143 is IMAP. POP3 has the lower number, 110.
? `nano ~/doors.txt`, or in one line: `sed -i 's/^143 /110 /' ~/doors.txt`
! sed -i 's/^143 /110 /' ~/doors.txt
~ if has(/home/learner/doors.txt, /143\s+imap/): 143 is IMAP, that is true. But the line says "fetch mail" with pop3. Leave the service, and correct its number.
