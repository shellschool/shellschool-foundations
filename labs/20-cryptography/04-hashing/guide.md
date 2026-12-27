# Fingerprints
## sum > What a hash is
A **hash** turns any data into a short number. It is like a fingerprint: small, but it belongs to exactly this file. The same file gives the same hash on every computer in the world.
? The name of the command is the name of the hash, with `sum` at the end.
? `sha256sum letter.txt`
? The first 8 characters are **fa8a5379**.
! sha256sum letter.txt
~ cmd /^md5sum/: That is MD5. Use `sha256sum`.
## len > What a hash is
The length says nothing about the data. That is useful: a hash of a film fits on a sticky note. It is also how you recognise a hash. 64 hex digits are probably SHA-256.
? Try something tiny: `echo a | sha256sum`. Compare the length with the last hash.
? Count them by machine: `echo a | sha256sum | cut -d' ' -f1 | tr -d '\n' | wc -c`.
? It is always **64**, which are 256 bits.
! echo a | sha256sum | cut -d' ' -f1 | tr -d '\n' | wc -c
~ ans 256: 256 bits, yes. Each hex digit holds 4 bits, so how many digits?
~ ans 65: You counted the new line too. Remove it with `tr -d '\n'`.
## flip > One bit changes everything
Now look inside. The Hash Viewer shows your message as bits. One click changes a single bit, as small as a change can be. Watch what the hash does.
? Open the **Hash Viewer** with the blue icon. The rows of 0 and 1 are your message.
? Click any 0 or 1. The orange dots below are the bits of the hash that changed.
? Click five different ones, and read the blue line each time.
~ if hash.flips >= 1: Good. Go on with other bits. You need five in all.
## half > One bit changes everything
It is never one bit, and never all of them. A good hash behaves as if a coin was thrown for each bit. That is why similar files do not have similar hashes.
? Read the blue line for each of your clicks. The numbers are close together.
? A coin for every bit means one half.
? About **128** of 256.
~ ans 256: All of them would be a pattern too. Read the blue line.
~ ans 1: One bit of the message, but how many of the hash?
# Check files
## check > Check a list of files
Lily made a list when the files were right. The command can read this list, calculate every hash again and compare. So you find a change even if the size and the date look the same.
? The files are in `shipping`. Go there first, because the list contains only names.
? The option is `-c`, for check.
? `cd shipping`, then `sha256sum -c SHA256SUMS`. It says that **rates.csv** has FAILED.
! cd shipping
! sha256sum -c SHA256SUMS
! cd ..
~ cmd /^sha256sum -c shipping\//: The list has names without folders, so the command looks in the wrong place. First `cd shipping`.
~ cmd /^sha256sum SHA256SUMS/: That makes a hash of the list. To check the files in it, add `-c`.
## list > Check a list of files
Do the same for the archive, before somebody changes it too. Keep such a list in another place. Whoever can change the files can also change a list that lies beside them.
? Go to `archive`, and make the hashes of all `.txt` files with one command.
? The arrow writes them into a file: `> SHA256SUMS`.
? `cd ~/hashing/archive`, then `sha256sum *.txt > SHA256SUMS`
! cd ~/hashing/archive
! sha256sum *.txt > SHA256SUMS
! cd ..
~ if has(/home/learner/hashing/archive/SHA256SUMS, /SHA256SUMS$/m): The list contains itself, because `*` found it as well. Use `*.txt`.
~ if exists(/home/learner/hashing/archive/SHA256SUMS): The list is there, but it does not have the six lines yet. Is every `.txt` file in it?
~ cmd /^md5sum/: Take `sha256sum`. MD5 is not safe any more.
## dup > Find equal files
A copy under another name looks like a different file, but not to a hash. Backup programs use this to save each content only once. Investigators use it to find a known file on a disk with a million files.
? Equal files have equal hashes. Make the list, and put equal ones side by side.
? `sort` does that. You can compare the first column by eye, there are only six.
? `cd archive`, `sha256sum *.txt | sort | uniq -w64 -D` shows 2019-03.txt and **2022-05.txt**.
! sha256sum archive/*.txt | sort | uniq -w64 -D
~ ans 2019-03.txt: That is the one you know. What is the name of its twin?
~ cmd /uniq -d$/: `uniq` compares whole lines, and the names differ. `-w64` compares only the hash.
## dl > Check a download
A **mirror** is a server that offers copies of downloads. You have to trust it, unless you check. The maker shows the right hash on the website. One of your two files does not match, and you should never start that one.
? Read `download/website.txt`. Then make the hash of both files.
? `sha256sum download/*/*.run` shows both, one under the other.
? The hash from the website belongs to the file from **mirror-b**.
! cat download/website.txt; sha256sum download/*/*.run
~ ans mirror-a: Compare again, all the way. Which of the two is equal to the number on the website?
# Broken fingerprints
## md5 > Collisions
**MD5** was the standard for years, and you still find it everywhere. In 2004, researchers published two different blocks of data with the same MD5 hash. These are the original ones.
? The command is `md5sum`, and it takes several files.
? `md5sum contract-a.bin contract-b.bin`
? Both start with **790540**.
! md5sum contract-a.bin contract-b.bin
~ cmd /^sha256sum contract/: That is for the next task. Take `md5sum` here.
## differ > Collisions
Equal MD5, so equal files? No. This pair is a **collision**. Somebody who trusts MD5 would accept the wrong contract. A good hash still tells them apart.
? Compare the bytes with `cmp`, or make a hash that is not broken.
? `cmp contract-a.bin contract-b.bin` finds the first different byte.
? `sha256sum contract-a.bin contract-b.bin` gives two different hashes.
! sha256sum contract-a.bin contract-b.bin
~ cmd /^sha1sum/: They differ here. But SHA-1 has been broken since 2017. Take `sha256sum`.
## coll > The birthday problem
SHA-256 has no known collision. But you can make it weak: the viewer cuts it after a few bits. Now you see how the length protects. Finding **any** two equal hashes is much easier than you would think.
? Hash Viewer, tab **Short hashes**. Choose 24 bits.
? Press **Find any two that are equal**.
? 24 bits have 16 million possible values, but the search needs only about 5000 tries.
~ if hash.collision >= 12: Found, but with fewer bits. Choose 24 bits and search again.
## pre > The birthday problem
Now the harder question. The hash is given, and you need a message that fits it. An attacker who wants to replace **your** file has to do this. Compare the number of tries with the last task.
? Set the bits to 16. The other button is for this.
? Press **Find one that fits a given hash**.
? It takes about 65,000 tries, while any two equal ones need only about 320. With 256 bits, neither is possible.
~ if hash.preimage == 12: Found with 12 bits. Do it with 16.
# Small secrets
## gate > Small secrets do not hide
A guard stored only the hash of the gate code, to be safe. Going backwards is impossible. But there are only 1000 codes, so you go forwards with all of them. This is how leaked password lists are opened too.
? Make the hash of every code from 000 to 999, and compare it with the one in the file. A loop does that.
? `seq -w 0 999` counts with leading zeros. `printf %s` prints a code without a new line. Then let `grep` look for the hash from the file.
? `for c in $(seq -w 0 999); do printf %s $c | sha256sum | grep -q $(cat gate.hash) && echo $c; done` prints **472**.
! for c in $(seq -w 0 999); do printf %s $c | sha256sum | grep -q $(cat gate.hash) && echo $c; done
~ cmd /for .*echo \$\w+ *\| *sha256sum/: `echo` adds a new line, so every hash is another one. Use `printf %s` or `echo -n`.
~ cmd /seq 0 999|\{0\.\.999\}/: Codes such as 007 have leading zeros. `seq -w 0 999` prints them.
