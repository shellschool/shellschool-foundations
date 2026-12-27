# Go back in time
## first > Snapshots
Before you try anything, keep the present. A snapshot stores the disk, the settings and, because testbox is running, also the memory. It takes a moment, because nothing is copied. Later changes go into a new file.
? Select testbox in Slipway, and press Snapshots at the top right.
? The toolbar now has the button Take. Write the name, and press OK.
? The name is `clean`. In the terminal: `slipway snapshot testbox take clean`
! slipway snapshot testbox take clean
~ if vm-snap && !vmsnap(testbox, clean): There is a snapshot now, but its name is not exactly `clean`. Take one more.
## break > Snapshots
This is the good part: you may break things. Delete the folder with the documents. On a real computer this would hurt, because `rm` has no way back. Here you have one.
? Do it in the window of testbox, not in the terminal of bench01. The button Show opens it.
? You need `rm` with the option for folders.
? In the window of testbox: `rm -r ~/Documents`. Check with `ls`.
! slipway startvm testbox --type separate
! [vmwin] rm -r ~/Documents
~ if !vmsnap(testbox, clean): Wait! Take the snapshot `clean` first, or the documents are gone for good.
~ cmd /^rm +~\/Documents/: `rm` alone does not delete folders. It needs `-r`.
~ cmd /^rmdir/: `rmdir` deletes only empty folders. Use `rm -r`.
## back > Snapshots
Now return. The hypervisor forgets everything that was written after the snapshot. A running machine cannot be exchanged under its own feet, so it has to be off. After restoring it is Saved, and when you start it, it wakes up at the old moment.
? First Stop, Power Off. A clean shutdown is not needed, because this state is thrown away anyway.
? In Snapshots, click the line `clean`. Now the button Restore works. Then Start.
? In the terminal: `slipway controlvm testbox poweroff`, `slipway snapshot testbox restore clean`, `slipway startvm testbox`
! slipway controlvm testbox poweroff
! slipway snapshot testbox restore clean
! slipway startvm testbox
~ if vm-restored == "testbox clean" && !vmup(testbox): You are back at `clean`. Now press Start.
~ if vmup(testbox) && noinvm(testbox, /home/learner/Documents): testbox is running without its documents. Power it off, then restore.
## memfile > Snapshots
On the host, all of this is only files. One holds the disk as it was, one the changes since then, and one the memory. The memory of a machine can contain passwords and keys, so this file is as secret as the machine itself.
? Use the terminal of bench01: `ls -lh ~/VMs/testbox/Snapshots`
? The long name in brackets is the ID of the snapshot. One file has the size of the memory of testbox, 2 GB.
? The file with 2.0G ends with **.sav**, for saved state.
~ ans .qcow2: That one holds the changes on the disk since the snapshot. Look for the memory.
~ ans qcow2: That one holds the changes on the disk since the snapshot. Look for the memory.
# Close the doors
## bridges > A room for dangerous tests
testbox and bench01 share a folder and the clipboard. That is comfortable, and it is a way out for any program inside. In the shared folder lies the berth plan, and testbox may change it. Close both.
? Look at the Details of testbox, block Shared Folders. A click on the heading opens the settings.
? The folder is on the page Shared Folders. The clipboard is on the page General, tab Advanced.
? Settings, Shared Folders, **Remove shared folder**. General, Advanced, Shared Clipboard: **Disabled**. OK.
! slipway sharedfolder remove testbox --name share
! slipway controlvm testbox clipboard mode disabled
~ if vmis(testbox, share, null) && !vmis(testbox, clip, off): The folder is closed. The clipboard is still shared.
~ if !vmis(testbox, share, null) && vmis(testbox, clip, off): The clipboard is closed. The shared folder is still open.
## cut > A room for dangerous tests
A program that finds a network can spread, send files away, or load more of itself. NAT does not help here: the machine can still reach the office. The page Tools shows who can reach whom.
? Settings, Network, Attached to. Two of the choices cut everything.
? Choose Internal Network or Not attached. Then check under Tools, with Reachable from: testbox.
? Settings, Network, **Attached to: Internal Network**, OK. Or `slipway controlvm testbox nic1 intnet lab`
! slipway controlvm testbox nic1 intnet lab
~ if canreach(testbox, internet): testbox can still call out. NAT and Bridged Adapter both lead to the internet and to the office.
~ if canreach(testbox, host): The Host-only Adapter cuts off the internet, but bench01 can still be reached. Choose Internal Network.
~ if !vmup(testbox): testbox has to run, or nobody can test the network. Start it.
## second > A room for dangerous tests
The first snapshot still has the open doors in it, because a snapshot also keeps the settings. So take a new one now, in the safe state.
? It is the same button as before.
? The name has a space in it. That is fine in the window. In the terminal you need quotes.
? Name: `before sample`. Or `slipway snapshot testbox take "before sample"`
! slipway snapshot testbox take "before sample"
~ if canreach(testbox, internet): The network is open again. Did you go back to `clean`? Close it first.
# Watch the stranger
## run > A room for dangerous tests
Everything is closed, and you can return at any time. Now start the program, and act like the customer: it looks harmless.
? In the window of testbox, write the path of the program.
? A program that is not in the PATH needs its full path.
? `~/Downloads/tide-viewer.sh`
! slipway startvm testbox --type separate
! [vmwin] ~/Downloads/tide-viewer.sh
~ if canreach(testbox, internet) && invm(testbox, /home/learner/READ_ME.txt): It ran while the network was open. In real life, that would have been the moment when it called home.
~ cmd /^cat .*tide-viewer/: Good habit! Read it, and start it afterwards as well.
## ending > What to look for
The program showed the tide, and did something else at the same time. Look at the files of the user. Programs that lock files and ask for money are called **ransomware**. This one only renames them.
? List the folder Documents in testbox.
? `ls ~/Documents`. What is new at the end of each name?
? Every file now ends with **.locked**.
~ ans .txt: That was there before. What came after it?
## stay > What to look for
Unwanted programs want to survive a restart. That is called **persistence**. A simple way is a line in a file that the shell reads at every login. New dates show you where something changed.
? `ls -lat ~` lists everything, hidden files too, with the newest on top.
? One of the hidden files belongs to bash, and is read at every start. Look at its end with `tail`.
? It is **.bashrc**. The last line starts the program again.
~ ans READ_ME.txt: That is the message for the victim. What starts the program again?
~ ans tide-viewer.sh: That is the program itself. Which file calls it?
~ ans .profile: Good idea, but look at the dates. It was not changed.
## call > What to look for
This program is a script, so you can read it like a letter. With other programs you would watch the network instead. The address is what the defenders need: they can block it, and look in the logs who has already called it.
? `cat ~/Downloads/tide-viewer.sh`
? The last line uses `curl`.
? It calls **cargo-tracker.example**, and sends the name of the computer along.
~ ans example: That is only the end of the name. Give all of it.
## undo > A room for dangerous tests
You have seen three things. Are there more? You cannot be sure, and so you do not repair. You go back.
? The snapshot with the closed doors is the right one. The machine has to be off.
? Stop, Power Off. Snapshots, `before sample`, Restore.
? `slipway controlvm testbox poweroff`, then `slipway snapshot testbox restore "before sample"`
! slipway controlvm testbox poweroff
! slipway snapshot testbox restore "before sample"
~ if vm-restored == "testbox clean": That one is clean as well, but its doors are open: the network and the shared folder. Go to `before sample`.
# Make copies
## clone > Clones and templates
A clone is a complete second machine. The original must not run, so that its disk stands still. A full clone is independent, and Priya can keep it even if you delete testbox.
? Machine, Clone in the menu, or a right click on testbox. It is grey while testbox is running.
? Name: priya-box. Choose Full clone, and let the manager generate a new MAC address.
? `slipway clonevm testbox --name priya-box --register`
! slipway clonevm testbox --name priya-box --register
~ if vmLike(priya-box, linked, /testbox/): This is a linked clone. It dies when testbox is deleted. Remove it, and make a full one.
~ if vmstate(testbox, running): testbox is running. Shut it down first.
## name > Clones and templates
The copy got a new MAC address. But inside, it still has the old name, and in the logs nobody could tell the two apart. The host name is set inside the machine.
? Start priya-box, and look at its prompt: learner@testbox.
? The command is `hostnamectl`, with `sudo`. The password is shellschool.
? In the window of priya-box: `sudo hostnamectl set-hostname priya-box`
! slipway startvm priya-box
! [vmwin] sudo hostnamectl set-hostname priya-box
~ if vm(priya-box) && !vmup(priya-box): priya-box is off. Start it first.
~ cmd /^hostnamectl set-hostname/: The name belongs to the system, so you need `sudo` in front.
~ cmd /^(sudo )?hostname [a-z]/: That works until the next restart. `hostnamectl set-hostname` writes it down.
