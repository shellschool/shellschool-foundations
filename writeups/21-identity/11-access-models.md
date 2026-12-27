# Who decides who may?

Four schools of access control on one server. The owner decides, the system decides, the job decides, or the facts of the moment decide. Give one person one file, find the salaries that everybody can read, and meet a guard that does not listen even to root.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/11-access-models) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The owner decides

### 1. Give Paige the right to read `/srv/share/rota.txt`. Nobody else may get it, and Martin stays the owner

Martin owns the file, so he decides. The three places for owner, group and others are not enough for his wish. If you open it for others, everybody can read it. An extra entry for one person is the right tool.

```
sudo setfacl -m u:paige:r /srv/share/rota.txt
```

### 2. Which file in `/srv/share/finance` can everybody on this server read, although it should be secret?

Martin wanted to send the list to the boss, and made it readable "for a moment", three days ago. Nobody had to break in. This is the weak point of a system in which the owner decides alone.

- `ls -l` shows the permissions. The last three letters are for all others.
- `find /srv/share/finance -type f -perm -004`

**Answer:** `salaries-2026.csv`

### 3. Close it: only Martin may read it

Close it. And then tell the people whose names are in it. Three days are a long time, and you cannot take back what somebody has read.

```
sudo chmod 600 /srv/share/finance/salaries-2026.csv
```

## The system decides

### 4. Now the web server. It runs under the eyes of SELinux. In which **type** does the process `nginx` run?

Besides its user, the web server has a type. It is like a uniform that says what this program is there for. The rules of SELinux speak about types, and not about users.

- `ps` shows labels with `-Z`.
- `ps -eZ | grep nginx`. The type is the third part, between the colons.

**Answer:** `httpd_t`

### 5. Do what Martin did: move `~/prices.html` to `/srv/www/` with `mv`, and open `http://web01.harbourline.lab/prices.html`

Martin was right: `ls -l` shows that everybody may read the file. And still the server says 403. There must be a second guard, and he says no.

```
sudo mv prices.html /srv/www/
curl -i http://web01.harbourline.lab/prices.html
```

### 6. `ls -l` says that everybody may read it. SELinux sees more. Which type does the label of the file have?

The file has brought something from home: its label. It says "I am a private file of a user", and a web server has no business with such files. Compare it with `index.html` in the same folder.

- `ls` shows labels with `-Z`.
- `ls -Z /srv/www/`. The audit log tells the same story: `sudo ausearch -m avc`.

**Answer:** `user_home_t`

### 7. Give the file the label that belongs to this folder, and open the page again. SELinux must stay on

On the web you find the advice to switch SELinux off. That is as if you took the lock out of the front door, because one key does not fit. One command puts the right label on the file.

```
sudo restorecon -v /srv/www/prices.html
curl -i http://web01.harbourline.lab/prices.html
```

## The job decides

### 8. Now rights by job. Make a group `planning`, and a folder `/srv/share/planning` that only this group can open

You do not begin with people, you begin with the work. Planning needs a place of its own. Who does the planning is another question, and it will change more often than the folder.

```
sudo groupadd planning
sudo mkdir /srv/share/planning
sudo chown root:planning /srv/share/planning
sudo chmod 2770 /srv/share/planning
```

### 9. Paige and Martin do the planning. Put both into the group

Two people get the role, and with it everything that belongs to it. If planning gets a second folder next month, you change nothing at Paige and Martin.

```
sudo usermod -aG planning paige
sudo usermod -aG planning martin
```

### 10. Tyler moves from the yard to the customs office. Give him the new role, and take the old one away

The new boss will ask for the new rights on the first day. Nobody will ever ask you to take the old ones away. You have to think of it yourself.

```
sudo usermod -aG customs tyler
sudo gpasswd -d tyler yard
```

### 11. Prove it: read `/srv/share/customs/codes.txt` as Tyler, and try `/srv/share/yard/crane-plan.txt` as him, too

A change of rights is finished when you have tested both halves: what must work, and what must not work any more. With `sudo -u` you look through the eyes of Tyler.

```
sudo -u tyler cat /srv/share/customs/codes.txt
sudo -u tyler cat /srv/share/yard/crane-plan.txt
```

## All four

### 12. Open **Five rules**, and say to which school each of them belongs

Five rules from the real world. For each of them, ask who has the last word: a person, a stamp, a job, or a list of facts. And one of them is no rule at all.

- `DAC`, `MAC`, `RBAC`, `ABAC`, and for the secret address: `No control at all`.
