# The page that talks too much
## seen > The helpful error page
Look at it like the customer did. A program that breaks should say sorry. This one empties its pockets on the table.
? Tidebrowser shows the page already. Scroll down to `Settings`.
? The password is part of the line `DATABASE_URL`, between the colon and the `@`.
? It is **Slack-Water-31**.
~ ans hold-fast-7721: That is another secret on this page, for the object storage. Look at the line `DATABASE_URL`.
~ ans moorings: That is the user name. The password comes after the next colon.
## debug > The helpful error page
First stop the bleeding. The page itself may stay broken for the moment. What matters is that it says nothing more. The details are still in the log, where they belong.
? The switch is `DEBUG` in `/etc/moorings/moorings.env`.
? `sudo sed -i 's/^DEBUG=.*/DEBUG=off/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
? Then look at `/prices` again. Visitors see a friendly sentence and a number.
! sudo sed -i 's/^DEBUG=.*/DEBUG=off/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -s https://moorings.harbourline.lab/prices
~ if has(/etc/moorings/moorings.env, /^DEBUG=off/m) && !runs(DEBUG == off): The file is right. The program reads it only when it starts.
~ if runs(DEBUG == off): It is off. Now open `/prices` again, to see the difference.
~ prog systemctl
# Who can read it?
## mode > Secrets
The settings also lie on the disk. Every user and every program on this server may try to open the file. The rights decide whether that works.
? `ls -l /etc/moorings/moorings.env`, or as a number with `stat`.
? `stat -c %a /etc/moorings/moorings.env`
? It is **644**. The last digit means: everybody may read.
~ ans rw-r--r--: Right, and now as a number. r is 4, w is 2.
~ ans 640: That is what it should be. What is it now?
## rights > Secrets
Three kinds of people: the owner, the group, all others. The program runs as `www-data`, so this group may read. All others have no business here. `600` would be enough, too: systemd reads the file as root before it starts the program.
? The last digit becomes a 0.
? `sudo chmod 640 /etc/moorings/moorings.env`, then check with `ls -l`.
! sudo chmod 640 /etc/moorings/moorings.env
~ if mode(/etc/moorings/moorings.env, 640) || mode(/etc/moorings/moorings.env, 600): The mode is right. Check the owner and the group: `root` and `www-data`.
~ prog chmod
# Secrets in the code
## code > Secrets
Settings belong into the settings. But code is written in a hurry, and "I will change it later" is a famous last sentence. Search the code. It takes one command.
? `grep` can search a whole folder with `-r`, and `-n` shows the numbers of the lines.
? `grep -rn PASSWORD /srv/moorings/app`
? The real password stands in **mail.py**, together with a promise of Martin.
~ ans settings.py: This one does it right. It takes everything from the environment.
~ prog grep
## out > One code, many places
Two steps. The code learns to ask the environment, and the value goes into the settings file. In real life you would also give the mail account a new password, because the old one is in the history of Git.
? In `mail.py`: `MAIL_PASSWORD = os.environ["MAIL_PASSWORD"]`. The file belongs to `deploy`, so use `sudo`.
? In `moorings.env`, add a line: `MAIL_PASSWORD=...`
? `echo 'MAIL_PASSWORD=Fog-Horn-58' | sudo tee -a /etc/moorings/moorings.env`, and `sudo nano /srv/moorings/app/mail.py`
! sudo sed -i 's/^MAIL_PASSWORD = .*/MAIL_PASSWORD = os.environ["MAIL_PASSWORD"]/' /srv/moorings/app/mail.py
! echo 'MAIL_PASSWORD=Fog-Horn-58' | sudo tee -a /etc/moorings/moorings.env
~ if has(/srv/moorings/app/mail.py, /Fog-Horn/): The password is still in the code, perhaps in a comment.
~ if has(/etc/moorings/moorings.env, /^MAIL_PASSWORD=/m): The settings have it. Now change the line in `mail.py`.
~ if has(/srv/moorings/app/mail.py, /os\.environ/): The code asks the environment. Now add the value to `/etc/moorings/moorings.env`.
# A new lock
## rotate > When a secret has leaked
Now the more important part. You do not know who has read the page. So the old password must stop working. The database is the door, so begin there.
? Only a superuser may change this role: `sudo -u postgres psql`
? `\password moorings` asks for a new one and leaves no trace. `ALTER ROLE moorings PASSWORD 'Low-Tide-9047';` works, too. Use letters, digits and `-`.
! sudo -u postgres psql -c "ALTER ROLE moorings PASSWORD 'Low-Tide-9047'"
~ if failedLike(/alter role[^]*permission denied/i): As yourself you may not do this. Use `sudo -u postgres psql`.
~ prog psql
## follow > When a secret has leaked
Load the start page. While old connections are open, it still works. At the next restart everything stops, perhaps at night, and nobody knows why. If you restarted Moorings since then, it fails at once. So finish it now.
? In `DATABASE_URL`, only the part between the second colon and the `@` changes.
? `sudo sed -i 's/Slack-Water-31/Low-Tide-9047/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
? Then load the start page.
! sudo sed -i 's/Slack-Water-31/Low-Tide-9047/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -I https://moorings.harbourline.lab/
~ if sinceTraceLike(rotate, / \/ 50\d/): An error. Read `journalctl -u moorings -n 3`. If it says `password authentication failed`, the two passwords are not the same.
~ if has(/etc/moorings/moorings.env, /Slack-Water-31/): The settings still contain the old password.
~ if !runs(DATABASE_URL ~ Slack-Water-31): The new password is in use. Now load the start page.
~ prog systemctl
## key > When a secret has leaked
With the `SECRET_KEY`, Moorings signs links. Whoever knows it can make links that look real. It does not open a door in another program, so here you only have to change one place.
? `openssl rand -hex 32` makes a new one.
? Put it behind `SECRET_KEY=`, and restart.
? `sudo sed -i "s/^SECRET_KEY=.*/SECRET_KEY=$(openssl rand -hex 32)/" /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
! sudo sed -i "s/^SECRET_KEY=.*/SECRET_KEY=$(openssl rand -hex 32)/" /etc/moorings/moorings.env
! sudo systemctl restart moorings
~ if has(/etc/moorings/moorings.env, /^SECRET_KEY=\$\(/m): The shell did not run the command, because it stood in single quotes. Use double quotes.
~ if !has(/etc/moorings/moorings.env, /b1f0c2a94d7e4c38a6f59b20e7d31c86/) && runs(SECRET_KEY == b1f0c2a94d7e4c38a6f59b20e7d31c86): The file is new, but the program still uses the old key. Restart it.
~ prog systemctl
## copies > When a secret has leaked
Secrets like to have children: a copy before a change, a backup, a note. The old password opens nothing now, so this copy is harmless. But next time you will want to know where to look.
? `sudo grep -rl Slack-Water-31 /etc /srv /var/backups`
? The option `-l` shows only the names of the files.
? It is **/var/backups/moorings/moorings.env.2026-09-01**, and everybody may read it.
~ prog grep
# Test and production
## stage > One code, many places
The test system uses the settings in your home folder. Compare them with the real ones. Everything looks like a test, except one line. A test that deletes all bookings would delete the real ones.
? `cat ~/staging.env`. To which database does it go?
? The name of the database is the last part of `DATABASE_URL`.
? `sed -i 's#/harbour$#/harbour_test#' ~/staging.env`
! sed -i 's#/harbour$#/harbour_test#' ~/staging.env
~ if has(/home/learner/staging.env, /harbour_test/): Only the end of the line changes: `.../harbour_test`.
~ prog sed
## example > Secrets
The last piece. A colleague who starts a new system needs to know which settings there are. He does not need yours.
? Keep the names and the `=`, throw away everything behind it.
? `sudo sed 's/=.*/=/' /etc/moorings/moorings.env > ~/moorings.env.example`, then read the result.
! sudo sed 's/=.*/=/' /etc/moorings/moorings.env > ~/moorings.env.example
~ if has(/home/learner/moorings.env.example, /hold-fast|Slack-Water|Fog-Horn|moorings:[^@\s]{6,}@|[0-9a-f]{32}/): There is still a secret in this file. Look at each line.
~ if exists(/home/learner/moorings.env.example): Some names are missing. The file needs all settings.
~ prog sed
