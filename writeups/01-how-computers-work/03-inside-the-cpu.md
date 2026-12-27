# Step through a CPU

Run a program one tick at a time, fix a bug in it, then make a number overflow.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/03-inside-the-cpu) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The cycle

### 1. Press Step three times to complete one fetch, decode, execute cycle

A CPU repeats three steps forever: **fetch** an instruction from memory, **decode** what it means, **execute** it. Press Step once for each of them and read the message below the drawing.

- Press **Reset**, then press **Step** three times: fetch, decode, execute.
- That was one complete instruction.

### 2. Run sum.asm to the end. What does it show?

This program adds numbers in a loop. The **registers** A and B are tiny boxes inside the CPU, and the **program counter** says which instruction is next. Watch them change while it runs.

- Let it run to the end, then look at the dark box called Display.
- The program adds 5, then 4, then 3 and so on. The loop stops when the counter reaches zero.

**Answer:** `15`

### 3. Memory holds the program itself. What are its first two bytes?

The CPU cannot read words like MOV. Before a program runs, each line becomes two bytes of **machine code**, and those bytes sit in memory like any other data.

- The grid at the bottom is the whole memory. The program sits at the very beginning.
- Each instruction takes two bytes: the first says what to do, the second says with what.

**Answer:** `10 00`

## When numbers go wrong

### 4. Fix checkout.asm so it shows 42

The **ALU** is the part that calculates. This shop program should show price plus delivery, but one instruction tells it to do the wrong sum. Read the program line by line and ask what each line does.

- Open the tab **checkout.asm** and change `SUB A, B` to `ADD A, B`.
- Press Run.
- The display shows 42.

### 5. In wallet.asm, add 60 coins instead of 50

A register here is one byte, so 255 is the most it can hold. Go past that and the number starts again from 0. This is an **integer overflow**. The CPU turns on the carry flag, but it does not stop.

- Open **wallet.asm**, change `ADD A, 50` to `ADD A, 60` and press Run. 200 + 60 is 260, which does not fit, and the Carry flag turns red.

### 6. How many coins does the wallet show now?

The real answer needs nine bits and only eight fit. What remains is the answer minus 256.

- Read the display after the overflow. Then try to explain the number.
- The byte starts again from 0 after 255. So how far past 255 did you go?

**Answer:** `4`
