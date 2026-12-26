# Bring something back
## when > A copy, a mirror and a history
Nobody noticed when the file disappeared, so yesterday's backup does not have it either. That is why one copy is not enough. Here you have a folder for every day, and can look back in time.
? A star can stand for the name of any folder: `/srv/archive/daily/*/contracts`.
? `ls /srv/archive/daily/*/contracts/terminal-east.txt` shows every day that has the file.
? The last one in the list is **2026-11-14**.
~ ans 2026-11-15: Somebody deleted it before that backup ran. Go one day back.
~ ans 2026-11-17: Yesterday's backup does not have it any more. Go back in time.
## back > A copy, a mirror and a history
Now copy it back. A normal copy made with `sudo` would belong to root, and Priya could not change her own contract. One option of `cp` keeps the owner, the permissions and the time.
? The option is `-a`, for "archive".
? From the folder of the 14th to `/srv/share/contracts/`. You need root rights to keep the owner.
? `sudo cp -a /srv/archive/daily/2026-11-14/contracts/terminal-east.txt /srv/share/contracts/`
! sudo cp -a /srv/archive/daily/2026-11-14/contracts/terminal-east.txt /srv/share/contracts/
~ if exists(/srv/share/contracts/terminal-east.txt) && !owner(/srv/share/contracts/terminal-east.txt, priya): The file is back, but it does not belong to priya. Use `sudo cp -a`, or repair it with `sudo chown priya:analysts`.
# Build a history
## links > Many versions, little space
Every folder looks like a full copy. But a file that did not change is stored only once, and has several **names**. These are hard links. `ls -l` shows the number of names between the permissions and the owner.
? `ls -l /srv/archive/daily/2026-11-17/shipments.csv`
? It is the small number directly after the permissions.
? There are **9** names, one for each day.
~ ans 1: Look at a file inside `/srv/archive/daily`, not in `/srv/share`.
## snap > Many versions, little space
**rsync** can compare with an older folder while it copies. What is the same becomes a link, and what is new is copied. The option is `--link-dest`, and it needs the folder of yesterday. Mind the slash at the end of `/srv/share/`.
? The parts are: `sudo rsync -a`, the option with yesterday's folder, the source, and the new folder.
? `--link-dest=/srv/archive/daily/2026-11-17`, from `/srv/share/`, to `/srv/archive/daily/2026-11-18`.
? `sudo rsync -a --link-dest=/srv/archive/daily/2026-11-17 /srv/share/ /srv/archive/daily/2026-11-18`
! sudo rsync -a --link-dest=/srv/archive/daily/2026-11-17 /srv/share/ /srv/archive/daily/2026-11-18
~ if exists(/srv/archive/daily/2026-11-18/share): The slash after `/srv/share/` was missing, so there is a folder too many. Delete today's folder, and try again with the slash.
~ if exists(/srv/archive/daily/2026-11-18/shipments.csv) && !rsync-linked: A full copy, without links. Delete today's folder with `sudo rm -r`, and use `--link-dest`.
## keep > How long to keep it?
Old folders can go. The data stays as long as one name is left. The names of the folders are dates, so `ls` already sorts them. `head -n -7` means: everything except the last 7 lines. Always look at such a list before you delete.
? First only look: `ls -d /srv/archive/daily/* | head -n -7`.
? The three oldest should be in the list. Now give it to `xargs`, with `rm -r`, as root.
? `ls -d /srv/archive/daily/* | head -n -7 | sudo xargs rm -r`
! ls -d /srv/archive/daily/* | head -n -7 | sudo xargs rm -r
~ if gone(/srv/archive/daily/2026-11-17): You deleted the newest ones! On a real server, this would hurt. Use "Reset", and look at the list first.
~ if gone(/srv/archive/daily/2026-11-12) && exists(/srv/archive/daily/2026-11-17): That was one too many. The 7 newest are the 12th to the 18th. Use "Reset" and try again.
# Let the computer do it
## script > Many versions, little space
A backup that somebody has to remember will be forgotten. Ops began a script, but the most important line is missing. The variables `$today` and `$last` are ready to use. It must do the same as your command before.
? Open it with `sudo nano /usr/local/sbin/backup.sh`, and write the rsync line under the TODO.
? `rsync -a --link-dest="$last" /srv/share/ "/srv/archive/daily/$today"`. Inside the script, you need no `sudo`.
? After saving: `sudo chmod 755 /usr/local/sbin/backup.sh`, then `sudo /usr/local/sbin/backup.sh`. It writes a line into the journal.
! sudo sed -i '/^# TODO/a rsync -a --link-dest="$last" /srv/share/ "/srv/archive/daily/$today"' /usr/local/sbin/backup.sh
! sudo chmod 755 /usr/local/sbin/backup.sh
! sudo /usr/local/sbin/backup.sh
~ if has(/usr/local/sbin/backup.sh, /^\s*rsync .*--link-dest/m) && !perm(/usr/local/sbin/backup.sh, rwxr-xr-x): The line is there. Now make the file executable: `sudo chmod 755 /usr/local/sbin/backup.sh`.
~ if has(/usr/local/sbin/backup.sh, /^\s*rsync .*--link-dest/m) && perm(/usr/local/sbin/backup.sh, rwxr-xr-x): Good. Now run it once as root, to see that it works.
~ if has(/usr/local/sbin/backup.sh, /^\s*rsync (?!.*link-dest)/m): It would copy everything again, every night. Add `--link-dest="$last"`.
## cron > Many versions, little space
The night is a good time: nobody changes files, and the server has nothing to do. You know cron from the lab about schedules. The table of root starts programs with root rights.
? `sudo crontab -e` opens the table of root.
? First the minute, then the hour: `15 1`. Then three stars, then the path of the script.
? `15 1 * * * /usr/local/sbin/backup.sh`
! (sudo crontab -l 2>/dev/null; echo "15 1 * * * /usr/local/sbin/backup.sh") | sudo crontab -
~ if crontab(learner, /backup\.sh/): That is your own table, and you may not read everything. Use `sudo crontab -e`.
~ if crontab(root, /^1 15 .*backup/m): That is 15:01, in the afternoon. The minute comes first.
# One copy for outside
## pack > One file for the journey: tar
For a journey, one file is easier than thousands. `tar` packs a folder. The option `-C /srv` means "go to /srv first", so the names inside begin with `share`, and not with the whole path. As root, tar can read everything.
? You need the letters c for create, z for gzip, and f for the file name.
? The name of the new file comes directly after `-czf`. The things to pack come last.
? `sudo tar -czf /srv/archive/share-2026-11-18.tar.gz -C /srv share`
! sudo tar -czf /srv/archive/share-2026-11-18.tar.gz -C /srv share
~ cmd /^tar -?c/: The archive folder belongs to root. You need `sudo`.
## list > One file for the journey: tar
Always look into an archive. Is everything there? Do the names begin where you expect them? You do not have to unpack it for that.
? One letter changes: instead of c for create, use t for list.
? `tar -tzf` and the path of the file.
? `tar -tzf /srv/archive/share-2026-11-18.tar.gz`
! tar -tzf /srv/archive/share-2026-11-18.tar.gz
## sum > Is it still the same file?
A copy can break on the way, or slowly on an old disk. A fingerprint shows it. You save it now, and can check it at any time later.
? `sha256sum FILE` prints the fingerprint. It has to go into `/srv/archive/SHA256SUMS`, where only root may write.
? Use `| sudo tee /srv/archive/SHA256SUMS`. For checking, the option is `-c`.
? `sha256sum /srv/archive/share-2026-11-18.tar.gz | sudo tee /srv/archive/SHA256SUMS`, then `sha256sum -c /srv/archive/SHA256SUMS`.
! sha256sum /srv/archive/share-2026-11-18.tar.gz | sudo tee /srv/archive/SHA256SUMS
! sha256sum -c /srv/archive/SHA256SUMS
~ if has(/srv/archive/SHA256SUMS, /share-2026/): The fingerprint is saved. Now check it: `sha256sum -c /srv/archive/SHA256SUMS`.
~ cmd /^sha256sum .*> *\/srv\/archive/: The arrow is done by your own shell, without root rights. Use `| sudo tee`.
## test > Test, test, test
Now the most important step, the one that most people skip. Unpack everything into an empty folder, and let `diff -r` compare each file with the original. If diff says nothing, everything is the same.
? First `mkdir /tmp/restore`. Then `tar` with x for extract, and `-C` for the target folder.
? `sudo tar -xzf /srv/archive/share-2026-11-18.tar.gz -C /tmp/restore`. Then compare two folders with `sudo diff -r`.
? The last command is `sudo diff -r /srv/share /tmp/restore/share`. No output is the best answer.
! mkdir -p /tmp/restore
! sudo tar -xzf /srv/archive/share-2026-11-18.tar.gz -C /tmp/restore
! sudo diff -r /srv/share /tmp/restore/share
~ if exists(/tmp/restore/share/shipments.csv): It is unpacked. Now compare: `sudo diff -r /srv/share /tmp/restore/share`.
~ if exists(/tmp/restore/srv/share/shipments.csv): It is unpacked. The names inside begin with srv, so compare with `/tmp/restore/srv/share`.
## gpg > Encrypt before it leaves
This file contains all contracts and customers. If somebody steals it on the way, it must be useless. `gpg -c` encrypts with a passphrase. The option `-o` says where the result goes.
? `gpg` with `-o` and the new name, then `-c` and the file to encrypt.
? You are asked for a passphrase two times. Choose one that you can type again in a minute.
? `gpg -o ~/share-2026-11-18.tar.gz.gpg -c /srv/archive/share-2026-11-18.tar.gz`
! gpg -o ~/share-2026-11-18.tar.gz.gpg -c /srv/archive/share-2026-11-18.tar.gz
~ cmd /^gpg -c \/srv/: gpg wants to write next to the original, where you may not write. Use `-o ~/share-2026-11-18.tar.gz.gpg`.
~ if exists(/srv/archive/share-2026-11-18.tar.gz.gpg): It is encrypted, but in the archive folder. For the next step, you need it in your home folder: use `-o`.
## away > Test, test, test
The server `vault` stands in another building. If this one burns down, the copy there survives. You know `scp` from the lab about SSH.
? `scp FILE SERVER:FOLDER`
? The target is `vault:/backup/files01/`. The first time, you are asked whether you trust the server.
? `scp ~/share-2026-11-18.tar.gz.gpg vault:/backup/files01/`
! scp ~/share-2026-11-18.tar.gz.gpg vault:/backup/files01/
~ if on(vault, exists(/backup/files01/share-2026-11-18.tar.gz)): Stop! That is the file without encryption. Send the one that ends in .gpg.
## open > Encrypt before it leaves
An encrypted backup that nobody can open is lost data. So try it now, while you still remember the passphrase. Then write it on paper, and put it into a safe.
? The letter for decrypting is d. `-o` says again where the result goes.
? `gpg -o /tmp/test.tar.gz -d` and the encrypted file.
? `gpg -o /tmp/test.tar.gz -d ~/share-2026-11-18.tar.gz.gpg`, with the same passphrase as before.
! gpg -o /tmp/test.tar.gz -d ~/share-2026-11-18.tar.gz.gpg
