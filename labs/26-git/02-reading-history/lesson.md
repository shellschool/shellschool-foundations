# Reading history

A repository is a diary. It knows who changed each line, when, and with a good message also why. When something breaks, when you review code, or when you search for a leaked password, you ask the history first.

## What you'll learn
- Read `git log` in its most useful forms
- Look into one commit, and at files as they were
- Filter by person, message, time, file and content
- Find out who wrote a line, and why

## The log
`git log` prints the commits, newest first. In a long log you are in a **pager**: Space goes down, `b` goes up, `/word` searches, `q` leaves.

```
commit 5a0e3f27c1f0... (HEAD -> main, tag: v2.0)
Author: Mary Oakley <mary@harbourline.lab>
Date:   Mon Nov 16 08:02:11 2026 +0000

    Add berth 7
```

| Option | Effect |
|--------|--------|
| `--oneline` | one line per commit |
| `-5` or `-n 5` | only the newest five |
| `--stat` | which files, how many lines |
| `-p` | the changes themselves |
| `--graph` | draws branches |
| `--all` | all branches, not only the current one |
| `--reverse` | oldest first |
| `--format="%h %an %s"` | your own layout: short hash, author, subject |

Counting: `git log --oneline | wc -l`, or `git rev-list --count HEAD`.

There are two dates in each commit: the **author date** (when the change was written) and the **committer date** (when it was put into this history). Both come from the clock of the computer and can be set to anything. Do not treat them as proof.

## Names for commits
Every command that wants a commit accepts any of these:

| Name | Means |
|------|-------|
| `5a0e3f2` | the start of the hash, at least 4 characters |
| `HEAD` or `@` | where you are now |
| `HEAD~1`, `HEAD~3` | one, three commits before |
| `v1.0` | a **tag**: a fixed name for a version |
| `main` | the newest commit of a branch |
| `v1.0..HEAD` | a range: everything after v1.0 up to now |

## Look into a commit
```bash
git show 5a0e3f2             # message and changes
git show 5a0e3f2 --stat      # only which files
git show v1.0:berths.csv     # one file, as it was in v1.0
git diff v1.0 v2.0           # everything that is different between two versions
git diff v1.0 v2.0 --stat    # the same, as a summary
git diff v1.0 v2.0 -- berths.csv
```

The double dash `--` separates commits from paths. You need it when a name could be both.

## Filter
| Question | Command |
|----------|---------|
| What did Paige do? | `git log --author=Paige` |
| Which message mentions the display? | `git log --grep=display -i` |
| What happened this month? | `git log --since=2026-11-01 --until=2026-11-30` |
| What happened in the last two weeks? | `git log --since="2 weeks ago"` |
| When was this file changed? | `git log -- board.conf` |
| Also before it was renamed? | `git log --follow board.conf` |
| Who made how many commits? | `git shortlog -sn` |

If you give `--since` a date without a time, Git takes the current time of day. Write `"2026-11-10 00:00"` when it matters. Several filters together must all match.

## Search the content
`git log` can also search in the changes themselves. This is called the **pickaxe**, and it is the tool for finding leaked secrets.

| Command | Finds commits |
|---------|---------------|
| `git log -S 7946` | that added or removed the text 7946 |
| `git log -G 'key *= *'` | in which a changed line matches the pattern |
| `git log -S 7946 -p --all` | the same, on all branches, with the changes |

`git grep word` searches only the files of the current version. That is fast, but blind for everything that was deleted. **Deleted is not gone**: a phone number, a password or a customer list that was committed once stays in the history until somebody rewrites it (lab 13).

## Who wrote this line?
`git blame file` puts the last change in front of each line:

```
09276495 settings.ini (Paige Riley 2026-09-13 09:14:06 +0000 1) title="Berth board"
f6b13d96 settings.ini (Lily Bright 2026-10-09 09:14:06 +0000 2) refresh=30
fb8d83fd board.conf   (Lily Bright 2026-11-15 09:14:06 +0000 3) timeout=30
```

The second column appears when the file had another name in that commit. A `^` in front of a hash (try `git blame berths.csv`) marks lines that are unchanged since the very first commit of the repository. With `-L 10,20` you see only some lines, with `-w` changes of spaces are ignored. Then read the whole commit with `git show`: the message often has the reason. The name of the command sounds harsher than it is. The answer is usually: it was me, last year.

## An alias for long commands
An **alias** is your own short name. This one is in the configuration of half the world:

```bash
git config --global alias.lg "log --oneline --graph --all"
git lg
```

## In the simulation
All options of this lesson work as in the real Git 2.43. In the window Repo Graph you can click a commit and see its change.

## Walkthrough
1. Count the commits.
2. Look at the newest one.
3. Open the commit with the rename.
4. Read a file as it was in `v1.0`.
5. Count the commits of one author.
6. Search the messages.
7. Filter by date.
8. Follow a file through its rename.
9. Compare two tags.
10. Search the content of all commits.
11. Ask who wrote a line.
12. Make an alias.

## Further reading
- [Pro Git: Viewing the Commit History](https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History)
- [Pro Git: Searching](https://git-scm.com/book/en/v2/Git-Tools-Searching)
- [The manual of git log](https://git-scm.com/docs/git-log)
