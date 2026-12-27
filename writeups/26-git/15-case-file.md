# Case file: the night shift

At half past one in the night, somebody pushed to main with the names of Mary and Paige. Find out who it was, what was taken, throw them out, and repair the repository.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/15-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look

### 1. How many commits on `main` have no signature? Your Git knows the keys of the team already

Everybody in this team signs. So a commit without a signature is a question. Your computer already has the list of the keys, from lab 11.

- The format of `git log` has a code for signatures. It is in the lesson.
- `git log --format='%h %G? %an %s'`, and count the letter N.

**Answer:** `2`

### 2. A commit shows a name, the audit log shows an account. Which account has pushed at 01:24?

Now you compare. Git says Mary. The site knows which account was signed in when the commit arrived. Both can be true at the same time, because the name in a commit is only text.

- On Boatyard: the icon with the two people at the top, then Audit log.
- Search for `action:git.push`, and look at the time 01:24.

**Answer:** `martin`

### 3. And from which address?

The computers of Harbourline have addresses that begin with 10.20.4. In the same log you also see where Martin works during the day.

- The address stands on the right side of each row.
- Look at the rows of 01:24.

**Answer:** `203.0.113.66`

### 4. Martin has a public repository, `martin/dotfiles`. In which file did his token stand?

The log says that the token called laptop was used, not a password. How does a stranger get it? People copy tokens into files, and files into repositories. Martin even noticed his mistake. But you know what deleting is worth.

- His public repository is on `boatyard.example/martin/dotfiles`. Look at its history.
- Tokens of Boatyard begin with `byp_`. Clone it to another folder and search: `git log -p -S byp_`.

**Answer:** `.bash_history`

### 5. Look very closely at the commit Fix the spaces in the script. Which file does the changed `show.sh` send to the stranger?

The title speaks of spaces. In a browser window, the change looks harmless, because the important part stands far to the right. In the terminal, the line wraps, and you see everything.

- `git show` with the hash of the commit, or `git show ':/^Fix the spaces'`.
- Look at the added lines. One of them starts with very many spaces and then has a `curl`.

**Answer:** `~/.ssh/id_ed25519`

### 6. The other commit, Speed up the test, prints something in the log of the workflow. Decode it. What is it?

The workflow can read the secret, and a harmless step called Warm up the cache prints it. The site replaces secrets with stars, but only in their original form. In base64, it looks like a technical number.

- On Boatyard: Actions, the run of last night, then the step Warm up the cache.
- Copy the text after cache key, and decode it: `echo TEXT | base64 -d`.

**Answer:** `tp_live_hK3v9QmZ7xWb2LrT5yNc8PdA`

## Contain

### 7. Contain it: take the role of `martin` in `harbourline/berth-board` down to `read`, until he has a new token

As long as the token is valid, the stranger can come back. Only Martin can revoke his own token, and he is on his way. You can make it worthless at once: with the role read, nobody can push with it any more.

- Open `boatyard.example/harbourline/berth-board/settings/access`.
- Choose `read` in the menu next to Martin Olson.

### 8. The intruder has left a second entrance on Boatyard, in the settings of the repository. Remove it, and only it

At 01:36, something was created that does not depend on Martin at all. With it, the stranger could push even after a new password and a new token. That is why you look for all changes of the night, and not only for commits.

- Open `boatyard.example/harbourline/berth-board/settings/keys`.
- Click Delete next to ci-cache.

### 9. Replace the secret `BOARD_KEY` with a new value, any text you like

The value stood in a log, readable for everybody who can see the repository. You cannot know who has read it. The new value makes the old one useless. In real life, you would create it at the service first.

- Open `boatyard.example/harbourline/berth-board/settings/secrets`.
- Type the name `BOARD_KEY` and a new value.
- Click Add secret.

## Repair

### 10. Undo both commits on `main`, with signed commits, and push. The honest commit of Lily must stay

Two commits have to go, in between and after them is honest work. A revert for each of them leaves everything else as it is. Your Git signs by itself, so later everybody can see who did it.

```
git revert --no-edit ':/^Speed up the test' ':/^Fix the spaces'
git push
```

### 11. Close the door for ever: protect `main` with pull request, 1 approval, signed commits, and no bypass

The token was allowed to push straight to `main`, and nobody had to look. With this rule, the same token would have been worth very little. A signed commit is something that the stranger could not have made.

- Open `boatyard.example/harbourline/berth-board/settings/branches/new`.
- Type the pattern `main`.
- Tick Require a pull request before merging, Require signed commits, and Do not allow bypassing the above settings.
- Click Create.

### 12. Write the report

Mary needs facts, not guesses, and not a novel. Everything that she has to know is in your notes: the token, the time, the names, the copies, the key.

- In this order: token of Martin in a public repository, 12, names are only text, harbourline/payroll, everybody who has run show.sh, the rule for main.
