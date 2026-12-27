# Finding your way around

One big tree of folders. Learn to move through it, list it properly and spot what is hidden.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/02-finding-your-way) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look around

### 1. Ask which folder you are in

You are always inside some **folder**, and commands work there unless you say otherwise. `pwd` prints the full path of that folder.

```
pwd
```

### 2. Go to the top of the tree and list it

Linux has no drive letters. Everything hangs from one folder at the top, called `/`. `cd` changes folder and `ls` lists what is in it.

```
cd /
ls
```

### 3. Go to `/var/log` using its full path

A path that starts with `/` is **absolute**: it begins at the top and works from anywhere. For example, `/etc/ssh` is the folder ssh inside etc.

```
cd /var/log
```

### 4. Which is the largest file in this folder?

`ls -l` adds details to each name. With `-h` the sizes are easy to read, and with `-S` the largest comes first. Options can be joined, like `ls -lt`.

- Make sure you are in /var/log. Then list it so that the largest comes first.
- Three options together: `-l` for details, `-h` for readable sizes, `-S` for sorting by size. They can be joined.

**Answer:** `auth.log`

## Move quickly

### 5. Go up two folders in one step

`..` means the folder above. You can join steps with slashes, so `../..` goes up two at once.

```
cd /var/log
cd ../..
```

### 6. Jump back to where you were

When you work in two places, `cd -` jumps back to the previous one. Use it again and you are back where you started.

```
cd -
```

### 7. Go home in the fewest keys

Your own files live in your **home folder**. It has a short name, `~`. And `cd` with nothing after it always goes there.

```
cd
```

## Find what is hidden

### 8. Your home has a hidden folder. Find it and read the letter inside

Names that start with a dot are left out of a normal listing. That keeps settings out of your way, and it is also an easy place to hide things. The option `-a` shows all of them.

- A normal `ls` does not show everything. Which option shows names that start with a dot?
- Type `ls -a` in your home. You see a folder that was not there before. Look inside it.

**Answer:** `SHELLSCHOOL{dots_hide_names}`

### 9. How many files are there under `/srv`, counting all folders?

`tree` draws a folder with everything below it, and counts at the end. The last line gives folders first, then files.

- There is a command that draws folders like a family tree.
- Type `tree` and the folder you want to see. The totals are on the last line.

**Answer:** `5`

### 10. Visit `/etc` with `pushd`, then come back with `popd`

`pushd` goes to a folder and remembers where you came from. `popd` takes you back. It helps when you want to visit several places and return in order.

```
pushd /etc
popd
```

### 11. Which top-level folder holds system-wide settings?

Every Linux system uses the same main folders, so knowledge from one server works on the next. You were just in the one for settings.

- You went there a moment ago with pushd.
- Its name sounds like "et cetera". Nearly every program keeps its settings there.

**Answer:** `/etc`
