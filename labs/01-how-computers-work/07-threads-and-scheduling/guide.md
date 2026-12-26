# Share one core
## fcfs > The scheduler
A core runs one thing at a time. The **scheduler** decides what comes next. The simplest rule is a queue: whoever arrives first runs until it is finished.
? This rule is already selected when you open the lab.
? Press Run and watch the bars. Each colour is one process using the core.
? Choose **First come, first served** and press **Run**.
## wait > The scheduler
A mouse click needs only 1 ms of work, but it is stuck behind a long backup. Read the column "First runs after" in the row for the mouse click.
? Look at the table under the bars, in the row "mouse click".
? The backup runs for 20 ms and the music for 4 ms before it. But the click only arrived at 2 ms.
? 20 + 4 - 2 = **22** ms. You find it in the column "First runs after".
~ ans 1: That is how much time it needs. How long did it wait before it could start?
~ ans 2: That is when it arrived. Look at the column "First runs after".
## rr > The scheduler
**Round robin** gives everybody a short turn, called a **time slice**, then moves on. Nobody waits long. A shorter slice makes the click start sooner.
? The other rules are in the same row of buttons.
? With round robin, a slider appears for the time slice. The shorter the slice, the sooner everybody gets a turn.
? Choose **Round robin** and leave the slider on 2 ms, or move it to 1 ms. Then look at the mouse click row.
~ if sched.rr && !sched.snappy: Everybody gets a turn now, but the turns are too long. Move the slider to a smaller time slice.
~ if sched.sjf: Better on average, but the click still waits for the backup to finish. Try round robin.
## q1 > The scheduler
Changing from one process to another takes time in which no real work is done. This is a **context switch**. Tiny slices feel quick, but they cause many switches.
? Move the slider all the way to the left and read the sentence under the bars.
? It begins with the number of context switches. Compare it with the number for 10 ms.
? With a slice of 1 ms there are **21** switches. Short slices feel fast, but the switching itself costs time.
# Use many cores
## bal > Threads
A **thread** is one line of work. Threads can run on different cores at the same time, but a core cannot give more than 100%. Drag them until every core has room.
? Add up the numbers. The threads need 320% together, and there are four cores. How much is that for each?
? Aim for 80% on every core. The video thread needs 80%, so it gets a core of its own.
? Core 0: video encode. Core 1: page layout and network. Core 2: physics and audio. Core 3: search index and spell check.
# When timing goes wrong
## lost > Race conditions
Adding a coin takes three steps: read the balance, add one, write it back. If two threads do this at the same moment, both can read the same old balance and one coin disappears. This is a **race condition**.
? Open the third tab, Race condition. The lock is off at first.
? Two threads each add 1,000 coins, so there should be 2,000. Look at "Deposits lost".
? Press **Run both threads**. In the table you can see both threads read the same balance, so one deposit overwrites the other.
## lock > Race conditions
A **lock** lets only one thread touch the balance at a time. The other one waits its turn, so nothing gets lost.
? One switch makes the difference.
? With a lock, a thread must finish reading, adding and writing before the other one may start.
? Turn on **Use a lock** and press **Run both threads** again. The result is exactly 2,000.
