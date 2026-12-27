# SMB: folders for the whole office

## What you'll learn
- What a share is, and how to open it from Linux and from Windows
- Why there are two gates: the rights of the share and the rights of the file
- What a stranger on the way can read
- To close a Samba server for guests and for old versions
- Why ransomware loves shared folders, and what limits the damage

## Shares
**SMB** (Server Message Block) began at IBM in 1983, and Microsoft made it the language of all Windows networks. Old texts call it CIFS. It uses TCP port **445**. A folder that a server offers is a **share**. SMB also carries printers and remote control of Windows computers.

On Linux, **Samba** does the work: `smbd` is the server, `smbclient` the client.

| Task | Linux | Windows |
|---|---|---|
| list shares | `smbclient -L files01 -U lily` | `net view \\files01` |
| open a share | `smbclient //files01/plans -U lily` | `\\files01\plans` in the Explorer |
| connect it for longer | `mount -t cifs //files01/plans /mnt` | `net use P: \\files01\plans` |
| end it | `exit`, `umount` | `net use P: /delete` |

Inside `smbclient` you know the commands from FTP: `ls`, `cd`, `get`, `put`, `more`, `exit`. `-N` means no password, `-c 'get a.txt'` carries out a command and ends.

Useful error messages:

| Message | Meaning |
|---|---|
| `NT_STATUS_LOGON_FAILURE` | wrong name or password |
| `NT_STATUS_ACCESS_DENIED` | you are known, but you may not |
| `NT_STATUS_BAD_NETWORK_NAME` | there is no such share |
| `NT_STATUS_OBJECT_NAME_NOT_FOUND` | there is no such file |

## The configuration of Samba
`/etc/samba/smb.conf` has a part `[global]`, and one part for each share:

```
[global]
   workgroup = HARBOURLINE
   map to guest = bad user
   server min protocol = SMB3

[plans]
   comment = Berth plans and checks
   path = /srv/plans
   guest ok = no
   writable = yes
   valid users = @office
```

| Setting | Meaning |
|---|---|
| `guest ok = yes` | nobody has to log in here |
| `map to guest = bad user` | unknown names become guests |
| `read only = no`, `writable = yes` | the same: writing is allowed |
| `valid users = lily @office` | only these users and groups |
| `browseable = no`, or a name with `$` | not in the list, but **not locked** |
| `hosts allow = 10.20.4.0/24` | only these addresses |

`testparm -s` checks the file. `sudo systemctl restart smbd` makes it valid. `sudo smbstatus` shows who is connected. Samba has its own list of passwords: `sudo smbpasswd -a lily`.

A hidden share is a door without a sign. Names such as `admin$`, `backup$` or `archive$` are tried by every attacker. On Windows, `C$` and `ADMIN$` exist by themselves, for administrators.

## Share rights and file rights
A request passes two gates:

1. **The share**: may this user open it, and may he write there?
2. **The file system**: may this user read or write this file?

| Share says | File says | Result |
|---|---|---|
| read and write | read | read |
| read only | read and write | read |
| not in `valid users` | everything | nothing |

The stricter gate wins. On Windows it is the same with share permissions and NTFS permissions. So most administrators keep the share simple and set the details at the files.

## What a stranger can read
SMB2 and SMB3 never send the password. The client proves with a calculation that it knows it (NTLM or Kerberos). But without encryption, everything else is readable: user names, shares, file names, content.

| Protection | Helps against | Setting in Samba |
|---|---|---|
| **Signing** | changing messages, and relay attacks | `server signing = mandatory` |
| **Encryption** (SMB3) | reading along, and changing | `server smb encrypt = required` |

In a **relay attack**, somebody in the middle does not crack the password. He passes the calculation of one computer on to another server, and is logged in there. Signing makes this impossible. Windows 11 demands signing by default since version 24H2.

## Old and new versions
| Version | Came with | Judgement |
|---|---|---|
| SMB1 (`NT1`) | 1980s to Windows XP | switch it off |
| SMB2 | Windows Vista, 2006 | only if a device knows nothing newer |
| SMB3 | Windows 8, 2012 | good, with encryption |
| SMB 3.1.1 | Windows 10, 2015 | best: also protects the choice of the version |

In May 2017, the malware **WannaCry** went around the world in one day. It used a hole in SMB1 and jumped from computer to computer without any click. Hospitals in Great Britain had to send patients away. The update had been ready for two months.

Port 445 never belongs on the internet. Block it at the router, in both directions.

## Ransomware and shares
A program that runs on Lily's computer has Lily's rights. It sees drive P: and can encrypt every file that she may write. It needs no hole for that. What helps:

- Write access only where it is needed. Many folders only have to be read.
- No guests, and no share "for everybody".
- Backups that cannot be reached through a share, and that you have restored once as a test.
- Snapshots on the server, which clients cannot delete.
- An alarm when one user changes thousands of files in a few minutes.

## Walkthrough
1. `smbclient -L files01 -N`
2. `smbclient //files01/plans -N`, then `get berths.txt`
3. The same with `put hello.txt`
4. On files01: `cat /etc/samba/smb.conf`
5. `smbclient '//files01/archive$' -N`, then `ls` and `more`
6. On pc2: `net use P: \\files01\plans`, `dir P:`
7. `smbclient //files01/wages -U lily`, then `get 2026-11.csv`
8. Packet Viewer: `smb.pcap`, filter `smb2`
9. `guest ok = no` in two shares, `testparm -s`, restart smbd
10. `valid users` for `archive$`, restart smbd
11. Two settings in `[global]`, restart smbd
12. Once as a guest, once with your account

## Further reading
- [smb.conf(5), Samba](https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html)
- [Microsoft: SMB security enhancements](https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-security)
- [Microsoft: Stop using SMB1](https://techcommunity.microsoft.com/blog/filecab/stop-using-smb1/425858)
- [NAO: Investigation of WannaCry and the NHS](https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/)
