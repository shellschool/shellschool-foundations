# Step through a CPU

## What you'll learn
- The three-step cycle behind every program ever written
- What registers, flags and the program counter are for
- How a number can go up and end up smaller

## Fetch, decode, execute
A CPU does only three things, over and over:

1. **Fetch.** Read the instruction at the address in the **program counter**.
2. **Decode.** Work out what the bytes mean.
3. **Execute.** Do it: add two numbers, copy a value, or jump somewhere else.

A real CPU at 4 GHz has 4,000,000,000 clock ticks a second, and overlaps the steps of many instructions at once. That is called a **pipeline**. The idea is the same as in the lab.

## The pieces
| Piece | What it does |
|---|---|
| **Registers** | A few tiny, very fast boxes inside the CPU. Ours are A, B, C and D |
| **ALU** | The arithmetic and logic unit. It adds, subtracts and compares |
| **Flags** | One-bit notes about the last result, like "it was zero" or "it did not fit" |
| **Control unit** | Reads instructions and tells the other parts what to do |

## Languages
The bytes in memory are **machine code**. **Assembly** is the same thing with names people can read: one line, one instruction. Languages like C and Rust are **compiled** into machine code before they run. Python is **interpreted**: another program reads it and acts on it.

Reverse engineers and exploit developers read assembly because it is what the machine really does.

## Integer overflow
Our registers hold one byte, 0 to 255. Add 60 to 200 and the answer needs a ninth bit that is not there. The CPU keeps the lowest eight bits and turns on the **carry flag**. The program carries on with the wrong number.

Real programs have had this bug in prices, sizes and balances. If a size check uses a number that wrapped round, the check passes and the copy that follows is far too big.

## Walkthrough
1. Press Step three times and read each message.
2. Press Run. The display shows 15.
3. Press Reset. The first two bytes in memory are 10 00, which is MOV A, 0.
4. Open checkout.asm. Change `SUB A, B` to `ADD A, B`, then Run.
5. Open wallet.asm. Change 50 to 60, then Run. The wallet shows 4.

## Further reading
- [CWE-190: Integer Overflow or Wraparound](https://cwe.mitre.org/data/definitions/190.html)
