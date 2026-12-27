# Deleted is not gone

Look under the file system, bring back a deleted file block by block, then destroy it properly.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/09-disks-and-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What a disk looks like

### 1. Which partition does the firmware read first?

A disk is divided into **partitions**, each with its own job. When the computer starts, the firmware needs a simple one that it can read by itself, before any operating system is running. Click them to compare.

- Click each coloured bar at the top and read the sentence under it.
- One of them says that the firmware can read it, and that starting up begins there.

**Answer:** `EFI`

### 2. Delete payroll-notes.txt and empty the recycle bin

Files are stored in **blocks**. The recycle bin only moves a file. Emptying it removes the name and marks the blocks as free. Watch what happens to the coloured squares.

- Press × beside **payroll-notes.txt**, then **Empty recycle bin**.
- The squares are hatched now: free, but still holding the old data.

## Bring it back

### 3. Bring the file back from its three blocks

The system forgot the file, but the bytes are still there. Click the hatched red squares and read them. Then put them in the order that makes sense as text, like pages that fell on the floor.

- The order is block **141**, then **38**, then **207**.
- Press **Rebuild file**.

### 4. Read the archive password in the recovered file

Rebuilding files without help from the file system is called **carving**. Investigators do it every day. The password is in the text you just recovered.

- Read the rebuilt text from the beginning.
- It mentions an archive password. It starts with SHELLSCHOOL and runs across the edge of two blocks.

**Answer:** `SHELLSCHOOL{deleted_is_not_gone}`

## Destroy it properly

### 5. Overwrite the free space

To really erase data on a hard disk, you have to write something else over it. On an SSD this is not reliable, so encrypt the drive from the first day instead.

- Press **Overwrite free space** and watch the hatched squares disappear.

### 6. Try to rebuild it again and fail

Always test that a clean-up worked. Use the same three blocks and press Rebuild file once more.

- Press **Rebuild file** again.
- This time there is nothing to recover.
