# Data at rest: files, disks and lost sticks

## What you'll learn
- What anybody can read from a disk without your password
- How an encrypted disk works, and how to make one
- How to manage more than one passphrase
- What disk encryption does not do

## Three states of data
| State | Example | Protected by |
|---|---|---|
| **In transit** | On its way through the network | TLS |
| **At rest** | On a disk, a stick, a backup, a phone in a drawer | This lab |
| In use | In the memory of a running program | Permissions, updates |

A login password does not protect data at rest. It belongs to the operating system. Whoever takes the disk out and connects it to another computer never meets it. The same is true for file permissions: they are only notes that a foreign system can ignore.

So the disk of a lost laptop is an open book, unless it is encrypted.

## Read the raw bytes
Linux shows every disk as a file in `/dev`. Root can read it byte by byte, without mounting it. That is what investigators do as well, because it changes nothing on the disk.

```
sudo strings /dev/vdd | less
sudo xxd /dev/vdd | head
```

`strings` shows everything that looks like text. It also finds files that were deleted long ago.

## Encrypt a whole disk
On Linux, the standard is **LUKS**, Linux Unified Key Setup. The tool is `cryptsetup`. On Windows, the same job is done by BitLocker, and on a Mac by FileVault. Phones do it by themselves.

```
sudo cryptsetup luksFormat /dev/vdc          # prepare. Everything on it is lost
sudo cryptsetup open /dev/vdc vault          # unlock
sudo mkfs.ext4 /dev/mapper/vault             # once: make a file system
sudo mount /dev/mapper/vault /srv/vault      # use it like any other disk
```

After `open`, there is a second device, `/dev/mapper/vault`. You write normal data into it, and encrypted data arrives on the real disk. Programs notice nothing.

To lock it again:

```
sudo umount /srv/vault
sudo cryptsetup close vault
```

At the first command, cryptsetup wants you to type `YES` in capital letters. It is one of the few commands that destroy a whole disk.

## What is on the disk
At the start is the **header**. It is not secret, and begins with the letters LUKS. After it, there is only noise.

| In the header | |
|---|---|
| Cipher | `aes-xts-plain64`. **XTS** is a mode made for disks: every sector is encrypted for itself, depending on its place |
| Key slots | Up to 32 passphrases |
| PBKDF | `argon2id`, as in lab 5. It makes guessing slow |

The data is encrypted with a random **volume key**. Each key slot holds this key, locked with one passphrase. So several people can open the disk, each with their own passphrase. And you can change one in a second, without writing the whole disk again.

## Look after the keys
| Command | Does |
|---|---|
| `cryptsetup status vault` | Is it open? With which cipher? |
| `cryptsetup luksDump /dev/vdc` | Shows the header with all slots |
| `cryptsetup luksAddKey /dev/vdc` | Asks for an existing passphrase, then for a new one |
| `cryptsetup luksRemoveKey /dev/vdc` | Asks for the passphrase that must go |
| `cryptsetup luksHeaderBackup /dev/vdc --header-backup-file FILE` | Saves the header |

All of them need `sudo`.

- **A second passphrase** in a safe helps when somebody forgets the first one, or leaves the company.
- **A copy of the header** helps when the start of the disk is damaged. Without the header, all data is lost, even with the right passphrase. Keep it safe: an old copy still accepts old passphrases that you have removed since then.

There is no back door. If all passphrases are lost, the data is gone.

## Single files
Sometimes a whole disk is too much, for example for a backup in the cloud. Then encrypt before you upload:

```
tar czf hr.tar.gz hr
gpg -c hr.tar.gz
```

The service in the cloud sees only `hr.tar.gz.gpg`. This is **client-side encryption**: the key never leaves your house.

## Delete is not gone
`rm` removes only the name of a file. The bytes stay until something is written over them. `shred -u file` overwrites the file several times and then deletes it.

This works on old magnetic disks. An SSD spreads its data by itself and keeps old copies that you cannot reach. Some file systems and all backups do the same. So the best way is to encrypt the disk **from the first day**. Then, at the end of its life, you only have to destroy the key. This is called **cryptographic erase**.

## What it does not do
Disk encryption helps against a thief with your disk. While the disk is open, everybody who is allowed on the system can read the files, and so can malware. It does not replace permissions, updates or backups.

And do not leave the passphrase on a sticker under the laptop.

## Walkthrough
1. `sudo strings /dev/vdd | grep 555-0188`: Tidewater Tools
2. `sudo cryptsetup luksFormat /dev/vdc`, YES, a passphrase twice
3. `sudo xxd /dev/vdc | head -1`: LUKS
4. `sudo cryptsetup open /dev/vdc vault`
5. `sudo mkfs.ext4 /dev/mapper/vault`, `sudo mkdir /srv/vault`, `sudo mount /dev/mapper/vault /srv/vault`
6. `sudo cp customers.csv /srv/vault/`
7. `sudo cryptsetup status vault`: aes-xts-plain64
8. `sudo cryptsetup luksAddKey /dev/vdc`
9. `sudo cryptsetup luksHeaderBackup /dev/vdc --header-backup-file vdc-header.img`
10. `sudo umount /srv/vault`, `sudo cryptsetup close vault`
11. `sudo cryptsetup luksRemoveKey /dev/vde`, then the passphrase of Marcus
12. `tar czf hr.tar.gz hr`, `gpg -c hr.tar.gz`
13. `shred -u hr.tar.gz customers.csv`

## Further reading
- [The cryptsetup project and its FAQ](https://gitlab.com/cryptsetup/cryptsetup)
- [NIST SP 800-111, storage encryption](https://csrc.nist.gov/pubs/sp/800/111/final)
- [NIST SP 800-88, how to erase media](https://csrc.nist.gov/pubs/sp/800/88/r1/final)
