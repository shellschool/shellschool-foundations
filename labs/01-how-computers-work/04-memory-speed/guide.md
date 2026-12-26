# How far away is the data?
## sort > The memory hierarchy
Computers use a little fast storage and a lot of slow storage. The rule of thumb: the closer to the CPU core and the smaller, the faster. Drag the rows, or select one and use the arrow keys.
? Start with the two ends. What is inside the CPU core itself? What is on the other side of the world?
? Cache levels are numbered from the core outwards: L1, then L2, then L3. After those comes RAM, and after that the drives.
? CPU register, L1 cache, L2 cache, L3 cache, RAM, NVMe SSD, Hard disk, Server on another continent. Then press **Check the order**.
# Watch a cache at work
## row > Hits, misses and lines
A **cache** keeps recent data close to the CPU. When something is missing, it fetches a whole **line** of neighbours, not just one number. Reading row by row uses those neighbours straight away.
? This is in the second tab, called Cache simulator.
? Four buttons choose how the program walks through the data. The first one goes along each row.
? Open **Cache simulator** and press **Row by row**. After each orange square come three green ones, because the neighbours were fetched too.
## rowq > Hits, misses and lines
A **hit** means the data was already in the cache. A **miss** means a slow trip to RAM. The hit rate is hits divided by all reads.
? Look at the numbers under the grid when it has finished.
? Each miss fetches a line of four, so one read is slow and the next three are fast. What share is that?
? Three out of four are hits: **75**%.
~ ans 25: That is the share of misses. Look at Hit rate.
## col > Locality
Same data, same number of reads, only the order changes. Watch how much more orange you see, and what that does to the waiting time.
? Same place, next button.
? Going down a column, every step lands in a different line, so the neighbours are never used.
? Press **Column by column**. The hit rate drops to 0%, although it reads exactly the same numbers.
## best > Locality
Programs are fast when they use the same small set of data again and again. That habit is called **locality**. One of the four patterns does exactly that.
? Which pattern reads the same few numbers again and again?
? The cache has room for 32 numbers. If the program needs no more than that, everything stays in the cache after the first round.
? Press **A small area, 8 times over**. It reaches 97%.
~ if cache.rnd >= 0: Random jumps give the cache nothing to work with. Try the pattern that stays in one small area.
## why > The security side
Because the gap is so large, a program can measure whether something was cached just by timing it. Attacks like Spectre use this to read secrets. Divide the slow time by the fast one.
? Divide the slow time by the fast time.
? 80 nanoseconds for RAM, 1 nanosecond for L1.
? 80 ÷ 1 = **80** times faster. That is why programmers care so much about the cache.
