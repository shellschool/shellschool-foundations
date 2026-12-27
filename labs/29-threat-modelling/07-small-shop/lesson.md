# A whole model: the sailmaker's shop

## What you'll learn
- How to find the parts of a system that nobody mentions
- How to go from an empty page to a finished threat model
- How to read a compose file with the eyes of an attacker
- Why the last step is doing something

## Permission first
Grace has signed a paper: what you may look at, what you may change, from when to when. Without this paper you do not touch the server of a friend, not even to help. This is true for a threat model as well, because you will read files with secrets in them.

## Two sources
**People** tell you why something exists, who uses it and what would hurt. **Files** tell you what is really there. Neither is enough alone.

| Ask people | Read in files |
|---|---|
| Who uses it, and for what? | Which programs run? |
| What would hurt most? | Which ports are open, and for whom? |
| What do you do when something is wrong? | Who may sign in, and how? |
| Who helps you? Who had access before? | Where are copies sent to? |
| What annoys you? | What does the log say about the last weeks? |

The most useful sentence in an interview is "I open the table, with that thing". Behind *that thing* there is always a part that is missing in the drawing.

## Reading a compose file
Many small systems are described in one file, `compose.yaml`. Module 7 explains containers. For a threat model you need only a few lines of it:

```
services:
  web:
    ports:
      - "443:443"               the whole world reaches port 443
  db:
    ports:
      - "127.0.0.1:5432:5432"   only this computer reaches it
```

The line under `ports` means *address : port outside : port inside*. **If the address is missing, the port is open on every network card**, and on a rented server that means: to the whole internet. This is one of the most frequent mistakes of all. Programs search the internet for such ports all day.

Next, look at `environment`. Passwords stand there. `admin` and `admin` is a password from the factory: **default credentials**. Lists with these are public.

And look at `volumes`: that is where data rests.

## How fine do you draw?
The web server and the shop program are two services. In the drawing they are one circle, `Shop`. Nobody stands between them, and both have the same rights. Draw two circles when

- somebody else runs one of them,
- they have different rights,
- or data between them crosses a network that you do not trust.

A database tool gets its own circle: it has a door of its own, and it can do much more than the shop.

## From the empty page
The order that works well:

1. **The main thing.** Who comes, what do they want, where does it rest?
2. **The people inside.** How does the owner work? How do helpers get in?
3. **The night.** What runs by itself: copies, reports, updates?
4. **The outside.** Who else gets data?
5. **The boundary.** What runs on her machine?
6. **Check** the grammar. Then show the picture to somebody who knows the system.

Only now ask what can go wrong. With an incomplete drawing, you would discuss the lock of the front door while the back door is open.

## A story in a log
Look at the logs before you calculate how likely something is. In this lab, the log of the copies has been telling a story for weeks, and nobody has read it.

How can a copy be empty without an error? The script contains a **pipe**: `pg_dump ... | gzip > file`. The first program failed, because the password had changed. The second one packed the nothing that it got, and did it well. For the shell, only the **last** program of a pipe counts. `set -e` stops the script when a command fails, and here, none seems to fail.

The cure is one word: `set -eo pipefail`. Now a pipe fails when any of its parts fails. You know it from module 5. The threat was not a hacker. It was a missing word.

An empty file packed by `gzip` has 20 bytes. Whoever knows this number sees the problem at once.

## The five threats of small shops
You will meet these again and again:

| What | Why it is so frequent |
|---|---|
| A tool for administrators is open to the internet | It was only meant for one afternoon |
| The server believes what the browser sends | It works, as long as everybody is honest |
| Copies are empty, or nobody has ever restored one | The green light means only that the script has run |
| Copies lie unencrypted somewhere else | Nobody counts them as a store |
| Several people share one account | It was easier |

None of them needs a clever attacker, and each can be closed in an hour.

## Do something
A model that ends in a drawer has helped nobody. Take the largest score and do the first step today, if you may. Then show that it works. The rest gets an owner and a date.

## Walkthrough
1. `grep -c image: compose.yaml`: **4**.
2. The web server, the shop and the database. **dbdesk** was forgotten.
3. `"8081:80"` has no address in front: port **8081**.
4. External entity `Visitor`, process `Shop`, store `Database`, four arrows.
5. Process `DB desk`, external entity `Grace`, four arrows.
6. Process `Backup`, external entity `Boxroom`, two arrows.
7. Boundary `Server` around Shop, Database, DB desk and Backup.
8. The first line with 20 bytes: **2026-10-30**.
9. Database tool: DB desk, Spoofing. The copy at Boxroom: `Backup > Boxroom`, Information disclosure. Price: Shop, Tampering. Empty copies: Backup, Denial of service. Deleted orders: Grace, Repudiation.
10. 5 and 4, 2 and 3, 4 and 2, 2 and 4, 3 and 2.
11. Five times `Mitigate`, each with the measure that takes away what the attacker needs.
12. `"127.0.0.1:8081:80"` and a new password.
13. `set -eo pipefail`.

## Further reading
- [Docker: Published ports, and who can reach them](https://docs.docker.com/engine/network/port-publishing/)
- [OWASP: Threat Modeling Process](https://owasp.org/www-community/Threat_Modeling_Process)
- [NCSC: Offline backups in an online world](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world)
