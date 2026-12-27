# Fit the parts
## cpu > The parts
The **CPU** runs every instruction, so it gets hot very quickly. The **cooler** sits on top and carries that heat away. Drag a part from the list onto the board, and matching places light up.
? Which part sits on top of the other? The one underneath has to go in first.
? The CPU is the flat square chip with gold edges. It fits the square socket near the middle of the board. The cooler is the big fan.
? Drag **Processor (CPU)** to the square socket and let go. Then drag **CPU cooler** onto the same place. The cooler presses on the chip, so it can carry the heat away.
~ if pc.cooler-early: The cooler has nothing to sit on yet. Fit the CPU first, then put the cooler on top.
## ram > The parts
**RAM** holds what the computer is working on right now. Boards read two sticks at once when they sit in matching slots, which is called **dual channel**. The slot names are printed under each slot.
? There are four tall slots and only two sticks. The names under the slots matter.
? The board reads two sticks at the same time only when they are in the matching pair. A1 with B1 is not the pair this board prefers.
? Drag one memory stick to **A2** and the other to **B2**. If a stick is in the wrong slot, click it to take it out.
~ if pc.cpu && !pc.dual && pc.ramwrong: The sticks fit there, but they will run at half speed. Click a stick to take it out, then use A2 and B2.
## rest > The parts
The **SSD** keeps your files, the **graphics card** draws the picture and the **power cable** feeds the board. Each one only fits its own connector, so a wrong place simply will not take it.
? Compare the shape of each part with the empty places on the board.
? The SSD is thin and flat, and goes in the short M.2 slot. The graphics card needs the longest slot, near the bottom. The power cable goes to the right edge.
? Drag **NVMe SSD** to M.2, **Graphics card** to PCIe x16 and **24-pin power cable** to the white socket on the right.
# Switch it on
## post > From power button to login
When you press power, a small program on the board checks each part. This is **POST**, the power-on self-test. Four small lights show what it is testing, and a red one marks the part that failed.
? Press Power on and watch the four small lights near the right edge. Each one is a part being tested.
? A light that stays red names the problem. DRAM is memory, VGA is the graphics card, BOOT is the drive. No lights at all means no power.
? Turn the power off, fix the part that the red light names, then press **Power on** again. With all seven parts fitted, all lights turn green and the maker's name appears.
~ if pc.nopower: Nothing happened at all, so the board has no power. Check the 24-pin cable on the right edge.
~ if pc.overheat: It switched itself off because the CPU got too hot. Is the cooler fitted?
~ if pc.fault == DRAM: The DRAM light is red. The board cannot find any memory.
~ if pc.fault == VGA: The VGA light is red. The board cannot find a graphics card.
~ if pc.fault == CPU: The CPU light is red. The socket is empty.
## usb > From power button to login
After the self-test, the firmware works down a list of devices and starts the first one it can. This is the **boot order**. Do not press anything this time, and see which device wins.
? After the self-test, a screen with the maker's name appears for a few seconds. What happens if you leave it alone?
? The computer goes down its boot list. The first thing on the list that works gets to run, even before the operating system.
? Do not press **Enter setup**. Wait about five seconds. If you are already in setup, change nothing and press **Save and exit**.
~ if pc.setup: You went into setup. Leave it as it is and choose Save and exit to see what starts.
# Make it safe
## fw > Why this matters for security
**Firmware setup** is where you change the boot order. **Secure Boot** makes the firmware refuse any starter program without a trusted signature. Together they stop a stranger's USB stick from taking over.
? Two things have to change: what comes first in the list, and whether the starter program must be signed.
? You reach setup by pressing **Enter setup** while the maker's name is on the screen. In the list, drag a row by its handle, or use the arrow button.
? Move **NVMe: TIDE SSD 1TB** to the top, click the **Secure Boot** switch so it turns green, then press **Save and exit**.
~ if pc.first == nvme && !pc.secure: The order is right now. Secure Boot is still off, so go back and switch it on too.
~ if pc.secure && pc.first == usb: Secure Boot is on, which blocked the USB stick. Now drag the NVMe drive to the top.
## boot > From power button to login
Now the real chain runs: firmware, boot loader, kernel, services, login. Each step starts the next one, so watch the list as they light up.
? Once setup is right, there is nothing left to press. Each stage starts the next one.
? If it does not start, one of the two settings is still wrong. Go back into setup and check the first row and the switch.
? Power off, power on, press **Enter setup**, put the NVMe drive first, turn on Secure Boot, press **Save and exit** and wait for "Welcome, Mary".
