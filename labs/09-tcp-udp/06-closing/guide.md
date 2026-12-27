# A polite end
## fin > The orderly goodbye
curl gets its page and has nothing more to ask. So it says goodbye properly, with FIN. That is the grey line near the end of the recording.
? Packet Viewer, double-click `eth0`. Then `curl http://web01/` in the terminal.
? The first segments of a connection are grey because of SYN. At the end, grey means FIN.
? Click the first line with `[FIN, ACK]`.
! curl http://web01/
~ if seg.SYN && !seg.FIN: That is the beginning of the connection. Look for the same colour near the end.
~ if sent(tcp dst port 80) && !pk.live && !pk.stopped: The page is loaded, but nobody has recorded it. Double-click `eth0` in the Packet Viewer, and load it again.
## who > The orderly goodbye
Who says goodbye first is decided by the program, not by TCP. The side that begins gets a duty: it must remember the connection for a while. You will see that in a minute.
? Look at the column Source of the first [FIN, ACK].
? It is one of the two computers of the conversation.
? It was curl on your computer, **10.20.4.21**
~ ans 10.20.4.20: That one answers. Who sent the FIN before that?
## many > The orderly goodbye
In the textbook, a goodbye has four segments: FIN, ACK, FIN, ACK. A server that has nothing more to send can save one, and put its ACK and its FIN into one segment.
? Begin to count at the first [FIN, ACK], and count to the last line of the connection.
? [FIN, ACK], [FIN, ACK], [ACK]
? That makes **3**
~ ans 4: So it is in the textbook. Here the server has put two steps into one. Count the lines.
~ ans 2: After the second FIN comes one more, the last ACK.
# What stays behind
## state > The states
Both programs have gone, and still there is a line in the list. The system keeps the memory of the connection on the side that closed first.
? `ss -tan` shows all TCP sockets, also those that are ending.
? If the list is empty, more than a minute has passed. Load the page again.
? The first column says **TIME-WAIT**
! curl http://web01/
! ss -tan
~ cmd /^ss -t(n)?$/: Without `-a`, ss leaves out connections that are already over. `ss -tan`
~ ans ESTAB: That one is open. Look for the connection to port 80.
## long > TIME-WAIT: healthy
How long is that memory kept? The option `-o` shows the timer that runs down.
? Load the page, and directly afterwards `ss -tano`.
? `timer:(timewait,59sec,0)` or `1min`. It counts down from there.
? It begins at one minute: **60** seconds.
! curl http://web01/
! ss -tano
~ ans 59: One second was already over. With what did it begin?
# A rude end
## chat > The rude goodbye
Sometimes a connection must end now: a stolen session, a program that hangs. The administrator of the server can cut it, without asking the program. In real life, warn the people before.
? First open the chat: `nc web01 7000`. Leave it open, and go to the window web01.
? `ss -K` closes connections. A filter says which ones: `dst` and the address of the other side.
? `sudo ss -K dst 10.20.4.21` in the window web01
! nc web01 7000
! [web01] sudo ss -K dst 10.20.4.21
~ cmd /^ss -K/: Only root may cut connections of others. Put `sudo` in front.
~ if ss-kill == 0: Nothing was cut, because no connection was open. Is the chat still running in your terminal?
## rude > The rude goodbye
Look at the difference in the recording. No FIN, no answer, no waiting. One segment, and it is over.
? The last line of the connection with port 7000 has another colour.
? In the square brackets stand two flags. One is ACK.
? The other one is **RST**
~ ans FIN: That would have been polite. Look at the last segment with port 7000.
# The service of Jason
## stuck > CLOSE-WAIT: a warning
Now to the real problem. The service has clients all day long. They come, take a manifest, and go. Look at what they leave behind.
? Open the window app01, and list all TCP connections there.
? `ss -tan`
? Many lines with port 9000 on the local side are in **CLOSE-WAIT**
! [app01] ss -tan
~ ans LISTEN: That is the waiting socket itself, and it is fine. Which state have the others?
~ ans ESTAB: That one is in use right now. Which state is the most frequent?
~ ans TIME-WAIT: That was on your own computer. Look in the window app01.
## program > CLOSE-WAIT: a warning
In CLOSE-WAIT, the clients have already said goodbye. The system waits for the program on this side to close, too. So the name of the program is the name of the guilty one.
? `-p` shows the program, with root rights. `state close-wait` shows only these lines.
? `sudo ss -tanp state close-wait`. The password is `shellschool`.
? At the end of each line stands `users:(("manifestd",...`. It is **manifestd**
! [app01] sudo ss -tanp state close-wait
~ cmd /^ss -\w*p/: Without root, the column stays empty. Put `sudo` in front.
## other > How to investigate
A connection has two ends, and both have a state. The client has sent its FIN and got the ACK. Now it waits for the FIN of the server, which never comes.
? Go to the window pc2, the computer of Jason.
? `ss -tan dst app01` shows only the connections to this server.
? They are in **FIN-WAIT-2**. After a minute, the client gives up and forgets them. The server does not.
! [pc2] ss -tan dst app01
~ ans CLOSE-WAIT: That is the side of the server. What does the window pc2 say?
~ ans ESTAB: That one is only one second old. Which state have the others?
## cause > CLOSE-WAIT: a warning
Normally this is a mistake in the program, and the developers must repair it. Here somebody has only turned a switch, and has forgotten it. The comment in the file tells the story.
? `cat /etc/manifestd.conf` in the window app01
? Look for the setting that is about hanging up.
? The setting is **close_after_send**
! [app01] cat /etc/manifestd.conf
~ ans max_open_files: A higher limit only makes the week longer. The leak would stay.
## repair > CLOSE-WAIT: a warning
A program reads its settings when it starts. So change the file, and restart the service. The restart also closes all the old connections. After that, watch if new ones pile up.
? `sudo nano /etc/manifestd.conf`, or in one line with sed.
? `sudo sed -i 's/close_after_send = no/close_after_send = yes/' /etc/manifestd.conf`
? Then `sudo systemctl restart manifestd`, and check with `ss -tan`.
! [app01] sudo sed -i 's/close_after_send = no/close_after_send = yes/' /etc/manifestd.conf
! [app01] sudo systemctl restart manifestd
~ if fileLike(app01:/etc/manifestd.conf, /^ *close_after_send *= *yes/m) && conn(app01, pc2, *, CLOSE-WAIT): The file is right, but the program still runs with the old settings. `sudo systemctl restart manifestd`
~ if typed(/systemctl restart manifestd/) && !fileLike(app01:/etc/manifestd.conf, /^ *close_after_send *= *yes/m): The old connections are gone, and new ones will pile up, as every week. First change `close_after_send` to `yes`.
