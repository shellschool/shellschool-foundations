# SSH, keys and locked doors

Replace passwords with keys, reach servers that are hidden behind others, and close the doors that attackers try first.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/05-ssh) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Keys instead of passwords

### 1. Make a key pair of the type `ed25519`, and protect it with a passphrase

A key pair has two halves: a private key that stays with you, and a public key that you give to servers. A **passphrase** protects the private half, in case somebody steals your laptop. `ed25519` is the modern type.

```
ssh-keygen -t ed25519 -N shellschool -f ~/.ssh/id_ed25519
```

### 2. Put your public key on `web01`

The server has to know your **public** key. It belongs into the file `authorized_keys` in your home folder there. `ssh-copy-id` does that for you, with the right permissions. This time, you still need the password.

```
ssh-copy-id learner@web01
```

### 3. Give the key to the agent, then log in to `web01` without typing anything

Now the key opens the door, but you type the passphrase each time. The **agent** keeps the unlocked key in memory. You type it once, and then never again until you log out.

```
eval "$(ssh-agent)"
ssh-add ~/.ssh/id_ed25519
ssh learner@web01 hostname
```

### 4. `jump01` shows a new host key, and SSH refuses. Compare it with `~/server-keys.txt`. If it is right, remove the old one and connect

Servers have keys as well, and your computer remembers them. If one changes, there are two possible reasons: the server was reinstalled, or somebody is **between** you and the server. So you check before you trust it.

```
ssh-keygen -R jump01
ssh-copy-id learner@jump01
```

## Comfort and detours

### 5. Make a short name: `ssh web` should take you to `web01`

In `~/.ssh/config` you give each server a short name, together with your user name and all options. `scp` and `rsync` understand these names too.

```
printf 'Host web\n    HostName web01\n    User learner\n' > ~/.ssh/config
ssh web hostname
```

### 6. `db01` cannot be reached from here. Go through `jump01`, with one command

The database server accepts connections only from **jump01**. With `-J`, you go through it in one step. Your key and your agent stay on your own computer.

```
ssh -J learner@jump01 learner@db01 hostname
```

### 7. On `web01`, an admin page listens only on its own port 8080. Bring it to your port 9090, and read tonight's gate code

Some pages listen only to their own computer. A **tunnel** connects one of your ports with a port over there. Everything in between goes through SSH, encrypted.

- The option is `-L`. It needs three parts: your port, the target as web01 sees it, and its port.
- `ssh -L 9090:localhost:8080 learner@web01`. With `-N -f`, it runs in the background and does not open a shell. Then use `curl`.

**Answer:** `kingfisher`

### 8. Log in to `web01` as `deploy`, with the key `~/keys/deploy_key`. SSH will complain about it. Fix that

A private key that others can read is not private any more. SSH ignores it, with a loud warning. It wants the mode 600: only you, read and write.

```
chmod 600 ~/keys/deploy_key
ssh -i ~/keys/deploy_key deploy@web01 hostname
```

## Close the doors

### 9. On `web01`, the main configuration says that passwords are off. They still work. Which file overrides it?

You changed the settings, and nothing happened: a common trap. sshd takes the **first** value that it finds, and files in `sshd_config.d` are read first. Do this on web01, as learner.

- Log in with `ssh learner@web01`. Look at the first lines of `/etc/ssh/sshd_config`. What does `Include` do?
- It reads all files in `/etc/ssh/sshd_config.d`. Search them: `sudo grep -r PasswordAuthentication /etc/ssh`.

**Answer:** `/etc/ssh/sshd_config.d/50-cloud-init.conf`

### 10. Switch off passwords on `web01` for real. Test, then restart the service

Now change it where it counts. Always test with `sshd -t` before you restart, and keep your session open. A mistake here could lock you out of a server that is far away.

```
ssh learner@web01
sudo sed -i 's/yes/no/' /etc/ssh/sshd_config.d/50-cloud-init.conf
sudo sshd -t
sudo systemctl restart ssh
```

### 11. And nobody logs in as `root` any more

`root` exists on every server, so attackers try this name first. Without it, they would have to guess a name as well. You log in as yourself, and use `sudo`. That also shows in the log who did what.

```
sudo sed -i 's/^PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sshd -t
sudo systemctl restart ssh
exit
```

### 12. Prove it from `admin01`: try to log in to `web01` with a password only

A lock that nobody has tested is only a hope. With `-o PubkeyAuthentication=no`, SSH leaves your key at home, as an attacker without a key would. The server should refuse at once, without asking for a password.

```
ssh -o PubkeyAuthentication=no learner@web01
```
