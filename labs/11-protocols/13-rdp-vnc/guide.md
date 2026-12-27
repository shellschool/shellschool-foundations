# A desktop in a window
## scan > Two protocols for a desktop
**RDP** (Remote Desktop Protocol) belongs to Windows and uses port 3389. **VNC** exists for all systems. Its port is 5900 plus the number of the screen, so screen 1 is 5901. Whoever finds such a port has found a keyboard and a mouse.
? `nmap -p 3389,5901 --open 10.20.4.0/24`
? The line `Nmap scan report for` names the computer, the ports stand below it.
? Port 5901 is open on **board1**
! nmap -p 3389,5901 --open 10.20.4.0/24
~ ans pier3: That one has port 3389, which is RDP. Who has 5901?
## cert > Using a viewer
RDP encrypts with TLS, and the server shows a certificate, like a website. Windows makes one for itself. Nobody has confirmed it, so the client asks you. The question is the same as with SSH: do you really know who is at the other end?
? Open the Remote Viewer on the desktop. pier3 is in the list of saved computers.
? Read the warning. It contains the name for which the certificate was made.
? The name in the certificate is **PIER3**
~ ans pier3.harbourline.lab: So it would be with a certificate of the company. What does the window show?
~ if rv.stage == cert: Read the line with the name in the certificate.
## rdp > Using a viewer
After the login you sit in front of the other computer. Everything that you type runs there. If it is not your own account, the person sitting there is logged out or sees what you do.
? Accept the certificate for this connection.
? User name `learner`, password `shellschool`, then Sign in.
? Remote Viewer, `pier3`, RDP, connect, accept the certificate, `learner`, `shellschool`
~ if rv.cert == refused: You have refused the certificate. Connect again, and this time go on.
~ if rv.signin == pier3: You see the sign-in screen. The user name is `learner`.
## outside > Who else can reach it
A port that is open in the router is open for the whole world. Search engines for devices list hundreds of thousands of such desktops. It usually takes less than an hour until the first attempt to log in.
? In the window outside1: `nc -zv` tests if a port is open.
? The address is the one of our router, not the one of pier3.
? `nc -zv 203.0.113.2 3389`
! [outside1] nc -zv 203.0.113.2 3389
~ cmd /10\.20\.4\.43/: This address exists only inside the office. From the internet you see only the router, `203.0.113.2`.
# Traces of a stranger
## guest > Reading the event log
Windows writes every logon into the event log **Security**. `wevtutil` reads it in the command line, the program Event Viewer in a window. Each kind of event has a number.
? In the window pier3. The query is `*[System[(EventID=4625)]]`
? `wevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text`
? The line `Source Network Address` shows **198.51.100.77**
! [pier3] wevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text
~ ans 10.20.4.22: That one is from the office, and it was successful. Look only at the events with the number 4625.
~ cmd /wevtutil qe security ?$/: Without `/f:text` the output is hard to read. Add it, and a query with `/q:`.
## account > Reading the event log
Five attempts with popular names, and the fifth name was a hit. The time also fits what Tyler has seen: somebody has moved the mouse. From now on this is an **incident**, and you would call Martin before you change anything.
? The same command, with the other number.
? `wevtutil qe Security /q:"*[System[(EventID=4624)]]" /f:text`
? At 02:18:31, the Account Name is **crane**
! [pier3] wevtutil qe Security /q:"*[System[(EventID=4624)]]" /f:text
~ ans lily: She has logged on as well, but at other times, and from the office.
~ ans administrator: This was only tried. Look at the events with the number 4624.
# Locking the door
## group > Who may sign in
Not every user of a computer may use its remote desktop. The members of the group **Remote Desktop Users** may, and the administrators. This list should be short, without shared accounts.
? `net localgroup "Remote Desktop Users"` shows the members.
? With a name and `/delete` at the end, this one is taken out.
? `net localgroup "Remote Desktop Users" crane /delete`
! [pier3] net localgroup "Remote Desktop Users" crane /delete
~ if !member(pier3, lily): You have taken out Lily as well. She needs it: `net localgroup "Remote Desktop Users" lily /add`
~ cmd /net user crane \/delete/: Deleting the account comes later, when Martin has looked at it. First take away the remote access.
## nla > Network Level Authentication
You have seen the sign-in screen **before** you gave a password. So does every stranger, and the server has already done a lot of work for him. With **NLA**, the login comes first.
? The value stands in the registry under `HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp`.
? `reg add "...path..." /v UserAuthentication /t REG_DWORD /d 1 /f`
? `reg add "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" /v UserAuthentication /t REG_DWORD /d 1 /f`
! [pier3] reg add "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" /v UserAuthentication /t REG_DWORD /d 1 /f
~ cmd /reg add .*Terminal Server"/: That is the folder above. The value belongs into `Terminal Server\WinStations\RDP-Tcp`.
~ cmd /^reg query/: That only shows the value. To change it, use `reg add`.
## firewall > Who else can reach it
The best login is the one that a stranger never sees. The rule in the Windows firewall allows port 3389 for everybody. You limit it to the addresses of the office. Later, Martin should also remove the opening in the router.
? The rule is called `Remote Desktop - User Mode (TCP-In)`.
? `netsh advfirewall firewall set rule name="..." new remoteip=10.20.4.0/24`
? `netsh advfirewall firewall set rule name="Remote Desktop - User Mode (TCP-In)" new remoteip=10.20.4.0/24`
! [pier3] netsh advfirewall firewall set rule name="Remote Desktop - User Mode (TCP-In)" new remoteip=10.20.4.0/24
~ if noreach(pc1, pier3, 3389): Now not even the office gets in. The address is `10.20.4.0/24`.
~ cmd /action=block/: That closes the port for everybody. Limit the rule with `remoteip=` instead.
# VNC
## board > Using a viewer
VNC sends pictures of the screen, and back come keys and mouse movements. The classic password has eight characters at most, and there is no user name. So everybody with this password is the same person.
? In the Remote Viewer, choose VNC and the computer `board1:1`.
? `:1` is the number of the screen.
? VNC, `board1:1`, password `pier4`
~ if rv.error == "Authentication failure": Wrong password. It is `pier4`.
~ if rv.error: It must be VNC, not RDP, and the computer is called `board1:1`.
## local > VNC through a tunnel
Without encryption, everybody on the way sees the screen and every key. The simplest solution: VNC talks only to its own computer, and SSH brings you there.
? In the file, the line `# $localhost = "yes";` is only a comment. Remove the `#` and the space.
? Then `sudo systemctl restart tigervncserver@:1`, and check with `ss -tln`.
? `sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults`, then restart
! [board1] sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults
! [board1] sudo systemctl restart tigervncserver@:1
~ if fileLike(board1:/etc/tigervnc/vncserver-config-defaults, /^\s*\$localhost\s*=\s*"yes"/m): The file is right. Now `sudo systemctl restart tigervncserver@:1`
~ if nolisten(board1, 5901): VNC does not run at all. `sudo systemctl restart tigervncserver@:1`
## tunnel > VNC through a tunnel
The door on board1 is closed for you, too. SSH opens a small door on **your** computer, and everything that goes in comes out at `localhost:5901` of board1, encrypted on the way.
? In your terminal: `ssh -f -N -L 5901:localhost:5901 board1`
? Then in the Remote Viewer: VNC, and as computer `localhost:5901`.
? First the ssh command, then VNC to `localhost:5901`, password `pier4`
! ssh -f -N -L 5901:localhost:5901 board1
~ if listen(pc1, 5901): The tunnel is open. Now connect the Remote Viewer to `localhost:5901`, with VNC.
~ if rv.error: Do you connect to `localhost:5901`? `board1:1` is closed now.
