# Data at rest: files, disks and lost sticks

Read a lost stick without any password, build an encrypted disk that survives such a loss, and look after its keys.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/15-at-rest) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The lost stick

### 1. The stick is `/dev/vdd`. Do not mount it, only read its raw bytes. Which customer has the phone number 555-0188?

Before you answer Paige, find out what a stranger could see. You do not need to mount the stick, and you do not need a password. Root can read every byte of a disk. This is also the careful way, because nothing on it is changed.

- The disk is the file `/dev/vdd`. Which tool shows only the readable text in binary data?
- `sudo strings /dev/vdd` shows it. Search for the number with `grep`.

**Answer:** `tidewater tools`

## A disk for the future

### 2. Turn the new disk `/dev/vdc` into an encrypted disk with LUKS. Choose a long passphrase

**LUKS** makes a disk unreadable for everybody without a passphrase. `luksFormat` prepares it. This destroys everything on it, so check the name of the disk twice: vdc, the new and empty one.

```
sudo cryptsetup luksFormat /dev/vdc
```

### 3. Look at the raw bytes of `/dev/vdc` now. Which four letters stand at the very start?

Do the same test as with the stick. What would a finder see now? At the start is a small readable **header**, which says which method was used. That is no weakness: the method may be known, only the passphrase may not.

- `sudo xxd /dev/vdc | head -3` shows the first bytes, with the letters at the right.
- The first four bytes are 4c 55 4b 53.

**Answer:** `luks`

### 4. Unlock the disk under the name `vault`

Now unlock it. You give the open disk a name. A second device with this name appears in `/dev/mapper`. What you write there is encrypted on its way to the real disk.

```
sudo cryptsetup open /dev/vdc vault
```

### 5. Put an ext4 file system on `/dev/mapper/vault`, and mount it at `/srv/vault`

The rest is the same as with any new disk, as in module 3. Only the name of the device is different. Be careful: the file system goes onto the open `vault`, and not onto `/dev/vdc`. That would destroy the encryption.

```
sudo mkfs.ext4 /dev/mapper/vault
sudo mkdir -p /srv/vault
sudo mount /dev/mapper/vault /srv/vault
```

### 6. Copy `customers.csv` into the vault

Use it like any other folder. No program has to know that there is encryption underneath. That is the charm of this method: it protects even what you forget to think about.

```
sudo cp customers.csv /srv/vault/
```

### 7. Ask for the status of `vault`. Which cipher does it use?

An auditor will ask: how is it encrypted? The answer must not be "somehow". The status of the open disk tells you the method and the size of the key.

- cryptsetup has an action for the status of an open disk. It takes the name, not the device.
- `sudo cryptsetup status vault`

**Answer:** `aes-xts-plain64`

## Look after the keys

### 8. What if you forget your passphrase? Add a second one to `/dev/vdc`, for Mary's safe

A disk with one passphrase in one head is an accident waiting to happen. LUKS has several **key slots**. Each one opens the disk on its own. Put a second passphrase in an envelope, and the envelope in the safe.

```
sudo cryptsetup luksAddKey /dev/vdc
```

### 9. Save the header of `/dev/vdc` in a file, for the case that the start of the disk gets damaged

All key slots are in the header. If these few megabytes are damaged, the right passphrase does not help any more, and everything is lost. So make a copy. Keep it as safe as the disk itself.

```
sudo cryptsetup luksHeaderBackup /dev/vdc --header-backup-file vdc-header.img
```

### 10. The work is done. Unmount the vault, and lock it

As long as the vault is open, it protects nothing. Everybody with rights on this server can read it. Lock it when you do not need it. The order matters: first the file system, then the lock.

```
sudo umount /srv/vault
sudo cryptsetup close vault
```

### 11. Do ticket 2517: the passphrase of Martin must not open `/dev/vde` any more

People move on, and their keys must not. Because each person has an own passphrase, you can take one away, and the others do not even notice. If everybody shared one, you would have to change it for all.

```
printf Martin-Ferry-9 | sudo cryptsetup luksRemoveKey /dev/vde
```

## Files and leftovers

### 12. The folder `hr` goes to a cloud backup. Pack it into `hr.tar.gz`, and lock that file with `gpg -c`

The cloud is somebody else's computer. If you encrypt before the upload, that is no problem any more. You keep the key, they keep the noise. Salaries are a good example of what must never lie there in the open.

```
tar czf hr.tar.gz hr
gpg -c hr.tar.gz
```

### 13. Remove what is still readable: `hr.tar.gz` and `customers.csv`. Overwrite them before you delete them

The locked copies are safe, but the readable ones are still here. `rm` would only remove their names. `shred` writes noise over the content first. On an SSD this is not certain, which is why an encrypted disk from the first day is better.

```
shred -u hr.tar.gz customers.csv
```
