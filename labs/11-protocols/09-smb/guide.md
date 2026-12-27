# With the eyes of a stranger
## list > Shares
**SMB** (Server Message Block) is the protocol behind shared folders in offices. A folder that a server offers is called a **share**. On Linux, the program **Samba** speaks SMB. The list of shares is the first thing that a visitor asks for.
? `smbclient -L files01` asks for the list. `-N` means: no password.
? Count only the lines with `Disk`. `IPC$` is not a folder.
? `plans` and `wages`: **2**
! smbclient -L files01 -N
~ ans 3: `IPC$` has the type IPC. It is a channel for questions to the server, not a folder.
~ prog smbclient
## guest > Shares
`Anonymous login successful` should ring a bell. Nobody has asked who you are. In a company, this means: every visitor, every infected device, everybody in the Wi-Fi.
? `smbclient //files01/plans -N` opens the share. The prompt looks like in `ftp`.
? `ls`, then `get berths.txt`, then `exit`
? In one line: `smbclient //files01/plans -N -c 'get berths.txt'`
! smbclient //files01/plans -N
! ls
! get berths.txt
! exit
~ cmd /^smbclient \\/: On Linux, write normal slashes: `//files01/plans`
## write > Shares
Whoever can write can also overwrite. Ransomware does nothing else: it opens every file it can reach, writes it back encrypted, and leaves a letter. So the question "who can write?" is more important than "who can read?".
? The command is `put`, as in FTP.
? `smbclient //files01/plans -N -c 'put hello.txt'`
? Open the share, type `put hello.txt`, then `exit`
! smbclient //files01/plans -N -c 'put hello.txt'
~ cmd /^put /: `put` works only inside smbclient. First open the share: `smbclient //files01/plans -N`
## hidden > The configuration of Samba
A `$` at the end, or `browseable = no`, takes a share out of the list. Many people believe that this is a lock. It is only a missing sign on the door, and attackers have lists of popular names.
? In the window files01: `cat /etc/samba/smb.conf`
? Each share begins with its name in square brackets.
? The third one is **archive$**
! [files01] cat /etc/samba/smb.conf
~ ans ipc$: That one always exists. Look for a folder of the IT.
## found > The configuration of Samba
Such files exist in almost every company: passwords in a text file, "only for a short time", on a share that everybody can open. Whoever breaks in searches for exactly this first.
? The `$` has a meaning in the shell. In single quotes it stays a normal character.
? `smbclient '//files01/archive$' -N`, then `ls` and `more router-access.txt`
? The file begins with `Access to the router`. So it is the **router**
! smbclient '//files01/archive$' -N -c 'ls; more router-access.txt'
~ ans netadmin: That is the user name. For which device?
~ ans Lantern-2019: That is the password. For which device?
~ cmd /archive /: Did the `$` get lost? Put the name into single quotes: `'//files01/archive$'`
# Two gates
## windows > Shares
On Windows, a share is written with backslashes: `\\files01\plans`. `net use` gives it a drive letter, and for the user it looks like a disk of his own. Programs, also evil ones, see it in the same way.
? In the window pc2: `net view \\files01` shows the list.
? `net use P: \\files01\plans`
? Then `dir P:`
! [pc2] net use P: \\files01\plans
! [pc2] dir P:
~ if net-use: The drive exists. Now look into it: `dir P:`
## rights > Share rights and file rights
A request has to pass two gates. First the **share**: `valid users` lets Lily in. Then the **file system**: the file belongs to root, mode 600. Both must say yes.
? `smbclient //files01/wages -U lily` asks for the password.
? Then `ls` works, but `get 2026-11.csv` does not.
? The answer is **NT_STATUS_ACCESS_DENIED**
! smbclient //files01/wages -U lily%Tern-Island-5 -c 'ls; get 2026-11.csv'
~ ans NT_STATUS_LOGON_FAILURE: That means a wrong name or password. Hers is `Tern-Island-5`.
~ ans NT_STATUS_OBJECT_NAME_NOT_FOUND: The file has another name. `ls` shows it.
## wire > What a stranger can read
In SMB2 and SMB3, passwords do not travel in plain text. But without encryption, everything else does: user, share, file names, and content. The second recording, `smb-enc.pcap`, shows the same action with encryption.
? Open the file, filter `smb2`, and read the column Info.
? Look for a `Create Request`. In SMB, opening a file is called create.
? `Create Request File: crane-check.txt`. She opens **crane-check.txt**
~ ans plans: That is the share. Which file does she open in it?
~ ans berths.txt: That lies there, too. Look for `Create Request` in the recording.
# Closing the doors
## noguest > The configuration of Samba
Two things make a guest: `guest ok = yes` at the share, and `map to guest = bad user`, which turns every unknown name into a guest. Remove the first one everywhere. Then nobody gets in without an account.
? `sudo nano /etc/samba/smb.conf`. Change `guest ok = yes` to `no`, twice.
? `testparm -s` checks the file. Then `sudo systemctl restart smbd`
? `sudo sed -i 's/guest ok = yes/guest ok = no/' /etc/samba/smb.conf`, then restart
! [files01] sudo sed -i 's/guest ok = yes/guest ok = no/' /etc/samba/smb.conf
! [files01] testparm -s
! [files01] sudo systemctl restart smbd
~ if !fileLike(files01:/etc/samba/smb.conf, /guest ok\s*=\s*yes/i): The file is right. Now restart the service: `sudo systemctl restart smbd`
## owner > The configuration of Samba
No guests means: everybody with an account. For the papers of the IT this is still too many. `valid users` is a list of names. A group is written with an `@` in front: `@office`.
? Put the line below `[archive$]`.
? `valid users = learner`, then restart smbd
? `sudo sed -i '/^\[archive\$\]/a\   valid users = learner' /etc/samba/smb.conf`, then `sudo systemctl restart smbd`
! [files01] sudo sed -i '/^\[archive\$\]/a\   valid users = learner' /etc/samba/smb.conf
! [files01] sudo systemctl restart smbd
~ if sharing(files01, plans, valid users, learner): The line stands at `plans`. Now nobody else can work there. It belongs below `[archive$]`.
~ if fileLike(files01:/etc/samba/smb.conf, /archive\$\][^\[]*valid users\s*=\s*learner/): The file is right. Restart smbd.
## modern > Old and new versions
SMB1 is from the 1980s, and the malware WannaCry went through a hole in it in 2017. SMB3 can encrypt. Both settings belong into the part `[global]`. Old scanners and copiers sometimes know only SMB1. Give them another way, such as SFTP or mail.
? In `[global]`: `server min protocol = SMB3`, and a new line `server smb encrypt = required`
? Then `testparm -s` and restart.
? `sudo sed -i 's/server min protocol = NT1/server min protocol = SMB3\n   server smb encrypt = required/' /etc/samba/smb.conf`, then `sudo systemctl restart smbd`
! [files01] sudo sed -i 's/server min protocol = NT1/server min protocol = SMB3\n   server smb encrypt = required/' /etc/samba/smb.conf
! [files01] sudo systemctl restart smbd
~ if fileLike(files01:/etc/samba/smb.conf, /server min protocol\s*=\s*SMB3/i) && fileLike(files01:/etc/samba/smb.conf, /smb encrypt\s*=\s*required/i): The file is right. Restart smbd. Both lines must stand in the part `[global]`.
~ if progLike(files01:smbd, /"enc":true/): Encryption is on. The old version is still allowed: `server min protocol`
## proof > Old and new versions
Always test both: what must fail, and what must work. A server that nobody can use is safe, too, but it helps nobody.
? First the guest: `smbclient -L files01 -N`
? Then you: `smbclient //files01/plans -U learner`
? `smbclient //files01/plans -U learner%shellschool -c 'get berths.txt'`
! smbclient -L files01 -N
! smbclient //files01/plans -U learner%shellschool -c 'get berths.txt'
~ if smb-denied: The guest is refused. Now your own account: `smbclient //files01/plans -U learner`
~ if smb == "files01/plans learner": You get in. Now the other test, as a guest: `smbclient -L files01 -N`
