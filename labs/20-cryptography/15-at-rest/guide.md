# The lost stick
## raw > Read the raw bytes
Before you answer Priya, find out what a stranger could see. You do not need to mount the stick, and you do not need a password. Root can read every byte of a disk. This is also the careful way, because nothing on it is changed.
? The disk is the file `/dev/vdd`. Which tool shows only the readable text in binary data?
? `sudo strings /dev/vdd` shows it. Search for the number with `grep`.
? `sudo strings /dev/vdd | grep 555-0188` prints **Tidewater Tools**, with the contact and the discount. Everybody on the ferry could have read this.
! sudo strings /dev/vdd | grep 555-0188
~ cmd /^strings \/dev/: Raw disks belong to root. Add `sudo`.
~ cmd /mount .*vdd/: That would work too, but it can change the stick. Read the raw bytes with `sudo strings /dev/vdd`.
# A disk for the future
## format > Encrypt a whole disk
**LUKS** makes a disk unreadable for everybody without a passphrase. `luksFormat` prepares it. This destroys everything on it, so check the name of the disk twice: vdc, the new and empty one.
? The tool is `cryptsetup`, with the action `luksFormat` and the disk. It needs `sudo`.
? It asks "Are you sure?". Type `YES`, in capital letters.
? `sudo cryptsetup luksFormat /dev/vdc`, then YES, then a passphrase with 8 characters or more, twice. Remember it.
! sudo cryptsetup luksFormat /dev/vdc
~ cmd /luksFormat .*vd[ab]/: Stop! That disk is in use. The new one is `/dev/vdc`.
~ cmd /^cryptsetup/: Only root may do that. Add `sudo`.
~ prog cryptsetup
## magic > What is on the disk
Do the same test as with the stick. What would a finder see now? At the start is a small readable **header**, which says which method was used. That is no weakness: the method may be known, only the passphrase may not.
? `sudo xxd /dev/vdc | head -3` shows the first bytes, with the letters at the right.
? The first four bytes are 4c 55 4b 53.
? It says **LUKS**. After the header comes only noise.
! sudo xxd /dev/vdc | head -3
~ cmd /^(xxd|head) .*\/dev\/vdc/: Raw disks belong to root. Add `sudo`.
~ if !luks(vdc): The disk is not encrypted yet. Do the last task first.
## open > Encrypt a whole disk
Now unlock it. You give the open disk a name. A second device with this name appears in `/dev/mapper`. What you write there is encrypted on its way to the real disk.
? The action is called `open`. It needs the disk and the new name.
? `sudo cryptsetup open /dev/vdc vault`
? Type your passphrase. Then `lsblk` shows `vault` under vdc, with the type crypt.
! sudo cryptsetup open /dev/vdc vault
~ if luks(vdc, open) && luks.open != vault: It is open, but under another name. Close it, and open it as `vault`.
~ cmd /mount \/dev\/vdc/: This disk is locked. Open it first: `sudo cryptsetup open /dev/vdc vault`.
## mount > Encrypt a whole disk
The rest is the same as with any new disk, as in module 3. Only the name of the device is different. Be careful: the file system goes onto the open `vault`, and not onto `/dev/vdc`. That would destroy the encryption.
? Three steps: make the file system, make the folder, mount.
? `sudo mkfs.ext4 /dev/mapper/vault`, then `sudo mkdir /srv/vault`
? `sudo mount /dev/mapper/vault /srv/vault`
! sudo mkfs.ext4 /dev/mapper/vault
! sudo mkdir -p /srv/vault
! sudo mount /dev/mapper/vault /srv/vault
~ cmd /mkfs\S* \/dev\/vdc/: Careful, this would overwrite the LUKS header. The file system belongs onto `/dev/mapper/vault`.
~ if exists(/srv/vault) && luks(vdc, open): The folder is there. Now `sudo mount /dev/mapper/vault /srv/vault`.
## copy > Encrypt a whole disk
Use it like any other folder. No program has to know that there is encryption underneath. That is the charm of this method: it protects even what you forget to think about.
? A normal copy, with `sudo`, because the new file system belongs to root.
? `sudo cp customers.csv /srv/vault/`
? Then `ls -l /srv/vault`.
! sudo cp customers.csv /srv/vault/
~ cmd /^cp .*vault/: The folder belongs to root, so you need `sudo`.
~ if !mounted(/srv/vault): The vault is not mounted. A copy would land on the normal disk, unencrypted.
## cipher > What is on the disk
An auditor will ask: how is it encrypted? The answer must not be "somehow". The status of the open disk tells you the method and the size of the key.
? cryptsetup has an action for the status of an open disk. It takes the name, not the device.
? `sudo cryptsetup status vault`
? The cipher is **aes-xts-plain64**: AES in the mode XTS, which is made for disks.
! sudo cryptsetup status vault
~ ans luks2: That is the type of the header. Look at the line `cipher`.
# Look after the keys
## second > Look after the keys
A disk with one passphrase in one head is an accident waiting to happen. LUKS has several **key slots**. Each one opens the disk on its own. Put a second passphrase in an envelope, and the envelope in the safe.
? The action is `luksAddKey`, with the disk.
? First it wants a passphrase that already works, then the new one, twice.
? `sudo cryptsetup luksAddKey /dev/vdc`. Then `sudo cryptsetup luksDump /dev/vdc` shows two slots.
! sudo cryptsetup luksAddKey /dev/vdc
~ cmd /luksAddKey .*vault/: This works on the real disk: `/dev/vdc`.
## header > Look after the keys
All key slots are in the header. If these few megabytes are damaged, the right passphrase does not help any more, and everything is lost. So make a copy. Keep it as safe as the disk itself.
? The action has a long name: `luksHeaderBackup`.
? It needs an option for the file: `--header-backup-file`.
? `sudo cryptsetup luksHeaderBackup /dev/vdc --header-backup-file vdc-header.img`
! sudo cryptsetup luksHeaderBackup /dev/vdc --header-backup-file vdc-header.img
~ cmd /luksHeaderBackup (?!.*--header-backup-file)/: It needs to know where to: `--header-backup-file vdc-header.img`.
~ cmd /luksHeaderBackup .*vault/: The header is on the real disk, `/dev/vdc`.
## close > Encrypt a whole disk
As long as the vault is open, it protects nothing. Everybody with rights on this server can read it. Lock it when you do not need it. The order matters: first the file system, then the lock.
? First `sudo umount /srv/vault`.
? Then the opposite of `open`, with the name.
? `sudo cryptsetup close vault`
! sudo umount /srv/vault
! sudo cryptsetup close vault
~ cmd /cryptsetup close/: "still in use" means that it is still mounted. First `sudo umount /srv/vault`.
~ if !mounted(/srv/vault) && luks(vdc, open): Unmounted. Now lock it: `sudo cryptsetup close vault`.
## leave > Look after the keys
People move on, and their keys must not. Because each person has an own passphrase, you can take one away, and the others do not even notice. If everybody shared one, you would have to change it for all.
? `cat ticket-2517.txt` has the passphrase. The action is `luksRemoveKey`.
? `sudo cryptsetup luksRemoveKey /dev/vde` asks which passphrase must go.
? Type `Marcus-Ferry-9`. After that, only the one of Mira opens the disk.
! printf Marcus-Ferry-9 | sudo cryptsetup luksRemoveKey /dev/vde
~ if luks(vde) && !luks(vde, opens, Old-Harbour-77): You removed the wrong one. That was Mira's passphrase. Press Reset at the top, and try again.
~ cmd /luksRemoveKey .*vdc/: That is the new disk. The ticket is about `/dev/vde`.
# Files and leftovers
## backup > Single files
The cloud is somebody else's computer. If you encrypt before the upload, that is no problem any more. You keep the key, they keep the noise. Salaries are a good example of what must never lie there in the open.
? First one file from the folder, with `tar`. Then lock it.
? `tar czf hr.tar.gz hr`
? `gpg -c hr.tar.gz` makes `hr.tar.gz.gpg`. It asks for a passphrase twice.
! tar czf hr.tar.gz hr
! gpg -c hr.tar.gz
~ if exists(/home/learner/rest/hr.tar.gz) && !exists(/home/learner/rest/hr.tar.gz.gpg): Packed. Now lock it with `gpg -c hr.tar.gz`.
## clean > Delete is not gone
The locked copies are safe, but the readable ones are still here. `rm` would only remove their names. `shred` writes noise over the content first. On an SSD this is not certain, which is why an encrypted disk from the first day is better.
? The option that also deletes the file after overwriting is `-u`.
? `shred -u` takes several files.
? `shred -u hr.tar.gz customers.csv`
! shred -u hr.tar.gz customers.csv
~ cmd /^rm .*(customers|hr\.tar\.gz)( |$)/: The name is gone, but the bytes are still on the disk. Press Reset if you want to do it with `shred -u`.
~ if tried(/^shred (?!.*-\w*u)/) && exists(/home/learner/rest/customers.csv): The content is overwritten, but the file is still there. Add `-u`.
