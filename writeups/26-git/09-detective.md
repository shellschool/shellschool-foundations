# Detective work

A gate opens for the wrong ships since some day in autumn. Forty-eight commits, one of them is guilty. Find it by halving, by searching and by asking the lines.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/09-detective) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See the problem

### 1. Run `./gate.sh` with the draught of Cormorant, from `~/ships.txt`. What does it print? It should say closed

Every investigation starts with a test that shows the problem reliably. A ship with 905 cm of draught is too deep for a gate with 820 cm.

- The file `~/ships.txt` has the numbers. Cormorant needs 905 cm.
- `./gate.sh 905`

**Answer:** `open`

### 2. Check that version `v1.0` was right: go there and run the same test

Bisect needs one version that really works. Mary says that 1.0 was tested. Do not believe it, test it. If good was not good, the whole search is worthless.

```
git switch --detach v1.0
./gate.sh 905
git switch main
```

### 3. How many commits are between `v1.0` and `main`?

Reading all these changes one after the other would take an hour, and at number 30 you would no longer read carefully.

- Two dots between the names, and a count.
- `git rev-list --count v1.0..main`, or `git log --oneline v1.0..main | wc -l`.

**Answer:** `47`

## Halve it

### 4. Start a bisect: `main` is bad, `v1.0` is good

You tell Git the two ends. It goes to the middle at once and tells you how many steps are left.

```
git bisect start main v1.0
```

### 5. Test each version that Git offers, and say good or bad, until it names the first bad commit

At each stop you do the same two things: run the test, tell Git the result. Closed is good, open is bad. Do not try to guess from the message of the commit. The guilty one has a harmless name.

```
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
if ./gate.sh 905 | grep -q closed; then git bisect good; else git bisect bad; fi
```

### 6. Finish the bisect, so that you are back on `main`

During a bisect you stand on an old version. If you forget that and go on working, you get very strange results. This command also removes all notes of the search.

```
git bisect reset
```

## Let it work

### 7. Now the lazy way. Write a script `~/test-gate.sh` that ends with exit code 0 when 905 is closed, and with 1 when it is open

A script answers with its exit code. In this one, `grep -q` prints nothing and only says whether it has found the word. The script must be outside of the repository, because Git changes all files in there during the search.

```
printf '#!/usr/bin/env bash\n./gate.sh 905 | grep -q closed\n' > ~/test-gate.sh
chmod +x ~/test-gate.sh
```

### 8. Let Git run the whole search with your script

The same search, without you. With a slow test you could go to lunch. Teams run this at night on projects with thousands of commits.

```
git bisect start main v1.0
git bisect run ~/test-gate.sh
git bisect reset
```

## Ask the history

### 9. The guilty commit has an author, and another person has put it into the history. Who is the committer?

Martin wrote the change, but somebody else put it into the history. That is normal, for example after a rebase. For your questions it means: there are two people who may remember something.

- `git show` prints only the author. There is a fuller format.
- `git log --grep="Tidy up" --format=fuller`

**Answer:** `Harbourline Ops`

### 10. Find the same commit without a test: search the history for the commits that changed a line with `MAX_DEPTH` in it

If you already suspect a line, you do not need a test at all. `-G` lists every commit in which a changed line matches the pattern. It takes less than a second, also for ten years.

```
git log --oneline -G MAX_DEPTH -- limits.conf
```

### 11. In the last weeks, a key stood in one of the scripts for some hours. Which word starts it, up to the second underscore?

Lily noticed it herself and took it out some hours later. That was good, but the history has not forgotten. In lab 13, you learn what has to happen then. Here you only prove that you can find it.

- You know that it is called a key. Search the changes, not the files.
- `git log -p -i -G 'key for'` shows the commits and the lines.

**Answer:** `tp_test`

### 12. Fill in the report

A good report separates facts from guesses, and asks what would have stopped the mistake. Nobody has to be punished for a zero.

- Fill in: Tidy up the configuration, MAX_DEPTH, 820, a slip of the finger, a test and a review.
