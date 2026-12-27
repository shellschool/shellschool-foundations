# See the problem
## bug > Bisect: halve the problem
Every investigation starts with a test that shows the problem reliably. A ship with 905 cm of draught is too deep for a gate with 820 cm.
? The file `~/ships.txt` has the numbers. Cormorant needs 905 cm.
? `./gate.sh 905`
? It prints **open**, and that is wrong.
! cat ~/ships.txt
! ./gate.sh 905
~ ans closed: That would be right. What does it really print, on `main`, for 905?
## good > Bisect: halve the problem
Bisect needs one version that really works. Mary says that 1.0 was tested. Do not believe it, test it. If good was not good, the whole search is worthless.
? Go to the tag, without a branch: `git switch --detach v1.0`.
? Then run the same command again.
? `git switch --detach v1.0`, then `./gate.sh 905`. Go back with `git switch main`.
! git switch --detach v1.0
! ./gate.sh 905
! git switch main
~ cmd /^git switch v1.0/: That is a tag, not a branch. Add `--detach`.
~ if detached(/home/learner/gate): You are at an old version. Now run `./gate.sh 905`.
## num > Bisect: halve the problem
Reading all these changes one after the other would take an hour, and at number 30 you would no longer read carefully.
? Two dots between the names, and a count.
? `git rev-list --count v1.0..main`, or `git log --oneline v1.0..main | wc -l`.
? There are **47**.
! git rev-list --count v1.0..main
~ ans 49: That is the whole history. Only count what came after `v1.0`: `v1.0..main`.
# Halve it
## start > Bisect: halve the problem
You tell Git the two ends. It goes to the middle at once and tells you how many steps are left.
? `git bisect start`, then the two statements. Or all in one line.
? In one line, bad comes first: `git bisect start main v1.0`.
? `git bisect start main v1.0`
! git bisect start main v1.0
~ cmd /^git bisect start v1.0 main/: The other way round: first the bad one, then the good one. `git bisect reset`, and again: `git bisect start main v1.0`.
~ if exists(/home/learner/gate/.git/BISECT_START): Started. Now say `git bisect bad main` and `git bisect good v1.0`.
## hunt > Bisect: halve the problem
At each stop you do the same two things: run the test, tell Git the result. Closed is good, open is bad. Do not try to guess from the message of the commit. The guilty one has a harmless name.
? `./gate.sh 905`. If it says closed, type `git bisect good`. If it says open, type `git bisect bad`.
? Repeat that until Git says: is the first bad commit.
? You can do both in one line: `if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi`. Arrow up and Enter repeats it.
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
! if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
~ if git-bisect-found && !git-bisect-found ~ /^0aeed7d/: Git found another commit, so one of your answers was wrong. `git bisect reset`, start again, and test every stop with `./gate.sh 905`.
~ if !exists(/home/learner/gate/.git/BISECT_START) && !git-bisect-found: The bisect is not running. `git bisect start main v1.0`.
~ cmd /^\.\/gate\.sh/: Now tell Git what you saw: closed is `git bisect good`, open is `git bisect bad`.
~ cmd /^git bisect (good|bad)/: Git has moved to the next version. Test again: `./gate.sh 905`.
## reset > Bisect: halve the problem
During a bisect you stand on an old version. If you forget that and go on working, you get very strange results. This command also removes all notes of the search.
? One word after `git bisect`.
? `git bisect reset`
! git bisect reset
~ cmd /^git switch main/: That brings you back, but Git still thinks that a bisect is running. `git bisect reset`.
# Let it work
## script > Let a script do it
A script answers with its exit code. In this one, `grep -q` prints nothing and only says whether it has found the word. The script must be outside of the repository, because Git changes all files in there during the search.
? Two lines: the shebang, and a line that runs the gate and looks for closed.
? The second line is `./gate.sh 905 | grep -q closed`. Do not forget to make the file executable.
? `printf '#!/usr/bin/env bash\n./gate.sh 905 | grep -q closed\n' > ~/test-gate.sh`, then `chmod +x ~/test-gate.sh`.
! printf '#!/usr/bin/env bash\n./gate.sh 905 | grep -q closed\n' > ~/test-gate.sh
! chmod +x ~/test-gate.sh
~ if exists(/home/learner/gate/test-gate.sh): The script is inside the repository. Move it out: `mv test-gate.sh ~/`.
## auto > Let a script do it
The same search, without you. With a slow test you could go to lunch. Teams run this at night on projects with thousands of commits.
? Start as before, then `git bisect run` and your script.
? `git bisect start main v1.0`, then `git bisect run ~/test-gate.sh`.
? At the end, `git bisect reset`.
! git bisect start main v1.0
! git bisect run ~/test-gate.sh
! git bisect reset
~ if !mode(/home/learner/test-gate.sh, 755) && !mode(/home/learner/test-gate.sh, 775) && !mode(/home/learner/test-gate.sh, 700): The script is not executable. `chmod +x ~/test-gate.sh`.
~ if git-bisect == run && !git-bisect-found ~ /^0aeed7d/: Git found another commit. Your script gives the wrong exit code: it must be 0 when `./gate.sh 905` says closed, and 1 when it says open.
~ cmd /^git bisect run/: If Git says that you must start first: `git bisect start main v1.0`.
# Ask the history
## who > Author and committer
Martin wrote the change, but somebody else put it into the history. That is normal, for example after a rebase. For your questions it means: there are two people who may remember something.
? `git show` prints only the author. There is a fuller format.
? `git log --grep="Tidy up" --format=fuller`
? After Commit stands **Harbourline Ops**.
! git log --grep="Tidy up" --format=fuller
~ ans Martin Olson: He is the author. Who is the committer? Use `--format=fuller`.
~ ans Martin: He is the author. Who is the committer? Use `--format=fuller`.
## pick > Search the history
If you already suspect a line, you do not need a test at all. `-G` lists every commit in which a changed line matches the pattern. It takes less than a second, also for ten years.
? `git log -G`, a pattern, and perhaps `--oneline`.
? The pattern can be the name of the setting: `MAX_DEPTH`.
? `git log --oneline -G MAX_DEPTH -- limits.conf`
! git log --oneline -G MAX_DEPTH -- limits.conf
~ cmd /^git log .*-S ?['"]?MAX_DEPTH['"]?( |$)/: `-S` counts how often the text appears. MAX_DEPTH was there before and after, so it stays silent. Use `-G`.
~ cmd /^git log .*--grep/: `--grep` looks into the messages. For changed lines, use `-G`.
## key > Search the history
Lily noticed it herself and took it out some hours later. That was good, but the history has not forgotten. In lab 13, you learn what has to happen then. Here you only prove that you can find it.
? You know that it is called a key. Search the changes, not the files.
? `git log -p -i -G 'key for'` shows the commits and the lines.
? The line is: key for the board: tp_test_9f3c. The start is **tp_test**.
! git log -p -i -G 'key for' -- gate.sh
~ cmd /^(git )?grep/: `grep` sees only the files of today. The key is gone there. Search the history: `git log -p -i -G 'key for'`.
## rep > A repository as evidence
A good report separates facts from guesses, and asks what would have stopped the mistake. Nobody has to be punished for a zero.
? Open the Incident Report on the desktop. Look at the guilty commit once more: `git show ':/^Tidy up'`.
? The lines with minus and plus show that one of the values got one zero more.
? Fill in: Tidy up the configuration, MAX_DEPTH, 820, a slip of the finger, a test and a review.
~ cmd /^git show/: Compare the lines with a minus and those with a plus. Which value is not the same?
