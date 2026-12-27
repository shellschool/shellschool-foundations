# Snapshots and a safe test lab

Go back in time, copy whole machines, close every bridge to your own computer, and only then start a program that nobody trusts.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/02-snapshots) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Go back in time

### 1. Take a snapshot of `testbox` and call it `clean`

Before you try anything, keep the present. A snapshot stores the disk, the settings and, because testbox is running, also the memory. It takes a moment, because nothing is copied. Later changes go into a new file.

```
slipway snapshot testbox take clean
```

### 2. Now break something. In the window of `testbox`, delete the whole folder `Documents`

This is the good part: you may break things. Delete the folder with the documents. On a real computer this would hurt, because `rm` has no way back. Here you have one.

```
slipway startvm testbox --type separate
[vmwin] rm -r ~/Documents
```

### 3. Power `testbox` off, restore `clean`, and start it again

Now return. The hypervisor forgets everything that was written after the snapshot. A running machine cannot be exchanged under its own feet, so it has to be off. After restoring it is Saved, and when you start it, it wakes up at the old moment.

```
slipway controlvm testbox poweroff
slipway snapshot testbox restore clean
slipway startvm testbox
```

### 4. `testbox` was back without a boot, so the snapshot has kept its memory as well. Which ending does the file with the memory have?

On the host, all of this is only files. One holds the disk as it was, one the changes since then, and one the memory. The memory of a machine can contain passwords and keys, so this file is as secret as the machine itself.

- Use the terminal of bench01: `ls -lh ~/VMs/testbox/Snapshots`
- The long name in brackets is the ID of the snapshot. One file has the size of the memory of testbox, 2 GB.

**Answer:** `.sav`

## Close the doors

### 5. Close the two bridges to bench01: the shared folder and the shared clipboard

testbox and bench01 share a folder and the clipboard. That is comfortable, and it is a way out for any program inside. In the shared folder lies the berth plan, and testbox may change it. Close both.

```
slipway sharedfolder remove testbox --name share
slipway controlvm testbox clipboard mode disabled
```

### 6. Cut the network, too. `testbox` must reach neither the internet, nor the office, nor bench01

A program that finds a network can spread, send files away, or load more of itself. NAT does not help here: the machine can still reach the office. The page Tools shows who can reach whom.

```
slipway controlvm testbox nic1 intnet lab
```

### 7. Take another snapshot in this safe state, called `before sample`

The first snapshot still has the open doors in it, because a snapshot also keeps the settings. So take a new one now, in the safe state.

```
slipway snapshot testbox take "before sample"
```

## Watch the stranger

### 8. Start the unknown program in `testbox`: `~/Downloads/tide-viewer.sh`

Everything is closed, and you can return at any time. Now start the program, and act like the customer: it looks harmless.

```
slipway startvm testbox --type separate
[vmwin] ~/Downloads/tide-viewer.sh
```

### 9. Look at the files in `~/Documents` of `testbox`. What did the program add to every name?

The program showed the tide, and did something else at the same time. Look at the files of the user. Programs that lock files and ask for money are called **ransomware**. This one only renames them.

- List the folder Documents in testbox.
- `ls ~/Documents`. What is new at the end of each name?

**Answer:** `.locked`

### 10. It also wants to start again at every login. Which file did it change for that?

Unwanted programs want to survive a restart. That is called **persistence**. A simple way is a line in a file that the shell reads at every login. New dates show you where something changed.

- `ls -lat ~` lists everything, hidden files too, with the newest on top.
- One of the hidden files belongs to bash, and is read at every start. Look at its end with `tail`.

**Answer:** `.bashrc`

### 11. Read the program. Which server does it want to call?

This program is a script, so you can read it like a letter. With other programs you would watch the network instead. The address is what the defenders need: they can block it, and look in the logs who has already called it.

- `cat ~/Downloads/tide-viewer.sh`
- The last line uses `curl`.

**Answer:** `cargo-tracker.example`

### 12. Throw all of this away: go back to `before sample`

You have seen three things. Are there more? You cannot be sure, and so you do not repair. You go back.

```
slipway controlvm testbox poweroff
slipway snapshot testbox restore "before sample"
```

## Make copies

### 13. Paige wants a test machine too. Make a full clone of `testbox`, called `paige-box`

A clone is a complete second machine. The original must not run, so that its disk stands still. A full clone is independent, and Paige can keep it even if you delete testbox.

```
slipway clonevm testbox --name paige-box --register
```

### 14. Inside, the copy still believes that it is `testbox`. Start it, and give it its own host name, `paige-box`

The copy got a new MAC address. But inside, it still has the old name, and in the logs nobody could tell the two apart. The host name is set inside the machine.

```
slipway startvm paige-box
[vmwin] sudo hostnamectl set-hostname paige-box
```
