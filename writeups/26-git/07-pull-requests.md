# Pull requests and reviews

Propose a change, read what the automatic check says, answer a review, merge, and find the dangerous line in the work of a colleague.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/07-pull-requests) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Propose a change

### 1. Read issue 3 on Boatyard. Which ship really lies at berth 4?

An issue is a note about a problem, with a number and a place for questions. Read it to the end before you start. Often the answer to what should happen is already there.

- The browser is open at issue 3 already.
- Read what Lily expects, below the bold words.

**Answer:** `Cormorant`

### 2. In `~/berth-board`, make a branch `fix/berth-4`, remove the wrong line, commit, and push the branch

Your change gets its own branch, so `main` stays as it is until somebody else has looked at it. A slash in the name is only decoration, it groups the branches.

```
git switch -c fix/berth-4
sed -i '/^4,free,/d' berths.csv
git commit -am "Remove the second line for berth 4"
git push -u origin fix/berth-4
```

### 3. Open a pull request for it. Say in the description that it fixes issue 3, so that the issue closes by itself

The push has printed an address that leads directly to the form. The description is for the reviewer: what, why, how tested. With the words Fixes #3, the site connects the two and closes the issue when the change is merged.

- Open `boatyard.example/harbourline/berth-board/pull/new/fix/berth-4`.
- Write `Fixes #3` into the description.
- Click Create pull request.

## Checks and reviews

### 4. The automatic check has failed. Read its log. Which file has the wrong number of lines in it?

The check runs the same test as `./test.sh` on your computer, but nobody can forget it. A red cross is not a shame. It is cheap to repair now, and expensive later.

- In your pull request, click Details next to the red cross, or the tab Checks.
- The failed step is open. Read the line that starts with FAIL.

**Answer:** `board.conf`

### 5. Repair that on the same branch, and push. The check must become green

You repair it on the same branch. The pull request notices the new commit by itself, and the check starts again. The reviewer sees both commits.

```
sed -i 's/lines=7/lines=6/' board.conf
./test.sh
git commit -am "Set the number of lines to 6"
git push
```

### 6. Paige asks for a change. Read her comment on the line, and take her suggestion into your branch

A good reviewer does not only look at what you changed, but also at what is missing: a test, so that the mistake cannot come back. Her comment contains the finished line. You can take it with one click.

- Open `boatyard.example/harbourline/berth-board/pull/6`.
- Scroll to the comment of Paige.
- Click Commit suggestion.

### 7. She approves. Merge with one single commit (squash), and delete the branch on the server

Your branch has three small commits for one topic. Squash makes one good commit out of them. The rule for `main` has waited for two things: a green check and one approval.

- Wait until Paige has approved.
- Open the menu Method and choose Squash and merge.
- Click Squash and merge.
- Click Delete branch.

### 8. Clean up at home: go to `main`, get the news, and delete your old branch

The server is clean, but your computer still has the old branch. Git does not know that it was merged, because the squash made a different commit. That is why the small `-d` refuses.

```
git switch main
git pull
git branch -D fix/berth-4
```

## The other side

### 9. Now the pull request of Martin, number 5. Get it onto your computer as a branch `pr-5`, so that you can try it

Reading is good, trying is better. The server keeps the newest commit of every pull request under a special name, which a normal fetch does not bring. You ask for it and choose the name of the branch yourself.

```
git fetch origin pull/5/head:pr-5
```

### 10. One line in his `backup.sh` lets everybody on the server change the backups. Comment on this line, and request changes

The pull request looks harmless and was tested. But after this script has run, every account on the server can change or delete the backups. Somebody who breaks in would thank Martin. Say what is wrong, and what would be better.

- Open `boatyard.example/harbourline/berth-board/pull/5/files`.
- Click the blue line number of the line `chmod 777`.
- Write a comment, for example that 700 is enough, and click Start a review.
- Open Review changes, choose Request changes, and click Submit review.

### 11. The project `tidelines/harbour-clock` belongs to strangers. You may read it, but not push. Make your own copy of it on Boatyard

This is how open source works. Nobody has to trust you with their repository. You work in your own copy, and they decide what they take.

- Open `boatyard.example/tidelines/harbour-clock/fork`.
- Click Create fork.

### 12. Its readme says harbor, but the project wants British spelling. Repair the word in your copy, on the website, and offer it to them as a pull request

For one word, the website is enough. It makes a branch in your fork, commits there, and leads you to the form. The base is the original project, the compare branch is yours.

- Open `boatyard.example/learner/harbour-clock/edit/main/README.md`.
- Change harbor to harbour.
- Choose Create a new branch for this commit and start a pull request.
- Click Commit changes.
- Click Create pull request.
