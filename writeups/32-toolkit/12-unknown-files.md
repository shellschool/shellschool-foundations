# Handling unknown files safely

Prepare a machine without a way out, bring a suspicious file into it in a locked archive, read it without starting it, and pass the result on so that nobody can click on it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/12-unknown-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Is the alarm working?

### 1. `test/eicar.com` is the test file for virus scanners. Its SHA-256 is known all over the world. What are the first 8 characters?

Before you trust a scanner, test it. For that there is a file that does nothing and that every scanner in the world has to report. Its hash is always the same, so you can check that you have the real one.

- The program for hashes is `sha256sum`.
- `sha256sum test/eicar.com`

**Answer:** `275a021b`

### 2. Let `clamscan` look at the folder `test`. Under which name does it know the file?

Now the scanner. It loads its list of known malware, which takes a while on a real computer, and then it reads every file.

- `clamscan` takes a folder or a file.
- `clamscan test`, and look at the line that ends with FOUND.

**Answer:** `Eicar-Test-Signature`

### 3. Now `clamscan invoice-viewer.7z`. It says OK, because it cannot look inside. Let it report encrypted archives at least

"OK" from a scanner can mean two things: I have looked and found nothing. Or: I could not look. Make it tell you the difference.

```
clamscan invoice-viewer.7z
clamscan --alert-encrypted=yes invoice-viewer.7z
```

## Receive

### 4. Files like this are locked with the usual password `infected`. **List** the content, without unpacking. What is the name of the script?

You may look at the list of names. Unpacking is for later, and for another computer.

- `7z l` lists. The password follows directly after `-p`, without a space.
- `7z l -pinfected invoice-viewer.7z`

**Answer:** `invoice-viewer.sh`

### 5. Write the archive into `LOG.md`: date, file, the first 16 characters of its SHA-256, and from whom

Next month, the same file will come from somebody else. With the hash in your log, you recognise it in a second, whatever it is called then.

```
echo "| 2026-11-18 | invoice-viewer.7z | $(sha256sum invoice-viewer.7z | cut -c1-16) | Northpier |" >> LOG.md
```

### 6. Has somebody else seen it already? `known.txt` is a list that firms share: hashes and names, no files. Under which name does it know the archive?

A hash gives nothing away: nobody can make the file out of it. That is why firms may share such lists, and why you search for the hash long before you upload a file.

- `sha256sum invoice-viewer.7z` gives the hash. `grep` searches for it.
- `grep $(sha256sum invoice-viewer.7z | cut -d' ' -f1) known.txt`

**Answer:** `Paper Gull`

## The quarantine

### 7. Prepare `quarantine` as you learned it in module 7: host-only card, no shared folder, no shared clipboard. Start it, and take the snapshot `empty`

You did this in module 7, lab 2. The order is the same: first close every bridge while the machine is off, then start it, then the snapshot.

```
slipway modifyvm quarantine --nic1=hostonly --clipboard-mode=disabled
slipway sharedfolder remove quarantine --name=share
slipway startvm quarantine --type=headless
slipway snapshot quarantine take empty
```

### 8. Bring the **locked** archive into the machine with `scp`, to `192.168.56.120`. Then pull the cable: `quarantine` must not even reach kestrel any more

The host-only network leads only to kestrel, and only for this one moment. After the copy, the cable goes, and then the window is the only way in.

```
scp invoice-viewer.7z learner@192.168.56.120:
slipway controlvm quarantine setlinkstate1 off
```

### 9. In the window of `quarantine`, unpack the archive

Now the archive is where it can do no harm. The window of the machine is like a screen and a keyboard, more does not get through.

```
[vmwin] 7z x -pinfected invoice-viewer.7z
```

## Look and tell

### 10. There is also a `logo.png`. Stay in the window of `quarantine`, and ask `file` what it really is. Which kind of file? (three letters)

The ending of a name is only a part of the name. `file` looks at the first bytes instead, and there every kind of file has its own sign.

- In the window of quarantine: `ls`, then `file logo.png`.
- A real picture would begin with the letters PNG. This one begins with the sign of programs for Linux.

**Answer:** `ELF`

### 11. A program like this cannot be read like a script. But `strings` prints every readable text in it. With which server does it want to talk?

Even a finished program keeps its texts: addresses, paths, messages. The author needs them, so he cannot leave them out. He can hide them, and many do.

- `strings` prints all texts with four or more characters.
- In the window of quarantine: `strings logo.png`. Look for the line that begins with Host.

**Answer:** `files.paper-gull.example`

### 12. Now read the script `invoice-viewer.sh` in the window. Then write `result.md` on kestrel for the client: **both** servers, defanged, so that nobody can click on them, and what the script wants to steal

In module 7 you looked for the server and the place of the next start. Now the client needs to hear it, in a form that his mail program does not turn into links. More indicators mean more chances to find it.

```
[vmwin] cat invoice-viewer.sh
echo 'Paper Gull: invoice-viewer.sh sends ~/.ssh, ~/.password-store and ~/Documents to hxxp://203[.]0[.]113[.]99/gate/upload, and starts again from ~/.config/autostart. The false logo.png is a program and talks to files.paper-gull[.]example' > result.md
```

### 13. Make a signature of your own for the archive, `own.hsb`, and let `clamscan` find it with `-d`

Your scanner did not know this file. Now you teach it. With this one line, the client can search all his computers.

```
sigtool --sha256 invoice-viewer.7z > own.hsb
clamscan -d own.hsb .
```

### 14. Throw everything away: bring `quarantine` back to `empty`

You do not clean such a machine. You throw it away. Whatever you have overlooked is gone as well.

```
slipway controlvm quarantine poweroff
slipway snapshot quarantine restore empty
```
