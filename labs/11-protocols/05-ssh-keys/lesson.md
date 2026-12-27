# SSH: keys, short names and tunnels

## What you'll learn
- To log in with a key pair, and why this is safer than any password
- To read and clean the list of keys on a server
- To reach a hidden server with one short command
- What a tunnel does, and why some companies forbid it
- To switch passwords off without locking yourself out

## Key pairs
| Half | File | Goes to |
|---|---|---|
| private | `~/.ssh/id_ed25519` | nowhere. It stays on your computer, mode 600 |
| public | `~/.ssh/id_ed25519.pub` | every server, into `~/.ssh/authorized_keys` |

```
$ ssh-keygen -t ed25519
$ ssh-copy-id jump01
$ ssh jump01
```

At the login, your computer signs a message that belongs to this one connection. The server checks the signature with the public half. So:

- There is no secret on the server that could be stolen.
- Guessing is hopeless.
- A false server gets a signature that is worth nothing anywhere else.

The weak point is now your own computer. Whoever copies the private key can log in. That is why it has a **passphrase**. The program `ssh-agent` keeps the opened key in memory, so that you type the passphrase only once a day (module 3). Even better are keys on a small hardware device (`-t ed25519-sk`).

| Type | Length | Today |
|---|---|---|
| ed25519 | always 256 bits | first choice |
| RSA | 3072 bits or more | good, for old servers |
| RSA | 1024 bits | too short, remove it |
| DSA | 1024 bits | removed from OpenSSH in 2025 |

The numbers of different types cannot be compared. 256 bits of ed25519 are about as strong as 3072 bits of RSA.

## What stands in authorized_keys
Each line is one key: options (if any), type, the key itself, and a comment.

```
ssh-ed25519 AAAAC3NzaC1... martin@pc3
restrict,command="/usr/local/bin/save-config" ssh-ed25519 AAAAC3NzaC1... backup@backup01
```

| Option | Effect |
|---|---|
| `restrict` | no tunnels, no terminal, no agent |
| `command="..."` | always runs this program, whatever the client wants |
| `from="10.20.4.0/24"` | works only from these addresses |
| `expiry-time="20271231"` | works only until this day |

The comment is only a note. Anybody can write anything there. `ssh-keygen -lf authorized_keys` shows all keys with length and fingerprint.

Keys do not expire, and a new password does not touch them. This is also the reason why attackers like to add a key of their own: it survives everything. So once a year, and whenever somebody leaves: check these files, for all users, also for root.

## Short names in the config file
The client reads `~/.ssh/config`:

```
Host db
  HostName 10.20.9.20
  User learner
  ProxyJump jump01
```

| Setting | Meaning |
|---|---|
| `Host` | the short name that you type. `*` fits everything |
| `HostName` | the real name or address |
| `User`, `Port` | if they differ from the default |
| `IdentityFile` | which key |
| `ProxyJump` | go through this computer. On the command line: `-J` |
| `LocalForward` | open a tunnel each time |

The first value that fits wins. So special entries stand at the top, and `Host *` at the end.

A **jump host** is the only door to a protected network. With `ProxyJump`, your computer builds a connection to jump01, and inside of it a second one to db01. jump01 passes on packets that it cannot read. Without `ProxyJump`, people log in to the jump host, and type `ssh db01` there. Then their passwords and keys pass through a computer that many others use.

## Port forwarding
SSH can carry other connections:

| Option | Waits on | Leads to |
|---|---|---|
| `-L 8080:localhost:8080` | your computer | `localhost:8080`, seen from the server |
| `-R 9000:localhost:3000` | the server | port 3000 on your computer |
| `-D 1080` | your computer | everywhere, as a proxy for a browser |

Two more letters are useful: `-N` starts no command line, `-f` goes into the background.

```
$ ssh -f -N -L 8080:localhost:8080 db
$ curl http://localhost:8080/
```

`localhost` in the middle is the trap: it means the **server**, not you. The tunnel reaches pages that listen only on 127.0.0.1, and this is a good way to keep them from everybody else.

The door at your end is open only for your own computer, because SSH binds it to `127.0.0.1`. With `-g` or `*:8080:...`, all others could use it.

For defenders, tunnels are a problem. The traffic looks like normal SSH, and it can lead around the firewall, also from inside to outside. On the server, `AllowTcpForwarding no` forbids it, for all or for single users in a `Match` block. But a user with a command line can always bring his own program for this. So watch long SSH connections with a lot of data as well.

## Forbidding passwords
In `/etc/ssh/sshd_config`:

| Setting | Recommendation |
|---|---|
| `PasswordAuthentication` | `no` |
| `KbdInteractiveAuthentication` | `no`, unless you use one-time codes |
| `PermitRootLogin` | `no`, or `prohibit-password` |
| `AllowUsers`, `AllowGroups` | only those who need it |

The safe order:

1. Log in with the key, in a second window.
2. Change the file, then `sudo sshd -t`. No output is good.
3. `sudo systemctl reload ssh`. Open sessions stay open.
4. Try a new login. Only then close the old window.
5. Try it without the key: `ssh -o PubkeyAuthentication=no server`

If a change has no effect, look into `/etc/ssh/sshd_config.d/`. These files are read first, and the first value wins. On cloud servers there is often a file with `PasswordAuthentication yes`. `sudo sshd -T` shows what really counts.

## Walkthrough
1. `ssh-keygen -t ed25519`
2. `ssh-copy-id jump01`
3. `ssh jump01`, `exit`
4. On jump01: `ssh-keygen -lf ~/.ssh/authorized_keys`
5. On jump01: `cat ~/.ssh/authorized_keys`, and read the options
6. Delete two lines in this file
7. Write the entry `Host db`, then `ssh db`
8. `tcpdump -n -r /srv/captures/jump.pcap dst port 22`
9. `ssh -f -N -L 8080:localhost:8080 db`, then `curl http://localhost:8080/`
10. `ss -tln`
11. `pkill -f 8080:localhost:8080`
12. Two settings in `sshd_config`, `sudo sshd -t`, `sudo systemctl reload ssh`
13. `ssh -o PubkeyAuthentication=no jump01`

## Further reading
- [sshd(8): the format of authorized_keys](https://man.openbsd.org/sshd.8#AUTHORIZED_KEYS_FILE_FORMAT)
- [ssh_config(5)](https://man.openbsd.org/ssh_config.5)
- [NISTIR 7966: Security of Interactive and Automated Access Management Using SSH](https://csrc.nist.gov/pubs/ir/7966/final)
- [OpenSSH release notes](https://www.openssh.com/releasenotes.html)
