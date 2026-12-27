# Listen first
## banner > Banners
Many servers introduce themselves before you have said anything. Connect, and keep quiet. The server names its software in the first line.
? `nc`, the name of the server, the port.
? `nc mail01 25`. End it with Ctrl+C.
? `220 mail01.harbourline.lab ESMTP Postfix (Ubuntu)`. The software is **Postfix**
! nc -w 1 mail01 25 < /dev/null
~ ans SMTP: That is the protocol, the language. What is the name of the program that speaks it?
~ ans ESMTP: That is the protocol, the language. What is the name of the program that speaks it?
~ ans Ubuntu: That is the operating system. The name of the mail program stands before it.
## oldest > Banners
SSH must send a banner, or the two sides could not agree on a version. So you can compare all computers in a minute. A version from many years ago means: nobody has taken care of this computer.
? Ask port 22 of each of the three computers.
? `nc -w 1 gate01 22 < /dev/null` ends by itself. Do the same with the others, or use a loop.
? `OpenSSH_6.6.1p1` is from 2014. The computer is **gate01**
! for h in web01 mail01 gate01; do echo $h $(nc -w 1 $h 22 < /dev/null); done
~ ans mail01: It has the same version as web01. Compare the numbers behind OpenSSH.
# Two people, one line
## listen > The simplest tool of all
Until now you were always the client. Now you are the server: nc waits on a port, like a real service. As long as it runs, the port is open.
? The option is `-l`, for listen.
? `nc -l 5000`. The cursor waits, and that is right.
? Do not stop it. The next task needs it.
! nc -l 5000
~ cmd /^nc 5000/: Without `-l`, nc wants to connect. `nc -l 5000`
~ if ctrlc && nolisten(pc1, 5000) && !nc-heard.pc1: You have stopped the listener, and the port is closed again. Start it once more: `nc -l 5000`
## chat > The simplest tool of all
A connection works in both directions, no matter who has opened it. After the connection there is no server and no client any more, only two ends.
? In the window pc2: `nc pc1 5000`. Then type a line there, and press Enter.
? It appears in your terminal. Click there, type an answer, and press Enter.
? Both sides must have received a line.
! [pc2] echo hello from Paige | nc pc1 5000
~ if nc-heard.pc1 && !nc-heard.pc2: The line of Paige has arrived. Now answer: click into your terminal, type something, and press Enter.
~ if conn(pc2, pc1, 5000) && !nc-heard.pc1: Connected. Now type a line in the window pc2.
## file > A pipe between two computers
Instead of the keyboard, take a file. Instead of the screen, write into a file. The receiver must be ready first.
? End the chat with Ctrl+C. Then on your side: `nc -l 5001 > berths.csv`
? In the window pc2: `nc -N pc1 5001 < berths.csv`. The `-N` closes the line at the end of the file.
? Afterwards, `cat berths.csv` in your terminal.
! nc -l 5001 > berths.csv
! [pc2] nc -N pc1 5001 < berths.csv
~ if tried(/^nc .*pc1 5001/) && nolisten(pc1, 5001) && !has(/home/learner/berths.csv, /Tern/): Was somebody waiting? Start the receiver first: `nc -l 5001 > berths.csv`
~ if listen(pc1, 5001) && tried(/^nc pc1 5001/): Without `-N`, the line stays open and both sides wait. Ctrl+C on pc2, then `nc -N pc1 5001 < berths.csv`
## hash > A pipe between two computers
nc does not tell you if something is missing. A hash does: if one single byte was different, the whole number would be different.
? `sha256sum berths.csv` in your terminal and in the window pc2.
? Compare the beginning and the end of the two lines. They must be equal.
? They begin with **894c**
! sha256sum berths.csv
! [pc2] sha256sum berths.csv
~ if tried(/^md5sum/): That is another kind of hash. Take `sha256sum`.
# Mail by hand
## helo > Speaking a protocol by hand
Behind every colourful mail program is this little conversation. Type it yourself, line by line, and read the answers. If a line is refused, just try it again.
? `nc mail01 25`, then `EHLO pc1`, then `MAIL FROM:<you@harbourline.lab>`.
? Then `RCPT TO:<mary@harbourline.lab>` and `DATA`. Now write `Subject: plan`, an empty line, a sentence with the word berth, and a line with only a dot.
? In one go: `printf 'EHLO pc1\nMAIL FROM:<you@harbourline.lab>\nRCPT TO:<mary@harbourline.lab>\nDATA\nSubject: plan\n\nThe berth plan is ready.\n.\nQUIT\n' | nc -N mail01 25`
! printf 'EHLO pc1\nMAIL FROM:<you@harbourline.lab>\nRCPT TO:<mary@harbourline.lab>\nDATA\nSubject: plan\n\nThe berth plan is ready.\n.\nQUIT\n' | nc -N mail01 25
~ if mailLike(mail01, /mary/) && !mailLike(mail01, /berth/i): The mail is accepted, but the word berth is missing. Send another one.
~ if nc-heard ~ /^354/: The server waits for your text. End it with a line that has only a dot.
~ if nc-heard ~ /^501/: The addresses need angle brackets: `MAIL FROM:<you@harbourline.lab>`
~ if nc-heard ~ /^502/: The server does not know this word. The order is EHLO, MAIL FROM, RCPT TO, DATA.
## relay > Speaking a protocol by hand
A mail server takes letters for its own house. If it also passed on letters from strangers to other houses, spammers would use it at once. Check that it refuses.
? The same beginning, but with the other recipient. You do not need DATA any more.
? After `RCPT TO:<anna@elsewhere.example>` comes a line that begins with a 5.
? `554 5.7.1 Relay access denied`. The number is **554**
! printf 'EHLO pc1\nMAIL FROM:<you@harbourline.lab>\nRCPT TO:<anna@elsewhere.example>\nQUIT\n' | nc -N mail01 25
~ ans 5.7.1: That is the longer code. Take the three digits at the very beginning.
~ ans 250: That is a yes. Which number comes after the RCPT line?
# The rule for the yard
## passes > A listener as a stand-in
Nothing is installed on yard1, so no port can be open. Still you can find out what the firewall lets through. The kind of failure tells you who has answered.
? Test the three ports, each with `-w 2`, so that you do not have to wait for long.
? Two of them are silent until the time is over. One is refused at once.
? Refused means that the packet has reached yard1. The port is **8443**
! for p in 8080 8443 8888; do nc -zv -w 2 yard1 $p; done
~ ans 8080: This one is `timed out`: the firewall swallows it. Look for the one that is refused.
~ ans 8888: This one is `timed out`: the firewall swallows it. Look for the one that is refused.
## stand > A listener as a stand-in
Now play the missing service. If the connection succeeds, the network is ready, and Owen can install the real thing without a doubt about the firewall.
? In the window yard1, let nc listen on port 8443.
? `nc -l 8443` there, then `nc -zv yard1 8443` in your terminal.
? The message must be `succeeded!`
! [yard1] nc -l 8443
! nc -zv yard1 8443
~ if tried(/^nc .*yard1 8443/) && nolisten(yard1, 8443): Refused, because nobody is listening. Start `nc -l 8443` in the window yard1, and leave it open.
# The port on nobody's list
## strange > In the wrong hands
A port that nobody knows is never boring. The server can say which program sits behind it, and under whose account.
? `sudo ss -tlnp` in the window web01. Look at the line with 4444.
? At the end of the line stands the program.
? It is **nc**. Somebody waits there, with the same tool that you have used all the time.
! [web01] sudo ss -tlnp
! [web01] ps -o user,pid,cmd -p 6120
~ ans nginx: That is port 80. Look at the line with 4444.
~ ans www-data: That is the account. What is the name of the program?
## end > In the wrong hands
It belongs to www-data, the account of the web server. A web server has no reason to do that. Everything is written down already, so close this door. In real life, the search for the way in begins now.
? The PID stands in the output of ss, or ask `ps aux | grep nc`.
? The program belongs to another account, so you need root.
? `sudo kill 6120`
! [web01] sudo kill 6120
~ cmd /^kill 6120/: The program belongs to www-data. Only root may end it: `sudo kill 6120`
~ cmd /^sudo ufw/: The firewall would hide the door. The program would still be there. End it.
