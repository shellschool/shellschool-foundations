# Backups and rebuilding

A computer can be gone from one minute to the next: stolen, broken, wet, or full of something that nobody trusts any more. That is not a disaster if you know two things: your data is in another place, and your tools come back with one command. This lab builds both, and then does what most people leave out: it tests them.

## What you'll learn

- What to save, and what to build again
- How `restic` makes encrypted backups in two places
- How to find a backup that is broken, before you need it
- How to write a script that turns an empty computer into yours

## Save or build again?

| Save | Build again from a list | Leave out |
|---|---|---|
| notes, results, reports in progress | programs | caches |
| password store and gpg key | virtual machines of the lab | downloads that still exist |
| your own scripts and settings, in Git | word lists that are public | data that you had to delete |

A list like `pipx.txt` has a hundred bytes. The programs in it have a hundred megabytes, and in a year you want newer ones anyway.

## The rule 3-2-1

**3** copies, on **2** different kinds of storage, **1** of them in another place. The original counts. So: the laptop, a USB disk in the drawer, and a server in another building.

One more thought: an encryption trojan destroys everything that your user can write, also the backup on the disk that is plugged in. So unplug the disk, and let the server accept only new data and no deletions from your account (for restic: `rest-server --append-only`).

## restic

`restic` is one program without a server. It cuts files into pieces, encrypts them, and stores each piece only once. Every run is a **snapshot** that shows all files, but only new pieces need space.

```bash
export RESTIC_PASSWORD_COMMAND="pass show backup/restic"
restic -r /mnt/usb/kestrel init                              # once
restic -r /mnt/usb/kestrel backup ~ --exclude ~/.cache
restic -r /mnt/usb/kestrel snapshots
restic -r sftp:learner@vault01:/srv/backup/kestrel init      # on a server, over ssh
```

`RESTIC_PASSWORD_COMMAND` lets restic fetch the password from your manager. So it stands neither in the script nor in the history. **Without the password, the backup is lost.** Write it on paper as well, and put it into a safe: on the day when you need it, the laptop with the password store is gone.

Old snapshots have to go some day:

```bash
restic -r REPO forget --keep-daily 7 --keep-weekly 4 --prune
```

`forget` removes the snapshots from the list, `--prune` removes the data that no snapshot needs any more. With `--dry-run` you see first what would happen.

And to find something:

```bash
restic -r REPO find 'scope*'            # in which snapshots is it?
restic -r REPO ls ID                    # everything in one snapshot
restic -r REPO dump ID /path/to/file    # print one file
```

## Is it still good?

Disks lie in drawers, and single bits fall over. Nobody notices.

```bash
restic -r REPO check               # is the structure complete? Fast.
restic -r REPO check --read-data   # read every byte and compare the hashes. Slow, and true.
```

The first one said "no errors" for years in many firms that had nothing in the end. For big repositories, read a part each time: `--read-data-subset=10%`.

But the only real test is to **restore**:

```bash
restic -r REPO restore latest --target /tmp/test
diff -r ~/setup /tmp/test/home/learner/setup
```

`diff -r` compares two folders, and says nothing if they are the same. Do that every few months, and write down when, what, and **how long it took**. That time is what your boss wants to know. In plans for emergencies it is called **RTO**, the recovery time objective: how long may it take until you can work again? The other number is the **RPO**: how much work may be lost? With one backup every night, it is up to a day.

## A script that builds your computer

Everything that you would type into a new computer goes into a file, `bootstrap.sh`, together with the lists and settings, in a Git repository:

```bash
sudo apt-get install -y $(cat apt.txt)
while read -r tool; do pipx install "$tool"; done < pipx.txt
go install boatyard.example/harbour/keel@v1.4.2
ln -sf "$here/tmux.conf" ~/.tmux.conf
```

Settings that start with a point are called **dotfiles**. A **symbolic link** from the home folder into the repository means: whatever you change later is changed in the repository, and you only have to commit it.

### It must be able to run twice

A script breaks off in the middle, because the network is gone. You start it again, and now it stumbles over its own first half. A script that may run as often as you like, always with the same result, is called **idempotent**:

| Not good | Good | Why |
|---|---|---|
| `mkdir x` | `mkdir -p x` | no error if it exists |
| `ln -s a b` | `ln -sf a b` | replaces the old link |
| `echo line >> file` | `grep -qxF 'line' file \|\| echo 'line' >> file` | adds it only if it is missing |
| `git clone ...` | `[ -d x ] \|\| git clone ...` | asks first |

`set -e` at the top stops the script at the first error, so that it does not go on in a half-finished state.

What does **not** belong into the script: passwords and keys. They come from the backup, or by hand.

People who look after many computers use Ansible or NixOS for the same purpose. The questions stay the same.

## Walkthrough

1. Case Desk: seven things on your disk.
2. `export RESTIC_PASSWORD_COMMAND=...`, then `init`.
3. `backup ~ --exclude ~/.cache`.
4. The same with `sftp:`.
5. `check --read-data` on the old disk.
6. `find` in the repository of the team.
7. `forget --keep-daily 7 --keep-weekly 4 --prune`.
8. `restore`, and `diff -r`.
9. `scp -r ~/setup learner@fresh01:`, and `ssh -t learner@fresh01 bash setup/bootstrap.sh`.
10. Once more, and read the error.
11. `ln -sf`, and `grep -q` before the `echo`.
12. `RESTORE.md`.

## Further reading

- [restic documentation](https://restic.readthedocs.io/en/stable/)
- [NIST SP 800-34 Rev. 1, Contingency Planning Guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
- [CISA: Back up business data](https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/back-up-business-data)
