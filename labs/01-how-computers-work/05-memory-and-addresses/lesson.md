# Memory, addresses and a famous bug

## What you'll learn
- How variables look in raw memory
- How each program gets its own private memory
- How one missing check can hand over a computer

## Memory is a long street
RAM is a row of numbered boxes, one byte each. The number is the **address**. A variable is one or more boxes with a type that says how to read them. A **pointer** is a box that holds another address.

## Stack and heap
Each running program has areas with different jobs:

| Area | Holds | Grows when |
|---|---|---|
| **Code** | The instructions | Never |
| **Data** | Global variables | Never |
| **Heap** | Things made while running, like an open document | The program asks for memory |
| **Stack** | Local variables, and where to return to after each function | A function is called |

## Virtual memory
Programs never see real RAM addresses. They use **virtual** ones, and the CPU translates each through a **page table**:

`0x00403A10` → page `00403`, offset `A10` → frame `001F2` → `0x001F2A10`

A page is 4 KB, so the offset is always the last three hex digits. This gives every program its own private view. It also lets the kernel mark pages as read-only or not executable, and move quiet pages to disk (**swap**).

## Buffer overflow
A **buffer** is a fixed amount of space for data. `char name[16]` has room for 15 letters and an end marker. If the program copies whatever arrives, letter 17 lands in the next variable. A few more reach the **return address**.

This has been a top cause of serious break-ins since the 1988 Morris worm. Defences today:

- **Check lengths.** Use `fgets`, not `gets`. Or use a language that checks for you, such as Rust, Go, Java or Python.
- **Stack canaries.** A secret value in front of the return address. If it changes, the program stops.
- **DEP / NX.** Data pages cannot be run as code.
- **ASLR.** Load things at random addresses, so attackers cannot guess where to jump.

## Walkthrough
1. Click the bytes 39 05 00 00. The score is 0x0539, or 1,337.
2. On the Address translation tab, click the row for page 00403. Type 0x001F2A10 and press Check.
3. On the Buffer overflow tab, type 18 letters and press Sign in.
4. Type 24 letters and press Sign in: it crashes.
5. Turn on the safe version and try the long name again.

## Further reading
- [CWE-121: Stack-based Buffer Overflow](https://cwe.mitre.org/data/definitions/121.html)
- [CWE-242: Use of Inherently Dangerous Function](https://cwe.mitre.org/data/definitions/242.html)
