# The data of your clients

Give every client an encrypted box, look under the surface of a hard disk and an SSD, and find out why deleting is harder than it looks.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/11-client-data) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How long, and where?

### 1. You calculated such dates in module 25 by hand. Let a script do it for all clients: finish `overdue.sh`, so that it prints only the clients whose time is **over**

Each contract names an end, and how many days you may keep the data after it. A script that anybody can start is better than one good memory.

```
sed -i 's/^  last=.*/  last=$(date -d "$end +$keep days" +%F)/; s/^  echo .*/  if [[ "$day" > "$last" ]]; then echo "$client: $last"; fi/' overdue.sh
bash overdue.sh clients.csv
```

## One box for one client

### 2. `/dev/vdc` is the encrypted volume for Northpier. Open it under the name `northpier`, and mount it at `~/engagements/northpier`

The volume exists already, and it is locked. Opening gives you a new device under `/dev/mapper`. Mounting makes a folder out of it.

```
sudo cryptsetup open /dev/vdc northpier
sudo mount /dev/mapper/northpier ~/engagements/northpier
```

### 3. Move `~/Downloads/customers.csv` into this volume

The list with real names lies in the folder for downloads, next to holiday photos. It belongs into the box. The volume belongs to root, so you need `sudo`.

```
sudo mv ~/Downloads/customers.csv ~/engagements/northpier/
```

## Under the surface

### 4. Two more copies lie on `/mnt/archive` and `/mnt/work`. Which of the two drives, `sdb` or `nvme1n1`, is a hard disk that rotates?

Before you delete, find out what kind of drive it is, because the two kinds behave in opposite ways.

- `lsblk` can show the column ROTA, for rotating.
- `lsblk -d -o NAME,ROTA`

**Answer:** `sdb`

### 5. Overwrite and delete both copies with `shred -u`

`shred` writes noise over the file several times, and `-u` deletes it afterwards. On which drive will that help? Do it on both, and then look.

```
shred -u /mnt/archive/customers.csv /mnt/work/customers.csv
```

### 6. Open the **Drive Microscope** and search all pages of both drives for `Holland`. On which drive can the name still be read?

Now look as a laboratory would, not through the files but directly at the pages. In the **Drive Microscope**, green pages belong to a file, orange ones do not any more, but they can still be read.

- Open the Drive Microscope. Each drive has a tab at the top.
- Type `Holland` into the search field, and look at both drives.

**Answer:** `nvme1n1`

### 7. Tell the SSD which pages are free, with `fstrim`. Then search again

The SSD does not know that these pages are free. `TRIM` tells it, and then the drive cleans them.

```
sudo fstrim -v /mnt/work
```

## The forgotten copies

### 8. Are there more copies? Search your whole home folder for `Grace Holland`. How many files **outside** of the encrypted volume contain it?

You have deleted three files with this name. But who knows what else was saved along the way? Search for a name that must be in the data.

- `grep -r` goes through all folders, and `-l` prints only the names of files.
- `grep -rl 'Grace Holland' ~`. The file in `engagements` is the right one, do not count it.

**Answer:** `2`

### 9. Delete these copies, too

The bin is not deleting, and a cache never asks you. The name with a space and brackets needs quotation marks.

```
rm "/home/learner/.local/share/Trash/files/customers (1).csv"
rm ~/.cache/sheet-viewer/recent-88123.tmp
```

### 10. **Case Desk**: how does it go away?

Seven things, and four ways. The kind of the drive decides, and whether the data was encrypted from the beginning.

- Overwrite: the hard disk.
- Trim: the SSD, and the virtual machine.
- Key: the encrypted disk, and the phone.
- Ask: online storage, and mail.

## The end of a job

### 11. The volume of Westmoor is `/dev/vde`. Destroy all its keys

Westmoor is overdue since September. The volume is encrypted, so you do not have to find the pages of the data. Without a key slot, 20 GB of results are 20 GB of noise.

```
sudo cryptsetup erase /dev/vde
```

### 12. Westmoor wants a proof. Ask `cryptsetup luksDump` which key slots are left, and write a line into `deletions.md`: date, client, what, how, and **how you have checked it**

"Deleted" is a claim. A proof says how you have checked it, so that somebody else could check it again. NIST calls this step verification.

```
sudo cryptsetup luksDump /dev/vde
echo '| 2026-11-18 | Westmoor University | volume /dev/vde | cryptsetup erase | luksDump: no key slots |' >> deletions.md
```

### 13. The day is over. Unmount the volume of Northpier, and lock it

An open volume protects nothing. Close it when you stop working for this client, also over lunch.

```
sudo umount ~/engagements/northpier
sudo cryptsetup close northpier
```
