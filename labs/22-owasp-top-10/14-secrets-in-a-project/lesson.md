# Secrets and parts of a project

A program is more than its code. It is a folder with settings, a history, a list of foreign parts, and pages for the browser. Each of them can give away a **secret**: a password, an access key, a signing key, a private key. This lab goes through a whole project. You find the secrets, bring them to a better place, change them, and build a gate for the next time.

## What you'll learn

- to find secrets in files, in the history and in the browser
- to give a program its keys from outside of the project
- to change a leaked key without stopping the work
- to stop new secrets with a hook
- to keep the list of parts short and exact

## Why keys land in projects

Nobody plans it. A key is needed for a test, so it goes into the code. The test works, and the key stays. Then the code goes to colleagues, to a server for code, to a backup and to old laptops. At each step, more people can read it.

| Place | How it gets there |
| --- | --- |
| Settings in the code | "only for the test" |
| `README` | a helpful example, copied with the real key |
| `.env` in the folder | `git add .` in a hurry |
| Files for the browser | the page needs data of a service |
| Log files | somebody wrote down everything while searching for a mistake |
| Old commits | the file was deleted, but the history was not |

A **scanner** helps to find them. `gitleaks` is a free one. It knows the forms of many keys, for example `-----BEGIN PRIVATE KEY-----`. For all others it looks for names such as `key`, `secret` or `token` next to a text that looks random. The word for this is **entropy**: how surprising the letters of a text are.

```bash
gitleaks dir -v      # the files as they are now
gitleaks git -v      # every version in the history
```

## Git, as much as you need here

The Git module comes later in this track, and explains all of this in detail. For this lab, a small part is enough. **Git** keeps every version of a folder. A saved version is a **commit**. Before a commit, you choose the files that belong to it.

| Command | What it does |
| --- | --- |
| `git status` | shows new and changed files |
| `git add FILE` | puts a file on the list for the next commit. `git add .` takes all |
| `git reset FILE` | takes it off the list. The file stays as it is |
| `git rm --cached FILE` | Git forgets the file, and it stays on the disk |
| `git commit -m "TEXT"` | saves the list as a new version, with a text |
| `git log --oneline` | shows all commits, one line each |

A **hook** is a small program in the folder `.git/hooks`. Git starts it by itself, for example before each commit.

## The history forgets nothing

Git keeps every version, that is its purpose. When you delete a file, it is missing from the next version, and all older ones still have it. Each clone contains the whole history. So a secret that was in one commit for one minute is a known secret.

True story: in 2022, the carmaker Toyota learned that part of the source code of one of its services had been public since December 2017. A company that worked for Toyota had put it into a public repository, with an access key in it. For almost five years, this key opened a server with the email addresses of about 296,000 customers.

## What a scanner does not see

A weak password looks like a normal word. The entropy is low, and the scanner is silent. It also does not know what a value is good for. So read the settings yourself, and ask for each line: what could a stranger do with this?

A **signing key** deserves special care. It does not open a door. It makes links, cookies and tokens that your program believes. Who knows it can write such a token for every user.

## Find out who has used it

When you find a leaked key, first look into the log of the service that belongs to it. Three questions: since when, from where, and for what? If a stranger is using the key right now, revoke it at once, even if your own program stands still. If not, you have the time for a clean change.

## One place for secrets

A secret belongs to the computer on which the program runs, not to the project. On a Linux server, a simple and good way is a file that only root can read. systemd reads it and gives the values to one service.

```ini
# /etc/systemd/system/postroom.service
[Service]
EnvironmentFile=/etc/postroom.env
```

```bash
sudo chmod 600 /etc/postroom.env
```

Do not use the line `Environment=MAIL_KEY=...` in the unit itself. Every user of the computer can read unit files.

Bigger companies use a **secret store**: a service that gives a secret to a program for a short time and writes down each access. The idea is the same. The project contains only the name of the secret.

## The program asks its environment

**Environment variables** are values that a program gets when it starts.

```python
import os

MAIL_KEY = os.environ["MAIL_KEY"]          # stops at the start if it is missing
MAIL_KEY = os.environ.get("MAIL_KEY", "x") # wrong: starts, and fails later
```

```js
const key = process.env.MAIL_KEY;
if (!key) throw new Error('MAIL_KEY is missing');
```

A program that needs a key should not start without it. Then you notice the mistake now, and not in the night.

## Change a key without a break

To change a key is called **rotation**. Good services permit two keys at the same time, for exactly this reason.

1. Make a new key.
2. Give it to the program, and restart.
3. Test. Look into the log of the service: is the new key used?
4. Revoke the old key.

Make one key for each program. Then you can revoke one without stopping the others, and the log shows who it was. Give each key only the rights that it needs.

## The browser keeps no secrets

A visitor can read each file that the browser loads. Small letters, a strange name or `atob()` change nothing about it. If a page needs data from a service with a key, your own server asks the service, and gives the page only the result.

## A log is read by many

Logs are copied to other systems and kept for months. Do not write secrets, passwords, whole tokens or cookies into them. For a key, the last four signs are enough to know which one it was.

## What Git must never see

`.gitignore` lists the files that Git leaves alone. It works only for files that Git does not know yet. For the others: `git rm --cached name`. Beside it, put a file `.env.example` with all names and no values. It is a small manual for the next colleague.

## A hook before each commit

Git runs the program `.git/hooks/pre-commit` before each commit. If it ends with an error, the commit does not happen.

```bash
#!/bin/sh
gitleaks git --staged --redact --no-banner -v
```

The hook is on your computer only, and `git commit --no-verify` goes around it. So the same scan must also run on the server, in the pipeline. The hook saves you work, and the server keeps the rule. Lab 16 builds more checks of this kind.

What about false alarms? A dummy value for tests can carry the comment `gitleaks:allow` in its line. Then everybody can see that somebody has decided this.

## The parts belong to the project

Lab 4 showed the foreign parts of a program. In a project, three habits are enough:

- **Few.** Remove what nobody imports. A part that is not there has no holes.
- **Exact.** Write `quaymark==1.2.4`, not only `quaymark`.
- **Checked.** Run `pip-audit -r requirements.txt` or `npm audit` in the same place as the scan for secrets, and once a week without a change, because new holes become known in old versions.

## What stays to do

Revoked keys in old commits open nothing. You can still clean the history, if the repository goes to other people. The module about Git shows how, and why this must never be the **first** step. And write down what happened: which key, since when, who has used it, and what you have changed.

## Walkthrough

1. Scan the folder, and count.
2. Scan the history, and find the deleted file.
3. Read the settings, and find what the scanner has missed.
4. Look at the console: who has used the key?
5. Write `/etc/postroom.env`, and tell the service about it.
6. Take the keys out of `config.py` and `README.md`.
7. Make a new key, use it, test it, revoke the old ones.
8. Take the key out of the file for the browser.
9. Take the key out of the log.
10. Write `.gitignore` and `.env.example`, and commit.
11. Write the hook, and test it with the canary.
12. Clean the list of parts.
13. Commit, and run `retest`.

## Further reading

- [OWASP: Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [Gitleaks, the project page](https://github.com/gitleaks/gitleaks)
- [systemd: EnvironmentFile](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html#EnvironmentFile=)
- [Git: Hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks)
