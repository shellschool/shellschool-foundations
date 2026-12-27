# Threads, scheduling and races

Be the scheduler, spread work over cores, and lose money to a race condition.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/07-threads-and-scheduling) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Share one core

### 1. Run the processes first come first served

A core runs one thing at a time. The **scheduler** decides what comes next. The simplest rule is a queue: whoever arrives first runs until it is finished.

- Choose **First come, first served** and press **Run**.

### 2. How long did the mouse click wait before it ran?

A mouse click needs only 1 ms of work, but it is stuck behind a long backup. Read the column "First runs after" in the row for the mouse click.

- Look at the table under the bars, in the row "mouse click".
- The backup runs for 20 ms and the music for 4 ms before it. But the click only arrived at 2 ms.

**Answer:** `22`

### 3. Use round robin so that the click starts within 4 ms

**Round robin** gives everybody a short turn, called a **time slice**, then moves on. Nobody waits long. A shorter slice makes the click start sooner.

- Choose **Round robin** and leave the slider on 2 ms, or move it to 1 ms.
- Then look at the mouse click row.

### 4. Set the time slice to 1 ms. How many context switches does it take?

Changing from one process to another takes time in which no real work is done. This is a **context switch**. Tiny slices feel quick, but they cause many switches.

- Move the slider all the way to the left and read the sentence under the bars.
- It begins with the number of context switches. Compare it with the number for 10 ms.

**Answer:** `21`

## Use many cores

### 5. Spread the seven threads so no core is above 100%

A **thread** is one line of work. Threads can run on different cores at the same time, but a core cannot give more than 100%. Drag them until every core has room.

- Core 0: video encode.
- Core 1: page layout and network.
- Core 2: physics and audio.
- Core 3: search index and spell check.

## When timing goes wrong

### 6. Run two threads without a lock and lose some deposits

Adding a coin takes three steps: read the balance, add one, write it back. If two threads do this at the same moment, both can read the same old balance and one coin disappears. This is a **race condition**.

- Press **Run both threads**.
- In the table you can see both threads read the same balance, so one deposit overwrites the other.

### 7. Turn on the lock and get exactly 2000

A **lock** lets only one thread touch the balance at a time. The other one waits its turn, so nothing gets lost.

- Turn on **Use a lock** and press **Run both threads** again.
- The result is exactly 2,000.
