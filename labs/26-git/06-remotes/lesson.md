# Remotes, push and pull

Every copy of a Git repository is complete. A **remote** is another copy that you exchange commits with. In a team, that is usually one copy on a **hosting site**. In this module, the site is called **Boatyard**. It is invented, but it works like the well-known ones.

## What you'll learn
- Clone a repository with a token that can do only what it must
- Push your commits, and fetch those of others
- What to do when a push is rejected
- Branches on the server
- SSH keys instead of tokens

## Names on the well-known sites
| Here: Boatyard | GitHub | GitLab | Bitbucket |
|----------------|--------|--------|-----------|
| repository | repository | project | repository |
| organisation | organization | group | workspace |
| pull request | pull request | merge request | pull request |
| Actions, workflows | Actions, workflows | CI/CD pipelines | Pipelines |
| personal access token | personal access token | personal access token | API token |

The Git commands are the same everywhere. Only the address changes.

## Clone
```bash
git clone https://boatyard.example/harbourline/berth-board.git
```

This makes a folder `berth-board` with the full history, checks out the main branch, and remembers the address under the name **origin**.

```bash
git remote -v                       # which addresses?
git remote add backup /srv/git/x    # a second one
git remote set-url origin NEW       # change it
```

There are two kinds of address:

| Kind | Looks like | Proves who you are with |
|------|-----------|-------------------------|
| HTTPS | `https://boatyard.example/owner/name.git` | a token |
| SSH | `git@boatyard.example:owner/name.git` | a key pair |

A **public** repository can be cloned by everybody. For a private one, and for every push, the site wants to know who you are.

## Tokens
The big hosting sites, GitHub first in 2021, do not accept your password for Git any more. In its place you make a **personal access token**: a long random text for a program. It is better than a password for three reasons:

- you choose **which repositories** it opens,
- you choose **what it may do** there,
- it can **expire**, and you can revoke it alone.

Take the smallest token that does the job. In 2022, stolen tokens of two companies were used to copy private repositories of dozens of organisations. A small token makes a small accident.

When Git asks `Username`, type your login. When it asks `Password`, paste the token. You see nothing while you paste.

Typing it every time is annoying, so a **credential helper** can remember it:

| Setting | Where the token goes |
|---------|----------------------|
| `git config --global credential.helper cache` | into memory, for 15 minutes |
| `git config --global credential.helper store` | into `~/.git-credentials`, as **plain text** |
| `manager`, `osxkeychain`, `libsecret` | into the password store of the system. The best choice on a real computer |

Never put a token into the address (`https://name:token@...`). It would stand in `.git/config`, in your shell history, and in logs.

## Push
```bash
git push
```

This uploads the commits of your branch. Git prints which branch has moved on the server:

```
To https://boatyard.example/harbourline/berth-board.git
   4f1c2ab..91d0e7c  main -> main
```

For a new branch, tell Git once where it belongs. From then on, `git push` and `git pull` are enough:

```bash
git push -u origin notes/tides
```

The partner of a branch on the server is its **upstream**. `git branch -vv` lists them. `git status` compares: *Your branch is ahead of 'origin/main' by 1 commit.*

## Fetch and pull
`origin/main` is a **remote-tracking branch**: a note in your copy that says where `main` was on the server when you last talked to it. It is not live.

| Command | Downloads | Changes your branch |
|---------|-----------|---------------------|
| `git fetch` | yes | no |
| `git pull` | yes | yes, by merge or rebase |

A careful habit:

```bash
git fetch
git log --oneline main..origin/main     # what is new there?
git diff main origin/main               # and what does it change?
git pull
```

## Rejected
```
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://boatyard.example/...'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.
```

Somebody pushed before you. Git protects their commits. First bring them in. There are two ways:

| Command | Result |
|---------|--------|
| `git pull --no-rebase` | a merge commit joins both lines |
| `git pull --rebase` | your commits are placed on top of theirs. One straight line |

If both sides have new commits and you have chosen neither, `git pull` stops and asks you to decide. You can do it once and for all: `git config --global pull.rebase true`.

**Do not use** `git push --force` to get rid of the message. It deletes the work of the others. Lab 8 shows the one case where a careful form of it is right.

## Tidy up
```bash
git fetch --prune                        # forget branches that are gone on the server
git push origin --delete notes/tides     # delete a branch on the server
git remote show origin                   # everything about the remote
```

## SSH
A key pair has a private half that stays on your computer, and a public half that you give away.

1. `ssh-keygen -t ed25519` makes the pair.
2. On the site: Settings, **SSH and signing keys**. Add the content of the file that ends in **`.pub`**.
3. `git remote set-url origin git@boatyard.example:harbourline/berth-board.git`

At the first contact, SSH shows the **fingerprint** of the server and asks whether you trust it. Compare it with the one that the site publishes in its help pages. After that, your computer remembers it. `ssh -T git@boatyard.example` tests the key.

The user name in the address is always `git`. The site recognises you by your key.

## In the simulation
Boatyard is a window on the desktop. The address bar works, but there is no other website. Next to each command on its pages is a small button that types it into the terminal. Clicking your picture opens the menu with your settings, as on the real sites.

## Walkthrough
1. Look at the repository on Boatyard.
2. Make a small token.
3. Clone.
4. Look at `git remote -v`.
5. Commit and push.
6. Commit again. The push is rejected.
7. Fetch and look.
8. Pull with rebase and push.
9. Push a new branch with `-u`.
10. Fetch with `--prune`.
11. Change to SSH.
12. Get rid of the token.

## Further reading
- [Pro Git: Working with Remotes](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes)
- [The manual of git push](https://git-scm.com/docs/git-push)
- [The manual of gitcredentials](https://git-scm.com/docs/gitcredentials)
