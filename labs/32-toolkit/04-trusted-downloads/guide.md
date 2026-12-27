# Three mirrors
## sums > Complete is not the same as genuine
A **checksum** is the fingerprint of a file. `sha256sum -c` reads a list and checks every file on it. Do that in each of the three folders.
? Go into a folder with `cd mirror-a`, and check the list with `sha256sum -c SHA256SUMS`. Then the next one.
? All at once: `for m in mirror-*; do (cd $m && sha256sum -c SHA256SUMS); done`
? It says OK in all **3** folders. That sounds good, but wait.
! for m in mirror-*; do (cd $m && sha256sum -c SHA256SUMS); done
~ cmd /^sha256sum -c mirror-/: The list names the file without a folder, so `sha256sum` has to run inside that folder. Use `cd` first.
~ ans 1: Did you look into all three folders?
## differ > Complete is not the same as genuine
Three times the same name, three times OK. Now compare the files with each other, not each one with its own list.
? `sha256sum` can take several files at once.
? `sha256sum mirror-*/anchor-3.2.tar.gz`
? Three different hashes, so there are **3** different archives. At most one of them can be right.
! sha256sum mirror-*/anchor-3.2.tar.gz
~ ans 2: Compare the first characters of all three lines.
~ ans 1: They have the same name. Look at the hashes.
## key > Is it the right key?
The maker signs the list of checksums. To check that, you need the public key, and you must be sure that it is the right one. That is why you compare places that do not depend on each other.
? `cat ~/keys/anchor.pub` shows the key in the last line. Then look at the other three files.
? `grep` with the key as the search text finds the files that contain it. With `-L` it prints the ones that do not.
? The key in **forum-post.txt** is another one. "The key has changed, use this one now" is what an attacker would write.
! grep -L "$(tail -1 ~/keys/anchor.pub)" ~/keys/printed-manual.txt ~/keys/conference-slide.txt ~/keys/forum-post.txt
~ ans website.txt: That file is about the packages for apt. You need it later in this lab.
~ ans anchor.pub: Manual and slide show the same key as this file. Which place is alone?
## sign > minisign
Now the signature. If somebody has changed the list, the signature does not fit any more, because only the maker can make a new one.
? The command is `minisign -Vm FILE -p KEY`.
? Do it for `mirror-a/SHA256SUMS`, `mirror-b/SHA256SUMS` and `mirror-c/SHA256SUMS`, always with `-p ~/keys/anchor.pub`.
? In **mirror-b**, it says "Signature verification failed".
! for m in mirror-*; do echo $m; minisign -Vm $m/SHA256SUMS -p ~/keys/anchor.pub; done
~ ans mirror-c: This one is verified. Something else is strange there, that is the next task.
~ cmd /minisign -Vm \S+ *$/: Without `-p`, minisign looks for a file `minisign.pub` here. Tell it where the key is: `-p ~/keys/anchor.pub`.
~ cmd /minisign .*anchor-3\.2\.tar\.gz/: The maker has signed the list, not the archive. Verify `SHA256SUMS`.
## old > minisign
A valid signature says: this came from the maker. It does not say: this is the newest. Read the **trusted comment**, which is signed as well.
? Look at the last output again, at the line "Trusted comment" for mirror-c.
? The file is called anchor-3.2, but what did the maker sign?
? The comment says anchor **3.1**, released 2025-04-02. Somebody has given you an old version under a new name.
! minisign -Vm mirror-c/SHA256SUMS -p ~/keys/anchor.pub
~ ans 3.2: So says the name of the file, and everybody can rename a file. Read the trusted comment.
## away > Complete is not the same as genuine
Wrong files that lie around get used, some day, by somebody in a hurry.
? `rm -r` deletes folders.
? Only mirror-a is right.
? `rm -r mirror-b mirror-c`
! rm -r mirror-b mirror-c
~ if gone(/home/learner/downloads/mirror-a): The good one is gone! Use the reset button of the lab.
# Unpack and keep
## unpack > Complete is not the same as genuine
List before you unpack. An archive without a folder of its own spreads its files everywhere, and a careless one can even contain paths that lead out of the folder.
? `tar -tzf ARCHIVE` lists, `tar -xzf ARCHIVE -C FOLDER` unpacks into a folder. The folder must exist.
? `mkdir ~/tools`, then list, then unpack.
? `mkdir -p ~/tools && tar -tzf mirror-a/anchor-3.2.tar.gz && tar -xzf mirror-a/anchor-3.2.tar.gz -C ~/tools`
! mkdir -p ~/tools
! tar -tzf mirror-a/anchor-3.2.tar.gz
! tar -xzf mirror-a/anchor-3.2.tar.gz -C ~/tools
~ if exists(/home/learner/tools/anchor-3.2/anchor): Unpacked. But you did not look inside first. Do it now: `tar -tzf mirror-a/anchor-3.2.tar.gz`.
~ if exists(/home/learner/downloads/anchor-3.2) || exists(/home/learner/downloads/mirror-a/anchor-3.2): You have unpacked it here. The folder `~/tools` is the place: use `-C ~/tools`.
## note > Complete is not the same as genuine
In a year, you will find this program on the disk and ask yourself if it is still the one that you have checked. One line answers that.
? `sha256sum` prints the line that you need.
? Send it into the file with `>`, or `>>` if you want to add more later.
? `sha256sum mirror-a/anchor-3.2.tar.gz >> ~/tools/SHA256SUMS`
! sha256sum mirror-a/anchor-3.2.tar.gz >> ~/tools/SHA256SUMS
~ if exists(/home/learner/tools/SHA256SUMS): The list is there, but the hash of the good archive is not in it. Take the file from mirror-a.
# Quick ways and package sources
## script > Quick installers
The page of the project also offers a script. Many people pipe such a thing straight into a shell. You read it.
? `cat install.sh`. Look for `sudo`.
? One line writes something under `/etc/sudoers.d`. The file decides who may use `sudo`, and how.
? It is **/etc/sudoers.d/99-anchor**, with NOPASSWD: ALL. From then on, every program that you start could become root without asking.
! cat install.sh
~ if tried(/^(bash|sh|\.\/|sudo).*install\.sh/): You have started it! Then your `sudo` now needs no password. Delete the file `/etc/sudoers.d/99-anchor`, and next time read first.
~ ans ~/.local/bin/anchor: That is the program itself. Look for the line with `sudo`.
## trust > Complete is not the same as genuine
Six ways to get a program, and three answers. Ask yourself each time what you really know about the maker and about the way here.
? Open the **Case Desk**. Good means: signed by somebody whose key you know already.
? A pipe into a shell with root and a cracked program are never right.
? Good: apt, and the release with the known key. After checking: the tar.gz with a checksum, and the file of a colleague. No: the other two.
~ if deck.trust == no: Some cards need another look. The reason stands on each of them.
## finger > When a key changes
You compare a key with the website as in module 20: `gpg --show-keys`, and `cat ~/keys/website.txt`. Here comes the harder case. A real change of a key is signed with the **old** key, because only its owner can do that.
? Import the key that you know, then verify both notices with it: `gpg --verify SIGNATURE FILE`.
? `gpg --import ~/keys/harbour-tools.asc`, then `gpg --verify ~/keys/notice-1.txt.asc ~/keys/notice-1.txt`, and the same with 2.
? "Good signature" stands only below **notice-2.txt**. The first one is signed with an unknown key: its own new one. That proves nothing.
! gpg --import ~/keys/harbour-tools.asc
! gpg --verify ~/keys/notice-1.txt.asc ~/keys/notice-1.txt
! gpg --verify ~/keys/notice-2.txt.asc ~/keys/notice-2.txt
~ ans notice-1.txt: "No public key": it is signed, but with a key that nobody knows. Everybody can make a key with this name.
~ ans both: Both have a signature. But which one fits to the key that you know already?
~ cmd /^gpg --verify \S+notice-\d\.txt$/: Name both files: first the signature `.asc`, then the text.
## source > Package sources
Two steps: the key goes into a folder that belongs to root, and the source names this key. The key is then good for this source and for nothing else.
? `sudo gpg --dearmor -o /etc/apt/keyrings/harbour-tools.gpg ~/keys/harbour-tools.asc` stores the key in the binary form.
? Then edit `/etc/apt/sources.list.d/harbour-tools.list` with `sudo nano`. Between `deb` and `http` comes `[signed-by=/etc/apt/keyrings/harbour-tools.gpg]`.
? `sudo sed -i 's#^deb http#deb [signed-by=/etc/apt/keyrings/harbour-tools.gpg] http#' /etc/apt/sources.list.d/harbour-tools.list`, then `sudo apt update`
! sudo gpg --dearmor -o /etc/apt/keyrings/harbour-tools.gpg ~/keys/harbour-tools.asc
! sudo sed -i 's#^deb http#deb [signed-by=/etc/apt/keyrings/harbour-tools.gpg] http#' /etc/apt/sources.list.d/harbour-tools.list
! sudo apt update
~ if size2(/etc/apt/keyrings/harbour-tools.gpg) && has(/etc/apt/keyrings/harbour-tools.gpg, /BEGIN PGP/): A file that ends in `.gpg` must be binary: use `sudo gpg --dearmor`, or keep the name `.asc`.
~ cmd /trusted=yes/: That switches the check off instead of making it work. Use `signed-by=` with the key.
~ cmd /^gpg --dearmor/: The folder belongs to root. Use `sudo`.
~ cmd /apt-key/: `apt-key` is out of date, and it makes the key valid for all sources. Use a file in `/etc/apt/keyrings` and `signed-by`.
~ if has(/etc/apt/sources.list.d/harbour-tools.list, /signed-by/) && !exists(/etc/apt/keyrings/harbour-tools.gpg): The source names a key that is not there. Make the file with `sudo gpg --dearmor -o /etc/apt/keyrings/harbour-tools.gpg ~/keys/harbour-tools.asc`.
~ if exists(/etc/apt/keyrings/harbour-tools.gpg) && !has(/etc/apt/sources.list.d/harbour-tools.list, /signed-by/): The key is in place. Now the source has to name it, with `signed-by=` in square brackets after `deb`.
~ if gone(/etc/apt/sources.list.d/harbour-tools.list): Without the source, the error is gone, and so are the packages of Harbour Tools. Put the line back, with `signed-by`.
## up > Stay up to date
The lists are fresh now, and two packages have security updates. Do that before an engagement, never in the middle of one.
? `apt list --upgradable` shows them.
? One command installs all of them.
? `sudo apt upgrade`
! sudo apt upgrade
~ cmd /^apt (upgrade|update)/: That needs the rights of root. Put `sudo` in front.
