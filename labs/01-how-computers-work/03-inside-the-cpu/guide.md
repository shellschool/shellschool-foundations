# The cycle
## cycle > Fetch, decode, execute
A CPU repeats three steps forever: **fetch** an instruction from memory, **decode** what it means, **execute** it. Press Step once for each of them and read the message below the drawing.
? The Step button does one third of an instruction at a time.
? Watch the three words above the drawing. The coloured one is what happens on the next click.
? Press **Reset**, then press **Step** three times: fetch, decode, execute. That was one complete instruction.
~ if cpu.halted: You ran the whole program at once. Press Reset, then use Step so you can see each part.
## sum > Fetch, decode, execute
This program adds numbers in a loop. The **registers** A and B are tiny boxes inside the CPU, and the **program counter** says which instruction is next. Watch them change while it runs.
? Let it run to the end, then look at the dark box called Display.
? The program adds 5, then 4, then 3 and so on. The loop stops when the counter reaches zero.
? Press **Run** and wait for "halted". 5 + 4 + 3 + 2 + 1 = **15**. Drag the speed slider if you want it faster.
~ ans 10: The loop runs one more time than that. Let it run until it says halted, then read the display.
## bytes > Languages
The CPU cannot read words like MOV. Before a program runs, each line becomes two bytes of **machine code**, and those bytes sit in memory like any other data.
? The grid at the bottom is the whole memory. The program sits at the very beginning.
? Each instruction takes two bytes: the first says what to do, the second says with what.
? Press **Reset** and read the first two boxes: **10 00**. That is `MOV A, 0` in machine language.
# When numbers go wrong
## fix > The pieces
The **ALU** is the part that calculates. This shop program should show price plus delivery, but one instruction tells it to do the wrong sum. Read the program line by line and ask what each line does.
? Run it first and look at the result. How does the wrong number come from 40 and 2?
? It shows 38, so it takes 2 away instead of adding it. Find the instruction that subtracts.
? Open the tab **checkout.asm** and change `SUB A, B` to `ADD A, B`. Press Run. The display shows 42.
~ if cpu.out:checkout.asm == 38: It still subtracts: 40 minus 2 gives 38. Which instruction decides that?
~ if cpu.out:checkout.asm == 42: The answer is right, but the price itself was changed. Put `price: DB 40` back, and fix the sum instead.
## wrap > Integer overflow
A register here is one byte, so 255 is the most it can hold. Go past that and the number starts again from 0. This is an **integer overflow**. The CPU turns on the carry flag, but it does not stop.
? You only have to change one number in the program.
? Look for the line that adds 50 to register A, and make it 60. Then run it.
? Open **wallet.asm**, change `ADD A, 50` to `ADD A, 60` and press Run. 200 + 60 is 260, which does not fit, and the Carry flag turns red.
~ if cpu.out:wallet.asm == 250: 250 still fits in a byte. Change the 50 to 60 and run it again.
## left > Integer overflow
The real answer needs nine bits and only eight fit. What remains is the answer minus 256.
? Read the display after the overflow. Then try to explain the number.
? The byte starts again from 0 after 255. So how far past 255 did you go?
? 260 - 256 = **4**. The wallet lost 256 coins, and the program did not complain. Bugs like this have cost real money.
~ ans 260: That is the honest answer. The wallet only has room for one byte, so look at the display.
~ ans 5: Off by one. 255 is the last value, and the next one is 0, not 1.
