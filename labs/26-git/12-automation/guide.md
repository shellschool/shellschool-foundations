# On your computer
## hook > Hooks on your computer
From now on, Git runs the test before each commit. If the test fails, there is no commit. You find out in one second, not after the push.
? The file is `.git/hooks/pre-commit`. It needs a shebang line, and the line that runs the test.
? `printf '#!/usr/bin/env bash\nbash test.sh\n' > .git/hooks/pre-commit`
? After that: `chmod +x .git/hooks/pre-commit`.
! printf '#!/usr/bin/env bash\nbash test.sh\n' > .git/hooks/pre-commit
! chmod +x .git/hooks/pre-commit
~ if has(/home/learner/berth-board/.git/hooks/pre-commit, /test\.sh/): The content is right. Git runs it only if it is executable: `chmod +x .git/hooks/pre-commit`.
~ if exists(/home/learner/berth-board/.git/hooks/pre-commit.sh): The name must be exactly `pre-commit`, without `.sh`.
## stop > Hooks on your computer
A test that has never failed proves nothing. So you make a mistake on purpose. The hook says why it stops, and your staged change stays where it is.
? Add a line that starts with 3 to `berths.csv`, stage it, and commit.
? `echo "3,Tern,2026-11-18" >> berths.csv`, then `git commit -am "Add Tern"`.
! echo "3,Tern,2026-11-18" >> berths.csv
! git commit -am "Add Tern"
~ if anymsgLike(/home/learner/berth-board, HEAD, /Tern/): The commit went through. Is the hook executable, and does the file have two lines for berth 3? Take the commit back with `git reset HEAD~1`.
~ cmd /--no-verify/: That option skips the hook. Try without it.
## skip > Hooks on your computer
Everybody can go past a hook, in one word. That is not a mistake in Git. The hook is a friend that reminds you. Whoever must be stopped, must be stopped on the server.
? Look into the manual: `git help commit`, or the table in the lesson.
? The hook verifies the commit. You say that it should not.
? The option is **--no-verify**.
! git restore --staged --worktree berths.csv
~ ans --force: That exists for push. For commit, it is about verifying.
## share > Hooks on your computer
A tracked folder goes to everybody with the next pull. Each person still has to switch it on once, and that is good: you decide yourself which foreign code runs on your computer.
? Make the folder `.githooks`, and move the file into it with `mv`.
? The setting is `core.hooksPath`. Set it for this repository, to `.githooks`.
? `mkdir .githooks`, `mv .git/hooks/pre-commit .githooks/`, `git config core.hooksPath .githooks`, `git add .githooks`, `git commit -m "Share the hook that runs the test"`.
! git restore --staged --worktree berths.csv
! mkdir .githooks
! mv .git/hooks/pre-commit .githooks/
! git config core.hooksPath .githooks
! git add .githooks
! git commit -m "Share the hook that runs the test"
~ if git-hook-stop == pre-commit && changed(/home/learner/berth-board, berths.csv): The bad line is still in `berths.csv`, so the hook stops this commit too. `git restore --staged --worktree berths.csv`.
~ if gitconfLike(/home/learner/berth-board, core.hookspath, /githooks/) && !exists(/home/learner/berth-board/.githooks/pre-commit): The setting is right, but the folder has no `pre-commit`. Move the file there.
# On the server
## flow > Workflows on the server
The server runs the same test, for everybody, and nobody can skip it. The file is YAML: every level is two spaces further in. The example in the lesson is nearly what you need.
? `git switch -c ci`, then `mkdir -p .boatyard/workflows` and write `test.yml` in the editor.
? It needs `name`, `on: [push, pull_request]`, and one job with the steps `uses: actions/checkout@v4` and `run: ./test.sh`.
? Copy the example from the lesson. Then `git add .boatyard`, `git commit -m "Run the test on the server"`, `git push -u origin ci`.
! git switch -c ci
! printf 'name: Test\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Check the berth list\n        run: ./test.sh\n' > .boatyard/workflows/test.yml
! git add .boatyard
! git commit -m "Run the test on the server"
! git push -u origin ci
~ if branch(hub:harbourline/berth-board, ci) && !runs(harbourline/berth-board, ci): The branch is there, but nothing has run. Is the file in `.boatyard/workflows/`, and does it have `on: [push, pull_request]`?
~ if exists(/home/learner/berth-board/.boatyard/workflows/test.yml) && untracked(/home/learner/berth-board, .boatyard/workflows/test.yml): The file is written. Add, commit and push it.
~ if run(harbourline/berth-board, .boatyard/workflows/test.yml, failure): Boatyard cannot read the file. Open the run under Actions: it names the line.
## code > When it fails
Your hook said all good, and the server says no. This happens often, because the server is a different computer. The log shows exactly what it did. Read the red step from top to bottom.
? On Boatyard: Actions, the newest run, and the red step.
? The last line says: Process completed with exit code, and a number.
? The code is **126**. Above it stands Permission denied.
~ ans 1: That would be a failed test. Look at the last line of the red step.
~ ans 127: That would be command not found. Look again at the last line.
## exec > When it fails
Git remembers whether a file may be executed. This one was committed without the bit. With `bash test.sh` you never noticed, but `./test.sh` needs it. Change the file, not the workflow, then it works for everybody.
? `chmod +x test.sh`, and look at `git diff`. Only the mode is different.
? Then add, commit and push.
? `chmod +x test.sh`, `git commit -am "Make the test executable"`, `git push`.
! chmod +x test.sh
! git commit -am "Make the test executable"
! git push
~ if mode(/home/learner/berth-board/test.sh, 755) && changed(/home/learner/berth-board, test.sh): Git sees the new mode. Commit and push it.
~ if run(harbourline/berth-board, ci, failure): Still red? Open the newest run and read the red step again.
# When strangers write
## sec > Secrets
Everybody who can read the repository has this key, and the log prints it too. In the settings, only workflows can read it, and the log shows stars. In real life, the old key must also be replaced, because it stood here for a month.
? First on Boatyard: Settings, Secrets. The name is `BOARD_KEY`, the value stands in `announce.yml`.
? Then in the file: `BOARD_KEY: ${{ secrets.BOARD_KEY }}`. Commit and push to `ci`.
? Open `boatyard.example/harbourline/berth-board/settings/secrets`. Type the name `BOARD_KEY` and a value, and click Add secret. In the terminal, run `sed -i 's/"tp_live.*"/${{ secrets.BOARD_KEY }}/' .boatyard/workflows/announce.yml`. Commit and push it.
~ if secret(harbourline/berth-board, BOARD_KEY) && fileLike(hub:harbourline/berth-board, ci, .boatyard/workflows/announce.yml, /tp_live_/): The secret is saved. The file on the branch `ci` still has the key in it. Replace it, commit, push.
~ if !secret(harbourline/berth-board, BOARD_KEY) && fileLike(hub:harbourline/berth-board, ci, .boatyard/workflows/announce.yml, /secrets\.BOARD_KEY/): The file asks for a secret that does not exist yet. Add it on Boatyard: Settings, Secrets.
## inj > Script injection
You only write a title, and a server runs it. The site puts your text into the script before the shell reads it. The quote in your title ends the text, and what follows is a command. `id` is harmless: it only prints the name of the user.
? On Boatyard: Issues, New issue. The title must close the quotes, run `id`, and open quotes again.
? The title: `Hello"; id; echo "bye`. Then look at the run called Greet under Actions.
? Open `boatyard.example/harbourline/berth-board/issues/new`. Type the title `Hello"; id; echo "bye`. Click Create issue. Open Actions and look into the newest run of Greet.
~ if hub-issue && !runlogLike(harbourline/berth-board, Greet, /uid=/): The issue was created, but the command did not run. Look at the log of Greet: the quotes must fit. Use `Hello"; id; echo "bye`.
## safe > Script injection
Do not try to filter bad characters, you will forget one. Keep commands and data apart: the site writes the title into a variable, and the shell reads the variable. Whatever is in it, it is only text.
? Below `- name: Say hello`, add `env:` with a line `TITLE: ${{ boatyard.event.issue.title }}`.
? In the `run` line, use `"Thank you for the issue: $TITLE"`.
? Write the step new: `env:`, below it `TITLE: ${{ boatyard.event.issue.title }}`, then `run: echo "Thank you for the issue: $TITLE"`. Commit and push to `ci`.
! printf 'name: Greet\non:\n  issues:\npermissions:\n  contents: read\njobs:\n  greet:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Say hello\n        env:\n          TITLE: ${{ boatyard.event.issue.title }}\n        run: echo "Thank you for the issue: $TITLE"\n' > .boatyard/workflows/greet.yml
! git commit -am "Treat the title of an issue as data"
! git push
~ if fileLike(hub:harbourline/berth-board, ci, .boatyard/workflows/greet.yml, /env:/) && fileLike(hub:harbourline/berth-board, ci, .boatyard/workflows/greet.yml, /echo[^\n]*\$\{\{/): The variable is there, but the command still uses the dangerous form. Write `$TITLE` in the `echo` line.
~ if has(/home/learner/berth-board/.boatyard/workflows/greet.yml, /env:/) && changed(/home/learner/berth-board, .boatyard/workflows/greet.yml): Good. Now commit and push.
## perm > Small rights
If somebody tricks this workflow tomorrow, the damage depends on what it may do. A test only has to read. Two lines take away everything else.
? The word is `permissions`. It can stand at the top level, for example below `on`.
? Below it, two spaces further in: `contents: read`.
? `sed -i 's/^jobs:/permissions:\n  contents: read\njobs:/' .boatyard/workflows/test.yml`, then commit and push.
! sed -i 's/^jobs:/permissions:\n  contents: read\njobs:/' .boatyard/workflows/test.yml
! git commit -am "Let the test only read"
! git push
~ if has(/home/learner/berth-board/.boatyard/workflows/test.yml, /permissions/) && changed(/home/learner/berth-board, .boatyard/workflows/test.yml): The file is changed. Commit and push it.
~ if fileLike(hub:harbourline/berth-board, ci, .boatyard/workflows/test.yml, /permissions: *(read-all|write-all)/): That is one setting for everything. Name only what is needed: `contents: read`.
## main > Workflows on the server
The dangerous files are still on `main`. Only the merge makes the repairs real. Look at the pull request before you merge: this time you are the one who changes workflows, so read every line.
? On Boatyard, open a pull request from `ci` to `main`.
? When the check is green, merge it.
? Open `boatyard.example/harbourline/berth-board/pull/new/ci`. Click Create pull request. Wait for the green check. Click Merge pull request.
~ if pull(harbourline/berth-board, ci, open, red): The check is red. Open Details and read the log.
~ if pull(harbourline/berth-board, ci, open): The pull request is open. Merge it when the check is green.
