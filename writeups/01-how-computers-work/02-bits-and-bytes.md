# Read raw bytes

Flip bits, read hex, and catch a program pretending to be a PDF.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/02-bits-and-bytes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One byte, many meanings

### 1. Use the switches to make the letter S

A **byte** is eight switches. Each one is worth twice as much as the switch to its right, from 1 up to 128. Turn some on, add up their values, and you have a number. **ASCII** is the table that gives each letter a number.

- 83 = 64 + 16 + 2 + 1.
- Turn on exactly those four switches.

### 2. Find the biggest number one byte can hold

With eight switches there is a largest number you can make. Beyond that, the computer needs a second byte.

- If every switch is worth something, when do you get the most?
- Add all the values: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1.

**Answer:** `255`

### 3. Work out what hex 2F is in decimal

**Hex** counts in sixteens: 0 to 9, then A to F for 10 to 15. The left digit is worth sixteen times the right one. For example, `1A` is 1 × 16 + 10 = 26.

- Split it into two digits. The left digit counts sixteens, the right one counts ones.
- The letters go on after 9: A is 10, B is 11, up to F which is 15.

**Answer:** `47`

## Look at real files

### 4. Open the crane manual in the Hex Viewer and select its first 4 bytes

A file is just a row of bytes. The **Hex Viewer** shows them in hex on the left and as text on the right. Most formats begin with the same few bytes every time, called a **signature**.

- Click **manual-berth-crane.pdf**, then drag from `25` to `46`.
- On the right you see `%PDF`: that is the signature.

### 5. One file in Downloads is a program in disguise. Mark it as suspicious

A name is only a label, and anyone can change it. The first bytes show what a file really is. Compare each file with the signature table, and look for one whose name and bytes disagree.

- **invoice-4471.pdf** starts with 4D 5A, so it is a program.
- Select it and press **Mark as suspicious**.
- Real malware arrives in exactly this way.

### 6. Find the flag hidden inside that file

Programs often contain readable text: messages, addresses, file names. Searching for text inside a file is one of the quickest ways to learn what it does, without running it.

- You do not have to read everything. The viewer has a search box.
- Every flag in this course starts with the same word, SHELLSCHOOL. Search for it in the disguised file.

**Answer:** `SHELLSCHOOL{names_lie_bytes_dont}`

### 7. Read a number stored backwards: what is 39 05 as a little-endian number?

Most computers store the smallest byte of a number first, which is called **little-endian**. To read it, take the bytes from right to left. For example, `10 27` is 2710 in hex, which is 10,000.

- "Little-endian" means the little end comes first. Which byte is the big end here?
- Swap the two bytes to get 05 39. As one hex number that is 0539. Now convert it: the left byte counts 256s.

**Answer:** `1337`
