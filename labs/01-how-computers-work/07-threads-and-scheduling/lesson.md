# Threads, scheduling and races

## What you'll learn
- How a few cores run hundreds of programs
- Why your mouse still moves during a big backup
- How bad timing becomes a security hole

## Threads
A **thread** is one line of work inside a process. Threads in the same process share its memory. That makes working together easy, and stepping on each other's toes easy too.

A **core** runs one thread at a time. With **hyper-threading**, one core pretends to be two and fills the gaps while a thread waits for memory.

## The scheduler
Part of the kernel, the **scheduler**, decides who runs next.

| Rule | Good at | Bad at |
|---|---|---|
| First come, first served | Simple | Short jobs get stuck behind long ones |
| Shortest job first | Best average wait | Long jobs may starve, and it has to guess |
| Round robin | Everyone gets a turn soon | Too much switching if the slice is tiny |

Real systems mix these and add **priorities**. A clock on the motherboard interrupts the running thread many times a second so the kernel can choose again. This is **preemptive** multitasking: no program can refuse to give up its turn.

## Interrupts
Devices do not wait for the CPU to ask. A key press or a network packet raises an **interrupt**. The CPU stops, runs a short handler in the kernel, then goes back to work.

## Race conditions
Adding 1 to a shared number takes three steps: read, add, write. If the scheduler switches threads in the middle, both can read the same old value and one update disappears.

The fix is a **lock** (also called a mutex): only the thread that holds it may touch the data.

Attackers cause races on purpose. Redeem one gift card twice at the same moment. Swap a file between the check and the use. That second one has its own name: **TOCTOU**, time of check to time of use.

## Walkthrough
1. Press Run. The mouse click waits 22 ms.
2. Choose Round robin with a 2 ms slice: the click starts after 2 ms.
3. Move the slider to 1 ms: 21 context switches.
4. On Many cores, drag threads until every core is at or under 100%. The totals fit four cores at 80% each.
5. On Race condition, press Run both threads. Then turn on the lock and run again.

## Further reading
- [CWE-362: Race Condition](https://cwe.mitre.org/data/definitions/362.html)
- [CWE-367: Time-of-check Time-of-use](https://cwe.mitre.org/data/definitions/367.html)
