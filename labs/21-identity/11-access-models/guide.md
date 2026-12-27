# The owner decides
## acl > The owner decides
Martin owns the file, so he decides. The three places for owner, group and others are not enough for his wish. If you open it for others, everybody can read it. An extra entry for one person is the right tool.
? The command is `setfacl`, with `-m` for modify.
? `u:paige:r` means: the user paige may read.
? `sudo setfacl -m u:paige:r /srv/share/rota.txt`. Check it with `getfacl /srv/share/rota.txt`.
! sudo setfacl -m u:paige:r /srv/share/rota.txt
~ if mayread(lily, /srv/share/rota.txt): Now everybody can read it. Set it back with `sudo chmod 640 /srv/share/rota.txt`, and give Paige an entry of her own.
~ if !owner(/srv/share/rota.txt, martin): The file has another owner now. Give it back: `sudo chown martin:martin /srv/share/rota.txt`.
~ cmd /^setfacl/: Only the owner and root may do this. Put `sudo` in front.
## open > The owner decides
Martin wanted to send the list to the boss, and made it readable "for a moment", three days ago. Nobody had to break in. This is the weak point of a system in which the owner decides alone.
? `ls -l` shows the permissions. The last three letters are for all others.
? `find /srv/share/finance -type f -perm -004`
? It is **salaries-2026.csv**.
~ ans budget.txt: This one is closed: `-rw-------`. Look at the last three letters of the other one.
## shut > The owner decides
Close it. And then tell the people whose names are in it. Three days are a long time, and you cannot take back what somebody has read.
? The right for others must go, and the one for the group as well.
? `sudo chmod 600` and the path.
? `sudo chmod 600 /srv/share/finance/salaries-2026.csv`
! sudo chmod 600 /srv/share/finance/salaries-2026.csv
~ cmd /^chmod/: The file belongs to Martin. You need `sudo`.
~ if !mayread(martin, /srv/share/finance/salaries-2026.csv): Martin must still be able to read it.
# The system decides
## domain > The system decides
Besides its user, the web server has a type. It is like a uniform that says what this program is there for. The rules of SELinux speak about types, and not about users.
? `ps` shows labels with `-Z`.
? `ps -eZ | grep nginx`. The type is the third part, between the colons.
? It is **httpd_t**.
~ ans system_u: This is the first part, the user of SELinux. The type is the third one.
~ ans unconfined_t: This is your own shell. Look at the line of nginx.
~ ans www-data: This is the Linux user. The type stands in the label: `ps -eZ`.
## move > Forbidden, although everybody may read
Martin was right: `ls -l` shows that everybody may read the file. And still the server says 403. There must be a second guard, and he says no.
? `sudo mv prices.html /srv/www/`
? Then open the page in Tidebrowser, or with `curl -i http://web01.harbourline.lab/prices.html`.
? If you have copied it with `cp`, it works at once. Then move it once more from your home folder, to see the difference.
! sudo mv prices.html /srv/www/
! curl -i http://web01.harbourline.lab/prices.html
~ if exists(/srv/www/prices.html) && label(/srv/www/prices.html, httpd_sys_content_t): This was a copy, and it has the right label. For the mistake of Martin: `cp /srv/www/prices.html ~/`, then `sudo mv ~/prices.html /srv/www/`.
~ if exists(/srv/www/prices.html): The file is in its place. Now open the page.
## why > Forbidden, although everybody may read
The file has brought something from home: its label. It says "I am a private file of a user", and a web server has no business with such files. Compare it with `index.html` in the same folder.
? `ls` shows labels with `-Z`.
? `ls -Z /srv/www/`. The audit log tells the same story: `sudo ausearch -m avc`.
? The type is **user_home_t**.
~ ans httpd_sys_content_t: This is the label of `index.html`, and the one that the file should have. Look at the line of `prices.html`.
~ ans httpd_t: This is the type of the program. What is the type of the file?
## repair > Forbidden, although everybody may read
On the web you find the advice to switch SELinux off. That is as if you took the lock out of the front door, because one key does not fit. One command puts the right label on the file.
? Which label belongs here? `matchpathcon /srv/www/prices.html`
? `restorecon` sets it.
? `sudo restorecon -v /srv/www/prices.html`, then open the page again.
! sudo restorecon -v /srv/www/prices.html
! curl -i http://web01.harbourline.lab/prices.html
~ if !enforcing(): SELinux only writes things down at the moment. Switch it on again with `sudo setenforce 1`, and repair the label.
~ if label(/srv/www/prices.html, httpd_sys_content_t): The label is right. Now open the page once more.
~ cmd /^(restorecon|chcon)/: This needs root: `sudo`.
# The job decides
## role > The job decides
You do not begin with people, you begin with the work. Planning needs a place of its own. Who does the planning is another question, and it will change more often than the folder.
? First the group, then the folder, then owner and mode.
? `sudo groupadd planning`, `sudo mkdir /srv/share/planning`, `sudo chown root:planning /srv/share/planning`
? `sudo chmod 2770 /srv/share/planning`
! sudo groupadd planning
! sudo mkdir /srv/share/planning
! sudo chown root:planning /srv/share/planning
! sudo chmod 2770 /srv/share/planning
~ if isdir(/srv/share/planning) && !owner(/srv/share/planning, root:planning): The folder is there. Now the group: `sudo chown root:planning /srv/share/planning`.
~ if owner(/srv/share/planning, root:planning): Owner and group are right. The mode must be 2770.
## join > The job decides
Two people get the role, and with it everything that belongs to it. If planning gets a second folder next month, you change nothing at Paige and Martin.
? `usermod` with `-aG`. The `a` is important.
? `sudo usermod -aG planning paige`
? The same for `martin`. `getent group planning` shows both.
! sudo usermod -aG planning paige
! sudo usermod -aG planning martin
~ cmd /usermod -G/: Without `-a`, the person loses all other groups. Write `-aG`.
~ if member(paige, planning): Paige is in. Now Martin.
## mover > The job decides
The new boss will ask for the new rights on the first day. Nobody will ever ask you to take the old ones away. You have to think of it yourself.
? Two steps: one group more, one group less.
? `sudo usermod -aG customs tyler`
? `sudo gpasswd -d tyler yard`
! sudo usermod -aG customs tyler
! sudo gpasswd -d tyler yard
~ if member(tyler, customs) && member(tyler, yard): He has the new role, and still the old one. `sudo gpasswd -d tyler yard`
~ if notmember(tyler, yard): The old role is gone. He still needs the new one.
## proof > The job decides
A change of rights is finished when you have tested both halves: what must work, and what must not work any more. With `sudo -u` you look through the eyes of Tyler.
? `sudo -u tyler cat /srv/share/customs/codes.txt` must show the codes.
? `sudo -u tyler cat /srv/share/yard/crane-plan.txt` must be refused.
? Two commands, two different answers. That is the proof.
! sudo -u tyler cat /srv/share/customs/codes.txt
! sudo -u tyler cat /srv/share/yard/crane-plan.txt
~ cmd /sudo -u tyler .*codes/: This works, as it should. Now the other half: the folder of the yard.
~ cmd /^sudo cat/: This reads as root, and root may read everything. Use `sudo -u tyler`.
# All four
## five > Facts decide
Five rules from the real world. For each of them, ask who has the last word: a person, a stamp, a job, or a list of facts. And one of them is no rule at all.
? Folder of Paige: she decides herself. Stamp: nobody can change it.
? Cashier: the rights come with the work. Door: it looks at four different facts.
? `DAC`, `MAC`, `RBAC`, `ABAC`, and for the secret address: `No control at all`.
~ if case.link == open: The secret address: does the server check anything when somebody opens it?
~ if case.night == open: The door: department, time, alarm, training. Which school works with many facts?
