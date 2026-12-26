# What a disk looks like
## efi > From disk to file
A disk is divided into **partitions**, each with its own job. When the computer starts, the firmware needs a simple one that it can read by itself, before any operating system is running. Click them to compare.
? Click each coloured bar at the top and read the sentence under it.
? One of them says that the firmware can read it, and that starting up begins there.
? It is the first one: **EFI system**. It is small and simple on purpose.
~ ans C:: That is where Windows lives. Something has to start before it. Click the small partitions.
~ ans recovery: That one is for repairs. Click the first partition.
## del > What deleting does
Files are stored in **blocks**. The recycle bin only moves a file. Emptying it removes the name and marks the blocks as free. Watch what happens to the coloured squares.
? It takes two steps, just like on your own computer.
? Press × beside the file. It moves to the recycle bin, and its squares do not change at all.
? Press × beside **payroll-notes.txt**, then **Empty recycle bin**. The squares are hatched now: free, but still holding the old data.
~ if disk.binned:payroll-notes.txt: It is in the recycle bin now. Press Empty recycle bin to delete it.
# Bring it back
## rec > What deleting does
The system forgot the file, but the bytes are still there. Click the hatched red squares and read them. Then put them in the order that makes sense as text, like pages that fell on the floor.
? Look for the hatched red squares. There are three.
? Click one, read the text on the right and press **Add to recovery**. Do that for all three. Then put them in reading order with the arrows.
? The order is block **141**, then **38**, then **207**. Press **Rebuild file**.
~ if disk.wrongorder: These are the right three pieces in the wrong order. Which one starts with a title? Which one says END OF FILE?
## flag > What deleting does
Rebuilding files without help from the file system is called **carving**. Investigators do it every day. The password is in the text you just recovered.
? Read the rebuilt text from the beginning.
? It mentions an archive password. It starts with SHELLSCHOOL and runs across the edge of two blocks.
? Copy **SHELLSCHOOL{deleted_is_not_gone}** from the text, with the brackets.
# Destroy it properly
## wipe > Erasing properly
To really erase data on a hard disk, you have to write something else over it. On an SSD this is not reliable, so encrypt the drive from the first day instead.
? The button is on the left, below the recycle bin.
? Freeing a block does not clean it. Writing zeros over it does.
? Press **Overwrite free space** and watch the hatched squares disappear.
## no > Erasing properly
Always test that a clean-up worked. Use the same three blocks and press Rebuild file once more.
? Your three blocks are still in the recovery list.
? Click one of them first. Its contents are zeros now.
? Press **Rebuild file** again. This time there is nothing to recover.
