# Backups and rebuilding

Make encrypted backups in two places, find one that has rotted in silence, prove that you can restore, and turn an empty computer into yours with a script.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/14-rebuild) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two backups

### 1. **Case Desk**: what do you save, and what do you build again?

Before you copy 400 GB, think. Three questions: could I make this again, does anybody else have it, and may I still have it at all?

- Save: notes, the password store, the settings.
- Build again: programs and targets.
- Leave out: the cache, and the data that you had to delete.

### 2. Make an encrypted repository on the USB disk, `/mnt/usb/kestrel`. The password lies in your store as `backup/restic`, and `restic` shall fetch it from there

A **repository** is the place where restic keeps its data, encrypted. The password shall not stand in any file, so restic asks your password store for it.

```
export RESTIC_PASSWORD_COMMAND="pass show backup/restic"
restic -r /mnt/usb/kestrel init
```

### 3. Save your home folder, but without `.cache`

The home folder has everything that is yours, also the hidden folders with settings and keys. The cache stays out, because it is big, useless, and full of copies.

```
restic -r /mnt/usb/kestrel backup ~ --exclude ~/.cache
```

### 4. A fire burns the laptop and the USB disk. Make a second repository on the server: `sftp:learner@vault01:/srv/backup/kestrel`, and save your home folder there as well

Two copies in one room are one copy, if the room burns. The third one goes to the server, over ssh. It is encrypted before it leaves your computer, so the people there cannot read it.

```
restic -r sftp:learner@vault01:/srv/backup/kestrel init
restic -r sftp:learner@vault01:/srv/backup/kestrel backup ~ --exclude ~/.cache
```

## Old backups

### 5. `/mnt/usb/old` has been lying in a drawer since spring (password: `backup/old`). `restic check` says that it is fine. Read **all data**. How many packs are damaged?

This disk has been in a drawer for half a year. The fast check looks if all parts are there. It does not look into them.

- First `restic -r /mnt/usb/old check`. The password is another one: `--password-command 'pass show backup/old'`.
- Then the same with `--read-data`. Count the lines "Pack ID does not match".

**Answer:** `1`

### 6. `/mnt/usb/team` (password: `backup/team`) has a snapshot for every day. Somebody has deleted `scope-harbour-museum.txt`. What is the date of the last snapshot that still has it?

A file is gone, and nobody knows since when. The snapshots know.

- `restic find NAME` looks through all of them.
- The repository is `/mnt/usb/team`, with `--password-command 'pass show backup/team'`. The newest match stands at the end.

**Answer:** `2026-11-07`

### 7. 24 snapshots are too many. Keep 7 daily and 4 weekly ones in `/mnt/usb/team`, and remove the data that nobody needs any more

Nobody needs every day of the last month. A rule keeps many recent ones and few old ones, and restic does the calculation.

```
restic -r /mnt/usb/team --password-command 'pass show backup/team' forget --keep-daily 7 --keep-weekly 4 --prune
```

### 8. A backup that nobody has restored is a hope. Restore the newest snapshot of `/mnt/usb/kestrel` into `/tmp/test`, and compare the folder `setup` in it with your own

The moment of truth. Restore into another folder, never over your real files, and compare.

```
restic -r /mnt/usb/kestrel restore latest --target /tmp/test
diff -r ~/setup /tmp/test/home/learner/setup
```

## The empty computer

### 9. Now the empty computer. Copy `~/setup` to `fresh01`, and run `bootstrap.sh` there

`fresh01` has a system and nothing else. In `~/setup` lie the lists and a script. Look at it before you run it.

```
scp -r ~/setup learner@fresh01:
ssh -t learner@fresh01 bash setup/bootstrap.sh
```

### 10. Run it a **second** time on `fresh01`. It stops with an error. Which command is the reason?

In real life, the network breaks after half of the script, and you start it again. Try what happens then.

- The same line as before: `ssh -t learner@fresh01 bash setup/bootstrap.sh`.
- The packages are fine with it. Read the last line.

**Answer:** `ln`

### 11. Repair the script so that it may run as often as you like: no error, and no line twice in `.bashrc`. Copy it again, and prove it on `fresh01`

Two lines need care. `ln` must replace the old link. And `echo ... >>` would add the same line to `.bashrc` every time, without any error, which is even worse.

```
sed -i "s/^ln -s /ln -sf /; s/^echo 'export PATH/grep -q 'go\/bin' ~\/.bashrc || &/" ~/setup/bootstrap.sh
scp -r ~/setup learner@fresh01:
ssh -t learner@fresh01 bash setup/bootstrap.sh
```

### 12. Write the proof into `~/setup/RESTORE.md`: the date of today, what you have tested, and how long it took

In half a year, somebody asks when this was tested for the last time. And in an emergency, you know what to do, step by step, without thinking.

```
echo "2026-11-18: restored setup from /mnt/usb/kestrel, built fresh01 with bootstrap.sh, both fine, 12 minutes" > ~/setup/RESTORE.md
```
