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
? Look at Details, block System, line Base Memory.
? It is **2048** MB. In the terminal, `slipway showvminfo web-test` prints it as Memory size.
~ ans 12288: That is berth-old, the other machine.
## left > Sharing the host
Memory is set aside when a machine starts. So before you start one more, look at what is left. The host needs some for itself too.
? `slipway list hostinfo` describes bench01. In the window, look below the list of machines.
? You look for the line Memory available.
? 16384 in total, 3072 for bench01 itself, 2048 for web-test. **11264** MB are left.
~ ans 16384: That is all the memory of the computer. Part of it is in use.
~ ans 5120: That is what is in use. How much is free?
# Inside and outside
## inside > Two views of the same machine
Each machine has a window with its screen. What you type there happens inside. The command `systemd-detect-virt` asks: am I real? It looks at the names of the devices, the same way some malware does.
? In Slipway, select web-test and press Show. It looks like a terminal, because it is the screen of a server without a desktop.
? Click into the black area, type `systemd-detect-virt`, and press Enter.
? The prompt must say `learner@web-test`. There, run `systemd-detect-virt`. It prints kvm.
! slipway startvm web-test --type separate
! [vmwin] systemd-detect-virt
~ if detect-virt == host: You asked bench01, and it said none: it is a real computer. Now ask in the window of web-test.
## threads > Two views of the same machine
The guest knows nothing about the eight threads of the host. It sees only what it was given.
? The command is short: number of processors.
? `nproc` in the window of web-test.
? It prints **2**. On bench01, the same command prints 8.
~ ans 8: That is bench01. Ask inside web-test.
## file > Two views of the same machine
Now go back to the terminal of bench01. For the host, a virtual machine is only a folder with some files: the settings, and the disk. Whoever can copy these files has the whole computer, with all its passwords. So protect them.
? List the folder: `ls ~/VMs/web-test`.
? The .xml file holds the settings. The other one is the disk.
? It is **web-test.qcow2**.
~ ans web-test.xml: That one is a small text file with the settings. The disk is the other one.
## thin > Sharing the host
This disk is dynamically allocated: it grows. The guest sees 20 GB, but the file holds only what was written so far. That saves space. It is also a promise that the host may not be able to keep, if all guests fill their disks.
? Ask for the size of the file. You know commands for that from Linux 101.
? `ls -lh` or `du -h` with the path of the file. `qemu-img info` shows both sizes.
? `qemu-img info ~/VMs/web-test/web-test.qcow2`. The virtual size is 20 GiB, the disk size is much less.
! qemu-img info ~/VMs/web-test/web-test.qcow2
~ prog qemu-img
# A machine that wants too much
## full > Sharing the host
berth-old was built on a larger computer. When you start it, Slipway tries to set aside 12288 MB, and there is not enough. Machines can get more or less memory, but only while they are off.
? Click berth-old, then Start. Read the message.
? Press Settings, choose the page System, and write 4096 as Base Memory. Press OK, then Start.
? In the terminal it is: `slipway startvm berth-old`, `slipway modifyvm berth-old --memory 4096`, and again `slipway startvm berth-old`.
! slipway startvm berth-old
! slipway modifyvm berth-old --memory 4096
! slipway startvm berth-old
~ if vmis(berth-old, mem, 4096) && !vm-nomem: Good. But start it once with its old memory first, to see the message. Or is it running already?
~ if vm-nomem == berth-old && !vmis(berth-old, mem, 4096): You saw the message. Now open Settings, System, and give it 4096 MB. Press OK.
~ if vm-nomem == berth-old && vmis(berth-old, mem, 4096): The memory is right. Now start it.
# Build your own
## make > The life of a machine
Now you choose the hardware. A new machine is empty, like a computer fresh from the box. So it also needs a disc in the drive, from which the system can be installed.
? The button New is in the toolbar.
? Name: tide-board. ISO Image: ubuntu-24.04-server.iso. You can type the numbers next to the sliders. Leave Pre-allocate Full Size empty.
? tide-board, ubuntu-24.04-server.iso, Base Memory 2048, Processors 2, disk 10 GB, **Finish**. The answer below does the same with commands.
! slipway createvm --name tide-board --ostype Ubuntu_64 --register
! slipway modifyvm tide-board --memory 2048 --cpus 2 --nic1 nat
! slipway createmedium disk --filename ~/VMs/tide-board/tide-board.qcow2 --size 10240
! slipway storageattach tide-board --storagectl SATA --port 1 --type dvddrive --medium ~/ISOs/ubuntu-24.04-server.iso
~ if vm(tide-board) && vmis(tide-board, disk.kind, thick): This disk took all its space at once. Remove the machine, and leave Pre-allocate Full Size empty this time.
~ if vm(tide-board) && !vmLike(tide-board, iso, /ubuntu/) && !vmis(tide-board, os, ubuntu): The drive is empty or has another disc in it. Choose the Ubuntu ISO in Settings, Storage.
~ if vm(tide-board): The machine is there. Compare the numbers under Details: 2 processors, 2048 MB, 10 GB. You can change them in Settings, but a disk only grows.
## install > The life of a machine
The machine starts, finds an empty disk, and boots from the disc. The installer writes the system to the virtual disk. The disk of bench01 is safe. After that you take the disc out, or it would start the installer again.
? Select tide-board, and press Start. Its window opens.
? The name of the server is fine as it is. Press Install, and wait for the end.
? Start. In the window press Install. When it is finished, press Remove the medium and reboot now, and wait until the prompt appears.
~ if vmstate(tide-board, off) && !vmis(tide-board, os, ubuntu): It is off. Press Start, and the installer appears in its window.
~ if vmis(tide-board, os, ubuntu): Ubuntu is on the disk. Now remove the medium and reboot, with the button in the window.
## chassis > Two views of the same machine
A chassis is the case of a computer: desktop, laptop, server. Your new machine has none. `hostnamectl` shows what the system believes about itself.
? Type it in the window of tide-board, not in the terminal of bench01.
? Look at the line Chassis.
? It says **vm**, for virtual machine.
~ ans kvm: That is the line Virtualization, the technology. The chassis is one line higher.
~ ans server: That may be true for bench01. What does the guest say?
## clean > The life of a machine
A clean shutdown gives programs time to save their work. Power Off is like pulling the plug, and is only for machines that no longer answer. ACPI is the standard behind the power button.
? The button Stop has three choices. Only one of them asks the guest politely.
? In the window it is Machine, ACPI Shutdown. Inside the guest, `sudo poweroff` does the same.
? Press Stop, then **ACPI Shutdown**. Or: `slipway controlvm tide-board acpipowerbutton`
! slipway controlvm tide-board acpipowerbutton
~ if vm-poweroff == tide-board && vmstate(tide-board, off): You cut the power. Start it again, watch how it repairs its disk, and then use ACPI Shutdown.
