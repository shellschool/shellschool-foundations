# Pull requests and reviews

A **pull request** says: here is a branch with my change, please look at it and merge it. It is the heart of teamwork on hosting sites, and it is a security control: no single person can bring code into production alone.

## What you'll learn
- From an issue to a merged change
- Read an automatic check that failed
- Answer a review, and write a good one
- Merge commit, squash or rebase
- Contribute to projects of other people with a fork

## The way of a change
1. An **issue** describes a problem or a wish. It has a number, for example #3.
2. You make a **branch** and commit your change.
3. You **push** the branch and open a pull request.
4. **Checks** run by themselves: tests, linters, security scans.
5. A colleague **reviews**. You answer and improve.
6. Somebody **merges**. The branch is deleted.

On GitLab it is called **merge request**. Everything else is nearly the same.

## Open a pull request
After a push, Git prints the address:

```
remote: Create a pull request for 'fix/berth-4' on Boatyard by visiting:
remote:      https://boatyard.example/harbourline/berth-board/pull/new/fix/berth-4
```

You choose the **base** (where it should go, usually `main`) and the **compare** branch (yours). Then you write:

- a **title** that says what it does,
- a **description**: why, how you tested it, what the reviewer should look at first,
- `Fixes #3`: when it is merged into the main branch, the issue closes by itself. *Closes* and *Resolves* work too.

If it is not ready yet, open it as a **draft**. Then people can look, but nobody can merge.

Keep it small. One topic, a few dozen lines. Reviewers find most mistakes in small changes. After several hundred lines, they get tired and write "looks good to me".

## When a check fails
The pull request shows a red cross. Click **Details** or the tab **Checks**. You see the steps of the job, and the failed one is open. Read from the first line that says error or FAIL, not from the last.

Then repair it **on the same branch**, commit and push. The pull request follows the branch, and the checks start again. Do not open a second one.

## The review
A reviewer looks at the tab **Files changed** and can click a line number to comment on that line. At the end they choose one of three:

| Result | Meaning |
|--------|---------|
| Comment | questions and ideas, no decision |
| Approve | it may be merged |
| Request changes | it must not be merged before this is repaired |

A comment can contain a **suggestion**: the finished new line. The author takes it with one click, *Commit suggestion*. Afterwards your copy at home is one commit behind: `git pull`.

When you have answered everything, ask for another look with the round arrow next to the reviewer: **re-request review**.

### What to look for
| Question | Example |
|----------|---------|
| Does it do what the title says? And nothing else? | a "typo fix" that also changes a workflow |
| Who can do what after this? | `chmod 777`, a new administrator, an open port |
| Does it contain a secret? | passwords, tokens, private keys |
| What happens with strange input? | empty files, spaces, quotes |
| New dependencies? | is the name spelled correctly, who makes it? |
| Is there a test? | the bug that was repaired should not come back |

Write about the code, not about the person. Say what should change **and why**. A question is often better than an order.

### Try it yourself
You can get any pull request onto your computer. The server keeps its newest commit under a special name:

```bash
git fetch origin pull/5/head:pr-5
git switch pr-5
```

`main...pr-5` with three dots shows what the pull request changes: `git diff main...pr-5`.

## Three ways to merge
| Button | Result on main | Good for |
|--------|----------------|----------|
| Create a merge commit | all commits, joined by a merge commit | keeping the complete story |
| Squash and merge | **one** new commit | small changes with commits like "typo" |
| Rebase and merge | all commits, in one line, with new hashes | carefully prepared commits |

After a squash, Git at home does not recognise that your branch was merged, because the commit on `main` is a different one. `git branch -d` therefore refuses, and you use `-D`. That is one of the few good reasons for it.

```bash
git switch main
git pull
git branch -D fix/berth-4
```

## Forks
You cannot push to projects of strangers. A **fork** is your own copy on the site. You change the copy, and then open a pull request from there to the original, which is called **upstream**.

```bash
git clone git@boatyard.example:learner/harbour-clock.git
git remote add upstream https://boatyard.example/tidelines/harbour-clock.git
git fetch upstream
```

Read the file `CONTRIBUTING.md` first. It says what the project wants. For small changes you do not need a terminal: the site has an **Edit** button, which makes a branch for you.

For the owners, a pull request from a fork is code from a stranger. Checks for it run without the secrets of the project. Lab 12 shows why.

## In the simulation
Priya answers within a second or two, day and night. Real colleagues need longer. The site has a command line tool on GitHub and GitLab as well (`gh` and `glab`), which you will not find here.

## Walkthrough
1. Read the issue.
2. Make a branch, repair the list, push.
3. Open the pull request with `Fixes #3`.
4. Read the failed check.
5. Repair and push again.
6. Take the suggestion of Priya.
7. Squash, merge, delete the branch.
8. Clean up at home.
9. Get pull request 5 as a branch.
10. Review it and request changes.
11. Fork `tidelines/harbour-clock`.
12. Edit the word and open a pull request to the original.

## Further reading
- [About pull requests, GitHub Docs](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [Google's guide to code review](https://google.github.io/eng-practices/review/)
- [Merge requests, GitLab Docs](https://docs.gitlab.com/user/project/merge_requests/)
