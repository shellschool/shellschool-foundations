# RDP and VNC: a desktop from far away

## What you'll learn
- To use a Windows computer with RDP and a Linux computer with VNC
- What the warning about the certificate means
- To find uninvited guests in the event log of Windows
- To lock RDP with groups, NLA and the firewall
- To send VNC through an SSH tunnel

## Two protocols for a desktop
| | RDP | VNC |
|---|---|---|
| Comes from | Microsoft, 1998 | a research lab in Cambridge, 1990s |
| Port | 3389 (TCP and UDP) | 5900 + screen: `:1` is 5901 |
| Sends | drawing commands, pictures, sound, files | pictures of the screen |
| Login | user name and password | only a password, 8 characters at most |
| Encryption | TLS | none in the classic version |
| Who sits there | gets a session of his own | everybody shares one screen |

Many programs for help from far away have a protocol of their own. The questions stay the same: who may connect, from where, and can somebody read along?

## Using a viewer
The **Remote Viewer** in this lab works like the usual clients: choose the protocol, type the name of the computer, connect.

With RDP, a warning about the certificate often comes first. Windows makes a certificate for itself, and nobody has confirmed it. The name in it should be the name of the computer. Go on only if you know the computer and the network. In a company, the computers get certificates of its own authority. Then a warning is really a warning.

What RDP can also do: share the clipboard, printers and **drives**. A foreign or infected server can reach the drives that you share. Switch off what you do not need.

## Who else can reach it
An open port 3389 on the internet is found within minutes. After that, programs try names and passwords day and night. Another port number helps little, because scanners look at all of them. Many cases of ransomware began with a guessed RDP password.

| Layer | What to do |
|---|---|
| Router | no port forwarding to 3389 |
| Way from outside | VPN, or a Remote Desktop Gateway, with a second factor |
| Firewall of the computer | only addresses that need it |
| Group | only people who need it |
| Password | long, and a lock after some wrong attempts |

The rule of the Windows firewall:

```
netsh advfirewall firewall show rule name="Remote Desktop - User Mode (TCP-In)"
netsh advfirewall firewall set rule name="Remote Desktop - User Mode (TCP-In)" new remoteip=10.20.4.0/24
```

## Reading the event log
```
wevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text
```

`qe` means query events, `/c:5` shows only five, `/rd:true` begins with the newest, `/f:text` makes it readable.

| Number | Meaning |
|---|---|
| 4624 | logon was successful |
| 4625 | logon failed |
| 4634 | logged off |
| 4825 | login right, but no right for Remote Desktop |

| Logon type | Meaning |
|---|---|
| 2 | at the computer itself |
| 3 | over the network |
| 10 | Remote Desktop |

With NLA, the password is checked before the desktop session begins, so an attempt over RDP can also appear with type 3. Search for the number of the event and the address, not only for type 10.

`Source Network Address` tells from where. Look for many 4625 in a short time, and above all for a 4624 from the same address afterwards. `quser` shows who is logged in at the moment.

## Who may sign in
```
net localgroup "Remote Desktop Users"
net localgroup "Remote Desktop Users" crane /delete
net localgroup "Remote Desktop Users" lily /add
```

Administrators may always sign in, even if they are not in this list. Shared accounts such as `crane`, `scan` or `test` are popular targets: the password is short, everybody knows it, and nobody feels responsible.

## Network Level Authentication
Without **NLA**, the server first starts a session with a sign-in screen, and then asks for the password. So every stranger can use its resources and reach program code. In 2019, a hole in this part called **BlueKeep** needed no password at all.

With NLA, the client proves the login before the session begins. It is a value in the registry:

```
reg query "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" /v UserAuthentication
reg add "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" /v UserAuthentication /t REG_DWORD /d 1 /f
```

1 is on, 0 is off. In the settings of Windows it is a checkbox under Remote Desktop. It is on by default today.

## VNC through a tunnel
The classic method **VncAuth** does not send the password itself, but it counts only the first 8 characters. After that, everything travels without encryption: the picture and all keys. Some servers know better types (`TLSVnc`, `X509Plain`). You never know if the client on the other side can do them.

The safe and simple way:

1. The VNC server listens only on its own computer. For TigerVNC, in `/etc/tigervnc/vncserver-config-defaults`: `$localhost = "yes";`
2. `sudo systemctl restart tigervncserver@:1`. On other systems the service is called `vncserver@:1`.
3. On your computer: `ssh -f -N -L 5901:localhost:5901 board1`
4. Connect the viewer to `localhost:5901`.

SSH checks who you are, encrypts everything, and writes a log. From outside, port 5901 is not visible any more.

## Walkthrough
1. `nmap -p 3389,5901 --open 10.20.4.0/24`
2. Remote Viewer: RDP to `pier3`, read the warning
3. Go on, and sign in as `learner`
4. On outside1: `nc -zv 203.0.113.2 3389`
5. On pier3: `wevtutil` with the EventID 4625
6. The same with 4624
7. `net localgroup "Remote Desktop Users" crane /delete`
8. `reg add` for `UserAuthentication`
9. `netsh advfirewall` with `new remoteip=`
10. Remote Viewer: VNC to `board1:1`
11. On board1: `$localhost`, restart `tigervncserver@:1`
12. The SSH tunnel, then VNC to `localhost:5901`

## Further reading
- [Microsoft: Understanding the Remote Desktop Protocol](https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/understanding-remote-desktop-protocol)
- [Microsoft: Event 4625, an account failed to log on](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625)
- [RFC 6143: The Remote Framebuffer Protocol (VNC)](https://www.rfc-editor.org/rfc/rfc6143)
- [NIST SP 800-46: Guide to Enterprise Telework and Remote Access Security](https://csrc.nist.gov/pubs/sp/800/46/r2/final)
