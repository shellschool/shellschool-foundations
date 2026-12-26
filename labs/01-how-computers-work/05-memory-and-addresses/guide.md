# Read raw memory
## name > Memory is a long street
Memory is a long row of numbered boxes, one byte each. The number is the **address**. A **variable** is a name for a few of those boxes. Click a byte to see which variable owns it.
? Click any byte. The panel beside it shows the name of the variable.
? Each row holds 8 bytes. The first row is the player's name. The score comes right after it.
? Click the byte `39` at the start of the second row. The panel says **score**.
~ if mem.var == level: That is level. Score sits just before it.
~ if mem.var == balance: That is balance. Look in the second row.
## score > Memory is a long street
The score takes 4 bytes, smallest byte first. Read them from right to left, then convert from hex to decimal. For example, `10 27 00 00` is 2710 in hex, which is 10,000.
? The four bytes are 39 05 00 00. Which one is the largest part of the number?
? Read them from right to left: 00 00 05 39. The zeros in front do not count, so the number is 0539 in hex.
? 05 is 5 × 256 = 1280, and 39 in hex is 57. Together that is **1337**.
~ ans 14597: You read the bytes from left to right. Turn them around first.
~ ans 0539: That is right in hex. Now turn it into decimal: 5 × 256 + 57.
# Translate an address
## page > Virtual memory
Programs use made-up addresses, and the CPU looks up the real place in a **page table**. The last three hex digits are the position inside the page. The digits before them are the page number.
? Split the address: the last three digits are the position inside the page, and the rest is the page.
? 0x00403A10 becomes 00403 and A10. Now look for that page in the table.
? Click the row that starts with **00403**. It lives in frame 001F2.
~ if mem.fault && !mem.row: That page is on disk, not in RAM. The page you need is 00403.
## phys > Virtual memory
Keep the last three digits as they are, and swap the page number for its **frame** number. For example, page 00400 lives in frame 000B3, so 0x00400123 becomes 0x000B3123.
? Only one half of the address changes.
? Replace the page number 00403 with its frame number from the table, and put A10 behind it again.
? 001F2 and A10 together: type **0x001F2A10** and press Check.
# Break it, then fix it
## over > Buffer overflow
The program has room for 15 letters and an end mark, but it never checks how many you type. Extra letters land in the next variable. Here that variable decides whether you are an admin.
? What happens to the seventeenth letter, if there is only room for sixteen?
? Watch the boxes on the right while you type. After `name` comes `is_admin`. Anything other than zero there means yes.
? Open the tab **Buffer overflow**, type 18 letters, for example `AAAAAAAAAAAAAAAAAA`, and press **Sign in**.
~ if mem.crash: Too long: you reached the return address and it crashed. Use fewer letters, between 17 and 20.
## crash > Buffer overflow
After the admin variable comes the **return address**, which tells the CPU where to continue. Overwrite it and the CPU jumps somewhere meaningless. Attackers replace it with an address they choose.
? Keep typing. What lies behind is_admin?
? The next four bytes are the return address, which tells the CPU where to go back to.
? Type 24 letters and press **Sign in**. The CPU jumps to an address made of your letters, and the program crashes.
## safe > Buffer overflow
The fix is one line: say how much room there is, and the extra letters are dropped. Turn on the safe version and try a name that is too long.
? There is a switch below the name box.
? Turn it on and look at the code: `gets` becomes `fgets`, which knows how much room there is.
? Click **Use the safe version**, type 18 letters again and press **Sign in**. You are a normal user, because the extra letters were dropped.
