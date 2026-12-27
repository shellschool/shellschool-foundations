# Your first commits

Turn a messy folder with files called final2 into a repository that remembers every version, and learn the three places where a change can be.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/01-first-commits) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Set up

### 1. Which version of Git is on this computer?

Git changes slowly, but it changes. `git switch` and `git restore`, for example, are from 2019. With the version you know which manual fits.

- Most programs print their version when you ask with two dashes.
- Type `git --version`.

**Answer:** `2.43.0`

### 2. Tell Git your name and your email address, for all repositories of your account

Every commit carries a name and an address. Git takes them from your configuration, and it does not check them. `--global` means: for all repositories of your account.

```
git config --global user.name "Sam Field"
git config --global user.email sam@harbourline.lab
```

### 3. New repositories should start with a branch called `main`. Set that, then make `~/berth-board` a repository

A repository is a normal folder with a hidden folder `.git` inside. `git init` creates it. Your files stay as they are.

```
git config --global init.defaultBranch main
cd ~/berth-board
git init
```

## The three places

### 4. Ask Git for the state of the folder. What does it call files that it does not know yet?

`git status` is the command you will type most. It changes nothing, it only tells you where everything is and what you could do next.

- Type `git status` inside the folder `~/berth-board`.
- Look at the heading above the red file names.

**Answer:** `untracked`

### 5. Stage `berths.csv`, and only that file

Staging is choosing. You put a file into the staging area, and only what is there becomes part of the next commit. In the Repo Graph window, the file moves from the left box to the middle one.

```
git add berths.csv
```

### 6. Make your first commit, with a message

A commit saves the content of the staging area for good, with your name, the time and a message. This is the first version of the board.

```
git commit -m "Add the berth list"
```

## Change, look, commit

### 7. The ship `Kestrel` arrived at berth 3 today. Write that into `berths.csv`, then let Git show you the difference

`git diff` shows each changed line twice: the old text with a minus, the new text with a plus. It compares your folder with the staging area.

```
sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv
git diff
```

### 8. Stage the change. Now a plain `git diff` shows nothing. Show what is staged

Once a change is staged, `git diff` is silent, because the folder and the staging area are the same. Professionals look at the staged change before every commit. It is the last moment to see a password or a forgotten test line.

```
git add berths.csv
git diff --staged
```

### 9. Commit it. Write the message like a professional: a capital letter, a verb such as Add or Move, 50 characters or fewer, no full stop

In a year, somebody reads this line in a list with hundreds of others. It should say what the commit does. The common style is an order: Add, Fix, Move, Remove.

```
git commit -m "Move Kestrel to berth 3"
```

## Keep it clean

### 10. Log files and the folder `build` do not belong in a repository. Write a `.gitignore` and commit it

Logs and build results change all the time and can be made again. In a repository they only make noise, and logs often contain things that nobody should see. `.gitignore` lists patterns, one per line.

```
printf '*.log\nbuild/\n' > .gitignore
git add .gitignore
git commit -m "Ignore logs and build results"
```

### 11. Stage and commit everything else, until Git says that the working tree is clean

Now that `.gitignore` keeps the noise away, `git add .` is safe. The dot means this folder and everything in it. Look at `git status` before you commit.

```
git add .
git commit -m "Add the script and the readme"
```

### 12. Delete `berths_final2_OLD.csv` with Git. In the commit, explain why, in a second paragraph below the first line

Copies called final2 and OLD are what people do without version control. You can delete them now, because Git remembers. The reason belongs into the message, below an empty line.

```
git rm berths_final2_OLD.csv
git commit -m "Remove the old berth list" -m "Git keeps old versions now, so nobody needs this copy."
```

### 13. The old file is gone from the folder, but not from the history. Print it from the commit before

Nothing that was committed is really gone. That is comfort when you delete the wrong file. It is also the reason why a password that was committed once has to be changed, not only deleted.

```
git show HEAD~1:berths_final2_OLD.csv
```
