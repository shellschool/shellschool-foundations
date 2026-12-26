# Keys instead of passwords
## key > Make and use a key
A key pair has two halves: a private key that stays with you, and a public key that you give to servers. A **passphrase** protects the private half, in case somebody steals your laptop. `ed25519` is the modern type.
? The command is `ssh-keygen`. The option `-t` chooses the type.
? Type `ssh-keygen -t ed25519`. Press Enter when it asks for the file.
? Then type a passphrase twice, at least 5 characters, for example `tide and timber`. You do not see it while typing. Remember it, you need it soon.
! ssh-keygen -t ed25519 -N shellschool -f ~/.ssh/id_ed25519
~ if exists(/home/learner/.ssh/id_ed25519) && key-passphrase != set: The key exists, but without a passphrase anybody who copies it can use it. Add one: `ssh-keygen -p -f ~/.ssh/id_ed25519`.
~ if keygen == rsa: That is the older type. It works, but the task asks for `-t ed25519`.
## copy > Make and use a key
The server has to know your **public** key. It belongs into the file `authorized_keys` in your home folder there. `ssh-copy-id` does that for you, with the right permissions. This time, you still need the password.
? One command copies the key and sets everything up.
? It is `ssh-copy-id`, then your name on the server, an `@`, and the server.
? `ssh-copy-id learner@web01`. Compare the fingerprint with `~/server-keys.txt`, answer `yes`, and type the password `shellschool`.
! ssh-copy-id learner@web01
~ cmd /^scp .*id_ed25519 /: Careful! That is the private key. It never leaves your computer. Use `ssh-copy-id learner@web01`.
## agent > Make and use a key
Now the key opens the door, but you type the passphrase each time. The **agent** keeps the unlocked key in memory. You type it once, and then never again until you log out.
? First start the agent, then give it the key. The lesson has both commands.
? `eval "$(ssh-agent)"` starts it. `ssh-add` asks for the passphrase of your key.
? `eval "$(ssh-agent)"`, then `ssh-add`, then `ssh learner@web01`. You are in, without any question. `exit` brings you back.
! eval "$(ssh-agent)"
! ssh-add ~/.ssh/id_ed25519
! ssh learner@web01 hostname
~ if agent && !agent-key: The agent is running. Now give it your key with `ssh-add`.
~ if agent-key && ssh-auth != publickey: The agent has your key. Now log in: `ssh learner@web01`.
~ cmd /^ssh-agent/: That only prints commands. Your shell has to run them: `eval "$(ssh-agent)"`.
## mitm > When the host key changes
Servers have keys as well, and your computer remembers them. If one changes, there are two possible reasons: the server was reinstalled, or somebody is **between** you and the server. So you check before you trust it.
? Try `ssh learner@jump01`, and look at the fingerprint in the warning. Then read `cat ~/server-keys.txt`.
? The fingerprint is the same as in the list, and the note says that the server is new. So you may remove the old key. The warning itself shows the command.
? `ssh-keygen -R jump01`, then `ssh learner@jump01`, `yes`, and the password `shellschool`. `exit` brings you back.
! ssh-keygen -R jump01
! ssh-copy-id learner@jump01
~ if hostkey-removed == jump01: The old key is gone. Now connect again: `ssh learner@jump01`.
~ if hostkey-changed == jump01 && hostkey-removed != jump01: Compare the fingerprint in the warning with `~/server-keys.txt`. It is the same, so remove the old key: `ssh-keygen -R jump01`.
~ cmd /^rm .*known_hosts/: That forgets every server. Remove only this one, with `ssh-keygen -R jump01`.
# Comfort and detours
## conf > Short names: ~/.ssh/config
In `~/.ssh/config` you give each server a short name, together with your user name and all options. `scp` and `rsync` understand these names too.
? Make the file with `nano ~/.ssh/config`. It needs three short lines.
? The first line is `Host web`. Below it come `HostName` and `User`.
? `Host web`, `HostName web01`, `User learner`, each on its own line. Save, then type `ssh web`. Leave again with `exit`.
! printf 'Host web\n    HostName web01\n    User learner\n' > ~/.ssh/config
! ssh web hostname
~ if exists(/home/learner/.ssh/config) && !has(/home/learner/.ssh/config, /HostName\s+web01/i): The file needs a line `HostName web01`, so that SSH knows where "web" is.
~ if has(/home/learner/.ssh/config, /^\s*Host\s+web/m) && !typed(/^ssh web(\s|$)/): The name is there. Try it: `ssh web`.
~ if user(root): Do this as learner, on admin01. Type `exit` first.
## jump > Through another server
The database server accepts connections only from **jump01**. With `-J`, you go through it in one step. Your key and your agent stay on your own computer.
? First try the direct way: `ssh learner@db01`. It times out. You need an option that names the server in between.
? The option is `-J`, followed by the jump host.
? `ssh -J learner@jump01 learner@db01`. Answer `yes`, and type the password `shellschool`. Then `exit`.
! ssh -J learner@jump01 learner@db01 hostname
~ cmd /^ssh (learner@)?db01/: There is no direct way. Go through jump01, with `-J learner@jump01`.
~ if ssh == jump01: You are on jump01. That would work too, but then your key would have to be there. Type `exit`, and use `-J`.
## tun > Through another server
Some pages listen only to their own computer. A **tunnel** connects one of your ports with a port over there. Everything in between goes through SSH, encrypted.
? The option is `-L`. It needs three parts: your port, the target as web01 sees it, and its port.
? `ssh -L 9090:localhost:8080 learner@web01`. With `-N -f`, it runs in the background and does not open a shell. Then use `curl`.
? `ssh -N -f -L 9090:localhost:8080 learner@web01`, then `curl http://localhost:9090`. The code is **kingfisher**.
~ ans 8080: That is the port. Fetch the page with `curl http://localhost:9090`.
## perm > Make and use a key
A private key that others can read is not private any more. SSH ignores it, with a loud warning. It wants the mode 600: only you, read and write.
? Try it first: `ssh -i ~/keys/deploy_key deploy@web01`. Read the warning about permissions.
? `chmod` sets the rights. 600 means: you may read and write, nobody else may do anything.
? `chmod 600 ~/keys/deploy_key`, then `ssh -i ~/keys/deploy_key deploy@web01`. Then `exit`.
! chmod 600 ~/keys/deploy_key
! ssh -i ~/keys/deploy_key deploy@web01 hostname
~ if key-open && !mode(/home/learner/keys/deploy_key, 600): SSH ignores the key, because others can read it. `chmod 600 ~/keys/deploy_key`.
~ if mode(/home/learner/keys/deploy_key, 600) && !typed(/^ssh .*deploy_key/): The rights are good now. Log in: `ssh -i ~/keys/deploy_key deploy@web01`.
~ cmd /^ssh deploy@/: Which key? Name it with `-i ~/keys/deploy_key`.
# Close the doors
## eff > Harden the server
You changed the settings, and nothing happened: a common trap. sshd takes the **first** value that it finds, and files in `sshd_config.d` are read first. Do this on web01, as learner.
? Log in with `ssh learner@web01`. Look at the first lines of `/etc/ssh/sshd_config`. What does `Include` do?
? It reads all files in `/etc/ssh/sshd_config.d`. Search them: `sudo grep -r PasswordAuthentication /etc/ssh`.
? The file is **/etc/ssh/sshd_config.d/50-cloud-init.conf**. `sudo sshd -T | grep password` shows what really counts.
~ ans /etc/ssh/sshd_config: That file says no. Another one is read before it. Look at the line with Include.
## nopw > Harden the server
Now change it where it counts. Always test with `sshd -t` before you restart, and keep your session open. A mistake here could lock you out of a server that is far away.
? On web01, open the small file with `sudo nano`. Change one word.
? `PasswordAuthentication no`. Then `sudo sshd -t`. If it prints nothing, restart the service. On Ubuntu it is called `ssh`.
? On web01: `sudo nano /etc/ssh/sshd_config.d/50-cloud-init.conf`, change **yes** to **no**, save. Then `sudo sshd -t` and `sudo systemctl restart ssh`.
! ssh learner@web01
! sudo sed -i 's/yes/no/' /etc/ssh/sshd_config.d/50-cloud-init.conf
! sudo sshd -t
! sudo systemctl restart ssh
~ if on(web01, has(/etc/ssh/sshd_config.d/50-cloud-init.conf, /PasswordAuthentication no/) && !sshd(passwordauthentication, no)): The file is right. The service still has the old settings: `sudo systemctl restart ssh`.
~ if on(web01, failed(ssh)): sshd did not start again. `sudo sshd -t` shows the mistake. Your session is still open, so you can repair it.
~ if on(web01, gone(/etc/ssh/sshd_config.d/50-cloud-init.conf) && !sshd(passwordauthentication, no)): Good idea, now the main file counts. Restart the service: `sudo systemctl restart ssh`.
## root > Harden the server
`root` exists on every server, so attackers try this name first. Without it, they would have to guess a name as well. You log in as yourself, and use `sudo`. That also shows in the log who did what.
? The setting is called `PermitRootLogin`, in the main file on web01.
? `sudo nano /etc/ssh/sshd_config`, find the line and change it to `no`. Then test and restart, as before.
? On web01: change the line to `PermitRootLogin no`, then `sudo sshd -t`, then `sudo systemctl restart ssh`.
! sudo sed -i 's/^PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
! sudo sshd -t
! sudo systemctl restart ssh
! exit
~ if on(web01, has(/etc/ssh/sshd_config, /^PermitRootLogin no/m) && !sshd(permitrootlogin, no)): The file is right. Now restart the service: `sudo systemctl restart ssh`.
~ if on(web01, has(/etc/ssh/sshd_config, /^PermitRootLogin prohibit-password/m)): That still allows root with a key. The task asks for `no`.
## prove > Harden the server
A lock that nobody has tested is only a hope. With `-o PubkeyAuthentication=no`, SSH leaves your key at home, as an attacker without a key would. The server should refuse at once, without asking for a password.
? Go back to admin01 with `exit`. Then connect in a way that does not use your key.
? The option is `-o`, followed by a setting: `PubkeyAuthentication=no`.
? On admin01: `ssh -o PubkeyAuthentication=no learner@web01`. **Permission denied (publickey)** is exactly what you want to see.
! ssh -o PubkeyAuthentication=no learner@web01
~ if host(web01): You are still on web01. Type `exit`, and try it from admin01.
~ cmd /^ssh (learner@)?web/: That used your key, so you got in. Add `-o PubkeyAuthentication=no`.
