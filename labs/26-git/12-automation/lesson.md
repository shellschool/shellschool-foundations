# Hooks and workflows

People forget things. Machines do not. Git can start your scripts at certain moments: that is a **hook**. Hosting sites can do the same on their servers: that is a **workflow**. Together they check every change. And because they run code by themselves, attackers like them too.

## What you'll learn
- Write a hook, and share it with your team
- Write a workflow and understand its log
- Keep keys out of files and logs
- Script injection: how the title of an issue becomes a command
- Give a workflow only the rights that it needs

## Hooks on your computer
A hook is an executable file in `.git/hooks` with a fixed name. If it ends with an exit code other than 0, Git stops.

| Hook | Runs | Good for |
|------|------|----------|
| `pre-commit` | before a commit | quick tests, search for secrets |
| `commit-msg` | after you wrote the message | rules for messages |
| `pre-push` | before a push | slower tests |
| `post-merge` | after a merge or pull | install new dependencies |

```bash
#!/usr/bin/env bash
bash test.sh || { echo "The test failed. Nothing was committed."; exit 1; }
```

```bash
chmod +x .git/hooks/pre-commit
```

Two limits:
1. **They can be skipped.** `git commit --no-verify` does not run them. They protect against mistakes, not against people.
2. **They are not in the repository.** `.git` is never committed, so nobody else gets your hook. That is on purpose: otherwise a `git clone` could run foreign code on your computer.

To share them, put them into a normal folder and let each person switch it on once:

```bash
git config core.hooksPath .githooks
```

Look into such a folder before you do that in a foreign repository.

## Workflows on the server
A workflow is a file in **YAML**: names, colons, and indentation with spaces. Two spaces for each level, never tabs.

```yaml
name: Test
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check the berth list
        run: ./test.sh
```

| Word | Meaning |
|------|---------|
| `on` | what starts it: `push`, `pull_request`, `schedule`, `workflow_dispatch` (a button), `issues` |
| `jobs` | each job gets a fresh computer, the **runner** |
| `steps` | one after the other. The first error stops the job |
| `uses` | a ready-made **action** from another repository |
| `run` | shell commands. A `\|` allows several lines |
| `env` | environment variables |

The runner is empty at the start. That is why nearly every job begins with `checkout`, which gets your files.

| Site | Place of the files |
|------|--------------------|
| Boatyard | `.boatyard/workflows/*.yml` |
| GitHub | `.github/workflows/*.yml`, with `github.` instead of `boatyard.` in the expressions |
| GitLab | `.gitlab-ci.yml`, with other words, but the same ideas |

## When it fails
Open the run and the red step. The last line has the **exit code**:

| Code | Usually |
|------|---------|
| 1 | the program itself says no, for example a test failed |
| 126 | found, but **not executable** |
| 127 | command not found |

For 126: Git stores one permission of a file, the executable bit. On your computer you started the script with `bash test.sh`, so you did not notice. Repair it:

```bash
chmod +x test.sh
git add test.sh
```

On Windows, or if the file system has no such bit: `git update-index --chmod=+x test.sh`.

## Secrets
Keys never belong into a workflow file. The site has a safe place for them: Settings, **Secrets**. In the file, you write only the name:

```yaml
env:
  BOARD_KEY: ${{ secrets.BOARD_KEY }}
```

In the log, the value is replaced by `***`. That helps against accidents. It does not stop somebody who is allowed to change the workflow: he can print the key in another form. So:

- give out keys that can do little, and change them from time to time,
- let changes in the workflow folder be reviewed by the right people (lab 14),
- a key that once stood in a file is **burned**. Moving it is not enough, it has to be replaced (lab 13).

## Script injection
Look at this step:

```yaml
run: echo "Thank you for the issue: ${{ boatyard.event.issue.title }}"
```

The part in `${{ }}` is replaced **before** the shell sees the line. If somebody opens an issue with the title

```
Hello"; id; echo "bye
```

then the shell gets three commands: `echo "..."`, `id`, and `echo "bye"`. A stranger has run a command on your runner, without any right in the repository. Real attacks steal the token of the workflow in this way.

**All text that others can write is dangerous here**: titles, descriptions, names of branches, comments, commit messages.

**Notice it:** search for `${{` in lines with `run`. Checkers such as `actionlint` and `zizmor` do that.

**Prevent it:** give the text to the shell as a **variable**. Then it is data, never code:

```yaml
env:
  TITLE: ${{ boatyard.event.issue.title }}
run: echo "Thank you for the issue: $TITLE"
```

It is the same idea as with SQL: keep commands and data apart. Try such titles only in your own repositories.

## Small rights
Every run gets an automatic token for the repository. If you say nothing, it can often write. Say what the workflow needs:

```yaml
permissions:
  contents: read
```

For runs that belong to pull requests from forks, the site gives no secrets and only reading rights, because the code comes from a stranger. Be very careful with settings that change this. On GitHub, the event `pull_request_target` is the famous one.

## In the simulation
The runner really executes your commands, in a small simulated Linux. A few things are missing: caches, artifacts, matrix builds with several dimensions, and most ready-made actions.

## Walkthrough
1. Write the hook.
2. Try to commit a mistake.
3. Find the option that skips it.
4. Move it to `.githooks`.
5. Write the workflow on the branch `ci`.
6. Read the exit code.
7. Set the executable bit.
8. Move the key into a secret.
9. Open an issue with a tricky title.
10. Repair the workflow.
11. Set `permissions`.
12. Open and merge the pull request.

## Further reading
- [The manual of githooks](https://git-scm.com/docs/githooks)
- [Workflow syntax, GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [Script injections, GitHub Docs](https://docs.github.com/en/actions/concepts/security/script-injections)
- [OWASP Top 10 CI/CD Security Risks](https://owasp.org/www-project-top-10-ci-cd-security-risks/)
