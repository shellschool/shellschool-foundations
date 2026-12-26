# A computer inside a computer

## What you'll learn
- What a virtual machine is, and what a hypervisor does
- The two types of hypervisor
- How a machine looks from inside and from outside
- How to build one, and how to share out memory, processors and disk

## What a virtual machine is
A **virtual machine** (VM) is a computer made of software. It has a processor, memory, a disk and a network card, but none of them is a real part. A program pretends to be the hardware. An operating system installed in it does not notice, or does not care.

| Word | Meaning |
|---|---|
| **Host** | The real computer |
| **Guest** | The virtual machine, and the system inside it |
| **Hypervisor** | The software that creates guests and shares the host between them |
| **Guest tools** | Small helper programs in the guest: shared folders, clean shutdown, better graphics |

Why would you want one?
- **Use the hardware.** Most servers do almost nothing most of the time. Twenty guests can share one good host.
- **Separate.** Each service has its own system. When one is broken or broken into, the others go on.
- **Test without fear.** Try an update, an unknown program or an attack in a machine that you can throw away.
- **Move.** A machine is a few files. You can copy it to another host.

## Two types of hypervisor
| | Type 1, "bare metal" | Type 2, "hosted" |
|---|---|---|
| Runs on | The hardware itself | A normal system such as Windows, macOS or Linux |
| Feels like | A server that you manage from afar | An app that you open |
| Examples | VMware ESXi, Microsoft Hyper-V, Xen | VirtualBox, VMware Workstation |
| Used for | Data centres, clouds | Laptops, learning, testing |

The border is not always sharp. **KVM** turns the Linux kernel itself into a hypervisor, so Linux with KVM is usually counted as type 1, although a full Linux is there too. Hyper-V slides under Windows when you switch it on. The question that helps: what was installed on the hardware first, and who controls it?

Slipway, the manager in this lab, is invented. It stands for programs like virt-manager or VirtualBox, and works with KVM.

## Help from the processor
Modern processors have special instructions for guests. Intel calls them **VT-x**, AMD calls them **AMD-V**. Without them, a guest would be very slow or would not start. They can be switched off in the firmware of the computer, which is the most common reason for the message "KVM is not available".

```
lscpu | grep Virtualization        the name of the technology
ls -l /dev/kvm                     exists when Linux can use it
systemd-detect-virt                "none" on real hardware, "kvm" in a KVM guest
```

## Two views of the same machine
| | Inside (guest) | Outside (host) |
|---|---|---|
| Processors | `nproc` shows 2 | Two threads that take turns with everything else |
| Memory | `free -h` shows about 2 GB | Memory of one program |
| Disk | `/dev/vda` with 20 GB | A file, for example `web-test.qcow2` |
| Network card | `enp1s0` | A virtual cable, see lab 3 |

The guest does not see the host, and it does not see the other guests. That wall is the reason why virtual machines are used for security. The wall has had holes, though. Flaws that let a program break out of a guest (a **VM escape**) are rare and valuable, and hypervisors need updates like everything else.

Programs can find out that they run in a guest: `systemd-detect-virt`, `hostnamectl`, the names of the devices. Some malware checks this, and behaves well when it feels watched.

## Sharing the host
| Resource | How it is shared | When it runs out |
|---|---|---|
| Processor | Guests take turns. You can give out more processors than you have | Everything gets slower |
| Memory | Set aside when the guest starts | The next guest does not start |
| Disk, **growing** (thin) | The file grows with the data | Dangerous: when the host disk is full, all guests stop |
| Disk, **fixed** (thick) | All space is taken at once | You see it at once |

Always leave something for the host. As a start, a small Linux server is happy with 1 or 2 processors and 1 to 2 GB of memory. You can add more later, when the machine is off.

A file format for growing disks is **qcow2** from the QEMU project. It knows two sizes: the one that the guest sees, and the one on your disk.

```
qemu-img info ~/VMs/web-test/web-test.qcow2
```

## The life of a machine
1. **Create** it: name, processors, memory, disk, network.
2. Put an **installation disc** into the virtual drive. It is an ISO file, a copy of a disc.
3. **Start** it. It finds nothing on the empty disk, so it boots from the disc.
4. **Install** the system, take the disc out, restart.

| Action | What happens in the guest |
|---|---|
| Shut down | Programs save their work and end. The normal way |
| Pause | Time stands still. The memory stays in use |
| Save state | The memory is written to a file. Later it wakes up where it was |
| Cut the power | Like pulling the plug. Only when nothing else works |

## Walkthrough
1. `lscpu`: Virtualization: VT-x
2. `cat ~/estate.csv`: laptop-mira has Windows first, and the hypervisor is an app
3. `slipway info web-test`: 2048 MB
4. `slipway host`: 11264 MB free
5. Slipway, web-test, Console: `systemd-detect-virt` prints kvm
6. In the same console: `nproc` prints 2
7. `ls ~/VMs/web-test`: web-test.qcow2
8. `qemu-img info ~/VMs/web-test/web-test.qcow2` or `du -h`
9. berth-old wants 12288 MB. Settings, Memory 4 GB, Save settings, Start
10. New machine: tide-board, Ubuntu disc, 2 processors, 2 GB, 10 GB
11. Start, Install, then Take the disc out and restart
12. In the console: `hostnamectl`, Chassis: vm
13. Shut down

## Further reading
- [NIST SP 800-125, Guide to Security for Full Virtualization Technologies](https://csrc.nist.gov/pubs/sp/800/125/final)
- [The KVM documentation in the Linux kernel](https://docs.kernel.org/virt/kvm/index.html)
- [QEMU disk images](https://www.qemu.org/docs/master/system/images.html)
