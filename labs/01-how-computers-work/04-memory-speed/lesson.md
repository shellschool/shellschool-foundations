# The race to feed the CPU

## What you'll learn
- How far away data really is, in time
- Why the same work can take four times as long
- How timing can give away a secret

## The memory hierarchy
A modern core can add two numbers in under a nanosecond. RAM needs about 80. If the CPU waited for RAM every time, it would spend almost all its life waiting.

So there are layers. Each one is bigger, cheaper and slower than the one before:

**registers → L1 → L2 → L3 → RAM → SSD → hard disk → network**

## Hits, misses and lines
When the CPU needs a byte it looks in the cache first.

- **Hit:** it is there. About 1 ns.
- **Miss:** it is not. Go to RAM, and bring back a whole **line** of neighbouring bytes, because programs often want the next one too.

When the cache is full, something has to go. A common rule is **least recently used**: throw out whatever has been untouched the longest.

## Locality
Fast programs keep to nearby data (**spatial locality**) and reuse it (**temporal locality**). In the simulator, reading by row uses every number in each line. Reading by column jumps to a new line every time, and by the time you return, the line is gone.

## The security side
Time is information. If reading an address is fast, someone used it recently. In 2018 the **Spectre** and **Meltdown** attacks combined that with a CPU habit called **speculative execution**, guessing ahead to save time, and read memory they should never have seen. Defending against them cost speed everywhere.

## Walkthrough
1. Order: CPU register, L1, L2, L3, RAM, NVMe SSD, Hard disk, Server on another continent.
2. Open the Cache simulator tab and press Row by row. It ends at 75%.
3. Press Column by column. It ends at 0%.
4. Press A small area, 8 times over. It ends at 97%.
5. 80 divided by 1 is 80.

## Further reading
- [CWE-1420: Exposure of Sensitive Information during Transient Execution](https://cwe.mitre.org/data/definitions/1420.html)
- [Meltdown and Spectre](https://meltdownattack.com/)
