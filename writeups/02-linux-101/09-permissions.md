# Users and permissions

Decide who may read, change and run. Fix five real mistakes, and use root without fear.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/09-permissions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who are you?

### 1. Which group, shared with paige and martin, are you in?

Every user belongs to one or more **groups**, so that a team can share files. `id` shows yours. `/etc/group` lists each group with its members.

- Type `id` and read the last part, after "groups=".
- You are in four groups. Now look up their members: `cat /etc/group`.

**Answer:** `analysts`

## Read and set permissions

### 2. In the Permission Calculator, set: owner reads and writes, group reads, others nothing

There are three kinds of people: the **owner**, the **group** and everyone else. Each may read, write or execute. As a number, read is 4, write is 2 and execute is 1, and you add them up.

- The numbers are 4+2 = 6, then 4, then 0.
- You can also type **640** into the box "In numbers".

### 3. Make `report.sh` executable for you, and run it

A script is just text until you allow it to run. `chmod +x file` adds that permission. `./` in front means "the one in this folder".

```
chmod +x report.sh
./report.sh
```

### 4. `keys/id_backup` is a private key that everyone can read. Make it yours alone

A **private key** opens servers, like a house key. If others can read it, they can copy it, and `ssh` refuses to use it. Only the owner should be able to read and write it.

```
chmod 600 keys/id_backup
```

## Fix real mistakes

### 5. Find the file under `/srv` that anyone can change

A file that everyone can change is a gift to an attacker. `find` can search for permissions: `-perm -o+w` means "others may write".

- `find` can search by permission. The word for others is `o`, and writing is `w`.
- `-perm -o+w` finds everything that others may change. Add `-type f` for files only.

**Answer:** `payments.csv`

### 6. Take away write access for others on that file

`chmod` also understands letters: `u` for the owner, `g` for the group and `o` for others, with `+` or `-`. You may only change your own files, unless you use `sudo`.

```
sudo chmod o-w /srv/share/payments.csv
```

### 7. The web server cannot write to `/srv/www/intranet/upload`. Give the folder to user and group `www-data`

Often the answer is not more permissions but the right owner. `chown user:group file` changes both, and only root may do it.

```
sudo chown www-data:www-data /srv/www/intranet/upload
```

## With great power

### 8. Try to read `/etc/shadow` as yourself, then with `sudo`

`/etc/shadow` holds everybody's password hashes, so normal users may not read it. `sudo` runs one command as root, and writes it in the log.

```
cat /etc/shadow
sudo cat /etc/shadow
```

### 9. How many setuid programs does this computer have?

Some programs run with their owner's rights, whoever starts them. `passwd` needs that to change the shadow file. The bit is called **setuid**, and its number is 4000.

- Search the whole computer for files with that special bit.
- `find / -type f -perm -4000`, and hide the errors with `2>/dev/null`.

**Answer:** `3`

### 10. Set your umask so that new files are private, then create `diary.txt`

New files get default permissions. `umask` says which ones to leave out. With 022, others may still read. Which number leaves nothing for the group and others?

```
umask 077
touch diary.txt
```

### 11. Become root, look at who you are, then go back to being yourself

**Root** may do anything, and nothing asks if you are sure. `sudo -i` opens a root shell, and the prompt changes from `$` to `#`. Leave it as soon as you are done.

```
sudo -i
whoami
exit
```
