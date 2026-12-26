# Build a case folder
## mk > Commands
`mkdir` makes folders. With `-p` it also makes the ones above if they are missing. Braces write out several names at once: `mkdir -p trip/{maps,photos}` makes both inside `trip`.
? Make sure you are in your home: type `cd`. Then think of one command that makes several folders.
? With braces, `mkdir trip/{a,b}` means "trip/a and trip/b". `-p` also makes `trip` if it is missing. No spaces inside the braces.
? Type `mkdir -p case/{logs,notes,evidence}`, then `ls case` to check.
! cd
! mkdir -p case/{logs,notes,evidence}
~ cmd /^mkdir case$/: One down. Now add the three folders inside it, for example with `mkdir case/{logs,notes,evidence}`.
~ cmd /\{[^}]*, /: No spaces inside the braces. The shell splits words at spaces.
~ cmd /^mkdir (?!.*-p).*case\//: If case does not exist yet, add `-p` so that it is made as well.
## touch > Commands
`touch` creates an empty file, or updates the date of one that exists. Give it the path where the file should be.
? The command that "touches" a file creates it if it does not exist.
? Write the whole way to the new file: the folder, then the folder inside, then the name.
? Type `touch case/notes/day1.txt`
! touch case/notes/day1.txt
~ cmd /^touch day1/: The file is in your home now. Give the path as well: `touch case/notes/day1.txt`.
~ cmd /^mkdir .*day1/: That makes a folder. For an empty file, use `touch`.
## cp > Many names at once
`cp` copies. First what, then where. A **wildcard** saves typing: `*.txt` stands for every name that ends in .txt. Try `echo inbox/*.log` first to see what it will match.
? All three names end in the same four characters.
? `*.log` stands for all of them. The files are in inbox, so put `inbox/` in front. The target comes last.
? Type `cp inbox/*.log case/logs/`. The shell turns the star into the three names before `cp` starts.
! cp inbox/*.log case/logs/
~ cmd /^mv /: That moves the files, and the originals are gone. Move them back, then use `cp`.
~ cmd /^cp \*\.log/: You are not in the inbox folder. Put the folder in front: `inbox/*.log`.
~ prog cp
## mv > Commands
`mv` moves a file. If the target ends in a new name, it is renamed on the way. Moving and renaming are the same thing to Linux.
? Moving and renaming is one command.
? First the file as it is now, then the place and the new name.
? Type `mv inbox/photo.jpg case/evidence/door.jpg`
! mv inbox/photo.jpg case/evidence/door.jpg
~ cmd /^mv \S*photo\.jpg \S*evidence\/?$/: It moved, but it kept its old name. Rename it: `mv case/evidence/photo.jpg case/evidence/door.jpg`.
~ cmd /^cp .*photo/: That made a copy, so the original is still in inbox. Use `mv`, or remove the original.
# Tricky names
## sp > Awkward names
The shell splits a line at every space, so `my file.txt` looks like two names. Quotes keep it together: `"my file.txt"`. The Tab key also does this for you.
? Type `ls inbox` first and look at the name. How would the shell know that it is one name and not two?
? Quotes keep it together. Put them around the whole path, and leave the target outside.
? Type `cp "inbox/meeting notes.txt" case/notes/`
! cp "inbox/meeting notes.txt" case/notes/
~ cmd /^cp [^"'\\]*meeting notes/: The shell saw two names there. Put quotes around the whole path.
## what > Commands
The ending of a name proves nothing. `file` looks at the first bytes and tells you what is really inside.
? There is a command that looks inside and tells you the type. Its name is very simple.
? It is called `file`. Give it the path to the mystery.
? `file inbox/mystery` says "PNG image data", so it is a **PNG**.
~ ans jpg: Not quite. Run `file inbox/mystery` and read the first word after the name.
~ ans jpeg: Not quite. Run `file inbox/mystery` and read the first word after the name.
## rmd > Commands
`rmdir` only removes empty folders, which makes it safe. `rm -r` removes a folder and everything in it, with no undo. Look with `ls` before you use it.
? Two folders, two different commands. One is empty and one is not.
? `rmdir` refuses if there is something inside, which protects you. For the other folder you need `rm` with an option that means "and everything in it".
? Type `rmdir inbox/empty`, then `rm -r inbox/tmp`
! rmdir inbox/empty
! rm -r inbox/tmp
~ cmd /^rmdir .*tmp/: That folder is not empty, so `rmdir` refuses. Use `rm -r` for it.
~ cmd /^rm (?!.*-\w*r).*(tmp|empty)/: `rm` alone does not remove folders. Use `rmdir` for the empty one and `rm -r` for the other.
~ cmd /^rm -\w*r.*empty/: It is gone, but this time use `rmdir` for an empty folder. Make a new one with `mkdir inbox/empty` and try.
## dash > Awkward names
Options start with a dash, so `rm` takes this name for an option. Give it a path in front of the name, or write `--` first, which means "no more options".
? `rm` sees the dash first and thinks an option is coming. How can you make sure that the dash is not at the beginning?
? Write a path in front of the name, such as `./name` or `folder/name`.
? From your home, type `rm inbox/-old.txt`. Inside inbox, `rm ./-old.txt` works too.
! rm inbox/-old.txt
~ cmd /^rm ["']?-old/: `rm` thinks -old.txt is an option. Quotes do not help, because the shell removes them. Put a path in front of the name.
# Two names, one file
## ln > Links and inodes
A **symbolic link** is a signpost that points to another file. Write the target first, then the name of the link: `ln -s /var/log logs`.
? You need `ln` with the option for a symbolic link.
? The order is: `ln -s`, then where it should point, then the name of the link.
? Go home with `cd`, then type `ln -s case/notes/day1.txt today`. `ls -l` shows it with an arrow.
! cd
! ln -s case/notes/day1.txt today
~ cmd /^ln (?!.*-s).*today/: That made a hard link. Remove it, and add `-s` for a signpost.
~ cmd /^ln -s (~\/)?today/: The order is the other way round: first the target, then the new name.
## hard > Links and inodes
A **hard link** is a second name for the same data. Both names are equal, and the data stays until the last name is gone. It is the same command, without `-s`.
? It is the same command as before, without one option.
? First the file that exists, then the second name for it.
? Type `ln case/logs/door.log case/evidence/door.log`. Now `ls -li case/logs case/evidence` shows the same first number for both.
! ln case/logs/door.log case/evidence/door.log
~ cmd /^cp .*door\.log/: That is a copy, with its own data. Remove it and use `ln` instead.
~ cmd /^ln -s .*door/: That is a signpost. Remove it, and leave out `-s`.
## bak > Commands
`cp` skips folders unless you say `-r`, for **recursive**: the folder and everything below it. Make a copy like this before you change something important.
? `cp` can copy folders too, if you tell it to go inside.
? The option is `-r`, for recursive.
? Type `cp -r case case-backup`
! cp -r case case-backup
~ cmd /^cp case /: `cp` left out the folder. Add `-r`.
~ prog cp
