# A computer inside a computer

Look at a virtual machine from both sides, find out what a hypervisor does, and build a machine of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/01-virtual-machines) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The host

### 1. `lscpu` in the terminal describes the processor of bench01. What does it call the hardware help for virtual machines?

Guests need help from the processor, or they are far too slow. Intel and AMD have built special instructions for it. `lscpu` prints everything that Linux knows about the processor, and also the name of this technology.

- Type `lscpu` in the terminal, and read the last lines.
- You look for the line that begins with `Virtualization:`.

**Answer:** `VT-x`

### 2. `~/estate.csv` lists four computers. Which one has a type 2 hypervisor?

The question is always the same: what was installed on the hardware first? If the hypervisor is the first thing, it is type 1. If there is a normal desktop system, and the hypervisor is an app on it, it is type 2.

- Read the file: `cat estate.csv`. One computer in the list has no hypervisor at all.
- hv01 and hv02 have only a hypervisor on the hardware. That is type 1. Who runs a virtual machine in an app?

**Answer:** `laptop-mary`

### 3. `web-test` is running. How many MB of memory did it get?

Slipway is the manager for the machines on bench01. The window and the command `slipway` show the same things, so use what you like better. The memory of a machine is taken from the memory of the host.

- Click web-test in the list on the left.
- Look at Details, block System, line Base Memory.

**Answer:** `2048`

### 4. How many MB of memory has bench01 left for more machines?

Memory is set aside when a machine starts. So before you start one more, look at what is left. The host needs some for itself too.

- `slipway list hostinfo` describes bench01. In the window, look below the list of machines.
- You look for the line Memory available.

**Answer:** `11264`

## Inside and outside

### 5. Go inside. On the screen of `web-test`, run `systemd-detect-virt`

Each machine has a window with its screen. What you type there happens inside. The command `systemd-detect-virt` asks: am I real? It looks at the names of the devices, the same way some malware does.

```
slipway startvm web-test --type separate
[vmwin] systemd-detect-virt
```

### 6. Still inside: how many processors does `web-test` believe it has?

The guest knows nothing about the eight threads of the host. It sees only what it was given.

- The command is short: number of processors.
- `nproc` in the window of web-test.

**Answer:** `2`

### 7. Back on bench01: for the host, the whole disk of `web-test` is one file. What is it called?

Now go back to the terminal of bench01. For the host, a virtual machine is only a folder with some files: the settings, and the disk. Whoever can copy these files has the whole computer, with all its passwords. So protect them.

- List the folder: `ls ~/VMs/web-test`.
- The .xml file holds the settings. The other one is the disk.

**Answer:** `web-test.qcow2`

### 8. The guest sees a disk of 20 GB. Show how much space it really takes on bench01

This disk is dynamically allocated: it grows. The guest sees 20 GB, but the file holds only what was written so far. That saves space. It is also a promise that the host may not be able to keep, if all guests fill their disks.

```
qemu-img info ~/VMs/web-test/web-test.qcow2
```

## A machine that wants too much

### 9. Start `berth-old`. It fails. Read why, give it 4096 MB, and start it

berth-old was built on a larger computer. When you start it, Slipway tries to set aside 12288 MB, and there is not enough. Machines can get more or less memory, but only while they are off.

```
slipway startvm berth-old
slipway modifyvm berth-old --memory 4096
slipway startvm berth-old
```

## Build your own

### 10. Make a machine `tide-board`: Ubuntu disc, 2 processors, 2048 MB of memory, a disk of 10 GB that grows

Now you choose the hardware. A new machine is empty, like a computer fresh from the box. So it also needs a disc in the drive, from which the system can be installed.

```
slipway createvm --name tide-board --ostype Ubuntu_64 --register
slipway modifyvm tide-board --memory 2048 --cpus 2 --nic1 nat
slipway createmedium disk --filename ~/VMs/tide-board/tide-board.qcow2 --size 10240
slipway storageattach tide-board --storagectl SATA --port 1 --type dvddrive --medium ~/ISOs/ubuntu-24.04-server.iso
```

### 11. Start `tide-board` and install Ubuntu on it

The machine starts, finds an empty disk, and boots from the disc. The installer writes the system to the virtual disk. The disk of bench01 is safe. After that you take the disc out, or it would start the installer again.

- Start.
- In the window press Install.
- When it is finished, press Remove the medium and reboot now, and wait until the prompt appears.

### 12. Run `hostnamectl` inside `tide-board`. Which chassis does it report?

A chassis is the case of a computer: desktop, laptop, server. Your new machine has none. `hostnamectl` shows what the system believes about itself.

- Type it in the window of tide-board, not in the terminal of bench01.
- Look at the line Chassis.

**Answer:** `vm`

### 13. Shut `tide-board` down properly. Do not cut its power

A clean shutdown gives programs time to save their work. Power Off is like pulling the plug, and is only for machines that no longer answer. ACPI is the standard behind the power button.

```
slipway controlvm tide-board acpipowerbutton
```
