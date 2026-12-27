# Your first commits

Git is a **version control system**: it keeps every version of your files, together with who changed them, when and why. It was written in 2005 for the Linux kernel. Today nearly every program, script and server configuration lives in it. For security people it is a daily tool twice over: you use it for your own scripts, and you investigate what others left in it.

## What you'll learn
- Set up Git with your name and email address
- Make a repository and save versions, called commits
- The three places where a change can be: folder, staging area, repository
- Keep files out with `.gitignore`
- Write messages that still help in a year

## Set up Git
Git writes your name and email address into every commit. You set them once.

```bash
git --version
git config --global user.name "Sam Field"
git config --global user.email sam@harbourline.lab
git config --global init.defaultBranch main
git config --list --show-origin
```

| Level | File | Counts for |
|-------|------|------------|
| `--system` | `/etc/gitconfig` | everybody on this computer |
| `--global` | `~/.gitconfig` | you, in all repositories |
| `--local` (standard) | `.git/config` | this repository only |

The more special level wins: local over global, global over system.

Two things to know:
- **The name is not checked.** Git believes whatever you type. Anybody can make a commit that carries your name. Lab 11 shows signatures, the answer to that.
- **The address is not private.** Everybody with a copy of the repository can read it.

`init.defaultBranch` is the name of the first branch. Git itself still starts with `master` unless you set this (Git 3.0 is planned to change that). Most hosting sites use `main`. A **branch** is a line of work. Until lab 4, one is enough.

## Make a repository
A **repository** (short: repo) is a folder with a history. `git init` makes one out of the folder you are in:

```bash
cd ~/berth-board
git init
```

This creates one hidden folder, `.git`. It holds the complete history. Your own files are not touched. If you delete `.git`, the history is gone and your files stay.

## The three places
A change goes through three places. This is the most important idea of Git:

| Place | What it is | How a change gets there |
|-------|------------|--------------------------|
| **Working folder** (working tree) | the files that you see and edit | your editor |
| **Staging area** (index) | the content of the next commit | `git add file` |
| **Repository** | all commits so far | `git commit` |

Why the extra step? Because you often change several things at once. With the staging area, you choose which of them belong together in one commit.

`git status` tells you where everything is. Run it before and after each command until you know what it will say. In front of the file names you find words like these:

| Word | Meaning |
|------|---------|
| Untracked | Git does not know this file yet |
| Changes not staged | changed, but not in the staging area |
| Changes to be committed | staged, part of the next commit |
| nothing to commit, working tree clean | all three places are the same |

The short form `git status -s` uses two columns: the left one is the staging area, the right one is the folder. `??` is untracked, `A ` added, `M ` modified and staged, ` M` modified and not staged.

## Commit
A **commit** is a saved version of the whole project, with author, date, message and a link to the commit before it.

```bash
git add berths.csv          # one file
git add .                   # everything in this folder
git commit -m "Add the berth list"
```

Git answers with something like this:

```
[main (root-commit) 4f1c2ab] Add the berth list
 1 file changed, 7 insertions(+)
 create mode 100644 berths.csv
```

`4f1c2ab` is the start of the commit's name: a **hash**, calculated from its content. Nobody can change a commit without changing its name.

If you leave out `-m`, an editor opens for the message. Here that is nano: write, then **Ctrl+O**, Enter, **Ctrl+X**. Lines that start with `#` are ignored. An empty message stops the commit. On other computers the editor is often vim: press `i` to write, then Esc and `:wq`.

Mistyped the message? `git commit --amend` replaces the newest commit. Do that only before you share it.

## See the difference
| Command | Compares |
|---------|----------|
| `git diff` | the folder with the staging area: what is **not** staged yet |
| `git diff --staged` | the staging area with the last commit: what you are about to commit |
| `git diff HEAD` | the folder with the last commit: both together |

**HEAD** is Git's name for the commit where you are now. A diff looks like this:

```diff
@@ -1,7 +1,7 @@
 2,Sandpiper,2026-11-16
-3,free,
+3,Kestrel,2026-11-18
 4,Cormorant,2026-11-17
```

Lines with `-` are the old text, lines with `+` the new one. A changed line appears as one of each. Look at `git diff --staged` before **every** commit. Most leaked passwords could have been seen there.

## Good messages
The first line is the **subject**. The usual rules:

1. 50 characters or fewer, starts with a capital letter, no full stop at the end.
2. Begin with a verb, as if you gave an order: Add, Fix, Remove, Move.
3. If the reason is not obvious, leave one empty line and explain **why** below it.

```
Remove the old berth list from October

It was a manual backup. Git keeps the old versions now,
so nobody needs files called final2 any more.
```

On the command line, a second `-m` makes the second paragraph: `git commit -m "Subject" -m "The reason."`

Keep commits small. One commit, one idea: then it can be understood, checked and undone alone.

## Keep files out
Some files must not be in a repository: results that can be made again, log files, large data, and above all **secrets**. List them in a file called `.gitignore`:

```
# everything that ends in .log
*.log
# a whole folder
build/
# settings with passwords
.env
```

| Pattern | Ignores |
|---------|---------|
| `*.log` | files ending in .log, in every folder |
| `build/` | folders called build, with everything in them |
| `/todo.txt` | only the one at the top |
| `docs/**/*.pdf` | PDF files anywhere below docs |
| `!keep.log` | an exception: do not ignore this one |

Commit the `.gitignore`, so that it works for everybody. It has no effect on files that Git already tracks. `git check-ignore -v file` tells you which rule matches.

## Delete and rename
| Command | Does |
|---------|------|
| `git rm file` | deletes the file and stages that |
| `git rm --cached file` | only stops tracking it, the file stays on your disk |
| `git mv old new` | renames the file and stages that |

A deleted file is still in the older commits. `git show HEAD~1:file` prints it as it was one commit before. `HEAD~1` means one commit before HEAD, `HEAD~2` two, and so on. This is comfort for you, and a danger when the file was a password list.

## In the simulation
The commands, their output and the repository format are those of Git 2.43. The window **Repo Graph** belongs to the simulation. Real programs of this kind exist too, for example `gitk`, or the source control view of a code editor.

## Walkthrough
1. Print the version.
2. Set your name and address with `git config --global`.
3. Set `init.defaultBranch`, go to `~/berth-board` and run `git init`.
4. Read `git status`.
5. Stage one file.
6. Commit it.
7. Change a line and look at `git diff`.
8. Stage it and look at `git diff --staged`.
9. Commit with a good message.
10. Write `.gitignore` and commit it.
11. Commit the rest.
12. Remove the old file, with a reason.
13. Print it from the history.

## Further reading
- [Pro Git, chapter 2: Git Basics](https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository)
- [The manual of gitignore](https://git-scm.com/docs/gitignore)
- [How to Write a Git Commit Message](https://cbea.ms/git-commit/)
