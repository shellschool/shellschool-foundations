# The race to feed the CPU

Sort storage by speed, then watch a cache turn slow code into fast code.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/04-memory-speed) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How far away is the data?

### 1. Drag the eight kinds of storage into order, fastest first

Computers use a little fast storage and a lot of slow storage. The rule of thumb: the closer to the CPU core and the smaller, the faster. Drag the rows, or select one and use the arrow keys.

- CPU register, L1 cache, L2 cache, L3 cache, RAM, NVMe SSD, Hard disk, Server on another continent.
- Then press **Check the order**.

## Watch a cache at work

### 2. In the cache simulator, read the data row by row

A **cache** keeps recent data close to the CPU. When something is missing, it fetches a whole **line** of neighbours, not just one number. Reading row by row uses those neighbours straight away.

- Open **Cache simulator** and press **Row by row**.
- After each orange square come three green ones, because the neighbours were fetched too.

### 3. What hit rate did that give?

A **hit** means the data was already in the cache. A **miss** means a slow trip to RAM. The hit rate is hits divided by all reads.

- Look at the numbers under the grid when it has finished.
- Each miss fetches a line of four, so one read is slow and the next three are fast. What share is that?

**Answer:** `75`

### 4. Now read the same data column by column

Same data, same number of reads, only the order changes. Watch how much more orange you see, and what that does to the waiting time.

- Press **Column by column**.
- The hit rate drops to 0%, although it reads exactly the same numbers.

### 5. Find a pattern with a hit rate above 90%

Programs are fast when they use the same small set of data again and again. That habit is called **locality**. One of the four patterns does exactly that.

- Press **A small area, 8 times over**.
- It reaches 97%.

### 6. RAM takes 80 ns and L1 cache takes 1 ns. How many times faster is L1?

Because the gap is so large, a program can measure whether something was cached just by timing it. Attacks like Spectre use this to read secrets. Divide the slow time by the fast one.

- Divide the slow time by the fast time.
- 80 nanoseconds for RAM, 1 nanosecond for L1.

**Answer:** `80`
