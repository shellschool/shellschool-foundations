# The log
## count > The log
The number of commits tells you at once what kind of project you see: a weekend experiment or years of work. The Repo Graph window shows the same commits as a picture.
? Print the log with one line per commit, then count the lines.
? `git log --oneline` gives one line per commit. `wc -l` counts lines.
? `git log --oneline | wc -l` prints **14**.
! git log --oneline
! git rev-list --count HEAD
~ cmd /^git log$/: That works too, but is long. Press `q` to leave the pager, and try `git log --oneline`.
## last > The log
The log starts with the newest commit. With `-1` you see only that one, with author, date and message.
? Limit the log to one commit.
? `git log -1`
? The author is **Mary Oakley**.
! git log -1
~ ans mary@harbourline.lab: That is the address. The name stands in front of it.
## show > Look into a commit
A commit is one step, and all files that belong to that step are in it. When a file is renamed, other files that use its name must change too. A good commit does both at once.
? First find the hash of the commit in `git log --oneline`. Then open it.
? `git show`, a space and the first characters of the hash. With `--stat` you see only the file names.
? `git show --stat` with that hash lists the rename and **show.sh**.
! git log --oneline --grep=Rename
! git log --grep=Rename --stat
~ ans board.conf: That is the renamed file itself. Which other file is in the same commit?
~ ans settings.ini: That is the old name of the renamed file. Which other file is in the same commit?
## old > Look into a commit
Tags are fixed names for versions. With `version:file` you can read any file in any version, without changing anything in your folder.
? The command is `git show`. It takes the tag and the file, joined with a colon.
? `git show v1.0:berths.csv`
? In v1.0, berth 2 was taken by **Gannet**.
! git show v1.0:berths.csv
~ cmd /^cat berths/: That is the file as it is today. You need the one from `v1.0`.
~ ans Sandpiper: She is there today. Look at the version `v1.0`.
# Filters
## who > Filter
In an investigation, you often start with one person or one account: what did it touch? `--author` compares your text with the name and the address. Remember that both can be faked.
? There is an option called `--author`.
? `git log --author=Paige --oneline`, and count the lines. Or let `git shortlog -sn` count for everybody.
? `git shortlog -sn` shows **4** for Paige Riley.
! git shortlog -sn
~ cmd /^git log --author/: Right. Now count the lines, for example with `--oneline | wc -l`.
## why > Filter
The change itself shows that 60 became 30. Only the message says why. That is the reason to write a second paragraph when the reason is not obvious.
? Search the messages with `--grep`. A word like Refresh is enough.
? `git log --grep=Refresh`, and read the whole message.
? The message says that **the night shift** complained.
! git log --grep=Refresh
~ cmd /^git log -S/: `-S` searches the changes. For words in the message, use `--grep`.
~ ans Lily Bright: She made the change. Who asked for it? Read the text below the subject.
## since > Filter
Something broke on the 11th. What was changed since? A limit in time makes the list short. Without a time of day, Git uses the current time, so be exact when it matters.
? The option is `--since`. Its value is a date, for example `2026-11-10`.
? `git log --oneline --since="2026-11-10 23:59"`
? Four lines, so the answer is **4**.
! git log --oneline --since="2026-11-10 23:59"
~ cmd /--since=\d+-\d+-\d+ \d/: A value with a space needs quotes: `--since="2026-11-10 23:59"`.
## name > Filter
Git does not store renames. It notices that a file disappeared while a very similar one appeared. `--follow` uses that to continue with the older name.
? `git log -- board.conf` stops at the rename. An extra option goes on.
? The option is `--follow`.
? `git log --follow --oneline board.conf` prints **5** lines.
! git log --follow --oneline board.conf
~ ans 3: That is the history under the new name only. Add `--follow`.
~ ans 4: Close. Add `--follow` and count every line, also the first commit of the old name.
# Search and compare
## tags > Look into a commit
Before an update, you want to know what is different between two versions. `git diff` compares any two commits. For an overview, take the summary.
? `git diff` with two names, and an option for a summary.
? `git diff v1.0 v2.0 --stat`. The last line counts the files. A renamed file counts as one.
? The summary says **3** files changed. The readme is not among them: the number was added and removed again.
! git diff v1.0 v2.0 --stat
~ cmd /^git diff v1.0 v2.0$/: That is the full difference. `--stat` gives a summary with a count at the end.
~ ans 4: The rename is one file, not two. Look at the last line of `git diff v1.0 v2.0 --stat`.
## phone > Search the content
This is how leaked data is found. The readme of today looks innocent, but the history remembers what stood there. A search over all commits takes less than a second, for you and for an attacker.
? `git log -S` followed by the text shows the commits that added or removed it.
? Add `-p`, so that you also see the lines: `git log -S 7946 -p`.
? The line was: Questions: harbour office, **+44 20 7946 0917**.
! git log -S 7946 -p
~ cmd /^(git )?grep/: `grep` finds nothing, because the number is not in the current files any more. Search the history with `git log -S 7946 -p`.
~ cmd /^git log -S ?7946$/: You found the commits. Add `-p` to see their lines.
~ cmd /^git log --grep/: `--grep` searches the messages. Use `-S` for the content.
## blame > Who wrote this line?
`git blame` answers one question: which commit changed this line last? From there you go to the message and find the reason. Here the reason is a slow network in the hall.
? The command has an unfriendly name: `git blame`, followed by the file.
? `git blame board.conf`, then look at the line with the timeout.
? The line is by **Lily Bright**.
! git blame board.conf
~ ans Paige Riley: Paige added the timeout first. Who changed it to 30?
## alias > An alias for long commands
You will want this view many times a day. An alias saves the typing. It is an ordinary setting in your `~/.gitconfig`, so it works in all repositories.
? The setting is called `alias.lg`. Its value is the command without the word git.
? The value is `log --oneline --graph --all`, in quotes, because it has spaces.
? `git config --global alias.lg "log --oneline --graph --all"`, then `git lg`.
! git config --global alias.lg "log --oneline --graph --all"
! git lg
~ if gitconfLike(global, alias.lg, /^git /): Leave out the word `git` in the value. Git adds it by itself.
~ if gitconfLike(global, alias.lg, /log/) && !gitconfLike(global, alias.lg, /--all/): Almost. Add `--all`, so that you see every branch.
~ if gitconfLike(global, alias.lg, /graph/): The alias is set. Try it: `git lg`.
~ cmd /^alias /: That would be an alias of the shell. Git has its own: `git config --global alias.lg "..."`.
