# Set up
## ver > Set up Git
Git changes slowly, but it changes. `git switch` and `git restore`, for example, are from 2019. With the version you know which manual fits.
? Most programs print their version when you ask with two dashes.
? Type `git --version`.
? The answer is **2.43.0**.
! git --version
~ cmd /^git -v(ersion)?$/: Right idea. Use the number that it printed.
~ ans 2.43: Almost. Please give all three numbers.
## who > Set up Git
Every commit carries a name and an address. Git takes them from your configuration, and it does not check them. `--global` means: for all repositories of your account.
? The command is `git config`. It needs the level, the name of the setting and the value.
? The settings are called `user.name` and `user.email`. A value with a space needs quotes.
? `git config --global user.name "Sam Field"`, then `git config --global user.email sam@harbourline.lab`.
! git config --global user.name "Sam Field"
! git config --global user.email sam@harbourline.lab
~ if gitconfLike(global, user.name, /\S/) && !gitconfLike(global, user.email, /@/): The name is set. Now the same for `user.email`.
~ cmd /^git config user\./: Without `--global`, the setting belongs to one repository, and here is none yet. Add `--global`.
~ cmd /^git config --global (name|email)/: The settings are called `user.name` and `user.email`.
## init > Make a repository
A repository is a normal folder with a hidden folder `.git` inside. `git init` creates it. Your files stay as they are.
? First the setting `init.defaultBranch`, with the value `main`. Then go to the folder and make it a repository.
? `git config --global init.defaultBranch main`. Then `cd ~/berth-board`.
? Then `git init`. If you did it before the setting, rename the branch: `git branch -m main`.
! git config --global init.defaultBranch main
! cd ~/berth-board
! git init
~ if repo(/home/learner) && !repo(/home/learner/berth-board): You made your whole home folder a repository. Remove that with `rm -rf ~/.git`, then go to `~/berth-board` and try again.
~ if onbranch(/home/learner/berth-board, master): This repository started with `master`. Rename the branch: `git branch -m main`.
~ if gitconfLike(global, init.defaultbranch, /^main$/) && !repo(/home/learner/berth-board): The setting is done. Now `cd ~/berth-board` and `git init`.
# The three places
## unk > The three places
`git status` is the command you will type most. It changes nothing, it only tells you where everything is and what you could do next.
? Type `git status` inside the folder `~/berth-board`.
? Look at the heading above the red file names.
? The heading is Untracked files. The answer is **untracked**.
! cd ~/berth-board
! git status
~ ans red: That is the colour. The word is in the heading above the names.
~ cmd /^git status/: Read the heading above the list of files.
## add > The three places
Staging is choosing. You put a file into the staging area, and only what is there becomes part of the next commit. In the Repo Graph window, the file moves from the left box to the middle one.
? The command is `git add`, with the name of the file.
? Only `berths.csv`. Not everything with a dot.
? `git add berths.csv`. If you added too much: `git rm --cached -r .`, and again.
! git add berths.csv
~ if staged(/home/learner/berth-board, debug.log): You staged everything, also the log file. Take it all out with `git rm -r --cached .`, then `git add berths.csv`.
~ cmd /^git add$/: Git wants to know what to add. Name the file: `git add berths.csv`.
## first > Commit
A commit saves the content of the staging area for good, with your name, the time and a message. This is the first version of the board.
? The command is `git commit`. The option `-m` takes the message.
? The message needs quotes, because it has spaces.
? `git commit -m "Add the berth list"`
! git commit -m "Add the berth list"
~ if !staged(/home/learner/berth-board, berths.csv) && !commits(/home/learner/berth-board, >=1): The staging area is empty. First `git add berths.csv`.
~ cmd /^git commit -m [^"']*$/: Put quotes around the message: `git commit -m "Add the berth list"`.
~ prog git
# Change, look, commit
## edit > See the difference
`git diff` shows each changed line twice: the old text with a minus, the new text with a plus. It compares your folder with the staging area.
? Open the file with `nano berths.csv`, or with the Editor on the desktop. Berth 3 is free.
? Change the line `3,free,` to `3,Kestrel,2026-11-18` and save. Then run `git diff`.
? Without an editor: `sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv`, then `git diff`.
! sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv
! git diff
~ if has(/home/learner/berth-board/berths.csv, /^3,Kestrel/m) && staged(/home/learner/berth-board, berths.csv): The change is staged already, so `git diff` is empty. That is the next task. For this one: `git restore --staged berths.csv`, then `git diff`.
~ if has(/home/learner/berth-board/berths.csv, /^3,Kestrel/m): The file is changed. Now let Git show it: `git diff`.
~ if has(/home/learner/berth-board/berths.csv, /^\d,Kestrel/m): Kestrel is at the wrong berth. It should be berth 3.
## stg > See the difference
Once a change is staged, `git diff` is silent, because the folder and the staging area are the same. Professionals look at the staged change before every commit. It is the last moment to see a password or a forgotten test line.
? `git add berths.csv` first. Then `git diff` with an option.
? The option has the name of the area: `--staged`. An older name is `--cached`.
? `git add berths.csv`, then `git diff --staged`.
! git add berths.csv
! git diff --staged
~ if changed(/home/learner/berth-board, berths.csv): The change is not staged yet. `git add berths.csv`.
~ if stagedLike(/home/learner/berth-board, berths.csv, /^3,Kestrel/m): It is staged. Now show it with `git diff --staged`.
## msg > Good messages
In a year, somebody reads this line in a list with hundreds of others. It should say what the commit does. The common style is an order: Add, Fix, Move, Remove.
? Finish this sentence: "If I apply this commit, it will ...". The rest is your message.
? For example: Move Kestrel to berth 3. No full stop at the end.
? `git commit -m "Move Kestrel to berth 3"`
! git commit -m "Move Kestrel to berth 3"
~ if msgLike(/home/learner/berth-board, HEAD, /^[a-z]/) && fileLike(/home/learner/berth-board, HEAD, berths.csv, /Kestrel/): Committed, but the message starts with a small letter. Correct it: `git commit --amend -m "Move Kestrel to berth 3"`.
~ if msgLike(/home/learner/berth-board, HEAD, /^[^\n]*\.\n/) && fileLike(/home/learner/berth-board, HEAD, berths.csv, /Kestrel/): Almost. Leave out the full stop: `git commit --amend -m "Move Kestrel to berth 3"`.
~ if msgLike(/home/learner/berth-board, HEAD, /^[^\n]{51,}/) && fileLike(/home/learner/berth-board, HEAD, berths.csv, /Kestrel/): Too long. Keep the first line at 50 characters or fewer: `git commit --amend -m "Move Kestrel to berth 3"`.
~ if fileLike(/home/learner/berth-board, HEAD, berths.csv, /Kestrel/): The commit is there. Give it a better message, with a verb and what it does: `git commit --amend -m "Move Kestrel to berth 3"`.
# Keep it clean
## ign > Keep files out
Logs and build results change all the time and can be made again. In a repository they only make noise, and logs often contain things that nobody should see. `.gitignore` lists patterns, one per line.
? You need two lines: one for all files that end in `.log`, one for the folder `build`.
? The lines are `*.log` and `build/`. Write them with nano, or with `printf`.
? `printf '*.log\nbuild/\n' > .gitignore`, then `git add .gitignore`, then `git commit -m "Ignore logs and build results"`.
! printf '*.log\nbuild/\n' > .gitignore
! git add .gitignore
! git commit -m "Ignore logs and build results"
~ if exists(/home/learner/berth-board/.gitignore) && ignored(/home/learner/berth-board, debug.log) && !ignored(/home/learner/berth-board, other.log): That ignores one log file only. Use a pattern for all of them: `*.log`.
~ if ignored(/home/learner/berth-board, other.log) && ignored(/home/learner/berth-board, build/board.txt): The rules work, `git status` proves it. Now add and commit the file `.gitignore` itself.
~ if exists(/home/learner/berth-board/gitignore): The name begins with a dot: `.gitignore`. Rename it: `mv gitignore .gitignore`.
~ if tracked(/home/learner/berth-board, debug.log): `debug.log` is already tracked, so the rule has no effect on it. Stop that with `git rm --cached debug.log`, and commit.
## rest > The three places
Now that `.gitignore` keeps the noise away, `git add .` is safe. The dot means this folder and everything in it. Look at `git status` before you commit.
? Stage everything with one command, then look at `git status`.
? `git add .`, then commit with a message.
? `git add .`, then `git commit -m "Add the script and the readme"`. `git status` should say: working tree clean.
! git add .
! git commit -m "Add the script and the readme"
~ if intree(/home/learner/berth-board, HEAD, debug.log): The log file is in the repository. Take it out with `git rm --cached debug.log`, and commit.
~ if staged(/home/learner/berth-board, show.sh): Staged. One step is missing: `git commit -m "Add the script and the readme"`.
## old > Delete and rename
Copies called final2 and OLD are what people do without version control. You can delete them now, because Git remembers. The reason belongs into the message, below an empty line.
? `git rm` deletes the file and stages that in one step.
? For a second paragraph, use `-m` twice, or run `git commit` and write in the editor.
? `git rm berths_final2_OLD.csv`, then `git commit -m "Remove the old berth list" -m "Git keeps old versions now."`
! git rm berths_final2_OLD.csv
! git commit -m "Remove the old berth list" -m "Git keeps old versions now, so nobody needs this copy."
~ if gone(/home/learner/berth-board/berths_final2_OLD.csv) && nointree(/home/learner/berth-board, HEAD, berths_final2_OLD.csv) && !msgLike(/home/learner/berth-board, HEAD, /^[^\n]+\n\n\S/): Deleted and committed, but without a reason. Add it: `git commit --amend -m "Remove the old berth list" -m "Git keeps old versions now."`
~ if gone(/home/learner/berth-board/berths_final2_OLD.csv) && changed(/home/learner/berth-board, berths_final2_OLD.csv): You deleted it without Git. That is fine, stage it now: `git add -A`.
~ if gone(/home/learner/berth-board/berths_final2_OLD.csv): Now commit it, with two times `-m`: one for the first line, one for the reason.
## back > Delete and rename
Nothing that was committed is really gone. That is comfort when you delete the wrong file. It is also the reason why a password that was committed once has to be changed, not only deleted.
? `HEAD~1` is the commit before the newest one. In that version, the file still existed.
? The form is `git show commit:file`, without spaces around the colon.
? `git show HEAD~1:berths_final2_OLD.csv`
! git show HEAD~1:berths_final2_OLD.csv
~ cmd /^git show HEAD:/: In HEAD, the file is deleted already. Go one commit back: `HEAD~1`.
~ cmd /^cat /: `cat` reads only your folder, and there it is gone. Ask Git: `git show HEAD~1:berths_final2_OLD.csv`.
~ cmd /^git show HEAD~\d+ /: The commit and the file are joined with a colon, without a space.
