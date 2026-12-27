# Build and boot a PC

Fit every part by hand, then follow the machine from the power button to the login screen.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/01-build-and-boot) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Fit the parts

### 1. Fit the processor and its cooler

The **CPU** runs every instruction, so it gets hot very quickly. The **cooler** sits on top and carries that heat away. Drag a part from the list onto the board, and matching places light up.

- Drag **Processor (CPU)** to the square socket and let go.
- Then drag **CPU cooler** onto the same place.
- The cooler presses on the chip, so it can carry the heat away.

### 2. Put both memory sticks where they run in dual channel

**RAM** holds what the computer is working on right now. Boards read two sticks at once when they sit in matching slots, which is called **dual channel**. The slot names are printed under each slot.

- Drag one memory stick to **A2** and the other to **B2**.
- If a stick is in the wrong slot, click it to take it out.

### 3. Fit the SSD, the graphics card and the power cable

The **SSD** keeps your files, the **graphics card** draws the picture and the **power cable** feeds the board. Each one only fits its own connector, so a wrong place simply will not take it.

- Drag **NVMe SSD** to M.2, **Graphics card** to PCIe x16 and **24-pin power cable** to the white socket on the right.

## Switch it on

### 4. Press power and get past the self-test

When you press power, a small program on the board checks each part. This is **POST**, the power-on self-test. Four small lights show what it is testing, and a red one marks the part that failed.

- Turn the power off, fix the part that the red light names, then press **Power on** again.
- With all seven parts fitted, all lights turn green and the maker's name appears.

### 5. Find out what the machine starts if you change nothing

After the self-test, the firmware works down a list of devices and starts the first one it can. This is the **boot order**. Do not press anything this time, and see which device wins.

- Do not press **Enter setup**.
- Wait about five seconds.
- If you are already in setup, change nothing and press **Save and exit**.

## Make it safe

### 6. In firmware setup, put the SSD first and turn on Secure Boot

**Firmware setup** is where you change the boot order. **Secure Boot** makes the firmware refuse any starter program without a trusted signature. Together they stop a stranger's USB stick from taking over.

- Move **NVMe: TIDE SSD 1TB** to the top, click the **Secure Boot** switch so it turns green, then press **Save and exit**.

### 7. Boot all the way to Mary's login screen

Now the real chain runs: firmware, boot loader, kernel, services, login. Each step starts the next one, so watch the list as they light up.

- Power off, power on, press **Enter setup**, put the NVMe drive first, turn on Secure Boot, press **Save and exit** and wait for "Welcome, Mary".
