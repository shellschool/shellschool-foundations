# SSH: keys, short names and tunnels

Leave the password at home. Make a key pair, clear out the keys of others, reach a hidden server through a jump host, open a private tunnel, and then forbid passwords altogether.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/05-ssh-keys) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A key instead of a password

### 1. Make a key pair of the type **ed25519** on your computer

A key pair has two halves. The **private** one stays with you, the **public** one may be known to everybody. `ed25519` is the modern type: short, fast and safe. In real life, protect the private half with a passphrase.

```
ssh-keygen -t ed25519
```

### 2. Bring the **public** half to `jump01` with `ssh-copy-id`

`ssh-copy-id` logs in with your password and adds your public key to the file `~/.ssh/authorized_keys` on the server. Every line in this file is one key that opens this account.

```
ssh-copy-id jump01
```

### 3. Log in to `jump01`. This time nobody asks for a password

The server sends a question that only the owner of the private half can answer. Your computer signs the answer. No secret travels, so nobody on the way or on the server can steal one.

```
ssh jump01
exit
```

## Whose keys are these?

### 4. More keys than yours open this account. List them with their lengths, on `jump01`. Whose key is **too short** by today's standards?

A key never expires, and nobody gets a reminder. So such files collect keys of people and computers that are long gone. RSA keys need 2048 bits at least, better 3072.

- In the window `jump01`: `ssh-keygen -lf ~/.ssh/authorized_keys`
- The first number is the length. 256 is normal for ED25519. For RSA it would be far too little.

**Answer:** `tyler@old-laptop`

### 5. One of the keys may not open a command line. It may only start one program. Which one?

In front of a key there may be options. `command="..."` runs this program and nothing else, whatever the client asks for. `restrict` switches off tunnels and the terminal. This is right for scripts: a stolen backup key opens no door.

- `cat ~/.ssh/authorized_keys` on jump01.
- Look at the last lines, before `ssh-ed25519`.

**Answer:** `/usr/local/bin/save-config`

### 6. Tidy up: take away the key of Owen, who has left, and the short one of Tyler. Martin, the backup and you still need theirs

Whoever has the private half of one of these keys gets in, today and in ten years. If somebody leaves, his key must go from **all** servers. Changing the password does not help.

```
[jump01] sed -i '/owen@pc7\|tyler@old-laptop/d' .ssh/authorized_keys
```

## Through the jump host

### 7. Write a `~/.ssh/config` on your computer, so that the short command `ssh db` brings you to `10.20.9.20`, through `jump01`

`db01` stands in a network that the office cannot reach. `ProxyJump` opens a connection to jump01 and sends a second one through it, all the way to db01. With an entry in the file, you never have to think about it again.

```
printf 'Host db\n  HostName 10.20.9.20\n  User learner\n  ProxyJump jump01\n' > ~/.ssh/config
ssh db
exit
```

### 8. Paige goes the same way. `/srv/captures/jump.pcap` was recorded at her computer. Which is the **only address** that her computer talks to over SSH?

On the wire there is one SSH connection, to the jump host. The second one travels inside. So firewalls need only one rule, and all logins pass one door that keeps a log.

- `tcpdump -n -r /srv/captures/jump.pcap`, or open the file in the Packet Viewer.
- Look only at packets that go to port 22: `tcpdump -n -r /srv/captures/jump.pcap dst port 22`

**Answer:** `10.20.4.9`

## A tunnel

### 9. `db01` has a status page on port 8080, which listens only on its own `127.0.0.1`. Open a tunnel from your port 8080, and fetch the page with `curl http://localhost:8080/`

`-L 8080:localhost:8080` means: wait on **my** port 8080, and pass everything on to `localhost:8080`, as seen **from the server**. `-N` starts no command line, `-f` sends SSH into the background.

```
ssh -f -N -L 8080:localhost:8080 db
curl http://localhost:8080/
```

### 10. Can Paige use your tunnel from her computer? Look with `ss -tln`: on which **address** does port 8080 wait?

A tunnel is a door into a network. SSH opens it only for programs on your own computer. With `-g`, or with `*:` in front of the port, everybody in the office could walk through.

- `ss -tln`
- Look at the column Local Address:Port, in the line with 8080.

**Answer:** `127.0.0.1`

### 11. Close the tunnel. It runs in the background

Forgotten tunnels are a classic. They run until the next restart, and nobody remembers why. So close what you have opened.

```
pkill -f 8080:localhost:8080
```

## Doors without passwords

### 12. Now forbid passwords on `jump01`, and logins as root. The settings are in `/etc/ssh/sshd_config`

As long as passwords are allowed, machines will guess them, day and night. Your key works, so you can close this way. Test the file before you reload, and keep a window open until a new login has worked.

```
[jump01] sudo sed -i 's/^\(PasswordAuthentication\|PermitRootLogin\) yes/\1 no/' /etc/ssh/sshd_config
[jump01] sudo sshd -t
[jump01] sudo systemctl reload ssh
```

### 13. Prove it: try to log in to `jump01` without your key, with `-o PubkeyAuthentication=no`. The server must not even ask for a password

A closed door has to be tried. With this option, your computer behaves like somebody without a key.

```
ssh -o PubkeyAuthentication=no jump01
```
