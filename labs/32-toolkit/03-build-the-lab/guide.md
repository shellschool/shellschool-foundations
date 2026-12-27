# From one image
## golden > The golden image
Simon has prepared one machine carefully, and all others come from it. Its snapshot is the exact state that everybody clones.
? In Slipway: choose base-linux, then the view Snapshots. In the terminal there is a command for it.
? `slipway snapshot base-linux list`
? The name is **fresh-2026-11-02**.
! slipway snapshot base-linux list
~ ans base-linux: That is the machine. Which snapshot does it have?
## clone > The golden image
A **linked clone** stores only what is different from its parent. It is made in a second and takes a few hundred kilobytes instead of gigabytes.
? The command is `slipway clonevm`, and it needs `--name`, `--register`, `--snapshot` and `--options=link`.
? In the window: right click on base-linux, Clone. Choose the snapshot, and "Linked clone".
? `slipway clonevm base-linux --name=attack01 --register --snapshot=fresh-2026-11-02 --options=link`
! slipway clonevm base-linux --name=attack01 --register --snapshot=fresh-2026-11-02 --options=link
~ if vm(attack01) && !vmLike(attack01, linked, /base-linux/): That became a full clone. It works too, but it takes much more disk. Delete it with `slipway unregistervm attack01 --delete`, and add `--options=link`.
~ cmd /startvm base-linux/: The golden image is not for working. Switch it off, and clone it.
## size > Network cards
The image is small, so that it fits everywhere. The attack machine needs more, as in your plan.
? In the window: Settings, System. In the terminal: `slipway modifyvm`.
? The options are `--memory` (in MB) and `--cpus`.
? `slipway modifyvm attack01 --memory=4096 --cpus=2`
! slipway modifyvm attack01 --memory=4096 --cpus=2
~ if vmup(attack01): It is running. Memory and processors can only be changed while it is off: `slipway controlvm attack01 acpipowerbutton`.
~ if vmis(base-linux, mem, 4096): You have changed the golden image instead of the clone. Set it back to 2048.
# The network
## cards > Network cards
Card 1 leads to the targets, card 2 to the internet, for updates only. The order matters, because you will look for the address of the first one.
? The options of `slipway modifyvm` are called `--nic1` and `--nic2`.
? The kinds are `hostonly` and `nat`.
? `slipway modifyvm attack01 --nic1=hostonly --nic2=nat`
! slipway modifyvm attack01 --nic1=hostonly --nic2=nat
~ if vmLike(attack01, nics.0.mode, /nat/) && vmLike(attack01, nics.1.mode, /hostonly/): Both are there, but the other way round. Host-only is the first card.
~ if vmLike(attack01, nics.0.mode, /hostonly/): The first card is right. Now the second one, with `--nic2=nat`.
## lock > Network cards
Somebody has given you a machine that is weak on purpose, and its card is **bridged**. If you started it now, everybody in the office could reach it.
? It is one card and one word.
? `slipway modifyvm` again, this time for web-old.
? `slipway modifyvm web-old --nic1=hostonly`
! slipway modifyvm web-old --nic1=hostonly
~ if vmLike(web-old, nics.0.mode, /nat/): With NAT, nobody comes in, but the target can go out, even into the office. Take `hostonly`.
~ if vmLike(web-old, nics.0.mode, /intnet/): Internal is safe as well. But attack01 has its first card in the host-only network, so take that.
~ if vmis(web-old, nics.length, 2): A target needs one card only. Remove the second one with `--nic2=none`.
## start > Prove it
**Headless** means without a screen. That is how servers run, and it saves memory.
? One command can start several machines.
? The option is `--type=headless`.
? `slipway startvm attack01 web-old --type=headless`
! slipway startvm attack01 web-old --type=headless
~ if vmup(attack01) && !vmup(web-old): attack01 is running. Now start web-old.
## name > Clones are twins
You know the host name from module 7. The clone also shares the **host keys** of its parent, and with these it proves who it is. After the change, `ssh` on kestrel warns you, because the machine really has a new key.
? First the address: `slipway guestproperty get attack01 /VirtualBox/GuestInfo/Net/0/V4/IP`. Then `ssh learner@` and this address.
? Say yes to the fingerprint. The password is shellschool. Inside, use `sudo hostnamectl set-hostname`.
? `ssh learner@192.168.56.102`. There: `sudo hostnamectl set-hostname attack01`, `sudo rm /etc/ssh/ssh_host_*`, `sudo ssh-keygen -A`, `exit`. Then on kestrel: `ssh-keygen -R 192.168.56.102`
! ssh learner@192.168.56.102
! sudo hostnamectl set-hostname attack01
! sudo rm /etc/ssh/ssh_host_ed25519_key /etc/ssh/ssh_host_ed25519_key.pub
! sudo ssh-keygen -A
! exit
! ssh-keygen -R 192.168.56.102
~ if vmhost(attack01, attack01) && !ownkeys(attack01, base-linux): The name is right. The host keys are still those of base-linux: `sudo rm /etc/ssh/ssh_host_*`, then `sudo ssh-keygen -A`, both inside attack01.
~ if vmhost(web-old, attack01): That was the other machine. Give web-old its name back, and take the address of attack01.
~ cmd /^sudo hostnamectl set-hostname attack01$/: If this ran on kestrel and not in the clone, look at the prompt: it shows on which computer you are. Set kestrel back, sign in with `ssh`, and try again.
## word > Prove it
The first proof: the attack machine reaches the target. Do it from the inside, because that is where you will work.
? If ssh says REMOTE HOST IDENTIFICATION HAS CHANGED, that is your own new host key: `ssh-keygen -R 192.168.56.102` forgets the old one.
? You need the address of `web-old`. On kestrel, ask for it with `slipway guestproperty get web-old /VirtualBox/GuestInfo/Net/0/V4/IP`.
? Sign in to attack01, and use `curl http://192.168.56.110` there. Or do both in one line: `ssh learner@192.168.56.102 curl -s http://192.168.56.110`
? The page says that the word of the day is **LIGHTSHIP**.
! ssh learner@192.168.56.102 curl -s http://192.168.56.110
## noway > Prove it
The second proof is a test that **must fail**. People like to forget it, because a failure does not feel like a success.
? Sign in to web-old: `ssh learner@192.168.56.110`.
? Try `ping -c 1 192.0.2.80`. "Network is unreachable" is the answer that you want to see.
? `ssh learner@192.168.56.110`, then `ping -c 1 192.0.2.80`, then `exit`
! ssh learner@192.168.56.110
! ping -c 1 192.0.2.80
! exit
~ if canreach(web-old, internet): It gets out! Look at its cards once more: only one, and host-only.
# Exercise and reset
## clean > A snapshot before every exercise
Now the state is good, and you want to come back to it as often as you like. Machines that belong together get snapshots with the same name.
? `slipway snapshot NAME take clean`, for each of the two.
? In the window: choose the machine, Snapshots, Take.
? `slipway snapshot attack01 take clean` and `slipway snapshot web-old take clean`
! slipway snapshot attack01 take clean
! slipway snapshot web-old take clean
~ if vmsnap(attack01, clean) && !vmsnap(web-old, clean): attack01 has one. web-old needs it, too.
~ if vmsnap(web-old, clean) && !vmsnap(attack01, clean): web-old has one. attack01 needs it, too.
## reset > One script to reset it all
Going back takes three commands for each machine, and a loop does it for both. From now on, a broken lab costs you ten seconds. So break something first: `ssh -t learner@192.168.56.110 sudo rm -r /srv/www`. The option `-t` gives sudo a terminal to ask for the password.
? The three steps: `slipway controlvm NAME poweroff`, `slipway snapshot NAME restore clean`, `slipway startvm NAME --type=headless`.
? Put them into `for vm in attack01 web-old; do ... done`, and write `$vm` where the name was. Start it with `bash ~/lab/reset-lab.sh`.
? `printf '#!/bin/bash\nfor vm in attack01 web-old; do\n  slipway controlvm "$vm" poweroff\n  slipway snapshot "$vm" restore clean\n  slipway startvm "$vm" --type=headless\ndone\n' > ~/lab/reset-lab.sh`, then `bash ~/lab/reset-lab.sh`
! ssh -t learner@192.168.56.110 sudo rm -r /srv/www
! printf '#!/bin/bash\nfor vm in attack01 web-old; do\n  slipway controlvm "$vm" poweroff\n  slipway snapshot "$vm" restore clean\n  slipway startvm "$vm" --type=headless\ndone\n' > ~/lab/reset-lab.sh
! bash ~/lab/reset-lab.sh
~ cmd /^\.\/reset-lab\.sh|^~\/lab\/reset-lab\.sh/: If it says "Permission denied", make it executable with `chmod +x`, or start it with `bash reset-lab.sh`.
~ if gone(/srv/www): You have deleted `/srv/www` on kestrel, your own computer! Look at the prompt before you delete. Use the reset button of the lab.
~ if exists(/home/learner/lab/reset-lab.sh) && noinvm(web-old, /srv/www/index.html): The script is there, but the website is still gone. Has it run without an error? A running machine must be switched off before `restore`.
~ if exists(/home/learner/lab/reset-lab.sh) && invm(web-old, /srv/www/index.html) && !vmup(web-old): The machines are clean again. Let the script start them as well.
## tidy > A snapshot before every exercise
A snapshot costs disk for as long as it exists. "before-easter" of which year? If nobody knows, it goes. The machine itself does not change.
? `slipway snapshot web-older list` shows all three.
? The command is `slipway snapshot web-older delete NAME`.
? `slipway snapshot web-older delete test-2` and `slipway snapshot web-older delete before-easter`
! slipway snapshot web-older delete test-2
! slipway snapshot web-older delete before-easter
~ if nosnap(web-older, clean): `clean` was the one to keep. Use the reset button of the lab, or take a new one with this name.
# Better for next time
## prep > Clones are twins
Whatever is unique must not be in the golden image at all. Then a clone cannot inherit it. The old snapshot stays, because `attack01` hangs on it.
? `slipway startvm base-linux`, then work in its window. A machine behind NAT cannot be reached with ssh from kestrel.
? In the window: `sudo rm /etc/ssh/ssh_host_*`, then `sudo truncate -s 0 /etc/machine-id`.
? Back on kestrel: `slipway controlvm base-linux acpipowerbutton`, then `slipway snapshot base-linux take fresh-2026-11-18`
~ if gone(/etc/ssh/ssh_host_ed25519_key): You have deleted the host keys of kestrel, your own computer! `sudo ssh-keygen -A` makes new ones. Then do it in the window of base-linux.
~ if nosnap(base-linux, fresh-2026-11-02): attack01 is a linked clone of the old snapshot, so that one must stay. Use the reset button of the lab.
~ if vmup(base-linux) && noinvm(base-linux, /etc/ssh/ssh_host_ed25519_key): Clean. Now switch it off, and take the snapshot of the machine that is off.
~ if vmsnap(base-linux, fresh-2026-11-18) && invm(base-linux, /etc/ssh/ssh_host_ed25519_key): The host keys are still in this state. Delete the snapshot, clean the machine, and take it again.
