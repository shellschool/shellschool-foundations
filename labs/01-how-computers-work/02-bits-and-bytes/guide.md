# One byte, many meanings
## s > Bits and bytes
A **byte** is eight switches. Each one is worth twice as much as the switch to its right, from 1 up to 128. Turn some on, add up their values, and you have a number. **ASCII** is the table that gives each letter a number.
? In ASCII, S is number 83. Which switches add up to 83?
? Start with the largest switch that fits: 64. That leaves 19. Then take the largest that fits into 19, and so on. This always works.
? 83 = 64 + 16 + 2 + 1. Turn on exactly those four switches.
~ if bits.value == 115: That is a small s, number 115. The capital S is 83.
## max > Bits and bytes
With eight switches there is a largest number you can make. Beyond that, the computer needs a second byte.
? If every switch is worth something, when do you get the most?
? Add all the values: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1.
? The sum is **255**. That is why so many limits in computing are 255 or 256.
~ ans 256: Very close. 256 is how many different values there are. They start at 0, so the largest is one less.
~ ans 128: That is only the biggest single switch. Add all eight together.
## hexq > Hexadecimal
**Hex** counts in sixteens: 0 to 9, then A to F for 10 to 15. The left digit is worth sixteen times the right one. For example, `1A` is 1 × 16 + 10 = 26.
? Split it into two digits. The left digit counts sixteens, the right one counts ones.
? The letters go on after 9: A is 10, B is 11, up to F which is 15.
? 2 × 16 = 32, and F is 15. Together that is **47**. You can check it by typing 2F in the Hexadecimal box.
~ ans 215: You read the digits separately. The left one counts sixteens: 2 × 16, then add 15 for F.
# Look at real files
## pdf > File signatures
A file is just a row of bytes. The **Hex Viewer** shows them in hex on the left and as text on the right. Most formats begin with the same few bytes every time, called a **signature**.
? First find the file in the list on the left of the Hex Viewer. If the viewer is not open, click its purple icon.
? Selecting works like selecting text: press on the first byte, keep holding, and move to the fourth.
? Click **manual-berth-crane.pdf**, then drag from `25` to `46`. On the right you see `%PDF`: that is the signature.
~ if hex.open == manual-berth-crane.pdf: That is the right file. Now drag from the first byte to the fourth.
~ if hex.head:invoice-4471.pdf: That is another file. Open manual-berth-crane.pdf first, so you know what a real PDF looks like.
## fake > File signatures
A name is only a label, and anyone can change it. The first bytes show what a file really is. Compare each file with the signature table, and look for one whose name and bytes disagree.
? Look at the first two or three bytes of each file, and ask if they fit the name.
? Open the **File signature table** below the list. A PDF starts with 25 50 44 46. A Windows program starts with 4D 5A.
? **invoice-4471.pdf** starts with 4D 5A, so it is a program. Select it and press **Mark as suspicious**. Real malware arrives in exactly this way.
~ if hex.flagged == free-ram.exe: That one is suspicious, but it does not hide what it is. Look for a program that pretends to be a document.
~ if hex.flagged == manual-berth-crane.pdf: This one starts with %PDF, so it is a real PDF. Remove the mark and check the others.
## flag > File signatures
Programs often contain readable text: messages, addresses, file names. Searching for text inside a file is one of the quickest ways to learn what it does, without running it.
? You do not have to read everything. The viewer has a search box.
? Every flag in this course starts with the same word, SHELLSCHOOL. Search for it in the disguised file.
? Open invoice-4471.pdf, type `SHELLSCHOOL` in the Find box and press Enter. Copy the text on the right, from S to the closing bracket.
## le > Little-endian
Most computers store the smallest byte of a number first, which is called **little-endian**. To read it, take the bytes from right to left. For example, `10 27` is 2710 in hex, which is 10,000.
? "Little-endian" means the little end comes first. Which byte is the big end here?
? Swap the two bytes to get 05 39. As one hex number that is 0539. Now convert it: the left byte counts 256s.
? 05 is 5, and 5 × 256 = 1280. 39 in hex is 57. 1280 + 57 = **1337**.
~ ans 14597: You read it from left to right. Swap the two bytes first: 05 39.
~ ans 0539: Right, that is the number in hex. Now convert it to decimal in the Byte Workbench, one byte at a time: 5 × 256 + 57.
