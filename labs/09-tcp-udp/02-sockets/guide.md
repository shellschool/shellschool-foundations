# One chat, one port
## open > Two ends of a line
`nc` opens a TCP connection and then does nothing but wait: what you type goes out, what comes in is shown. The connection lives as long as you do not stop it. That is what you need to look at it in peace.
? In your own terminal: `nc`, the name of the server, the port.
? `nc web01 7000`
? Do not press Ctrl+C. The line stays open, and the cursor waits below the greeting.
! nc web01 7000
~ cmd /^nc -\w*z/: With `-z`, nc closes at once. Leave the option out: `nc web01 7000`
~ if ctrlc && !conn(pc1, web01, 7000): You have ended the chat. Open it again with `nc web01 7000`, and leave it open.
## local > Reading ss
Your terminal is busy with the chat. So go to the server and look from the other side. `ss -t` shows TCP, `-n` shows numbers instead of names. "Local" is always the computer on which you type.
? Open the window web01 on the desktop, and type the command there.
? `ss -tn`. Take the line with ESTAB, and the number behind "Local Address".
? Under Local Address stands `10.20.4.20:7000`, so the port is **7000**
! [web01] ss -tn
~ ans 41: That is the port of the other side, your computer. Which one is on the side of web01?
~ cmd /^ss -\w*l/: With `-l` you see only sockets that wait. Leave out the l.
## peer > Reading ss
"Peer" is the other end of the line. The server knows exactly to whom it is talking, and it could write that into its log.
? The same line, the last column.
? The part before the last colon is the address.
? It is your computer, **10.20.4.21**
! [web01] ss -tn
~ ans 10.20.4.20: That is web01 itself, under Local Address. Look at the last column.
# And now two
## second > Two ends of a line
Paige wants to chat, too. There is no other door for her: she takes port 7000 like you. Will the server be confused?
? There is a window for the computer of Paige: pc2.
? Type the same command there, `nc web01 7000`.
? Both chats must be open at the same time.
! [pc2] nc web01 7000
~ if conn(pc2, web01, 7000) && !conn(pc1, web01, 7000): Paige is in, but your own chat is closed. Open it again: `nc web01 7000`
## count > Two ends of a line
Now compare the lines. Local side equal, protocol equal. The difference is on the right. That one difference is enough for the server to keep you apart.
? `ss -tn` in the window web01, once more.
? Count the lines that begin with ESTAB and have 7000 under Local Address.
? One for you and one for Paige, that makes **2**
! [web01] ss -tn
~ ans 1: Is the chat of Paige still open? Look at the window pc2, then type `ss -tn` again.
~ ans 3: Count only the lines with 7000 on the left side.
# Sockets that wait
## wait > Waiting and connected
The server also has sockets without anybody at the other end. They are the open doors. Each new visitor gets a socket of his own, and the door stays open for the next one.
? The option `-l` shows only listening sockets.
? `ss -tln` in the window web01, and look at the last column.
? Everywhere stands **0.0.0.0:***. It means: anybody, from any port.
! [web01] ss -tln
~ ans 0.0.0.0: Almost. The part after the colon belongs to it.
~ ans *: Almost. The address in front of it belongs to it, too.
## program > Reading ss
A port number is only a habit, but the operating system knows the truth: it can say which program owns the socket. For programs of other users you need root.
? The option is `-p`, for process.
? `sudo ss -tlnp` in the window web01. Look for the line with port 7000.
? In the line with 7000 stands `users:(("chatd",...`. The program is **chatd**
! [web01] sudo ss -tlnp
~ cmd /^ss -\w*p/: Without root, you see no names here. Put `sudo` in front.
~ ans nginx: That is the web server on port 80. Look at the line with 7000.
## old > Reading ss
You will meet netstat on older servers, on macOS and on Windows. The options are nearly the same, the words a little longer.
? `netstat -tn` in the window web01.
? The state is in the last column.
? It writes **ESTABLISHED**
! [web01] netstat -tn
~ ans LISTEN: That is a waiting socket. How does it write the state of an open connection?
~ cmd /^netstat -\w*l/: The l shows only sockets that wait. Take `netstat -tn`.
## udp > Waiting and connected
UDP sends without making a connection first. So a UDP socket has no life with many states. The time service of web01 is an example.
? `-u` for UDP, `-l` for sockets that wait, `-n` for numbers.
? `ss -uln` in the window web01
? The first column says **UNCONN**, short for unconnected.
! [web01] ss -uln
~ ans LISTEN: That is the word for TCP. Look at the UDP list, `ss -uln`.
# Your own side
## leave > Two ends of a line
End the two conversations. nc closes the connection properly, and both sides know it. What happens during such a goodbye has a lab of its own.
? Click into the terminal with the chat, and press Ctrl+C.
? The same in the window pc2.
? `ss -tn` on web01 must not show any line with 7000 and ESTAB any more.
~ if conn(pc2, web01, 7000) && !conn(pc1, web01, 7000): Yours is closed. The chat of Paige is still open, in the window pc2.
~ if conn(pc1, web01, 7000) && !conn(pc2, web01, 7000): The one of Paige is closed. Yours is still open.
## own > Two ends of a line
Normally the system chooses a free port for you. nc can ask for a certain one. This is useful when a firewall lets through only certain source ports, and it shows that the greeting tells the truth.
? The option of nc for your own port is `-p`.
? `nc -p 40100 web01 7000`
? The greeting says `You are 10.20.4.21:40100`. End it with Ctrl+C.
! nc -p 40100 web01 7000
~ cmd /^nc web01 7000 -p/: Put the option in front of the name: `nc -p 40100 web01 7000`
~ cmd /^nc -p 40100 (?!web01)/: After the option come the name of the server and its port: `nc -p 40100 web01 7000`
## nat > NAT changes your side
Now ask somebody outside. Between you and www.example sits the router with NAT. Compare what the mirror says with your own address, `ip a`.
? Connect to port 7000 of www.example, as you did with web01.
? `nc www.example 7000`, and read the greeting.
? `I see you as 203.0.113.2:...`. The address is **203.0.113.2**, the public one of the router.
! nc www.example 7000
~ ans 10.20.4.21: That is what you see yourself. What does the server outside say?
~ ans 198.51.100.10: That is the address of the server. As whom does it see you?
