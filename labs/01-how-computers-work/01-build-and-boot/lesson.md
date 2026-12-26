# Build and boot a PC

## What you'll learn
- What each part of a computer does, and what happens when it is missing
- How a machine gets from the power button to the login screen
- Why attackers care so much about the first few seconds

## The parts
| Part | Job | Think of it as |
|---|---|---|
| **CPU** | Runs instructions, billions each second | The cook |
| **RAM** | Holds what is being worked on now | The worktop |
| **SSD** | Keeps files when the power is off | The pantry |
| **GPU** | Draws the screen, and does huge amounts of simple maths at once | A hundred helpers chopping onions |
| **Motherboard** | Connects everything | The kitchen itself |
| **Power supply** | Feeds steady low voltage to every part | The gas and electricity |
| **Cooler** | Moves heat away from the CPU | The open window |

Two memory sticks in matching slots work side by side. That is **dual channel**, and it roughly doubles how fast data can move between RAM and the CPU.

## From power button to login
1. **POST.** The power-on self-test. A small program on the motherboard, the **firmware** (also called UEFI or, on old machines, BIOS), checks that each part answers.
2. **Boot device.** The firmware walks down its **boot order** until it finds something it can start.
3. **Boot loader.** A small program on the drive that finds the operating system and loads its kernel.
4. **Kernel.** The core of the operating system. It takes control of the hardware.
5. **Services, then login.** The kernel starts the first process. That process starts all the others.

## Why this matters for security
Each stage trusts the one before it. Code that runs early can hide from everything that runs later. Attackers call this a **bootkit**.

**Secure Boot** breaks the chain for them: the firmware only starts a boot loader with a signature it trusts. **Boot order** matters too. If USB comes first, anyone with a stick and a minute alone with the machine can start their own system on it.

## Walkthrough
1. Drag the CPU to the square socket, then the cooler on top of it.
2. Drag the two memory sticks to A2 and B2.
3. Drag the SSD to the M.2 slot, the graphics card to the long PCIe slot and the power cable to the right edge.
4. Press Power on. Wait without touching anything: the machine starts the USB stick.
5. Choose Restart into setup. Drag the NVMe drive to the top, turn on Secure Boot, then Save and exit.

## Further reading
- [NIST SP 800-193: Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
- [MITRE ATT&CK T1542: Pre-OS Boot](https://attack.mitre.org/techniques/T1542/)
