# How long, and where?
## due > How long may you keep it?
Each contract names an end, and how many days you may keep the data after it. A script that anybody can start is better than one good memory.
? `cat overdue.sh`. It prints every client, with the end of the job. Two things are missing: the days to keep, and the comparison.
? The last day is `last=$(date -d "$end +$keep days" +%F)`. Dates in this form can be compared like words: `[[ "$day" > "$last" ]]`.
? The loop then has: `last=$(date -d "$end +$keep days" +%F)`, and `if [[ "$day" > "$last" ]]; then echo "$client: $last"; fi`
! sed -i 's/^  last=.*/  last=$(date -d "$end +$keep days" +%F)/; s/^  echo .*/  if [[ "$day" > "$last" ]]; then echo "$client: $last"; fi/' overdue.sh
! bash overdue.sh clients.csv
~ if script.overdue == only: On 18 November, only one client is late. Has every line its days added, and is it compared with `$day`?
~ if script.overdue == found: On 18 November, Westmoor University must be in the output: 5 June plus 90 days was in September.
~ if script.overdue == edge: On the last day itself, nobody is late yet. The day must be **greater** than the last one.
~ if script.overdue == all: On 28 December, all three are late. Do you use the day that stands behind the list, `$day`?
~ if script.overdue == none: On 1 September, nobody was late yet, so nothing may be printed, not even an empty line.
# One box for one client
## open > One client, one box
The volume exists already, and it is locked. Opening gives you a new device under `/dev/mapper`. Mounting makes a folder out of it.
? First `sudo cryptsetup open DEVICE NAME`. The passphrase of the volume is shellschool, too.
? Then `sudo mount /dev/mapper/NAME FOLDER`.
? `sudo cryptsetup open /dev/vdc northpier`, then `sudo mount /dev/mapper/northpier ~/engagements/northpier`
! sudo cryptsetup open /dev/vdc northpier
! sudo mount /dev/mapper/northpier ~/engagements/northpier
~ if luks(vdc, open) && !exists(/home/learner/engagements/northpier/README.txt): The volume is open. Now mount it: `sudo mount /dev/mapper/northpier ~/engagements/northpier`.
~ cmd /mount \/dev\/vdc/: That is the locked disk. After opening, the readable one is `/dev/mapper/northpier`.
~ cmd /luksFormat/: Stop! That would make a new, empty volume and destroy the old one. You want to open it.
## move > One client, one box
The list with real names lies in the folder for downloads, next to holiday photos. It belongs into the box. The volume belongs to root, so you need `sudo`.
? `sudo mv FROM TO`
? `sudo mv ~/Downloads/customers.csv ~/engagements/northpier/`
! sudo mv ~/Downloads/customers.csv ~/engagements/northpier/
~ cmd /^mv/: "Permission denied"? The folder of the volume belongs to root. Put `sudo` in front.
~ cmd /^(sudo )?cp /: Now it lies in both places. Delete the one in Downloads.
~ if exists(/home/learner/engagements/northpier/customers.csv) && !luks(vdc, open): The volume is not open. You have only put the file into the empty folder below it.
# Under the surface
## rota > What deleting does
Before you delete, find out what kind of drive it is, because the two kinds behave in opposite ways.
? `lsblk` can show the column ROTA, for rotating.
? `lsblk -d -o NAME,ROTA`
? **sdb** has a 1, so it rotates. nvme1n1 is an SSD.
! lsblk -d -o NAME,ROTA
~ ans nvme1n1: It has a 0. That one is an SSD.
## shred > What deleting does
`shred` writes noise over the file several times, and `-u` deletes it afterwards. On which drive will that help? Do it on both, and then look.
? The files are `/mnt/archive/customers.csv` and `/mnt/work/customers.csv`.
? `shred -u /mnt/archive/customers.csv /mnt/work/customers.csv`
! shred -u /mnt/archive/customers.csv /mnt/work/customers.csv
~ cmd /^rm .*customers/: `rm` only removes the name. Use the reset button of the lab if you want to see the difference, or go on and look with the microscope.
~ cmd /^shred (?!.*-\w*u)/: Overwritten, but still there. Add `-u` to delete it as well.
## found > What deleting does
Now look as a laboratory would, not through the files but directly at the pages. In the **Drive Microscope**, green pages belong to a file, orange ones do not any more, but they can still be read.
? Open the Drive Microscope. Each drive has a tab at the top.
? Type `Holland` into the search field, and look at both drives.
? On the hard disk it is gone. On **nvme1n1**, the old page is still there: all the noise of `shred` went to other pages.
! sudo grep -ac Holland /dev/sdb
! sudo grep -ac Holland /dev/nvme1n1
~ ans sdb: Look at the search result for this drive. There, `shred` has written exactly over the old place.
## trim > What deleting does
The SSD does not know that these pages are free. `TRIM` tells it, and then the drive cleans them.
? The command is `fstrim`, with the folder where the drive is mounted. It needs root.
? `sudo fstrim -v /mnt/work`
? Search again in the microscope afterwards. "Nobody can read this here any more."
! sudo fstrim -v /mnt/work
~ cmd /^fstrim/: That needs the rights of root: `sudo fstrim -v /mnt/work`.
~ cmd /fstrim .*archive/: A hard disk has no TRIM. The SSD is mounted at `/mnt/work`.
~ if exists(/mnt/work/customers.csv): The file is still there, so its pages are in use. Delete it first.
# The forgotten copies
## copies > The copies that nobody made
You have deleted three files with this name. But who knows what else was saved along the way? Search for a name that must be in the data.
? `grep -r` goes through all folders, and `-l` prints only the names of files.
? `grep -rl 'Grace Holland' ~`. The file in `engagements` is the right one, do not count it.
? There are **2** more: one in the bin, and one in the cache of a program.
! grep -rl 'Grace Holland' ~
~ ans 3: One of them is the file in the encrypted volume, and it belongs there.
~ ans 0: Files that begin with a dot are hidden, but `grep -r` searches them as well. Search from `~`.
## rest > The copies that nobody made
The bin is not deleting, and a cache never asks you. The name with a space and brackets needs quotation marks.
? Copy the two paths from the last output.
? `rm "/home/learner/.local/share/Trash/files/customers (1).csv"`, and then the other one.
? `rm ~/.cache/sheet-viewer/recent-88123.tmp`
! rm "/home/learner/.local/share/Trash/files/customers (1).csv"
! rm ~/.cache/sheet-viewer/recent-88123.tmp
~ cmd /^rm .*Trash.*customers \(1\)/: The brackets mean something to the shell. Put the whole path between quotation marks.
~ if gone(/home/learner/engagements/northpier/customers.csv) && luks(vdc, open): Now the right one is gone as well! That file belonged to the job. Use the reset button of the lab.
## how > Destroy the key
Seven things, and four ways. The kind of the drive decides, and whether the data was encrypted from the beginning.
? Open the **Case Desk**.
? Whole encrypted things: destroy the key. What lies with others: ask them. Single files: it depends on hard disk or SSD.
? Overwrite: the hard disk. Trim: the SSD, and the virtual machine. Key: the encrypted disk, and the phone. Ask: online storage, and mail.
~ if deck.how == no: Some cards need another look. The reason stands on each of them.
# The end of a job
## erase > Destroy the key
Westmoor is overdue since September. The volume is encrypted, so you do not have to find the pages of the data. Without a key slot, 20 GB of results are 20 GB of noise.
? The command is `cryptsetup erase`.
? Look twice at the name of the device: vd**e**, not vd**c**.
? `sudo cryptsetup erase /dev/vde`, and then `YES` in capital letters
! sudo cryptsetup erase /dev/vde
~ if noslots(vdc): That was the volume of Northpier! Use the reset button of the lab. In real life, there would be no such button.
~ cmd /luksRemoveKey|luksKillSlot/: That removes one key. `erase` takes all of them at once.
~ cmd /^cryptsetup/: That needs the rights of root. Put `sudo` in front.
## log > Destroy the key
"Deleted" is a claim. A proof says how you have checked it, so that somebody else could check it again. NIST calls this step verification.
? `sudo cryptsetup luksDump /dev/vde` shows the head of the volume. Below "Keyslots", nothing is left.
? `cat deletions.md` shows how the others look: date, client, what, how, checked.
? `echo '| 2026-11-18 | Westmoor University | volume /dev/vde | cryptsetup erase | luksDump: no key slots |' >> deletions.md`
! sudo cryptsetup luksDump /dev/vde
! echo '| 2026-11-18 | Westmoor University | volume /dev/vde | cryptsetup erase | luksDump: no key slots |' >> deletions.md
~ if !has(/home/learner/deletions.md, /Tea and Books/): The old lines are gone. Use two arrows, `>>`, to add to a file.
~ if has(/home/learner/deletions.md, /Westmoor/) && !typed(/luksDump .*vde/): You have written it down before you have looked. `sudo cryptsetup luksDump /dev/vde` shows whether a key slot is left.
~ if has(/home/learner/deletions.md, /Westmoor/): There is a line about Westmoor. It needs the date 2026-11-18, `/dev/vde`, `cryptsetup erase`, and in the last column what you have seen: no key slots.
## close > One client, one box
An open volume protects nothing. Close it when you stop working for this client, also over lunch.
? In the reverse order: first `umount`, then `cryptsetup close`.
? `sudo umount ~/engagements/northpier`, then `sudo cryptsetup close northpier`
! sudo umount ~/engagements/northpier
! sudo cryptsetup close northpier
~ cmd /cryptsetup close/: If it says that the device is busy, it is still mounted. `sudo umount ~/engagements/northpier` first.
~ if !exists(/home/learner/engagements/northpier/README.txt) && luks(vdc, open): Unmounted, but not locked yet: `sudo cryptsetup close northpier`.
