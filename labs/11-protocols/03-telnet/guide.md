# The old terminal
## find > Where Telnet still lives
The first question of every clean-up: where is it at all? `nmap` can look at one single port in many networks. Module 9 has shown you the tool.
? `nmap -p 23 --open 10.20.4.0/24 10.20.9.0/24`
? Read the names. One of the computers has two network cards, so it appears twice.
? `gate01` (10.20.4.31 and 10.20.9.1) and `crane01`: **2** computers
! nmap -p 23 --open 10.20.4.0/24 10.20.9.0/24
~ ans 3: Three addresses, but not three computers. Which addresses belong to gate01? Look at the map in the Network Lab.
~ ans 1: Did you scan both networks? The second one is 10.20.9.0/24.
## login > What Telnet is
Telnet gives you the command line of a computer that stands somewhere else. In 1969 this was a small miracle. The server asks for a name and a password, like the screen in front of the machine.
? `telnet gate01`
? At `login:` type `learner`, then the password.
? `telnet gate01`, `learner`, `shellschool`. The password is not shown while you type.
! telnet gate01
! learner
~ if telnet == "gate01 23": You are connected. Now the name `learner` and the password `shellschool`.
~ cmd /^telnet gate01 22/: Port 22 is SSH. Leave the number away, then Telnet takes port 23.
## hours > What Telnet is
Everything that you type now runs on gate01, not on your computer. The prompt tells you where you are. Look at it often.
? The prompt says `learner@gate01`. Read the file with `cat`.
? `cat opening-hours.txt`
? Saturday: **07:15**
! cat opening-hours.txt
! exit
~ ans 05:40: That is Monday to Friday.
~ prog cat
# What a stranger sees
## follow > Every key is a packet
Telnet sends each key as soon as you press it. One packet carries one letter. To read it, you need the packets in a row, and the Packet Viewer does this for you.
? Open the Packet Viewer, and with File, Open the recording `gate.pcap`.
? Click any packet of the Telnet connection. Then menu Analyze, Follow, TCP Stream.
? Open `/srv/captures/gate.pcap`, type the filter `telnet`, click the first packet, and press Ctrl+Alt+Shift+T
~ if pk.file == /srv/captures/gate.pcap: The recording is open. Now click a line with TELNET, and in the menu Analyze choose Follow, then TCP Stream.
## secret > Every key is a packet
You have needed no tool for attackers and no knowledge of codes. Everybody between Tyler and the gate can do what you have done: in the same Wi-Fi, at a switch, at a provider.
? The password stands in the stream, after `Password:`.
? Behind it there is no doubled letter, because the server does not repeat a password.
? The line after `Password:` is **Grey-Seal-19**
~ ans ttyylleerr: That is the user name with its echo. The password comes after it.
~ ans tyler: That is the name. You want the line after `Password:`.
## echo > Every key is a packet
Your own keyboard does not write on your screen. The letter goes to the other computer, comes back, and only then you see it. This is called the **echo**. For passwords, the server leaves it out.
? One colour is the client, the other one the server. The first copy comes from the keyboard of Tyler.
? Close the stream and look at the column Source of two packets with the same letter.
? pc2 sends the letter, **gate01** sends it back
~ ans pc2: pc2 is the computer of Tyler. It sends the first copy.
~ ans 10.20.4.22: That is the computer of Tyler. It sends the first copy.
## option > The options at the beginning
Telnet has to work between machines that know nothing about each other. So both sides first offer and ask for **options**. In the packets, each of them begins with the byte 255, called IAC (interpret as command).
? Filter `telnet`, then click the first line. It comes from gate01.
? Open the part Telnet in the middle pane. The first line begins with `Do`.
? `Do Terminal Type`. So it is the **Terminal Type**, the kind of screen that the user has
~ ans echo: Echo comes later. Look at the very first Telnet packet, the one from gate01.
~ ans suppress go ahead: That is in one of the next packets. Take the first one.
# Who else is there?
## crane > Machines that cannot learn
In factories and harbours, machines run for thirty years. Their panels know Telnet and nothing else, and often they do not even ask for a password. You may look here, because Mary has asked you to.
? `telnet crane01`
? At the prompt `PC3000>`, type `status`.
? The last line says `hours: 41877`, so the answer is **41877**. Leave with `exit`.
! telnet crane01
! status
! exit
~ ans 14: That is the wind in km/h. Look at the line `hours`.
~ ans 3000: That is the model. Type `status`.
## ssh > The replacement
SSH does the same as Telnet, and hides it. For a user nothing changes except the name of the command. So the first step of the change is to check that the new way works.
? `ssh gate01`
? Answer the question about the key with `yes`. Lab 4 explains it.
? `ssh gate01`, `yes`, `shellschool`. Then `exit`.
! ssh gate01
! exit
~ cmd /^telnet/: That is the old way. The new command is `ssh`.
~ cmd /^ssh crane01/: The crane knows no SSH. Try it with gate01.
## camera > Who still uses it
The log tells you whom you would lock out, and sometimes it tells you more. A camera does not need to log in anywhere. If it does, something else is running on it.
? In the window `gate01`: `sudo grep FAILED /var/log/auth.log`
? Three attempts in six seconds, at 23:12. No human types so fast.
? The address is **10.20.4.61**, the camera at the gate. Tell Mary: take it off the network and reset it.
! [gate01] sudo grep FAILED /var/log/auth.log
~ ans 10.20.4.22: That is the computer of Tyler, and he succeeds. You look for the failed attempts.
~ ans 10.20.4.31: That is gate01 itself. Who has knocked there?
~ cmd /^(cat|grep) .*auth.log/: Only root and the group adm may read this file. Put `sudo` in front.
# Close and lock away
## off > Switching Telnet off
On Ubuntu, a small service called **inetd** waits on port 23 and starts the Telnet server when somebody comes. Its list is `/etc/inetd.conf`. Telnet is the only entry, so you may also switch off inetd as a whole.
? The simple way: `systemctl disable --now` with the name of the service, `inetutils-inetd`.
? The other way: put a `#` in front of the telnet line in `/etc/inetd.conf`, and restart the service.
? In the window gate01: `sudo systemctl disable --now inetutils-inetd`
! [gate01] sudo systemctl disable --now inetutils-inetd
~ if fileLike(gate01:/etc/inetd.conf, /^#\s*telnet\sstream/m): The line is out. Now the service has to read its list again: `sudo systemctl restart inetutils-inetd`
~ cmd /systemctl .*telnet/: The service has another name here. `sudo ss -tlnp` shows which program holds port 23.
~ if !reach(pc1, gate01, 22): Careful, SSH does not answer any more. Start it again: `sudo systemctl start ssh`
## isolate > Machines that cannot learn
What you cannot repair, you put behind something that you can. gate01 has two network cards, and passes packets from one to the other. Without that, only somebody who is logged in at gate01 can reach the crane.
? The setting is called `net.ipv4.ip_forward`. 1 means: pass packets on. 0 means: do not.
? Change the 1 in the file to 0, and let the system read it again.
? `sudo sed -i 's/= 1/= 0/' /etc/sysctl.d/90-forward.conf`, then `sudo sysctl --system`
! [gate01] sudo sed -i 's/= 1/= 0/' /etc/sysctl.d/90-forward.conf
! [gate01] sudo sysctl --system
~ if noreach(pc1, crane01, 23): It works, but only until the next restart. Change the file `/etc/sysctl.d/90-forward.conf`, too.
~ if !fileLike(gate01:/etc/sysctl.d/90-forward.conf, /ip_forward\s*=\s*1/): The file is right. The running system does not know it yet: `sudo sysctl --system`
## way > Machines that cannot learn
A computer that you have to pass is called a **jump host**. It asks for a proper login and writes down who came. Telnet travels only over the short cable between the gate and the crane.
? First `ssh gate01`. The prompt changes. Then `telnet crane01`.
? Directly from your computer it cannot work any more, and that is what you wanted.
? `ssh gate01`, there `telnet crane01`, then `exit` twice
! ssh gate01
! telnet crane01
! exit
! exit
~ if telnet-failed == "crane01 23": From your computer the way is closed now. Go to gate01 with SSH first.
## probe > Telnet as a test tool
The client without the server is harmless. It opens a TCP connection to any port and shows what comes back. Many administrators use it that way, and so you will read `telnet host port` in many instructions.
? `telnet mail01 25`
? The line that begins with 220 is the greeting of the mail server. `QUIT` ends the conversation.
? `220 mail01.harbourline.lab ESMTP Postfix (Ubuntu)`. The program is **Postfix**
! telnet mail01 25
! QUIT
~ ans esmtp: That is the protocol. The name of the program comes after it.
~ cmd /^telnet mail01$/: Without a number, telnet takes port 23, and there nobody waits. Add the 25.
