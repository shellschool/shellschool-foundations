# RDP and VNC: a desktop from far away

Sit in front of a computer that stands somewhere else. Then see who else could do that, lock the Windows computer at the pier properly, and send VNC through an SSH tunnel.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/13-rdp-vnc) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A desktop in a window

### 1. Which computers in the office can be controlled from far away? Look for the ports 3389 (RDP) and 5901 (VNC). Which one offers **VNC**?

**RDP** (Remote Desktop Protocol) belongs to Windows and uses port 3389. **VNC** exists for all systems. Its port is 5900 plus the number of the screen, so screen 1 is 5901. Whoever finds such a port has found a keyboard and a mouse.

- `nmap -p 3389,5901 --open 10.20.4.0/24`
- The line `Nmap scan report for` names the computer, the ports stand below it.

**Answer:** `board1`

### 2. Open the **Remote Viewer** and connect to `pier3` with RDP. Before anything else it shows a warning about the certificate. For which **name** was it made?

RDP encrypts with TLS, and the server shows a certificate, like a website. Windows makes one for itself. Nobody has confirmed it, so the client asks you. The question is the same as with SSH: do you really know who is at the other end?

- Open the Remote Viewer on the desktop. pier3 is in the list of saved computers.
- Read the warning. It contains the name for which the certificate was made.

**Answer:** `PIER3`

### 3. You know this computer, and you are in your own network, so you may go on. Sign in as `learner` with the password `shellschool`

After the login you sit in front of the other computer. Everything that you type runs there. If it is not your own account, the person sitting there is logged out or sees what you do.

- Remote Viewer, `pier3`, RDP, connect, accept the certificate, `learner`, `shellschool`

### 4. Now from the other side. Can your rented server `outside1` reach the desktop at pier 3 through the internet? Our router has the address `203.0.113.2`. Test port 3389 there with `nc -zv`

A port that is open in the router is open for the whole world. Search engines for devices list hundreds of thousands of such desktops. It usually takes less than an hour until the first attempt to log in.

```
[outside1] nc -zv 203.0.113.2 3389
```

## Traces of a stranger

### 5. Look into the event log Security of `pier3`. The number **4625** stands for a failed logon. From which **address** did they come last night?

Windows writes every logon into the event log **Security**. `wevtutil` reads it in the command line, the program Event Viewer in a window. Each kind of event has a number.

- In the window pier3. The query is `*[System[(EventID=4625)]]`
- `wevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text`

**Answer:** `198.51.100.77`

### 6. At 02:18 the stranger was successful (number **4624**). With which **account**?

Five attempts with popular names, and the fifth name was a hit. The time also fits what Tyler has seen: somebody has moved the mouse. From now on this is an **incident**, and you would call Martin before you change anything.

- The same command, with the other number.
- `wevtutil qe Security /q:"*[System[(EventID=4624)]]" /f:text`

**Answer:** `crane`

## Locking the door

### 7. This account belongs to nobody, and its password was the same as its name. Take `crane` out of the group **Remote Desktop Users** on `pier3`

Not every user of a computer may use its remote desktop. The members of the group **Remote Desktop Users** may, and the administrators. This list should be short, without shared accounts.

```
[pier3] net localgroup "Remote Desktop Users" crane /delete
```

### 8. Demand the login **before** the desktop appears: set `UserAuthentication` to 1 in the registry of `pier3`

You have seen the sign-in screen **before** you gave a password. So does every stranger, and the server has already done a lot of work for him. With **NLA**, the login comes first.

```
[pier3] reg add "HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" /v UserAuthentication /t REG_DWORD /d 1 /f
```

### 9. And nobody from the internet should even see this port. Limit the firewall rule of `pier3` to the office, `10.20.4.0/24`

The best login is the one that a stranger never sees. The rule in the Windows firewall allows port 3389 for everybody. You limit it to the addresses of the office. Later, Martin should also remove the opening in the router.

```
[pier3] netsh advfirewall firewall set rule name="Remote Desktop - User Mode (TCP-In)" new remoteip=10.20.4.0/24
```

## VNC

### 10. Now the information board. Connect to `board1:1` with VNC. The password is `pier4`

VNC sends pictures of the screen, and back come keys and mouse movements. The classic password has eight characters at most, and there is no user name. So everybody with this password is the same person.

- VNC, `board1:1`, password `pier4`

### 11. VNC does not encrypt what you type and see there. Let the server listen only on its own `localhost`: `/etc/tigervnc/vncserver-config-defaults` on `board1`, then restart `tigervncserver@:1`

Without encryption, everybody on the way sees the screen and every key. The simplest solution: VNC talks only to its own computer, and SSH brings you there.

```
[board1] sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults
[board1] sudo systemctl restart tigervncserver@:1
```

### 12. Reach it through SSH instead: open a tunnel from your port 5901 to `localhost:5901` on `board1`, and connect the Remote Viewer to `localhost:5901` with VNC

The door on board1 is closed for you, too. SSH opens a small door on **your** computer, and everything that goes in comes out at `localhost:5901` of board1, encrypted on the way.

```
ssh -f -N -L 5901:localhost:5901 board1
```
