# Backups that really work

## What you'll learn
- How to bring back a file from an older day
- How to keep many versions without filling the disk
- How to check that a backup is complete
- How to encrypt a copy and store it in another place

## Two questions before you begin
| Question | Name | Example |
|---|---|---|
| How much work may we lose? | **RPO**, recovery point objective | One day: a backup every night |
| How long may the repair take? | **RTO**, recovery time objective | Four hours |

The boss answers them, not the administrator. They decide what the backup has to look like, and what it may cost.

Also ask: what belongs in it? Data, of course. But also `/etc`, the list of packages, databases (with a proper export, not as open files), and the passphrase for the backup itself.

## A copy, a mirror and a history
| | How | Protects against |
|---|---|---|
| RAID | Two disks with the same content | A broken disk |
| Mirror | `rsync -a --delete` | A broken server |
| History | A folder for each day | Mistakes, ransomware, somebody notices only after a week |

You need the history. Most accidents are noticed late.

## Many versions, little space
Nine full copies would need nine times the space. Unless unchanged files are **hard links**: several names for the same data on the disk. Every folder looks complete, but only new files need space.

```
sudo rsync -a --link-dest=/srv/archive/daily/2026-11-17 /srv/share/ /srv/archive/daily/2026-11-18
```

"Copy the share into today's folder. If a file is the same as yesterday, make a link." The slash after `share/` means: the content, not the folder itself.

`ls -l` shows the number of names in the second column. The data is deleted only when the last name is gone, so you can remove old folders at any time.

## How long to keep it?
A common plan: 7 days, 4 weeks, 12 months. To list all folders except the newest 7:

```
ls -d /srv/archive/daily/* | head -n -7
```
The names are dates, written as year-month-day, so they sort themselves. **Look at the list first.** Only then give it to `sudo xargs rm -r`.

## One file for the journey: tar
| Command | Does |
|---|---|
| `tar -czf FILE.tar.gz -C /srv share` | **c**reate, with g**z**ip, into this **f**ile. `-C` goes into a folder first |
| `tar -tzf FILE.tar.gz` | Lis**t** the content |
| `tar -xzf FILE.tar.gz -C /tmp/restore` | E**x**tract into a folder |

As root, tar keeps owners and permissions.

## Is it still the same file?
`sha256sum FILE` calculates a fingerprint. If one bit changes, the fingerprint is completely different.

```
sha256sum *.tar.gz > SHA256SUMS
sha256sum -c SHA256SUMS
```
Checksums find broken disks and broken copies. Against an attacker, keep them in another place, or he will change both.

## Encrypt before it leaves
A backup contains everything: contracts, passwords, customers. Outside your building, it must be encrypted. `gpg -c FILE` asks for a passphrase, and writes `FILE.gpg`. `gpg -d` opens it again.

Without the passphrase, nobody can help you, not even you. So keep it in a safe, on paper, and tell two people.

## Test, test, test
A backup that was never restored is only a hope. Once a month: take a file from it, or better, build the whole server again, and stop the time. Then you know your real RTO.

Attackers know this too. Ransomware groups delete backups first. So the last copy should be **offline** or **immutable**: a server that accepts new files, but never lets anyone change or delete them.

## Tools for later
`restic` and `borg` do all of this in one program: history, encryption, checks, and every block is stored only once. Now you know what they do inside.

## Walkthrough
1. `ls /srv/archive/daily/*/contracts/terminal-east.txt`: the last one is 2026-11-14
2. `sudo cp -a /srv/archive/daily/2026-11-14/contracts/terminal-east.txt /srv/share/contracts/`
3. `ls -l /srv/archive/daily/2026-11-17/shipments.csv`: 9
4. The rsync command from above
5. `ls -d /srv/archive/daily/* | head -n -7 | sudo xargs rm -r`
6. In the script: `rsync -a --link-dest="$last" /srv/share/ "/srv/archive/daily/$today"`. Then `sudo chmod 755 /usr/local/sbin/backup.sh`, `sudo /usr/local/sbin/backup.sh`
7. `sudo crontab -e`: `15 1 * * * /usr/local/sbin/backup.sh`
8. `sudo tar -czf /srv/archive/share-2026-11-18.tar.gz -C /srv share`
9. `tar -tzf /srv/archive/share-2026-11-18.tar.gz`
10. `sha256sum /srv/archive/share-2026-11-18.tar.gz | sudo tee /srv/archive/SHA256SUMS`, `sha256sum -c /srv/archive/SHA256SUMS`
11. `mkdir /tmp/restore`, `sudo tar -xzf /srv/archive/share-2026-11-18.tar.gz -C /tmp/restore`, `sudo diff -r /srv/share /tmp/restore/share`
12. `gpg -o ~/share-2026-11-18.tar.gz.gpg -c /srv/archive/share-2026-11-18.tar.gz`
13. `scp ~/share-2026-11-18.tar.gz.gpg vault:/backup/files01/`
14. `gpg -o /tmp/test.tar.gz -d ~/share-2026-11-18.tar.gz.gpg`

## Further reading
- [NIST SP 800-34r1, Contingency Planning Guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
- [CISA: StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
