# nc, the bare connection

## What you'll learn
- nc as client, as listener, and as a pipe between two computers
- What servers tell about themselves before you have said a word
- To speak a protocol by hand, with the example of mail
- To test a firewall before the real software is there
- How attackers use nc, and how you notice it

## The simplest tool of all
`nc`, short for **netcat**, opens a TCP or UDP connection and connects it with your keyboard and your screen. What you type goes out, what comes in is shown. That is all, and that is why it is so useful: nothing is hidden, nothing is added.

| Command | Does |
|---|---|
| `nc HOST PORT` | connect, and talk by keyboard |
| `nc -zv HOST PORT` | only test if the port is open |
| `nc -l PORT` | listen: wait for somebody |
| `nc -lk PORT` | listen, and stay after the first visitor has gone |
| `nc -u ...` | the same with UDP |
| `nc -w 3 ...` | give up after 3 seconds |
| `nc -N ...` | close my side when the input ends. Needed for files |
| `nc -n ...` | no names, only numbers |

End it with **Ctrl+C**. There are several versions. Ubuntu and macOS have the one from OpenBSD, which you use here. Other versions want `nc -l -p 5000` for a listener. The program `ncat` belongs to nmap, and can also encrypt.

## Banners
Many services begin the conversation. The first line is called the **banner**. It often gives the name and version of the program:

```
$ nc -w 1 mail01 25 < /dev/null
220 mail01.harbourline.lab ESMTP Postfix (Ubuntu)
$ nc -w 1 web01 22 < /dev/null
SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5
```

`< /dev/null` gives nc an empty input, so that it does not wait for your keyboard. SSH, FTP, SMTP, POP3, IMAP and telnet send a banner. Web servers wait for your question first.

Reading banners is called **banner grabbing**. A defender uses it to find old software. An attacker uses it to look up known holes for exactly this version. Two things to remember:

- **A banner is only a claim.** An administrator can change it. And distributions such as Ubuntu repair holes without changing the main version number, so an "old" version may be safe. Look at the complete version, or on the computer itself.
- **Hiding it is no protection.** Many attacks try everything on everybody. An old version must be updated, not renamed.

`OpenSSH_6.6.1` is from 2014, from Ubuntu 14.04. Its normal support ended in 2019.

## Speaking a protocol by hand
Old internet protocols are plain text. You can type them. This is a good way to understand them, and to find out if a server really works. Sending a mail is a conversation of five commands:

| You type | The server says | Means |
|---|---|---|
| `EHLO pc1` | 250-... | Hello, my name is pc1 |
| `MAIL FROM:<you@harbourline.lab>` | 250 Ok | The sender on the envelope |
| `RCPT TO:<mary@harbourline.lab>` | 250 Ok | The recipient on the envelope |
| `DATA` | 354 End data with... | Now comes the text |
| `Subject: ...`, an empty line, the text, and a line with only a dot | 250 Ok: queued | Accepted |
| `QUIT` | 221 Bye | Goodbye |

The answers begin with a number: 2 is fine, 3 means go on, 4 is a problem for the moment, 5 is a clear no. HTTP works the same way, and you know its numbers already: 200, 404.

Did you notice that nobody asked who you are? The sender can be anything. That is why forged mails are so easy, and why SPF, DKIM and DMARC were invented. What a good server does check is the recipient. It takes mail for its own domain from everybody, but for other domains only from its own users. A server that passes on everything is an **open relay**, and spammers find it within hours.

## A pipe between two computers
One side listens, the other connects. With `<` and `>` you turn the keyboard and the screen into files:

```
you:    nc -l 5001 > berths.csv
Paige:  nc -N pc1 5001 < berths.csv
```

The receiver starts first. After that, compare a hash on both sides, because nc does not say if something was cut off. And keep in mind: the bytes travel **in plain text**, and nobody asks for a password. For anything real, `scp` is the better way. nc is for the emergency, when nothing else is there.

## A listener as a stand-in
A new service is planned, and the firewall was opened for it. But the software is not installed yet. How do you test the rule?

First, look at the message. If the port is **refused**, your packet has reached the server, and only the program is missing. If it is **timed out**, somebody on the way swallows it.

For a complete proof, put nc in the place of the service. It listens there, you connect, and both sides see it. If that works, and the real software later does not, the fault is not in the firewall.

## In the wrong hands
Because nc can do everything, attackers like it, too. After a break-in they use what is there: a listener as a back door, or a pipe that carries files away. The simple version on your computer cannot start a shell for a visitor, and that is on purpose. Older versions could.

What a defender looks for:

- a **listening port that is on no list**, with nc, ncat, socat or a script language behind it
- an owner that does not fit: why should **www-data**, the account of the web server, start a listener?
- connections from servers to unknown addresses outside

`sudo ss -tlnp` shows the program and the PID, `ps -o user,pid,lstart,cmd -p PID` the rest. Write everything down **before** you end the program. After that, the memory of the process is gone. And ending it closes only one door: you still need to find out how somebody got in.

## Walkthrough
1. `nc mail01 25`, then Ctrl+C
2. `for h in web01 mail01 gate01; do nc -w 1 $h 22 < /dev/null; done`
3. `nc -l 5000`
4. Window pc2: `nc pc1 5000`, type a line. Then a line in your terminal
5. Ctrl+C. `nc -l 5001 > berths.csv`, then in the window pc2 `nc -N pc1 5001 < berths.csv`
6. `sha256sum berths.csv`, on both computers
7. `nc mail01 25`, and the commands of the table
8. The same with `RCPT TO:<anna@elsewhere.example>`
9. `for p in 8080 8443 8888; do nc -zv -w 2 yard1 $p; done`
10. Window yard1: `nc -l 8443`. Then `nc -zv yard1 8443`
11. Window web01: `sudo ss -tlnp`
12. Window web01: `sudo kill 6120`

## Further reading
- [nc(1), OpenBSD manual page](https://man.openbsd.org/nc.1)
- [RFC 5321: Simple Mail Transfer Protocol](https://www.rfc-editor.org/rfc/rfc5321)
- [RFC 4253, section 4.2: the banner of SSH](https://www.rfc-editor.org/rfc/rfc4253#section-4.2)
