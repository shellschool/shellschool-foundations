# The data of your clients

The results of a test are worth more to an attacker than most of the systems that were tested: they are a list of open doors with a map. You hold such lists for several clients. So three questions belong to each of them: where does the data lie, who could read it, and how does it disappear?

## What you'll learn

- How to keep each client in an encrypted box of its own
- Why deleting works differently on a hard disk and on an SSD
- How to find the copies that nobody made on purpose
- How to destroy a whole volume in one second

## One client, one box

The encrypted disk of your laptop protects everything while it is switched **off**. While you work, all of it is open. So the data of each client gets an **encrypted volume** of its own, which is only open while you work for this client:

```bash
sudo cryptsetup open /dev/vdc northpier
sudo mount /dev/mapper/northpier ~/engagements/northpier
...
sudo umount ~/engagements/northpier
sudo cryptsetup close northpier
```

You made such a volume in module 20. On a normal laptop, the volume can also be a big file instead of a disk. The same idea goes further: one **virtual machine** for each client, on an encrypted disk. Then tools, history, browser and results stay together, and disappear together.

From the first minute, everything of the client goes into this box: downloads, screenshots, logs. A file that has touched another disk has left a trace there.

## How long may you keep it?

That stands in the contract, for example 30 or 90 days after the end of the job. In Europe, the GDPR demands that personal data is not kept longer than needed. `date` calculates the day:

```bash
date -d '2026-11-27 +30 days' +%F
```

For one client, a line in the calendar is enough. For twenty, let a script go through the list. Dates in the form 2026-11-18 have a pleasant quality: sorted as words, they are sorted by time as well.

```bash
[[ "$day" > "$last" ]] && echo "too late"
```

When the day comes, delete, and write down what, when, how, and **how you have checked it**. A client may ask for this record. NIST SP 800-88 has a form for it, the certificate of sanitization.

## What deleting does

`rm` removes the name of a file from a list. The content stays where it is until something else is written there.

| | Hard disk | SSD |
|---|---|---|
| Works with | magnetic tracks that rotate | flash cells, electronics only |
| New data for the same file | goes to the **same place** | goes to **another page**, the old one waits to be cleaned |
| Overwriting (`shred`) | works for single files | leaves the old page readable, and wears the drive out |
| `TRIM` | does not exist, except on some models | tells the drive which pages are free |

An SSD is divided into **pages**, and several pages form a **block**. A page can be written only once, and only a whole block can be erased. So the drive always writes to fresh pages, spreads the work evenly over all cells (**wear levelling**), and keeps a table of what is where. No program can see through this table. Somebody who takes the chips out can.

The **Drive Microscope** in this lab shows the pages of two drives. A real program cannot do that with an SSD.

```bash
lsblk -d -o NAME,ROTA     # 1: rotates, a hard disk. 0: an SSD
sudo fstrim -v /mnt/work  # tell the SSD which pages are free
```

Most systems run `fstrim` once a week by themselves. When the drive really erases the pages is its own decision. In the simulation it happens at once.

## Destroy the key

Here is the way out of all this trouble. If the data was encrypted **from the beginning**, you do not have to find the pages of the data. You destroy the key, and everything that is left is noise. NIST calls that **cryptographic erase**.

```bash
sudo cryptsetup erase /dev/vde
```

This deletes all key slots of a LUKS volume. After that, no passphrase opens it. Three things to remember: a **backup of the header** would bring the keys back, so it has to go as well. And data that lay on the disk *before* it was encrypted is not protected. And on an SSD, the overwritten key slot itself can survive in a hidden page, like every other page. It is still locked by the passphrase. So: a long passphrase that nobody keeps, and for a drive that leaves your hands also the erase function of the drive.

To get rid of a whole drive, use its own functions (`nvme format -s1`, "secure erase"), and for very sensitive data, a firm that shreds the drive and gives you a certificate.

## The copies that nobody made

Programs help you, and leave copies:

- the **bin**: `~/.local/share/Trash`
- **caches** and recent files: `~/.cache`
- temporary and swap files, unsaved versions of an editor
- **backups** and snapshots, also in the cloud
- the clipboard, and the preview pictures of the file manager

Do not search for the file name. Search for something that stands **in** the data:

```bash
grep -rl 'Grace Holland' ~
```

`-r` goes through all folders, `-l` prints only the names of the files.

## Walkthrough

1. `overdue.sh`: calculate the last day, and compare it.
2. `cryptsetup open`, then `mount`.
3. `sudo mv` the list into the volume.
4. `lsblk -d -o NAME,ROTA`.
5. `shred -u` on both drives.
6. Drive Microscope: search `Holland` on both.
7. `sudo fstrim -v /mnt/work`, and search again.
8. `grep -rl` through your home folder.
9. Delete what you have found.
10. Case Desk: seven things to delete.
11. `sudo cryptsetup erase /dev/vde`.
12. `luksDump`, then write the record.
13. `umount` and `cryptsetup close`.

## Further reading

- [NIST SP 800-88 Rev. 2, Guidelines for Media Sanitization](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf)
- [cryptsetup-erase(8)](https://man7.org/linux/man-pages/man8/cryptsetup-erase.8.html)
- [fstrim(8)](https://man7.org/linux/man-pages/man8/fstrim.8.html)
- [GDPR, Article 5: principles for personal data](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
