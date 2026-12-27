# SSH: who is at the other end?

## What you'll learn
- What happens between `ssh server` and the prompt
- To compare a fingerprint, and why a quick "yes" is worth nothing
- What a stranger can still see
- What to do when the host key has changed, and when to stop
- Why nobody should switch the check off

## The greeting
**SSH** (Secure Shell) was written in 1995 by Tatu Ylönen in Finland, after somebody had collected passwords in the network of his university. It uses TCP port **22**. The program that almost everybody uses is **OpenSSH**.

A connection goes through these steps:

| Step | What happens | Readable for others? |
|---|---|---|
| 1 | Greeting: version and program | yes |
| 2 | Lists of algorithms (Key Exchange Init) | yes |
| 3 | Key exchange, and the server proves who it is | the messages, but not the secret |
| 4 | New Keys | the last readable message |
| 5 | Login of the user | no |
| 6 | Commands, files, tunnels | no |

The greeting can be read with `nc`:

```
$ nc -w 1 files01 22 < /dev/null
SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5
```

## The host key and its fingerprint
Encryption alone is not enough. You could have an excellent secret conversation with a thief. So the server must first prove who it is. For this it has a key pair, the **host key**:

| File on the server | Content |
|---|---|
| `/etc/ssh/ssh_host_ed25519_key` | the private key, readable only for root |
| `/etc/ssh/ssh_host_ed25519_key.pub` | the public key, which everybody may see |

The key was made when the server was installed. Your computer stores the public key in `~/.ssh/known_hosts` and compares it at every connection.

At the first meeting there is nothing to compare. Then it asks you:

```
The authenticity of host 'files01 (10.20.4.30)' can't be established.
ED25519 key fingerprint is SHA256:B7FB8D1arc...
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

This principle is called **trust on first use**. It is only as good as the first time. So get the fingerprint by **another way**: read it at the server itself, take it from a list that was made there, or call a colleague. Instead of `yes`, you may also paste the correct fingerprint. SSH then compares for you.

| Command | Shows |
|---|---|
| `ssh-keygen -lf FILE.pub` | the fingerprint of a key |
| `ssh-keygen -F files01` | the entry for files01 in known_hosts |
| `ssh-keygen -R files01` | removes this entry |
| `ssh-keyscan files01` | fetches the key from the network, without a login |
| `ssh-keyscan files01 \| ssh-keygen -lf -` | the same as a fingerprint |

`ssh-keyscan` asks the network. So it shows who answers **now**, not who should answer. It becomes a proof only when you compare it with a safe source.

On Ubuntu, the names in `known_hosts` are often stored as checksums, so that a thief of the file does not get a list of your servers. Lines then begin with `|1|`.

## What a stranger sees
In the recording, the first packets are readable. Each side sends its lists, the best first:

| List | Example | For |
|---|---|---|
| `kex_algorithms` | `sntrup761x25519-sha512@openssh.com` | agreeing on a secret |
| `server_host_key_algorithms` | `ssh-ed25519` | the proof of the server |
| `encryption_algorithms` | `chacha20-poly1305@openssh.com` | encrypting |
| `mac_algorithms` | `hmac-sha2-256-etm@openssh.com` | noticing changes |

The first entry of the client that the server knows as well is chosen. Then both calculate a common secret without ever sending it. Module 20 explains how this is possible.

After **New Keys**, only `Encrypted packet` remains. What stays visible: the two addresses, the port, the time, and the amount of data. From this, one can guess if somebody types or copies files.

## When the key has changed
```
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
```

There are three possible reasons:

1. **The server was installed again** and has a new key.
2. The name or the address now belongs to **another computer**.
3. Somebody is **in the middle** and answers instead of the server.

The computer cannot tell them apart. You can:

1. Do not type a password.
2. Ask: has anybody changed something? Is there a message about it?
3. Fetch the new fingerprint, and compare it with one from a safe source.
4. Only if both fit: `ssh-keygen -R name`, log in, compare again, `yes`.

Never delete the whole `known_hosts`. And when **you** install a server again, tell the others, with the new fingerprint. Or keep the old host keys and copy them back.

## The same warning, another reason
A name leads to an address, and this translation can be wrong: a typing error, an old entry, a manipulated name server, or false ARP answers (module 8). The person who types the name notices nothing. SSH does, because the other computer does not have the private key.

A **man in the middle** accepts your connection, opens a second one to the real server, and passes everything on. He reads along, including your password. He cannot imitate the host key. So the warning is the only sign that you get.

Logging in with a key pair helps here as well: what your computer sends then cannot be used again on another connection.

## Switching the check off
| `StrictHostKeyChecking` | New server | Changed key |
|---|---|---|
| `ask` (default) | asks | refuses |
| `yes` | refuses | refuses |
| `accept-new` | accepts and remembers | refuses |
| `no` | accepts and remembers | warns, but connects |

`no` is found in many instructions on the internet, often together with `UserKnownHostsFile /dev/null`. For scripts, `accept-new` is enough. Even better: fill `known_hosts` in advance, or let the host keys be signed by a certificate authority of your own (`@cert-authority`). Then nobody has to be asked.

## What the log says
| Line in `/var/log/auth.log` | Meaning |
|---|---|
| `Accepted publickey for paige from ...` | login with a key |
| `Accepted password for tyler from ...` | login with a password |
| `Failed password for root from ...` | wrong password, the user exists |
| `Failed password for invalid user pi from ...` | this user does not exist |
| `Connection closed by ... [preauth]` | gone before the login, often a scanner |

## Walkthrough
1. `nc -w 1 files01 22 < /dev/null`
2. On files01: `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`
3. `ssh files01`, compare, `yes`, password, `exit`
4. Packet Viewer: open `ssh.pcap`, filter `ssh`
5. Open the lists in the packet Client: Key Exchange Init
6. Read the column Info until everything is encrypted
7. `ssh backup01`
8. `ssh-keyscan backup01 | ssh-keygen -lf -`, and compare with `fingerprints.txt`
9. `ssh-keygen -R backup01`, then `ssh backup01`
10. `ssh web01`, stop, and ask the name server with `dig +short web01`
11. `ssh` with the address from the list
12. Delete two lines in `~/.ssh/config`, then `ssh yard1`
13. On files01: `sudo grep 10.20.4.66 /var/log/auth.log`

## Further reading
- [RFC 4251: The Secure Shell Protocol Architecture](https://www.rfc-editor.org/rfc/rfc4251)
- [ssh(1): Verifying host keys](https://man.openbsd.org/ssh.1#VERIFYING_HOST_KEYS)
- [ssh_config(5): StrictHostKeyChecking](https://man.openbsd.org/ssh_config.5)
- [RFC 4253: The Transport Layer Protocol, with the key exchange](https://www.rfc-editor.org/rfc/rfc4253)
