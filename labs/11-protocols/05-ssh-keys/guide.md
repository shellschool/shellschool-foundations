# A key instead of a password
## pair > Key pairs
A key pair has two halves. The **private** one stays with you, the **public** one may be known to everybody. `ed25519` is the modern type: short, fast and safe. In real life, protect the private half with a passphrase.
? The program is called `ssh-keygen`, and `-t` sets the type.
? `ssh-keygen -t ed25519`. The questions can be answered with Enter.
? `ssh-keygen -t ed25519`, then press Enter three times
! ssh-keygen -t ed25519
~ cmd /ssh-keygen .*-t rsa/: RSA works, but here you need the type ed25519: `ssh-keygen -t ed25519`
~ prog ssh-keygen
## copy > Key pairs
`ssh-copy-id` logs in with your password and adds your public key to the file `~/.ssh/authorized_keys` on the server. Every line in this file is one key that opens this account.
? `ssh-copy-id` and the name of the server.
? The question about the host key is the one from the last lab.
? `ssh-copy-id jump01`, `yes`, `shellschool`
! ssh-copy-id jump01
~ if !exists(/home/learner/.ssh/id_ed25519.pub): First you need a key pair: `ssh-keygen -t ed25519`
~ cmd /^scp .*id_ed25519 /: Stop, that is the private half. It must never leave your computer.
## enter > Key pairs
The server sends a question that only the owner of the private half can answer. Your computer signs the answer. No secret travels, so nobody on the way or on the server can steal one.
? The same command as always.
? `ssh jump01`, and later `exit`
! ssh jump01
! exit
~ if ssh-auth == password: You were asked for a password. Then the key is not on the server yet: `ssh-copy-id jump01`
# Whose keys are these?
## weak > What stands in authorized_keys
A key never expires, and nobody gets a reminder. So such files collect keys of people and computers that are long gone. RSA keys need 2048 bits at least, better 3072.
? In the window `jump01`: `ssh-keygen -lf ~/.ssh/authorized_keys`
? The first number is the length. 256 is normal for ED25519. For RSA it would be far too little.
? The line with `1024` and `(RSA)` ends with **tyler@old-laptop**
! [jump01] ssh-keygen -lf .ssh/authorized_keys
~ ans martin@pc3: 256 bits are fine for ED25519. The lengths of the two types cannot be compared. Look for RSA.
~ ans owen@pc7: His key must go as well, but for another reason. Which one is too short?
## limited > What stands in authorized_keys
In front of a key there may be options. `command="..."` runs this program and nothing else, whatever the client asks for. `restrict` switches off tunnels and the terminal. This is right for scripts: a stolen backup key opens no door.
? `cat ~/.ssh/authorized_keys` on jump01.
? Look at the last lines, before `ssh-ed25519`.
? `command="/usr/local/bin/save-config"`. The program is **/usr/local/bin/save-config**
! [jump01] cat .ssh/authorized_keys
~ ans restrict: That switches off everything else. Which program is allowed? It stands after `command=`.
## clean > What stands in authorized_keys
Whoever has the private half of one of these keys gets in, today and in ten years. If somebody leaves, his key must go from **all** servers. Changing the password does not help.
? Each key is one long line. Delete the two lines with `nano`, or with `sed`.
? With nano: go to the line, then Ctrl+K cuts it out.
? `sed -i '/owen@pc7\|tyler@old-laptop/d' ~/.ssh/authorized_keys`
! [jump01] sed -i '/owen@pc7\|tyler@old-laptop/d' .ssh/authorized_keys
~ if !fileLike(jump01:/home/learner/.ssh/authorized_keys, /martin@pc3/): Martin's key is gone, too. Now he is locked out. Use Reset, and delete only the two lines.
~ if !fileLike(jump01:/home/learner/.ssh/authorized_keys, /backup@backup01/): The nightly backup will fail, its key is gone. Use Reset, and delete only two lines.
~ if !fileLike(jump01:/home/learner/.ssh/authorized_keys, /learner@pc1/): Your own key is missing. `ssh-copy-id jump01` brings it back.
# Through the jump host
## config > Short names in the config file
`db01` stands in a network that the office cannot reach. `ProxyJump` opens a connection to jump01 and sends a second one through it, all the way to db01. With an entry in the file, you never have to think about it again.
? The file begins with `Host db`. The settings stand below, with some spaces in front.
? `HostName 10.20.9.20`, `User learner`, `ProxyJump jump01`
? `nano ~/.ssh/config`, write the four lines from the lesson, save, then `ssh db`
! printf 'Host db\n  HostName 10.20.9.20\n  User learner\n  ProxyJump jump01\n' > ~/.ssh/config
! ssh db
! exit
~ if ssh-failed == 10.20.9.20: Directly there is no way. Go through jump01, with `ProxyJump` in `~/.ssh/config`.
~ if has(/home/learner/.ssh/config, /ProxyJump\s+jump01/i): The entry stands. Now try it: `ssh db`
~ if ssh-failed == db: SSH does not find db. The entry must begin with `Host db`, and the real address stands after `HostName`.
## seen > Short names in the config file
On the wire there is one SSH connection, to the jump host. The second one travels inside. So firewalls need only one rule, and all logins pass one door that keeps a log.
? `tcpdump -n -r /srv/captures/jump.pcap`, or open the file in the Packet Viewer.
? Look only at packets that go to port 22: `tcpdump -n -r /srv/captures/jump.pcap dst port 22`
? They all go to **10.20.4.9**, which is jump01. 10.20.9.20 never appears.
! tcpdump -n -r /srv/captures/jump.pcap dst port 22
~ ans 10.20.9.20: That is where she wants to go. But who gets the packets from her computer?
~ ans 10.20.4.22: That is the computer of Paige itself.
# A tunnel
## tunnel > Port forwarding
`-L 8080:localhost:8080` means: wait on **my** port 8080, and pass everything on to `localhost:8080`, as seen **from the server**. `-N` starts no command line, `-f` sends SSH into the background.
? First the tunnel, with `-L`, to the host `db`. Then the page.
? `ssh -f -N -L 8080:localhost:8080 db`
? After that, `curl http://localhost:8080/`
! ssh -f -N -L 8080:localhost:8080 db
! curl http://localhost:8080/
~ if tunnel: The tunnel is open. Fetch something through it: `curl http://localhost:8080/`
~ cmd /curl .*10.20.9.20/: The page listens only on 127.0.0.1 of db01. Use the tunnel, and fetch it from localhost.
~ cmd /ssh .*-L .*jump01$/: From jump01, `localhost` is jump01 itself, and there is no such page. The tunnel must end at `db`.
## open > Port forwarding
A tunnel is a door into a network. SSH opens it only for programs on your own computer. With `-g`, or with `*:` in front of the port, everybody in the office could walk through.
? `ss -tln`
? Look at the column Local Address:Port, in the line with 8080.
? `127.0.0.1:8080`, so the address is **127.0.0.1**. Only your computer can use it.
! ss -tln
~ ans 0.0.0.0: That stands in the column of the other side. Look at Local Address.
~ ans 10.20.4.21: Then Paige could use it. Look again at the column Local Address.
~ if nolisten(pc1, 8080): There is no tunnel at the moment. Open it again: `ssh -f -N -L 8080:localhost:8080 db`
## shut > Port forwarding
Forgotten tunnels are a classic. They run until the next restart, and nobody remembers why. So close what you have opened.
? `ps aux | grep ssh` shows the process with its number.
? `pkill -f` ends processes by their command line.
? `pkill -f 8080:localhost:8080`
! pkill -f 8080:localhost:8080
~ cmd /^exit/: You are back on your own computer already. The tunnel runs in the background. End the process.
# Doors without passwords
## keysonly > Forbidding passwords
As long as passwords are allowed, machines will guess them, day and night. Your key works, so you can close this way. Test the file before you reload, and keep a window open until a new login has worked.
? In the window jump01: `sudo nano /etc/ssh/sshd_config`. Change `yes` to `no` in two lines.
? Then `sudo sshd -t`, and if it says nothing: `sudo systemctl reload ssh`
? `sudo sed -i 's/^\(PasswordAuthentication\|PermitRootLogin\) yes/\1 no/' /etc/ssh/sshd_config`, then `sudo systemctl reload ssh`
! [jump01] sudo sed -i 's/^\(PasswordAuthentication\|PermitRootLogin\) yes/\1 no/' /etc/ssh/sshd_config
! [jump01] sudo sshd -t
! [jump01] sudo systemctl reload ssh
~ if fileLike(jump01:/etc/ssh/sshd_config, /^PasswordAuthentication no/m) && !sshdLike(jump01, /^passwordauthentication no$/m): The file is right. Now the service has to read it: `sudo systemctl reload ssh`
~ if sshdLike(jump01, /^passwordauthentication no$/m): Passwords are off. `PermitRootLogin` still says yes.
~ if !fileLike(jump01:/home/learner/.ssh/authorized_keys, /learner@pc1/): Careful, your key is not on jump01. If you go on, you lock yourself out.
## proof > Forbidding passwords
A closed door has to be tried. With this option, your computer behaves like somebody without a key.
? `ssh -o PubkeyAuthentication=no jump01`
? The word in brackets shows what the server still accepts.
? `ssh -o PubkeyAuthentication=no jump01`. The answer is `Permission denied (publickey).`
! ssh -o PubkeyAuthentication=no jump01
~ cmd /^ssh jump01$/: That works, because you have a key. Pretend that you have none: `-o PubkeyAuthentication=no`
