# Two backups
## what > Save or build again?
Before you copy 400 GB, think. Three questions: could I make this again, does anybody else have it, and may I still have it at all?
? Open the **Case Desk**.
? Programs and practice machines come back from lists. A cache is nothing but copies.
? Save: notes, the password store, the settings. Build again: programs and targets. Leave out: the cache, and the data that you had to delete.
~ if deck.what == no: Some cards need another look. The reason stands on each of them.
## init > restic
A **repository** is the place where restic keeps its data, encrypted. The password shall not stand in any file, so restic asks your password store for it.
? First tell restic how to get the password: `export RESTIC_PASSWORD_COMMAND="pass show backup/restic"`.
? The option `-r` names the place, and `init` makes it.
? `export RESTIC_PASSWORD_COMMAND="pass show backup/restic"`, then `restic -r /mnt/usb/kestrel init`
! export RESTIC_PASSWORD_COMMAND="pass show backup/restic"
! restic -r /mnt/usb/kestrel init
~ if resticrepo(/mnt/usb/kestrel) && !resticsnaps(/mnt/usb/kestrel, Anchor-Slate-83-Moss, >=, 0): The repository is there, but with another password. Delete the folder `/mnt/usb/kestrel`, set `RESTIC_PASSWORD_COMMAND`, and make it again.
~ cmd /export RESTIC_PASSWORD=/: Now the password stands in your history. `RESTIC_PASSWORD_COMMAND` with `pass show` is better.
## save > restic
The home folder has everything that is yours, also the hidden folders with settings and keys. The cache stays out, because it is big, useless, and full of copies.
? `restic -r REPO backup FOLDER`. The option `--exclude` leaves something out.
? `restic -r /mnt/usb/kestrel backup ~ --exclude ~/.cache`
! restic -r /mnt/usb/kestrel backup ~ --exclude ~/.cache
~ if resticLike(/mnt/usb/kestrel, Anchor-Slate-83-Moss, /\.cache/): The cache is in the newest snapshot. Do it again with `--exclude ~/.cache`.
~ if resticsnaps(/mnt/usb/kestrel, Anchor-Slate-83-Moss, >=, 1): There is a snapshot, but a part is missing. Save the whole home folder: `~`.
## far > The rule 3-2-1
Two copies in one room are one copy, if the room burns. The third one goes to the server, over ssh. It is encrypted before it leaves your computer, so the people there cannot read it.
? The place is written as `sftp:learner@vault01:/srv/backup/kestrel`. The rest is as before: `init`, then `backup`.
? Say yes to the fingerprint. The password of the server is shellschool.
? `restic -r sftp:learner@vault01:/srv/backup/kestrel init`, then the same with `backup ~ --exclude ~/.cache`
! restic -r sftp:learner@vault01:/srv/backup/kestrel init
! restic -r sftp:learner@vault01:/srv/backup/kestrel backup ~ --exclude ~/.cache
~ if resticrepo(vault01:/srv/backup/kestrel): The repository on the server exists. Now save your home folder into it.
~ if exists(/home/learner/sftp:learner@vault01:): You have made a folder with a strange name here. The place begins with `sftp:` directly after `-r`.
# Old backups
## rot > Is it still good?
This disk has been in a drawer for half a year. The fast check looks if all parts are there. It does not look into them.
? First `restic -r /mnt/usb/old check`. The password is another one: `--password-command 'pass show backup/old'`.
? Then the same with `--read-data`. Count the lines "Pack ID does not match".
? `restic -r /mnt/usb/old --password-command 'pass show backup/old' check --read-data`: **1** pack is damaged.
! restic -r /mnt/usb/old --password-command 'pass show backup/old' check
! restic -r /mnt/usb/old --password-command 'pass show backup/old' check --read-data
~ ans 0: That is the fast check. Add `--read-data`, so that every byte is read.
~ ans 2: Two packs were read. How many of them do not match?
~ cmd /mnt\/usb\/old (?!.*password)/: "Wrong password"? This repository has another one: `--password-command 'pass show backup/old'`.
## find > restic
A file is gone, and nobody knows since when. The snapshots know.
? `restic find NAME` looks through all of them.
? The repository is `/mnt/usb/team`, with `--password-command 'pass show backup/team'`. The newest match stands at the end.
? The last snapshot with this file is from **2026-11-07**.
! restic -r /mnt/usb/team --password-command 'pass show backup/team' find scope-harbour-museum.txt
~ ans 2026-10-25: That is the first one. On which day was it there for the last time?
~ ans 2026-11-08: On that day it was already gone. When was the last snapshot that has it?
## thin > restic
Nobody needs every day of the last month. A rule keeps many recent ones and few old ones, and restic does the calculation.
? The command is `forget`, with `--keep-daily` and `--keep-weekly`.
? `forget` alone only takes them off the list. `--prune` also frees the space.
? `restic -r /mnt/usb/team --password-command 'pass show backup/team' forget --keep-daily 7 --keep-weekly 4 --prune`
! restic -r /mnt/usb/team --password-command 'pass show backup/team' forget --keep-daily 7 --keep-weekly 4 --prune
~ if resticsnaps(/mnt/usb/team, Copper-Tide-19-Quill, <=, 7): Now fewer are left than the rule says. Did you leave out `--keep-weekly 4`? Use the reset button of the lab.
~ cmd /forget (?!.*--prune)/: The list is shorter, but the disk is as full as before. `restic ... prune`, or `--prune` directly.
## test > Is it still good?
The moment of truth. Restore into another folder, never over your real files, and compare.
? `restic -r REPO restore latest --target /tmp/test`
? The whole path is made again below the target, so your folder is `/tmp/test/home/learner/setup`. `diff -r` compares two folders.
? `restic -r /mnt/usb/kestrel restore latest --target /tmp/test`, then `diff -r ~/setup /tmp/test/home/learner/setup`. No output means: the same.
! restic -r /mnt/usb/kestrel restore latest --target /tmp/test
! diff -r ~/setup /tmp/test/home/learner/setup
~ if exists(/tmp/test/home/learner/setup/bootstrap.sh): It is restored. Now compare: `diff -r ~/setup /tmp/test/home/learner/setup`.
~ cmd /--target \/( |$)/: That writes over your real files. For a test, always restore into another folder.
# The empty computer
## first > A script that builds your computer
`fresh01` has a system and nothing else. In `~/setup` lie the lists and a script. Look at it before you run it.
? `scp -r` copies a folder. The password on `fresh01` is shellschool, also for sudo.
? `ssh -t HOST COMMAND` runs one command there. `-t` gives sudo a terminal to ask for the password.
? `scp -r ~/setup learner@fresh01:`, then `ssh -t learner@fresh01 bash setup/bootstrap.sh`
! scp -r ~/setup learner@fresh01:
! ssh -t learner@fresh01 bash setup/bootstrap.sh
~ cmd /^bash .*bootstrap\.sh|^\.\/.*bootstrap\.sh|^setup\/bootstrap/: If the prompt says kestrel, you have started it on your own computer. It belongs onto `fresh01`.
~ cmd /^scp (?!.*-\w*r)/: `setup` is a folder. `scp` needs `-r` for that.
~ if hostLike(fresh01, /home/learner/setup/bootstrap.sh, /bootstrap/): The folder is there. Now run the script on `fresh01`: `ssh -t learner@fresh01 bash setup/bootstrap.sh`.
## twice > It must be able to run twice
In real life, the network breaks after half of the script, and you start it again. Try what happens then.
? The same line as before: `ssh -t learner@fresh01 bash setup/bootstrap.sh`.
? The packages are fine with it. Read the last line.
? "failed to create symbolic link: File exists". It was **ln**.
! ssh -t learner@fresh01 bash setup/bootstrap.sh
~ ans pipx: pipx says that it is installed already, and goes on. Look at the very last line.
~ ans apt-get: apt only says that everything is there. Look at the very last line.
## idem > It must be able to run twice
Two lines need care. `ln` must replace the old link. And `echo ... >>` would add the same line to `.bashrc` every time, without any error, which is even worse.
? `ln -sf` replaces what is there.
? Before the `echo`, ask if the line exists: `grep -q 'go/bin' ~/.bashrc || echo '...' >> ~/.bashrc`.
? Edit `~/setup/bootstrap.sh` with `nano`, copy the folder again with `scp -r`, and run it on `fresh01`.
! sed -i "s/^ln -s /ln -sf /; s/^echo 'export PATH/grep -q 'go\/bin' ~\/.bashrc || &/" ~/setup/bootstrap.sh
! scp -r ~/setup learner@fresh01:
! ssh -t learner@fresh01 bash setup/bootstrap.sh
~ if has(/home/learner/setup/bootstrap.sh, /ln -\w*f/) && !has(/home/learner/setup/bootstrap.sh, /grep -\w*q/): The link is right now. What happens to `.bashrc` when the script runs ten times? Ask with `grep -q` first.
~ if has(/home/learner/setup/bootstrap.sh, /ln -\w*f/) && has(/home/learner/setup/bootstrap.sh, /grep -\w*q/) && !hostLike(fresh01, /home/learner/setup/bootstrap.sh, /grep -\w*q/): The script on kestrel is repaired. `fresh01` still has the old one: `scp -r ~/setup learner@fresh01:`.
~ if hostLike(fresh01, /home/learner/.bashrc, /go\/bin[\s\S]*go\/bin/): In `.bashrc` on `fresh01`, the line stands twice. Remove one of them there: `ssh learner@fresh01`, then `nano .bashrc`.
## proof > Is it still good?
In half a year, somebody asks when this was tested for the last time. And in an emergency, you know what to do, step by step, without thinking.
? The file is `~/setup/RESTORE.md`. It needs the date, what you have tested, and the time that it took.
? `echo "2026-11-18: ..., 12 minutes" > ~/setup/RESTORE.md`
? `echo "2026-11-18: restored setup from /mnt/usb/kestrel, built fresh01 with bootstrap.sh, both fine, 12 minutes" > ~/setup/RESTORE.md`
! echo "2026-11-18: restored setup from /mnt/usb/kestrel, built fresh01 with bootstrap.sh, both fine, 12 minutes" > ~/setup/RESTORE.md
~ if exists(/home/learner/setup/RESTORE.md): It needs the date 2026-11-18, and how long it took, for example "12 minutes".
