# Is the alarm working?
## eicar > Testing the scanner
Before you trust a scanner, test it. For that there is a file that does nothing and that every scanner in the world has to report. Its hash is always the same, so you can check that you have the real one.
? The program for hashes is `sha256sum`.
? `sha256sum test/eicar.com`
? It begins with **275a021b**. This value is the same everywhere.
! sha256sum test/eicar.com
~ cmd /md5sum|sha1sum/: That is another kind of hash. Use `sha256sum`.
## clam > Testing the scanner
Now the scanner. It loads its list of known malware, which takes a while on a real computer, and then it reads every file.
? `clamscan` takes a folder or a file.
? `clamscan test`, and look at the line that ends with FOUND.
? The name is **Eicar-Test-Signature**. Older databases called it Eicar-Signature.
! clamscan test
~ ans holiday.txt: That file is OK. Look at the other one.
## blind > The locked archive
"OK" from a scanner can mean two things: I have looked and found nothing. Or: I could not look. Make it tell you the difference.
? First without an option: `clamscan invoice-viewer.7z`.
? The option is called `--alert-encrypted`.
? `clamscan --alert-encrypted=yes invoice-viewer.7z`
! clamscan invoice-viewer.7z
! clamscan --alert-encrypted=yes invoice-viewer.7z
~ cmd /^clamscan invoice-viewer\.7z$/: OK, it says. But the archive is locked, so it has seen nothing. Add `--alert-encrypted=yes`.
# Receive
## list > The locked archive
You may look at the list of names. Unpacking is for later, and for another computer.
? `7z l` lists. The password follows directly after `-p`, without a space.
? `7z l -pinfected invoice-viewer.7z`
? There are three files, and the script is called **invoice-viewer.sh**.
! 7z l -pinfected invoice-viewer.7z
~ cmd /7z [xe] /: Stop! `x` unpacks, and you are on kestrel. If the files are here now, delete them. `l` only shows the list.
~ cmd /7z l invoice/: It asks for the password, because even the names are encrypted: `-pinfected`.
~ ans readme.txt: That is the friendly text. We look for the script.
~ ans logo.png: The ending says picture. We come back to it. Which one is the script?
## log > Three rules
Next month, the same file will come from somebody else. With the hash in your log, you recognise it in a second, whatever it is called then.
? The table has four columns: date, file, the first 16 characters of the hash, and from whom.
? `sha256sum invoice-viewer.7z | cut -c1-16` gives the hash. Today is 2026-11-18.
? `echo "| 2026-11-18 | invoice-viewer.7z | $(sha256sum invoice-viewer.7z | cut -c1-16) | Northpier |" >> LOG.md`
! echo "| 2026-11-18 | invoice-viewer.7z | $(sha256sum invoice-viewer.7z | cut -c1-16) | Northpier |" >> LOG.md
~ if has(/home/learner/samples/LOG.md, /invoice-viewer/) && !hasshort(/home/learner/samples/LOG.md, /home/learner/samples/invoice-viewer.7z, 16): The line is there, but the hash does not fit. Use the first 16 characters of the SHA-256 of the archive.
~ if !has(/home/learner/samples/LOG.md, /tide-viewer/): The old lines are gone. Use two arrows, `>>`.
## known > Three rules
A hash gives nothing away: nobody can make the file out of it. That is why firms may share such lists, and why you search for the hash long before you upload a file.
? `sha256sum invoice-viewer.7z` gives the hash. `grep` searches for it.
? `grep $(sha256sum invoice-viewer.7z | cut -d' ' -f1) known.txt`
? It is called **Paper Gull**, and somebody has seen it two days ago.
! grep $(sha256sum invoice-viewer.7z | cut -d' ' -f1) known.txt
~ ans Tide Viewer: Compare the first characters of the hash with those of the archive.
~ ans Free Berth: Compare the first characters of the hash with those of the archive.
# The quarantine
## room > The quarantine
You did this in module 7, lab 2. The order is the same: first close every bridge while the machine is off, then start it, then the snapshot.
? In the window: Settings, for the network, the shared folder and the clipboard. In the terminal: `slipway modifyvm` and `slipway sharedfolder remove`.
? `slipway modifyvm quarantine --nic1=hostonly --clipboard-mode=disabled`, then `slipway sharedfolder remove quarantine --name=share`
? Then `slipway startvm quarantine --type=headless` and `slipway snapshot quarantine take empty`
! slipway modifyvm quarantine --nic1=hostonly --clipboard-mode=disabled
! slipway sharedfolder remove quarantine --name=share
! slipway startvm quarantine --type=headless
! slipway snapshot quarantine take empty
~ if vmsnap(quarantine, empty) && !vmis(quarantine, share, null): The snapshot has kept the shared folder. Delete the snapshot, remove the bridges, and take a new one.
~ if vmLike(quarantine, nics.0.mode, /hostonly/) && !vmis(quarantine, share, null): The network is right. The shared folder is still a bridge: a program in the machine could write into it.
~ if vmLike(quarantine, nics.0.mode, /hostonly/) && !vmis(quarantine, clip, off): The clipboard is still shared. What you copy on kestrel could be read in there.
~ if vmup(quarantine) && vmLike(quarantine, nics.0.mode, /nat/): It is running, and its card still leads out into the world. Switch it off, and take host-only.
## bring > The quarantine
The host-only network leads only to kestrel, and only for this one moment. After the copy, the cable goes, and then the window is the only way in.
? `scp FILE USER@ADDRESS:` copies over the network. The user is learner, the password is shellschool. Do not forget the colon.
? The cable: in the window of the machine under Devices, Network. In the terminal, the word for `slipway controlvm` is `setlinkstate1`.
? `scp invoice-viewer.7z learner@192.168.56.120:`, then `slipway controlvm quarantine setlinkstate1 off`
! scp invoice-viewer.7z learner@192.168.56.120:
! slipway controlvm quarantine setlinkstate1 off
~ if exists(/home/learner/samples/invoice-viewer.sh): There is an unpacked copy on kestrel! Delete it, and bring only the locked archive into the machine.
~ if exists(/home/learner/samples/learner@192.168.56.120): You have forgotten the colon at the end, so `scp` made a copy here under a strange name. Delete it, and try again with `:`.
~ if !vmup(quarantine): It is switched off now. Start it again, and pull only the cable.
~ if invm(quarantine, /home/learner/invoice-viewer.7z) && canreach(quarantine, host): The archive is inside, and the machine can still reach kestrel. Now `slipway controlvm quarantine setlinkstate1 off`.
~ if noinvm(quarantine, /home/learner/invoice-viewer.7z) && cannotreach(quarantine, host): The cable is out already, so the archive cannot get in. Plug it in again with `setlinkstate1 on`, copy, and pull it.
## unpack > The quarantine
Now the archive is where it can do no harm. The window of the machine is like a screen and a keyboard, more does not get through.
? Slipway: choose quarantine, then Show. Sign in if it asks you.
? There, `ls` shows the archive. Unpack it with `7z x`.
? In the window of quarantine: `7z x -pinfected invoice-viewer.7z`
! [vmwin] 7z x -pinfected invoice-viewer.7z
~ if exists(/home/learner/samples/invoice-viewer.sh): Wrong computer! This is kestrel. Delete the unpacked files here, and do it in the window of quarantine.
~ if vmup(quarantine) && canreach(quarantine, host): The cable is still plugged in. Pull it first.
# Look and tell
## kind > Looking without starting
The ending of a name is only a part of the name. `file` looks at the first bytes instead, and there every kind of file has its own sign.
? In the window of quarantine: `ls`, then `file logo.png`.
? A real picture would begin with the letters PNG. This one begins with the sign of programs for Linux.
? It is an **ELF** file: a program.
! [vmwin] file logo.png
~ ans PNG: So says the name. What does `file` say?
~ ans data: Ask `file logo.png` in the window of quarantine, not on kestrel.
~ ans exe: That is the ending for programs on Windows. What are the first three letters of the answer of `file`?
## texts > Looking without starting
Even a finished program keeps its texts: addresses, paths, messages. The author needs them, so he cannot leave them out. He can hide them, and many do.
? `strings` prints all texts with four or more characters.
? In the window of quarantine: `strings logo.png`. Look for the line that begins with Host.
? It wants to talk to **files.paper-gull.example**.
! [vmwin] strings logo.png
~ ans 203.0.113.99: That one stands in the script. What do you find in `logo.png`?
~ ans PaperGull/2: That is the name with which it introduces itself. That is a good indicator, too. But which server?
## tell > Passing it on
In module 7 you looked for the server and the place of the next start. Now the client needs to hear it, in a form that his mail program does not turn into links. More indicators mean more chances to find it.
? `cat invoice-viewer.sh` in the window: a server with four numbers, three folders that it wants, and `~/.config/autostart` for the next login.
? Put brackets around the points: `203[.]0[.]113[.]99` and `files.paper-gull[.]example`. Name what it wants: SSH keys, the password store, the documents.
? `echo 'Sends ~/.ssh, ~/.password-store and ~/Documents to hxxp://203[.]0[.]113[.]99/gate/upload. The false logo.png talks to files.paper-gull[.]example' > result.md`
! [vmwin] cat invoice-viewer.sh
! echo 'Paper Gull: invoice-viewer.sh sends ~/.ssh, ~/.password-store and ~/Documents to hxxp://203[.]0[.]113[.]99/gate/upload, and starts again from ~/.config/autostart. The false logo.png is a program and talks to files.paper-gull[.]example' > result.md
~ if has(/home/learner/samples/result.md, /203\.0\.113\.99|paper-gull\.example/): One address is still live. Write it with brackets: `203[.]0[.]113[.]99` and `paper-gull[.]example`.
~ if has(/home/learner/samples/result.md, /203\[\.\]0/) && !has(/home/learner/samples/result.md, /paper-gull/): One server is there. The second one is in `logo.png`.
~ if has(/home/learner/samples/result.md, /paper-gull\[\.\]/) && !has(/home/learner/samples/result.md, /203/): One server is there. The second one is in the script.
~ if has(/home/learner/samples/result.md, /203\[\.\]0/) && has(/home/learner/samples/result.md, /paper-gull\[\.\]/): Both are safe now. Say also what the script wants to steal.
~ cmd /^(bash|sh|\.\/)\s*\S*invoice-viewer\.sh/: You have started it. In this lab it only prints two sentences. Think of what it could have been.
## sign > Testing the scanner
Your scanner did not know this file. Now you teach it. With this one line, the client can search all his computers.
? `sigtool --sha256 FILE` prints a line that `clamscan` understands. Save it as `own.hsb`.
? `clamscan -d own.hsb` uses only your list.
? `sigtool --sha256 invoice-viewer.7z > own.hsb`, then `clamscan -d own.hsb .`
! sigtool --sha256 invoice-viewer.7z > own.hsb
! clamscan -d own.hsb .
~ if exists(/home/learner/samples/own.hsb): The signature is written. Now `clamscan -d own.hsb .`, with the point for this folder.
~ cmd /^clamscan \.$/: That uses the normal list, which does not know this file. Add `-d own.hsb`.
## reset > The quarantine
You do not clean such a machine. You throw it away. Whatever you have overlooked is gone as well.
? Power it off, restore the snapshot, done, as in lab 3.
? `slipway controlvm quarantine poweroff`, then `slipway snapshot quarantine restore empty`
! slipway controlvm quarantine poweroff
! slipway snapshot quarantine restore empty
~ if vmup(quarantine) && invm(quarantine, /home/learner/invoice-viewer.sh): It is still running. Switch it off, then restore the snapshot.
