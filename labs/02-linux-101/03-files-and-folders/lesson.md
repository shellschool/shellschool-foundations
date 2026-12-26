# Make, move and remove

## What you'll learn
- The seven commands you will use every day
- How to name many files at once
- What a file name really is

## Commands
| Command | Does |
|---|---|
| `touch a.txt` | Creates an empty file, or updates its date |
| `mkdir -p a/b/c` | Makes folders, and the ones above if needed |
| `cp a b` | Copies. `-r` for folders, `-i` to ask first, `-p` to keep dates and rights |
| `mv a b` | Moves or renames. It is the same thing |
| `rm a` | Removes. `-r` for folders, `-i` to ask first |
| `rmdir a` | Removes a folder, only if it is empty |
| `ln -s target name` | Makes a symbolic link |
| `stat a` | Everything the file system knows about a file |
| `file a` | Works out what is inside, whatever the name says |
| `mktemp` | Makes a temporary file with a name nobody can guess |
| `shred -u a` | Overwrites, then removes. Not reliable on SSDs |

## Many names at once
| Pattern | Matches |
|---|---|
| `*` | Anything, also nothing |
| `?` | Exactly one character |
| `[abc]`, `[0-9]` | One character from the set |
| `{a,b,c}` | Not a match: it writes out every version |

The **shell** replaces the pattern before the command runs. Try `echo *.log` to see what a command would get. Do that before every `rm` with a `*`.

## Awkward names
- **Spaces:** `"meeting notes.txt"` or `meeting\ notes.txt`.
- **Leading dash:** `./-old.txt`, or `rm -- -old.txt`. Two dashes mean "no more options".
- Linux cares about capitals. `Notes.txt` and `notes.txt` are two files.

## Links and inodes
A file's data and details live in an **inode**. A name in a folder only points to it.

- A **hard link** is a second name for the same inode. Remove one, the other still works.
- A **symbolic link** is a small file that holds a path. Remove the target and it breaks.

`ls -li` shows the inode number. The number after the permissions counts the names.

## Walkthrough
1. `mkdir -p case/{logs,notes,evidence}`
2. `touch case/notes/day1.txt`
3. `cp inbox/*.log case/logs/`
4. `mv inbox/photo.jpg case/evidence/door.jpg`
5. `cp "inbox/meeting notes.txt" case/notes/`
6. `file inbox/mystery`: PNG image data.
7. `rmdir inbox/empty`, then `rm -r inbox/tmp`
8. `rm inbox/-old.txt`
9. `ln -s case/notes/day1.txt today`
10. `ln case/logs/door.log case/evidence/door.log`
11. `cp -r case case-backup`

## Further reading
- [GNU Coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
