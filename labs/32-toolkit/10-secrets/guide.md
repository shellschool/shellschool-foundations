# What a thief would find
## scan > Search yourself first
Put yourself in the place of somebody who has your laptop. He would search exactly like this, and it takes him a second.
? `gitleaks dir FOLDER -v` shows every finding with file and line.
? `gitleaks dir notes -v`, and look at the last line.
? It finds **2**: a password in northpier.md and a token in tickets.md.
! gitleaks dir notes -v
~ ans 1: Look at the last line of the output, or count the lines that begin with "Finding".
~ ans 3: There really are three secrets, but the program finds fewer. The next task is about the one it misses.
## miss > Search yourself first
A program looks for patterns, a thief reads. One line in the notes is a whole sentence, and a password hides in it.
? `cat notes/northpier.md`
? It is about the wifi in the office of the client.
? The word is **seagull-7-teacup**.
! cat notes/northpier.md
~ ans NP-Guest: That is the name of the wifi. What is the word for it?
~ ans Marsh-Gull-61-Kelp: That one was found by gitleaks. There is another one below it.
# The store
## init > A password manager
`pass` encrypts every entry with your gpg key, so it wants to know which one. You have a key already, for the address of your work.
? The command is `pass init`, followed by the address.
? `pass init learner@saltmarsh.example`
! pass init learner@saltmarsh.example
~ if exists(/home/learner/.password-store/.gpg-id) && !has(/home/learner/.password-store/.gpg-id, /learner@saltmarsh/): There is no key for this name. `gpg -K` shows your keys. Do it again with the right address.
## insert > A password manager
The name with a slash makes a folder for the client. When the job is over, you delete the folder.
? `pass insert NAME` asks twice for the password. You do not see what you type.
? The password stands in `notes/northpier.md`, between the quotation marks: Marsh-Gull-61-Kelp.
? Type `pass insert northpier/portal`, then `Marsh-Gull-61-Kelp`, and the same once more.
~ if inpass(northpier/portal) && !passLike(northpier/portal, /^Marsh-Gull-61-Kelp\n/): An entry is there, but it is not the password from the notes. Without quotation marks: Marsh-Gull-61-Kelp. Do it again, and say y to overwrite.
~ if inpass(portal): The entry lies outside of the folder. Its name shall be `northpier/portal`.
~ cmd /echo .*\| *pass insert/: It works, but now the password stands in your history. Let `pass insert` ask you.
## gen > A password manager
For everything new, let the program choose. You never have to see or type this password, so it can be as ugly as it likes.
? `pass generate NAME LENGTH`
? `pass generate northpier/report-archive 24`
! pass generate northpier/report-archive 24
~ if inpass(northpier/report-archive): It exists, but it does not have 24 characters. `pass generate -f northpier/report-archive 24` makes a new one.
## clean > Search yourself first
Now the notes may forget. They only say where the secret is. The word for the wifi goes into the store as well, or away, but not into the notes.
? In `northpier.md`, replace the line with the password by `- password: pass northpier/portal`, and change the line with the wifi.
? In `tickets.md`, the token has to go. `$(pass show team/tickets)` could stand in its place.
? `nano notes/northpier.md` and `nano notes/tickets.md`. Or use `sed -i`, as in the answer.
! sed -i 's/^- password = .*/- password: pass northpier\/portal/; s/, and the word for it is .*/, see pass northpier\/wifi/' notes/northpier.md
! sed -i 's/byp_[A-Za-z0-9]*/$(pass show team\/tickets)/' notes/tickets.md
~ if noleak(/home/learner/notes) && has(/home/learner/notes/northpier.md, /seagull-7/): gitleaks is satisfied, but you know better: the word for the wifi is still there.
~ if !has(/home/learner/notes/northpier.md, /Marsh-Gull/) && has(/home/learner/notes/tickets.md, /byp_/): northpier.md is clean. Now the token in tickets.md.
~ if noleak(/home/learner/notes) && !has(/home/learner/notes/northpier.md, /pass northpier\/portal/): The secrets are gone. Write into northpier.md where the password is: `pass northpier/portal`.
# Keys
## key > One SSH key for each client
You know this from module 3, lab 5. New is the reason for one key for each client, and `IdentitiesOnly` in the next task. The passphrase protects the private half, for the day on which somebody copies it.
? `ssh-keygen` with `-t` for the type, `-f` for the file, and `-C` for a comment.
? `ssh-keygen -t ed25519 -f ~/.ssh/northpier -C "learner northpier 2026-11"`
? It asks twice for a passphrase. Choose one, for example `shellschool`, and remember it. Do not press Enter on an empty line.
~ if exists(/home/learner/.ssh/northpier) && !keylocked(/home/learner/.ssh/northpier): The key has no passphrase, so whoever copies the file can use it. Add one: `ssh-keygen -p -f ~/.ssh/northpier`.
~ if exists(/home/learner/.ssh/id_ed25519): You have made the standard key. For this client, name the file with `-f ~/.ssh/northpier`.
~ cmd /ssh-keygen .*-N /: The passphrase now stands in your history. Leave `-N` out, and let the program ask.
## conf > One SSH key for each client
With this file you type one short name, and ssh knows server, user and key. `IdentitiesOnly` makes sure that it offers this key and no other.
? The file is `~/.ssh/config`. An entry begins with `Host northpier-jump`, and the lines below it are indented.
? Four lines: `HostName jump01`, `User tester`, `IdentityFile ~/.ssh/northpier`, `IdentitiesOnly yes`.
? `nano ~/.ssh/config`, or `printf 'Host northpier-jump\n  HostName jump01\n  User tester\n  IdentityFile ~/.ssh/northpier\n  IdentitiesOnly yes\n' >> ~/.ssh/config`
! printf 'Host northpier-jump\n  HostName jump01\n  User tester\n  IdentityFile ~/.ssh/northpier\n  IdentitiesOnly yes\n' >> ~/.ssh/config
~ if has(/home/learner/.ssh/config, /northpier\.pub/): `IdentityFile` names the private key, without `.pub`.
~ if has(/home/learner/.ssh/config, /northpier-jump/) && !has(/home/learner/.ssh/config, /IdentitiesOnly\s+yes/i): Nearly. Without `IdentitiesOnly yes`, ssh would offer all your keys.
## login > One SSH key for each client
The server must know the public half. `ssh-copy-id` puts it into the right file there. For this one time you need the password of the server.
? `ssh-copy-id -i ~/.ssh/northpier.pub tester@jump01`. Say yes to the fingerprint. The password is shellschool.
? Then `ssh northpier-jump`. Now it asks for the passphrase of **your key**, not for the password of the server.
? Leave the server with `exit`.
! ssh-copy-id -i ~/.ssh/northpier.pub tester@jump01
! ssh northpier-jump
! exit
~ if ssh-auth == password: You came in with the password. The server does not know your key yet: `ssh-copy-id -i ~/.ssh/northpier.pub tester@jump01`.
~ cmd /ssh-copy-id .*northpier-jump/: That works, too, because the name is in your config.
## limit > One SSH key for each client
Whoever steals this key could not only sign in. He could also use the server as a tunnel into the network of the client. `restrict` switches everything off, and `pty` gives you back only the terminal.
? The options stand at the beginning of the line, in front of `ssh-ed25519`, separated by commas.
? Sign in with `ssh northpier-jump`, then `nano ~/.ssh/authorized_keys`. The line shall begin with `restrict,pty ssh-ed25519`. Leave with `exit`, and test it with `ssh northpier-jump`.
? In one line: `ssh northpier-jump "sed -i 's/^ssh-ed25519/restrict,pty ssh-ed25519/' ~/.ssh/authorized_keys"`, then `ssh northpier-jump`
! ssh northpier-jump "sed -i 's/^ssh-ed25519/restrict,pty ssh-ed25519/' ~/.ssh/authorized_keys"
! ssh northpier-jump
! exit
~ if hostLike(jump01, /home/tester/.ssh/authorized_keys, /ssh-ed25519 \S+ .*restrict/): The options belong to the beginning of the line, in front of `ssh-ed25519`. At the end they are only a comment.
~ if hostLike(jump01, /home/tester/.ssh/authorized_keys, /^restrict ssh-/m): With `restrict` alone, you get no proper terminal. Write `restrict,pty`.
~ if !hostLike(jump01, /home/tester/.ssh/authorized_keys, /ssh-ed25519 \S+/): The key itself is gone or damaged. Copy it again with `ssh-copy-id`.
~ if hostLike(jump01, /home/tester/.ssh/authorized_keys, /^restrict,pty ssh-/m): The line is right. Now prove that you still get in: leave the server, and `ssh northpier-jump`.
## agent > The agent
The agent remembers the opened key for you. With a time limit, it also forgets it again, for example while you are at lunch.
? First start the agent: `eval $(ssh-agent)`.
? `ssh-add` gives it the key. The option `-t` sets the time.
? `eval $(ssh-agent)`, then `ssh-add -t 1h ~/.ssh/northpier`
! eval $(ssh-agent)
! ssh-add -t 1h ~/.ssh/northpier
~ cmd /^ssh-add (?!.*-t)/: The key would now stay open until you sign out. Remove it with `ssh-add -D`, and add it with `-t 1h`.
~ cmd /^ssh-agent *$/: The agent has only printed what your shell should know. `eval $(ssh-agent)` lets the shell read it.
# Old things
## old > One SSH key for each client
Old keys are doors to places where you have no business any more. The comment in the public half tells you which one it is.
? `ls ~/.ssh` and `cat ~/.ssh/westmoor.pub`: a university, from March.
? Two files belong together: `westmoor` and `westmoor.pub`.
? `rm ~/.ssh/westmoor ~/.ssh/westmoor.pub`. In real life, also tell the client which public key he can remove.
! rm ~/.ssh/westmoor ~/.ssh/westmoor.pub
~ if gone(/home/learner/.ssh/westmoor) && exists(/home/learner/.ssh/westmoor.pub): The private half is gone. Delete the public one as well.
~ if gone(/home/learner/.ssh/northpier): You have deleted the new key. Make it again, and copy it to the server.
## token > Tokens
Read the table like a thief: with which of these could you do the most, and for how long?
? The columns are name, rights, end, and last use.
? Look for "never".
? **simon-test** can do everything, never ends, and was used for the last time in February 2025.
! cat notes/tokens.csv
~ ans ci-build: It may write, but only into one repository, it ends in January, and it was used today.
## place > A password manager
Not every secret belongs into the manager. Some must survive it, and some should not exist any more.
? Open the **Case Desk**.
? What you need daily goes into the manager. What you need when everything is gone goes on paper, into a safe.
? Paper: the passphrase of the manager, and the recovery codes. Delete: the old SSH key, and the test account. All others: password manager.
~ if deck.place == no: Some cards need another look. The reason stands on each of them.
