# SSH, keys and locked doors

## What you'll learn
- How keys replace passwords
- What to do when a server suddenly looks different
- How to reach machines that are not reachable
- How to secure an SSH server, and prove it

## How it works
SSH gives you a shell on another computer, and encrypts everything on the way. Two checks happen at every connection:

1. **The server proves who it is**, with its host key. Your computer remembers it in `~/.ssh/known_hosts`.
2. **You prove who you are**, with a password or, better, with a key.

A key pair has two halves. The **private key** stays with you. The **public key** goes to every server that you use, into the file `~/.ssh/authorized_keys`. The server asks a question that only the private key can answer. The key itself never travels.

## Make and use a key
| Command | Does |
|---|---|
| `ssh-keygen -t ed25519 -C "miso at work"` | A new pair. Say yes to a passphrase |
| `ssh-copy-id user@host` | Puts the public half on a server |
| `eval "$(ssh-agent)"` | Starts the agent in this shell |
| `ssh-add` | Gives the key to the agent. You type the passphrase once |
| `ssh-add -l` | Which keys does it hold? |
| `ssh-keygen -p -f key` | Change the passphrase |
| `ssh -i other_key user@host` | Use another key |
| `ssh -v user@host` | Shows every step. The best help with problems |

`ed25519` is short, fast and strong. For very old servers, use `-t rsa -b 4096`.

SSH is strict about permissions, and it refuses keys that others could read:

| File | Should be |
|---|---|
| `~/.ssh` | 700 |
| Private keys | 600 |
| `authorized_keys`, `config` | 600 |
| Your home folder | not writable for others |

## When the host key changes
The first time, SSH shows a **fingerprint** and asks. Compare it with one that you got in another way: from a colleague, a document, the console of the server. Later, SSH compares it for you. If it has changed, you see a big warning.

- The server was reinstalled: normal. Check the new fingerprint, then `ssh-keygen -R host` removes the old key.
- Nobody knows why: stop. Somebody could be sitting between you and the server.

## Short names: ~/.ssh/config
```
Host web
    HostName web01
    User learner
    IdentityFile ~/.ssh/id_ed25519

Host db01
    ProxyJump learner@jump01
```
After that, `ssh web` is enough. `scp` and `rsync` know these names too.

## Through another server
Important machines are often not reachable directly. You go through a **jump host**, also called a bastion.

| Command | Does |
|---|---|
| `ssh -J user@jump01 user@db01` | One command, two hops. Your keys stay at home |
| `ssh -L 9090:localhost:8080 user@web01` | A tunnel. Your port 9090 leads to port 8080 of the server |
| `ssh -N -f -L ...` | Only the tunnel, in the background |
| `ssh -D 1080 user@web01` | A proxy for all kinds of connections |
| `ssh -R 8000:localhost:80 user@web01` | The other way round: the server reaches you |

Read `-L` like this: **my port : target as the server sees it : its port**.

## Copy files
| Command | Good for |
|---|---|
| `scp file user@host:folder/` | One file |
| `scp -r folder user@host:` | A folder |
| `rsync -av folder/ user@host:folder/` | Many files. Copies only what changed |
| `sftp user@host` | Look around and copy by hand |

## Harden the server
The settings of the server are in `/etc/ssh/sshd_config`.

| Setting | Why |
|---|---|
| `PasswordAuthentication no` | Ends the guessing of passwords |
| `PermitRootLogin no` | People log in with their own name, and use sudo |
| `AllowUsers miso ops` | Everybody else is refused |
| `MaxAuthTries 3` | Fewer attempts per connection |
| `X11Forwarding no` | Off, if nobody needs it |

**The first value wins.** The line `Include /etc/ssh/sshd_config.d/*.conf` is at the top, so small files in that folder beat the main file. Cloud images often bring one that allows passwords. `sudo sshd -T` prints what really counts.

Change it in this order:

1. Keep your session open.
2. Edit the file.
3. `sudo sshd -t` must print nothing.
4. `sudo systemctl restart ssh`
5. Try to log in from a second window.

Another port than 22 makes the log quieter, but it does not stop an attacker. Tools like `fail2ban` block addresses that fail too often.

## What attackers do with SSH
- They try thousands of passwords, day and night. You saw it in `auth.log`.
- They add their own key to `authorized_keys`, and come back whenever they like.
- They look for private keys without a passphrase, and use them on the next server.
- They build tunnels into networks that are closed from outside.

## Walkthrough
1. `ssh-keygen -t ed25519`, press Enter for the place, type a passphrase twice
2. `ssh-copy-id learner@web01`, `yes`, `shellschool`
3. `eval "$(ssh-agent)"`, `ssh-add`, `ssh learner@web01`, `exit`
4. `ssh learner@jump01` refuses. Compare the fingerprint with `cat server-keys.txt`. Then `ssh-keygen -R jump01`, and connect again
5. `nano ~/.ssh/config`, write `Host web`, `HostName web01`, `User learner`. Then `ssh web`
6. `ssh -J learner@jump01 learner@db01`
7. `ssh -N -f -L 9090:localhost:8080 learner@web01`, then `curl http://localhost:9090`: kingfisher
8. `chmod 600 ~/keys/deploy_key`, `ssh -i ~/keys/deploy_key deploy@web01`
9. On web01: `sudo ls /etc/ssh/sshd_config.d` shows `50-cloud-init.conf`
10. On web01: `sudo nano /etc/ssh/sshd_config.d/50-cloud-init.conf`, change yes to no. `sudo sshd -t`, `sudo systemctl restart ssh`
11. On web01: in `/etc/ssh/sshd_config`, write `PermitRootLogin no`. Test and restart
12. On admin01: `ssh -o PubkeyAuthentication=no learner@web01`: Permission denied (publickey)

## Further reading
- [NISTIR 7966, Security of Interactive and Automated Access Management Using SSH](https://csrc.nist.gov/pubs/ir/7966/final)
- [OpenSSH manuals](https://www.openssh.com/manual.html)
