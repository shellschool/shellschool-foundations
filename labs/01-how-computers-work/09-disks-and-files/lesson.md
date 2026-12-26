# Deleted is not gone

## What you'll learn
- What a disk looks like below the folders
- Why deleted files can come back
- How to make sure they do not

## From disk to file
1. A **disk** is a long row of numbered **blocks**, usually 4 KB each.
2. A **partition** is a range of blocks with its own purpose. The list of partitions is the **partition table**: GPT on modern machines, MBR on old ones.
3. A **file system** lives inside a partition and remembers which blocks belong to which file. NTFS on Windows, ext4 on Linux, APFS on Macs, FAT32 on USB sticks and the EFI partition.

A file does not have to be in one piece. When its blocks are spread out, it is **fragmented**. On a spinning hard disk that is slow, because the arm has to move.

## Hard disk or SSD
| | Hard disk | SSD |
|---|---|---|
| Works with | Spinning plates and a moving arm | Flash chips, nothing moves |
| Random read | About 8 ms | About 0.08 ms |
| Deleted data | Often stays for months | Often cleared soon by **TRIM** |
| Overwriting | Works | Unreliable, because the drive moves data to spread the wear |

This lab uses a hard disk.

## What deleting does
Overwriting a big file takes time, so the system skips it. It removes the **entry** and marks the blocks as free. Until something new is written there, the old bytes remain. **Carving** is the art of putting them back together without the file system's help. Forensic analysts do it every day.

## Erasing properly
- **Encrypt the whole disk** from day one: BitLocker, FileVault or LUKS. Lose the key and the data is gone.
- On hard disks, **overwrite** the free space.
- On SSDs, use the drive's own **secure erase**.
- For real secrets, destroy the drive. NIST has a guide for choosing.

## Walkthrough
1. Click the partitions. EFI system holds the boot loader.
2. Press × beside payroll-notes.txt, then Empty recycle bin.
3. Click the red hatched squares. Add block 141, then 38, then 207. Press Rebuild file.
4. Copy the password from the text.
5. Press Overwrite free space.
6. Press Rebuild file again. There is nothing left.

## Further reading
- [NIST SP 800-88 Rev. 2: Guidelines for Media Sanitization](https://csrc.nist.gov/pubs/sp/800/88/r2/final)
- [MITRE ATT&CK T1070.004: File Deletion](https://attack.mitre.org/techniques/T1070/004/)
