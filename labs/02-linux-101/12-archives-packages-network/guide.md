# Pack and unpack
## tar > Archives
`tar` puts a whole folder into one file, and gzip makes it smaller. The letters are a sentence: **c**reate, **z**ip, **f**ile. Write the archive first and the folder after it.
? Three letters: create, zip, file.
? First the letters, then the name of the archive, then the folder. The archive ends in .tar.gz.
? `tar -czf project.tar.gz project`
! tar -czf project.tar.gz project
~ cmd /^tar -?czf project project/: The name of the archive comes first: `project.tar.gz`, then the folder.
~ cmd /^tar -?cz project/: The `f` is missing. It says that a file name follows.
~ prog tar
## list > Archives
Change the **c** to **t** and tar shows the table of contents. Nothing gets written, so it is safe with an archive from a stranger.
? Only one letter changes. "t" is for table of contents.
? Replace the c with a t. You do not need the folder this time.
? `tar -tzf project.tar.gz`
! tar -tzf project.tar.gz
~ cmd /^tar -?x/: That unpacks it. To only look, use `t` instead of `x`.
## untar > Archives
**x** extracts. It unpacks into the folder you are in, unless you add `-C` and another folder.
? Make the folder first.
? Now the letter is x, for extract. `-C` with a capital C says where to unpack.
? `mkdir restored`, then `tar -xzf project.tar.gz -C restored`
! mkdir restored
! tar -xzf project.tar.gz -C restored
~ cmd /^tar -?\w*x(?!.*-C)/: It unpacked right here. Add `-C restored` to choose the folder.
~ cmd /-C restored/: Does the folder exist? Make it first with `mkdir restored`.
## gz > Archives
`gzip` works on one file and replaces it with a smaller one that ends in .gz. Old logs are often stored like this. `zcat` reads them directly.
? `gzip` replaces the file, so work on a copy: `cp notes.txt n.txt`.
? After `gzip n.txt` you have n.txt.gz. There is a `cat` for zipped files.
? `cp notes.txt n.txt`, `gzip n.txt`, `zcat n.txt.gz`
! cp notes.txt n.txt
! gzip n.txt
! zcat n.txt.gz
~ cmd /^gzip /: Packed. Now read it without unpacking: `zcat` and the name ending in .gz.
~ cmd /^cat .*\.gz/: Those are the packed bytes. Use `zcat`.
# Install software
## apt > Packages
On Ubuntu, software comes from a trusted, signed collection. `apt update` fetches the list of what is available, and `apt install` gets a package. Both change the system, so they need `sudo`.
? Refresh the list first, then install. Both need `sudo`.
? `sudo apt update`, and then `sudo apt install` and the name. Answer the question with y.
? `sudo apt update`, `sudo apt install htop`, then `y`. The password is `shellschool`.
! sudo apt update
! sudo apt install -y htop
~ cmd /^apt(-get)? /: Only root may change the system. Put `sudo` in front.
~ cmd /^sudo apt(-get)? install/: Installed. Now also run `sudo apt update`. Normally that comes first, so you get the newest version.
~ cmd /^sudo apt(-get)? update/: The list is fresh. Now install it: `sudo apt install htop`.
# Look at the network
## ip > Looking at the network
A computer can have several network cards. `lo` is a loop back to itself, and `eth0` is the real one. The address is on the line that starts with `inet`.
? Type `ip a`. Ignore the part about `lo`.
? Under `eth0`, find the line that begins with `inet`. The part after the slash is the size of the network.
? It is **10.20.4.17**.
~ ans 127.0.0.1: That is the loop back to itself. Look under eth0.
~ ans 10.20.4.255: That is the broadcast address. Yours comes right after `inet`.
## ss > Looking at the network
A **port** is a numbered door, and a service waits behind it. `ss -tln` lists the open ones. `0.0.0.0` means anybody may knock, and `127.0.0.1` means only this computer.
? List the services that wait for connections: `ss -tln`.
? Look at the column Local Address. Most say 0.0.0.0. One says 127.0.0.1.
? It is port **8712**. Nobody outside this computer can reach it, and that is a good thing.
~ ans 53: That one uses UDP and belongs to name lookup. Look at the TCP list: `ss -tln`.
~ ans 80: Everybody can reach that one, because it listens on 0.0.0.0.
~ ans 22: Everybody can reach that one, because it listens on 0.0.0.0.
## dns > Looking at the network
**DNS** is the phone book of the network: it turns names into addresses. `dig +short name` prints only the answer.
? You need a command that asks DNS.
? `dig +short` and the name prints just the address.
? `dig +short web01.harbourline.lab` prints **10.20.4.20**.
## curl > Moving data
`curl` fetches a web address and prints what comes back. An **API** answers in a format for programs, usually JSON: names and values in braces.
? Fetch the address and read what comes back.
? `curl http://api.harbourline.lab/v2/status`. In the answer, look for the part called "depots".
? north is up, south is up, and **east** is degraded.
~ cmd /^curl (?!http)/: Include `http://` in front.
~ ans north: That one is up. Which one is not?
## wget > Moving data
`wget` saves what it downloads as a file, with the same name as on the server. Read a download before you use it, especially a script.
? You want a file, not text on the screen.
? `wget` and the full address. The file lands in the folder you are in.
? `wget http://intranet.harbourline.lab/tools/checklist.txt`, then `cat checklist.txt`
! wget http://intranet.harbourline.lab/tools/checklist.txt
~ cmd /^curl (?!.*-\w*[oO]).*checklist/: That prints it on the screen. Add `-O` to save it, or use `wget`.
# Work on another computer
## ssh > Moving data
`ssh` opens a shell on another computer, and everything in between is encrypted. The first time, it shows the server's fingerprint and asks you to confirm. Watch the prompt: the name changes.
? `ssh`, then who you want to be, an @, and the name of the computer.
? `ssh learner@backup01`. Type `yes` for the fingerprint. The password is `shellschool`, and you do not see it while typing.
? When the prompt says backup01, type `ls /backups`, then `exit`.
! ssh learner@backup01
! ls /backups
! exit
~ if ssh && !left: You are on backup01 now. Look around with `ls /backups`, then type `exit`.
## scp > Moving data
`scp` copies files over ssh. The colon after the computer's name is what makes it another computer. Nothing after the colon means your home there.
? It works like `cp`, but the target is on another computer.
? The target is written as `user@computer:`. The colon at the end is important.
? `scp project.tar.gz learner@backup01:`
! scp project.tar.gz learner@backup01:
~ cmd /^scp [^:]*$/: Without a colon it makes a copy on this computer, with a strange name. Remove that file, and add `:` at the end.
