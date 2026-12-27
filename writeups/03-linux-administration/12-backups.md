# Backups that really work

A contract has disappeared, and only the backup can help. Bring it back, then build a backup with history, encryption and a copy outside the house.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/12-backups) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Bring something back

### 1. The archive has a folder for every day. Which is the newest one that still has the contract of the east terminal?

Nobody noticed when the file disappeared, so yesterday's backup does not have it either. That is why one copy is not enough. Here you have a folder for every day, and can look back in time.

- A star can stand for the name of any folder: `/srv/archive/daily/*/contracts`.
- `ls /srv/archive/daily/*/contracts/terminal-east.txt` shows every day that has the file.

**Answer:** `2026-11-14`

### 2. Bring it back to `/srv/share/contracts`. It must still belong to paige

Now copy it back. A normal copy made with `sudo` would belong to root, and Paige could not change her own contract. One option of `cp` keeps the owner, the permissions and the time.

```
sudo cp -a /srv/archive/daily/2026-11-14/contracts/terminal-east.txt /srv/share/contracts/
```

## Build a history

### 3. Nine full copies need hardly more space than one. Look at `ls -l` of one `shipments.csv` in the archive: how many names does the file have?

Every folder looks like a full copy. But a file that did not change is stored only once, and has several **names**. These are hard links. `ls -l` shows the number of names between the permissions and the owner.

- `ls -l /srv/archive/daily/2026-11-17/shipments.csv`
- It is the small number directly after the permissions.

**Answer:** `9`

### 4. Make the folder for today, `/srv/archive/daily/2026-11-18`. Link everything that did not change since yesterday

**rsync** can compare with an older folder while it copies. What is the same becomes a link, and what is new is copied. The option is `--link-dest`, and it needs the folder of yesterday. Mind the slash at the end of `/srv/share/`.

```
sudo rsync -a --link-dest=/srv/archive/daily/2026-11-17 /srv/share/ /srv/archive/daily/2026-11-18
```

### 5. Keep only the newest 7 folders, and delete the older ones

Old folders can go. The data stays as long as one name is left. The names of the folders are dates, so `ls` already sorts them. `head -n -7` means: everything except the last 7 lines. Always look at such a list before you delete.

```
ls -d /srv/archive/daily/* | head -n -7 | sudo xargs rm -r
```

## Let the computer do it

### 6. Finish the script `/usr/local/sbin/backup.sh`, make it executable, and run it once as root

A backup that somebody has to remember will be forgotten. Ops began a script, but the most important line is missing. The variables `$today` and `$last` are ready to use. It must do the same as your command before.

```
sudo sed -i '/^# TODO/a rsync -a --link-dest="$last" /srv/share/ "/srv/archive/daily/$today"' /usr/local/sbin/backup.sh
sudo chmod 755 /usr/local/sbin/backup.sh
sudo /usr/local/sbin/backup.sh
```

### 7. Let it run every night at 01:15, as root

The night is a good time: nobody changes files, and the server has nothing to do. You know cron from the lab about schedules. The table of root starts programs with root rights.

```
(sudo crontab -l 2>/dev/null; echo "15 1 * * * /usr/local/sbin/backup.sh") | sudo crontab -
```

## One copy for outside

### 8. For the copy outside: pack `/srv/share` into one file, `/srv/archive/share-2026-11-18.tar.gz`

For a journey, one file is easier than thousands. `tar` packs a folder. The option `-C /srv` means "go to /srv first", so the names inside begin with `share`, and not with the whole path. As root, tar can read everything.

```
sudo tar -czf /srv/archive/share-2026-11-18.tar.gz -C /srv share
```

### 9. Look into the archive, without unpacking it

Always look into an archive. Is everything there? Do the names begin where you expect them? You do not have to unpack it for that.

```
tar -tzf /srv/archive/share-2026-11-18.tar.gz
```

### 10. Write its SHA-256 fingerprint into `/srv/archive/SHA256SUMS`, and check it

A copy can break on the way, or slowly on an old disk. A fingerprint shows it. You save it now, and can check it at any time later.

```
sha256sum /srv/archive/share-2026-11-18.tar.gz | sudo tee /srv/archive/SHA256SUMS
sha256sum -c /srv/archive/SHA256SUMS
```

### 11. Unpack it into `/tmp/restore`, and compare the result with `/srv/share`

Now the most important step, the one that most people skip. Unpack everything into an empty folder, and let `diff -r` compare each file with the original. If diff says nothing, everything is the same.

```
mkdir -p /tmp/restore
sudo tar -xzf /srv/archive/share-2026-11-18.tar.gz -C /tmp/restore
sudo diff -r /srv/share /tmp/restore/share
```

### 12. Encrypt the archive with a passphrase, into your home folder

This file contains all contracts and customers. If somebody steals it on the way, it must be useless. `gpg -c` encrypts with a passphrase. The option `-o` says where the result goes.

```
gpg -o ~/share-2026-11-18.tar.gz.gpg -c /srv/archive/share-2026-11-18.tar.gz
```

### 13. Send the encrypted file to the server `vault`, into `/backup/files01`

The server `vault` stands in another building. If this one burns down, the copy there survives. You know `scp` from the lab about SSH.

```
scp ~/share-2026-11-18.tar.gz.gpg vault:/backup/files01/
```

### 14. Prove that you can still open it: decrypt it into `/tmp/test.tar.gz`. It must be the same as the original

An encrypted backup that nobody can open is lost data. So try it now, while you still remember the passphrase. Then write it on paper, and put it into a safe.

```
gpg -o /tmp/test.tar.gz -d ~/share-2026-11-18.tar.gz.gpg
```
