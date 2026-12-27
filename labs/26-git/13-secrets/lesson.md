# Secrets in the history

It happens to the best: a key, a password or a token is committed and pushed. In 2024 alone, more than 20 million new secrets were found in public repositories. What counts is what you do in the next minutes, and in which order.

## What you'll learn
- The right order: revoke, look, clean, prevent
- Find secrets in every commit
- Remove files and texts from the complete history
- Why cleaning is never enough alone
- Push protection and other nets

## The order
| Step | Why |
|------|-----|
| 1. **Revoke** the secret, make a new one | only this really stops an attacker |
| 2. **Look** at the logs of the service: was it used, from where, for what? | perhaps you have an incident, not only a mistake |
| 3. **Tell** the people who must know | your team, security, sometimes customers and authorities |
| 4. **Clean** the history | so that nobody finds it later and wonders |
| 5. **Prevent** the next one | scanning, push protection, a secret store |

Many people begin with step 4, because it feels embarrassing. But while you rewrite the history, the key still works.

If breaking something is a danger: make the new key first, change the programs, then revoke the old one. If the key is already being misused, revoke at once.

## Deleting does not help
```bash
git rm --cached deploy.env      # Git forgets the file, it stays on the disk
echo deploy.env >> .gitignore
git commit -m "Stop tracking deploy.env"
```

This is right for the future. The past still has the file:

```bash
git log -p --all -S GTKAH4V6
```

`-S` with the first characters of the secret finds every commit in which it appeared or disappeared. `--all` includes other branches. If you do not know the secret, search for its form: `git log -p --all -G 'PRIVATE KEY|password *='`. Tools such as **gitleaks** and **TruffleHog** know hundreds of forms.

## Rewrite the whole history
The recommended tool is **git filter-repo**. It is an extra program, not part of Git (`apt install git-filter-repo`). The older `git filter-branch` is slow and full of traps, and its own manual advises against it.

Work in a **fresh clone**. The tool refuses otherwise, because it also throws away the reflog and all lost commits at once.

```bash
git clone git@boatyard.example:harbourline/berth-board.git ~/clean
cd ~/clean
git filter-repo --invert-paths --path deploy.env --path id_deploy
```

`--path` chooses files. `--invert-paths` turns the choice around: keep everything **except** these.

If the secret stands in the middle of a file that you need, replace the text:

```bash
echo 'GTKAH4V6PL2NC8XD3QSB==>REMOVED' > ../rules.txt
git filter-repo --replace-text ../rules.txt
```

Every commit after the first change gets a new hash. That is the price. Then push the new history over the old one:

```bash
git remote add origin git@boatyard.example:harbourline/berth-board.git
git push --force --all
git push --force --tags
```

A branch rule may forbid this. Then an administrator has to allow it for a moment.

## What remains
Cleaning reaches only your repository. The secret can still be in:

- **clones** of your colleagues. If somebody pushes from an old copy, the old history is back. Everybody makes a fresh clone.
- **forks**, which belong to other people,
- **pull requests** and cached pages of the hosting site. Old commits can stay reachable by their hash. The support of the site can remove them,
- the lists of people who collect such things.

That is why step 1 is the only one that counts for your safety.

## Prevent the next one
| Net | Where | Catches |
|-----|-------|---------|
| `.gitignore` | your computer | whole files such as `.env` |
| looking at `git diff --staged` | your head | everything, if you do it |
| a pre-commit hook with a scanner | your computer | known forms, but can be skipped |
| **push protection** | server | known forms, before they arrive |
| **secret scanning** | server | known forms, after they arrived, also old ones |
| a **secret store** or variables of the server | outside of Git | the cause of the problem |

A good habit: put a file `deploy.env.example` with empty values into the repository. It shows what is needed, without giving anything away. And give each program its own key, with small rights and an end date.

On GitHub, secret scanning and push protection are free for public repositories. Many services are partners: their keys are recognised, reported, and sometimes revoked by themselves.

## In the simulation
**Gantry Cloud** and its tool `gantryctl` are invented. Real services have the same functions in their web console and their command line tools. Boatyard knows only a few kinds of secrets.

## Walkthrough
1. Read the alerts.
2. Look at the log of the key.
3. Revoke it.
4. Delete the deploy key.
5. Stop tracking the file.
6. Push, and find the key in the history.
7. Make a fresh clone.
8. Run `git filter-repo`.
9. Push with force, branches and tags.
10. Close the alerts.
11. Switch on push protection.
12. Test it with a dummy.

## Further reading
- [Removing sensitive data from a repository, GitHub Docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [git filter-repo, the project](https://github.com/newren/git-filter-repo)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
