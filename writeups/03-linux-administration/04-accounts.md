# People and privileges

A new colleague starts, another one has left, and somebody has far too many rights. Put it in order.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/04-accounts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Somebody starts

### 1. Create an account for Mary: name `mary`, with a home folder and `/bin/bash`

An account needs a name, a home folder and a login shell. `useradd` makes only what you ask for: without `-m`, there is no home folder. `adduser` asks for everything instead. Both need `sudo`.

```
sudo useradd -m -s /bin/bash -c "Mary Lindqvist" mary
```

### 2. Set a first password for her, and make sure that she must change it when she logs in

You choose the first password, so you know it. That is why she should replace it at once. `chage` controls the age of a password, and an age of "day 0" means: too old, change it now.

```
sudo passwd mary
sudo chage -d 0 mary
```

### 3. Put `paige` into the group `berth`. She must stay in `analysts`

Groups decide which files a person can open. `usermod -G` **replaces** the whole list. `-aG` adds to it. Forgetting the `a` has locked many administrators out of their own server.

```
sudo usermod -aG berth paige
```

### 4. Mary joins the group `analysts`

The same again, for the new colleague. The analysts share `/srv/share`, so she needs this group for her work.

```
sudo usermod -aG analysts mary
```

## Clean up

### 5. Only `root` should have the user number 0. Which other account has it?

Linux does not look at the name. **Number 0 is root**, whatever it is called. A second account with this number has all rights, and hardly anyone notices it. The number is the third field in `/etc/passwd`.

- Look through `/etc/passwd`, at the third field of every line.
- `awk -F: '$3 == 0' /etc/passwd` prints only the lines where the number is 0.

**Answer:** `svc-old`

### 6. Martin has left. Lock his password, and let the account end yesterday, 2026-11-17

A locked password stops logins with a password. But an SSH key does not need one. So you also give the account an end date. After that day, nobody gets in at all.

```
sudo usermod -L -e 2026-11-17 martin
```

### 7. Everything he owns under `/srv/share` now belongs to `paige`

His files still have his name on them. Somebody else has to take over. `find` can search for the owner, and `-exec` runs a command on everything it finds. `{}` stands for the names.

```
sudo find /srv/share -user martin -exec chown paige {} +
```

### 8. Delete the account `tempuser`, together with its home folder

This trainee left long ago, and nothing of theirs is needed. An old account that nobody watches is a gift for attackers. `userdel` removes the account, and with one option also the home folder.

```
sudo userdel -r tempuser
```

### 9. Create a system account `svc-tide` for a service. Nobody may log in with it

Services get an account of their own. If somebody breaks into the service, they get only its few rights. Such an account has a low number, no home folder, and a shell that refuses every login.

```
sudo useradd -r -s /usr/sbin/nologin svc-tide
```

## Who may do what

### 10. One account may do everything with `sudo`, without a password. Which one?

Rules for `sudo` are often spread over several small files. Each line says who may do what. `NOPASSWD: ALL` is the most dangerous one: whoever gets into that account is root at once.

- The files are readable only for root: `sudo ls /etc/sudoers.d`.
- Search all of them for the dangerous word: `sudo grep -r NOPASSWD /etc/sudoers.d`.

**Answer:** `deploy`

### 11. Mary may restart the web server, and nothing else: exactly `/usr/bin/systemctl restart nginx`

Give exactly what the job needs, and nothing more. This is called **least privilege**. A rule names the person, where it counts, as whom, and the full command. `visudo` checks it before saving.

```
echo 'mary ALL=(root) /usr/bin/systemctl restart nginx' | sudo tee /etc/sudoers.d/mary
sudo visudo -c
```

### 12. Take the unlimited rights away from the account that you found

Old rules stay for years, because nobody dares to touch them. The release from 2024 is long done. You can delete the file, or limit the rule to what the account really needs.

```
sudo rm /etc/sudoers.d/deploy
```

### 13. One file in `/etc/sudoers.d` is ignored, because of its name. Which one?

A strange detail that has cost people hours: `sudo` ignores files with a dot in their name. So backup copies do no harm, but a file called `mary.conf` does nothing either. `visudo -c` lists the files it really reads.

- Compare what is in the folder with what `sudo` reads.
- `sudo ls /etc/sudoers.d` shows all files. `sudo visudo -c` shows only those that count.

**Answer:** `ops.bak`

## Share files

### 14. Make a folder `/srv/berths` for the group `berth`. New files in it should belong to the group, and other people see nothing

In a shared folder, new files should belong to the whole group. That is what the **setgid** bit does: a 2 in front of the normal numbers. 770 lets owner and group do everything, and all others nothing.

```
sudo mkdir /srv/berths
sudo chgrp berth /srv/berths
sudo chmod 2770 /srv/berths
```

### 15. The account `auditor` may read `/srv/share/rates-2026.csv`. Change nothing for anybody else

The auditor needs to read one file, for one week. If you put them into the group, they see everything. An **ACL** adds one person to one file, and the normal rights stay as they are.

```
sudo setfacl -m u:auditor:r /srv/share/rates-2026.csv
```
