# The host
## cpu > Help from the processor
Guests need help from the processor, or they are far too slow. Intel and AMD have built special instructions for it. `lscpu` prints everything that Linux knows about the processor, and also the name of this technology.
? Type `lscpu` in the terminal, and read the last lines.
? You look for the line that begins with `Virtualization:`.
? It is **VT-x**. On a computer with an AMD processor it would say AMD-V.
~ ans kvm: KVM is the part of the Linux kernel that uses it. What does the processor call it?
~ ans amd-v: That is the name on AMD processors. What does this one say?
## type2 > Two types of hypervisor
The question is always the same: what was installed on the hardware first? If the hypervisor is the first thing, it is type 1. If there is a normal desktop system, and the hypervisor is an app on it, it is type 2.
? Read the file: `cat estate.csv`. One computer in the list has no hypervisor at all.
? hv01 and hv02 have only a hypervisor on the hardware. That is type 1. Who runs a virtual machine in an app?
? It is **laptop-mira**: first Windows 11, and then an app that runs one Linux machine.
~ ans hv01: There, the hypervisor sits directly on the hardware. That is type 1.
~ ans hv02: There, the hypervisor sits directly on the hardware. That is type 1.
~ ans files01: This one has only file shares, and no hypervisor.
## mem > Two views of the same machine
Slipway is the manager for the machines on bench01. The window and the command `slipway` show the same things, so use what you like better. The memory of a machine is taken from the memory of the host.
? Click web-test in the list on the left.
? The tab Overview has a line called Memory. 1 GB is 1024 MB.
? **2048** MB, which is 2 GB. `slipway info web-test` says it in MB.
~ ans 12288: That is berth-old, the other machine.
## left > Sharing the host
Memory is set aside when a machine starts. So before you start one more, look at what is left. The host needs some for itself too.
? `slipway host` prints a small table. In the window, look at the bottom of the list on the left.
? The last number in the line Memory is what is free.
? 16384 in total, 3072 for bench01 itself, 2048 for web-test. **11264** MB are left.
~ ans 16384: That is all the memory of the computer. Part of it is in use.
~ ans 5120: That is what is in use. How much is free?
# Inside and outside
## inside > Two views of the same machine
The console is the screen and the keyboard of the virtual machine. What you type there happens inside. The command `systemd-detect-virt` asks: am I real? It looks at the names of the devices, the same way some malware does.
? In Slipway, choose web-test, then the tab Console. It looks like a terminal, because it is the screen of a server without a desktop.
? Click into the black area, type `systemd-detect-virt`, and press Enter.
? The prompt must say `learner@web-test`. There, run `systemd-detect-virt`. It prints kvm.
! slipway console web-test
! [slipway] systemd-detect-virt
~ if detect-virt == host: You asked bench01, and it said none: it is a real computer. Now ask in the console of web-test, in the window Slipway.
## threads > Two views of the same machine
The guest knows nothing about the eight threads of the host. It sees only what it was given.
? The command is short: number of processors.
? `nproc` in the console of web-test.
? It prints **2**. On bench01, the same command prints 8.
~ ans 8: That is bench01. Ask inside web-test.
## file > Two views of the same machine
Now go back to the terminal of bench01. For the host, a virtual machine is only a folder with some files: the settings, and the disk. Whoever can copy these files has the whole computer, with all its passwords. So protect them.
? List the folder: `ls ~/VMs/web-test`.
? The .xml file holds the settings. The other one is the disk.
? It is **web-test.qcow2**.
~ ans web-test.xml: That one is a small text file with the settings. The disk is the other one.
## thin > Sharing the host
This disk is a growing one. The guest sees 20 GB, but the file holds only what was written so far. That saves space. It is also a promise that the host may not be able to keep, if all guests fill their disks.
? Ask for the size of the file. You know commands for that from Linux 101.
? `ls -lh` or `du -h` with the path of the file. `qemu-img info` shows both sizes.
? `qemu-img info ~/VMs/web-test/web-test.qcow2`. The virtual size is 20 GiB, the disk size is much less.
! qemu-img info ~/VMs/web-test/web-test.qcow2
~ prog qemu-img
# A machine that wants too much
## full > Sharing the host
berth-old was built on a larger computer. When you start it, Slipway tries to set aside 12288 MB, and there is not enough. Machines can get more or less memory, but only while they are off.
? Click berth-old, then Start. Read the message.
? Open Settings, move the slider for Memory to 4 GB, and press Save settings at the bottom. Then Start.
? In the terminal it is: `slipway start berth-old`, `slipway set berth-old --memory 4096`, and again `slipway start berth-old`.
! slipway start berth-old
! slipway set berth-old --memory 4096
! slipway start berth-old
~ if vmis(berth-old, mem, 4096) && !vm-nomem: Good. But start it once with its old memory first, to see the message. Or is it running already?
~ if vm-nomem == berth-old && !vmis(berth-old, mem, 4096): You saw the message. Now go to Settings and give it 4 GB, that is 4096 MB. Press Save settings.
~ if vm-nomem == berth-old && vmis(berth-old, mem, 4096): The memory is right. Now start it.
# Build your own
## make > The life of a machine
Now you choose the hardware. A new machine is empty, like a computer fresh from the box. So it also needs a disc in the drive, from which the system can be installed.
? The button New machine is at the top of the list on the left.
? Name: tide-board. Disc: Ubuntu Server. Then use the plus and minus buttons next to the sliders. Leave the box for all the space empty.
? tide-board, Ubuntu Server 24.04 LTS, 2 processors, 2 GB, 10 GB, NAT, Create. Or: `slipway create tide-board --cpu 2 --memory 2048 --disk 10 --iso ubuntu-24.04-server.iso`
! slipway create tide-board --cpu 2 --memory 2048 --disk 10 --iso ubuntu-24.04-server.iso
~ if vm(tide-board) && vmis(tide-board, disk.kind, thick): This disk took all its space at once. Delete the machine, and leave that box empty this time.
~ if vm(tide-board) && !vmLike(tide-board, iso, /ubuntu/) && !vmis(tide-board, os, ubuntu): The drive is empty or has another disc in it. Choose the Ubuntu disc in Settings.
~ if vm(tide-board): The machine is there. Compare the numbers under Overview: 2 processors, 2 GB, 10 GB. You can change them in Settings, but a disk only grows.
## install > The life of a machine
The machine starts, finds an empty disk, and boots from the disc. The installer writes the system to the virtual disk. The disk of bench01 is safe. After that you take the disc out, or it would start the installer again.
? Choose tide-board, press Start, and look at the Console.
? The name of the computer is fine as it is. Press Install, and wait for the end.
? Start. In the Console press Install. When it is finished, press Take the disc out and restart, and wait until the prompt appears.
~ if vmstate(tide-board, off) && !vmis(tide-board, os, ubuntu): It is off. Press Start, and the installer appears in the Console.
~ if vmis(tide-board, os, ubuntu): Ubuntu is on the disk. Now take the disc out and restart, with the button in the Console.
## chassis > Two views of the same machine
A chassis is the case of a computer: desktop, laptop, server. Your new machine has none. `hostnamectl` shows what the system believes about itself.
? Type it in the console of tide-board, not in the terminal of bench01.
? Look at the line Chassis.
? It says **vm**, for virtual machine.
~ ans kvm: That is the line Virtualization, the technology. The chassis is one line higher.
~ ans server: That may be true for bench01. What does the guest say?
## clean > The life of a machine
A clean shutdown gives programs time to save their work. Cutting the power is like pulling the plug, and is only for machines that no longer answer.
? There are two buttons. Only one of them is polite.
? Shut down in the window, `slipway stop tide-board` in the terminal, or `sudo poweroff` inside.
? Press **Shut down**. If you have cut the power already, start it again, and shut it down.
! slipway stop tide-board
~ if vm-poweroff == tide-board && vmstate(tide-board, off): You cut the power. Start it again, watch how it repairs its disk, and then use Shut down.
