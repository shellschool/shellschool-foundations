# FTP: two connections and a password

The oldest way to move files is still in use, and it hides nothing. Log in, move files, find a password in a recording, and send the uninvited guests of an open server home.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/01-ftp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Get to know the server

### 1. Knock at port 21 of `files01` with `nc`. Which program answers there, and in which version?

An FTP server speaks first. The greeting is called a banner. It is meant for people, but programs and attackers read it as well.

- `nc` opens a plain connection. The port of FTP is 21.
- `nc -w 1 files01 21 < /dev/null` ends by itself after a second.

**Answer:** `vsFTPd 3.0.5`

### 2. Log in to `files01` with the program `ftp`, as the user `anonymous`. Any password works

Many old servers have an account for everybody, with the name anonymous. The password is not checked. People used to type their mail address, out of politeness.

```
ftp files01
anonymous
bye
```

### 3. Fetch the file `tides.txt` from the folder `pub` to your computer, then end the session with `bye`

Inside the client, the commands are those of the program ftp, not of your shell. `ls` and `cd` move on the server, `get` brings a file to you.

```
ftp files01
anonymous
cd pub
get tides.txt
bye
```

### 4. Now log in with your own name, `learner`, and send your file `welcome.txt` to `files01` under the name `hello.txt`

The other direction is `put`. A second word gives the file a new name on the other side.

```
ftp files01
learner
put welcome.txt hello.txt
bye
```

## On the wire

### 5. Paige used FTP this morning, and somebody recorded it. Open `/srv/captures/morning.pcap` in the Packet Viewer and show only the FTP conversation

You are now the stranger on the way. A recording of the network card of files01 is enough.

- You see questions (Request) and answers (Response), line by line.

### 6. What is the password of Paige?

Read the conversation like a chat. The second request is the interesting one. This is no trick and no attack: FTP shows it to everybody.

- The command USER carries the name, PASS carries the password.
- Click on the line `Request: PASS ...`, or right-click and choose Follow, then TCP Stream.

**Answer:** `Blue-Heron-7`

### 7. The table with the ships did not travel through port 21. Which packet type does the Packet Viewer show for it in the column Protocol?

The commands go to port 21. For the content, both sides open a second connection, use it once, and close it again.

- Delete the filter, so that you see all packets again.
- Look for a packet that comes directly after `150 Here comes the directory listing`.

**Answer:** `FTP-DATA`

### 8. By hand: the server of a shipping agent answers `227 Entering Passive Mode (203,0,113,60,156,71).` On which port does it wait for the data connection?

The old answer to PASV writes an address and a port as six numbers with commas. Four for the address, two for the port.

- The last two numbers are the port. The first of them counts 256 times.
- 156 * 256 + 71

**Answer:** `40007`

## Active mode, and why it fails

### 9. Switch your client to active mode and ask for a list. The firewall of your computer refuses connections from outside, so it cannot work

In active mode the server calls back. Your computer opens a port, tells the server its number, and waits. A firewall sees a stranger who wants to come in, and refuses.

```
ftp files01
learner
passive
ls
bye
```

## Clean up

### 10. Now to the full disk. Look into `/var/log/vsftpd.log` on `files01`. From which address did a stranger upload files last night?

The log knows everything: who came, with which name, and what he took or left behind. Anonymous users appear as `[ftp]`.

- Go to the window `files01`. The log belongs to root, so you need `sudo`.
- `sudo grep UPLOAD /var/log/vsftpd.log`

**Answer:** `198.51.100.77`

### 11. Close the door for strangers: switch off anonymous access in `/etc/vsftpd.conf` on `files01`, and restart the service

One word decides. After that, the program must read its file again.

```
[files01] sudo sed -i 's/^anonymous_enable=YES/anonymous_enable=NO/' /etc/vsftpd.conf
[files01] sudo systemctl restart vsftpd
```

### 12. Prove it: try to log in as `anonymous` once more. Which **number** stands in front of the refusal?

Never believe a setting that you have not tested from outside, as a stranger would.

- In your own terminal: `ftp files01`, name `anonymous`, any password.
- Read the line that comes after the password.

**Answer:** `530`

### 13. The people with an account must still get in. Check it: fetch `manifest.csv` with your own account

The second half of every change: does it still work for those who are allowed?

```
ftp files01
learner
get manifest.csv
bye
```
