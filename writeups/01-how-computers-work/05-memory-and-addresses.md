# Memory, addresses and a famous bug

Read raw memory, translate an address by hand, and become admin by typing too much.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/05-memory-and-addresses) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read raw memory

### 1. Find the variable called score in raw memory

Memory is a long row of numbered boxes, one byte each. The number is the **address**. A **variable** is a name for a few of those boxes. Click a byte to see which variable owns it.

- Click the byte `39` at the start of the second row.
- The panel says **score**.

### 2. What number is stored there?

The score takes 4 bytes, smallest byte first. Read them from right to left, then convert from hex to decimal. For example, `10 27 00 00` is 2710 in hex, which is 10,000.

- The four bytes are 39 05 00 00. Which one is the largest part of the number?
- Read them from right to left: 00 00 05 39. The zeros in front do not count, so the number is 0539 in hex.

**Answer:** `1337`

## Translate an address

### 3. Find the page table row for the address 0x00403A10

Programs use made-up addresses, and the CPU looks up the real place in a **page table**. The last three hex digits are the position inside the page. The digits before them are the page number.

- Click the row that starts with **00403**.
- It lives in frame 001F2.

### 4. Work out the physical address

Keep the last three digits as they are, and swap the page number for its **frame** number. For example, page 00400 lives in frame 000B3, so 0x00400123 becomes 0x000B3123.

- 001F2 and A10 together: type **0x001F2A10** and press Check.

## Break it, then fix it

### 5. Sign in as admin without a password

The program has room for 15 letters and an end mark, but it never checks how many you type. Extra letters land in the next variable. Here that variable decides whether you are an admin.

- Open the tab **Buffer overflow**, type 18 letters, for example `AAAAAAAAAAAAAAAAAA`, and press **Sign in**.

### 6. Type an even longer name and crash the program

After the admin variable comes the **return address**, which tells the CPU where to continue. Overwrite it and the CPU jumps somewhere meaningless. Attackers replace it with an address they choose.

- Type 24 letters and press **Sign in**.
- The CPU jumps to an address made of your letters, and the program crashes.

### 7. Switch to the safe version and show that the same trick fails

The fix is one line: say how much room there is, and the extra letters are dropped. Turn on the safe version and try a name that is too long.

- Click **Use the safe version**, type 18 letters again and press **Sign in**.
- You are a normal user, because the extra letters were dropped.
