# Protect a repository

Whoever controls your repository controls what runs on your servers tomorrow. So attackers do not only look for holes in programs. They look for a stolen session, a forgotten guest, a moved tag. In this lab you close these doors, one after the other.

## What you'll learn
- Lock your own account
- Give everybody the smallest role
- Watch your dependencies
- Pin code that comes from others
- Make rules for a branch, and prove that they work
- Read the audit log

## Your account first
An owner can do everything. So the account of an owner is the best target.

| Look at | Ask yourself |
|---------|--------------|
| **Sessions** | Do I know this place, this address, this program? If not: revoke, and change the password |
| **SSH keys** | Do I still have this computer? When was the key used last? |
| **Tokens** | Do I know what it is for? Can it do too much? Does it end? |
| **Email address** | Whoever can read it can reset the password |

A session is a login that is still open. If somebody steals its cookie, he needs neither the password nor the second factor. That is why you look at the list from time to time.

### Two-factor authentication
**Two-factor authentication** (2FA) means: something you know (the password) and something you have (your phone, a key).

| Method | Protection |
|--------|------------|
| SMS code | better than nothing. Phone numbers can be taken over |
| **Authenticator app** (TOTP) | good. A new code every 30 seconds, calculated on the phone |
| **Security key or passkey** | best. It does not work on a false website |

When you switch it on, you get **recovery codes**. Save them in a password manager. Without them, a lost phone means a lost account. The big hosting sites demand 2FA from everybody who contributes code, and an organisation can demand it from its members.

## People and roles
| Role | May |
|------|-----|
| read | see and clone |
| triage | also sort issues and pull requests |
| write | also push and merge |
| maintain | also change some settings |
| admin | everything, also delete the repository and add people |

Three rules:
1. The smallest role that is enough.
2. On the last day of a colleague, all access ends. Not next month.
3. Look at the list twice a year. Guests are forgotten most easily.

## Dependencies
Your project uses libraries of other people. If one of them has a hole, you have it too. The site can compare your list, for example `requirements.txt`, with a database of known holes and send you a **dependency alert**.

An alert tells you the package, the affected versions, the version with the repair, and how severe it is. Often there is a button that opens a pull request with the update. Read what else changes, let the tests run, merge. You can dismiss an alert if the dangerous part is not used, but write down why.

## Pin foreign actions
```yaml
- uses: dockside/lint-action@v2
```

This runs the code of a stranger, with your secrets in reach. And `v2` is a **tag**: its owner can move it to other code at any time, and so can a thief who steals the owner's account. In March 2025, exactly this happened to an action that more than 23,000 repositories used. The moved tags pointed to code that wrote secrets into the log.

A commit hash cannot be moved:

```yaml
- uses: dockside/lint-action@3f1c0a9d5b7e2468ace013579bdf2468ace01357 # v2.0.1
```

Always the **full** 40 characters, and the version as a comment for people. You find it on the page of the tags, or with:

```bash
git ls-remote https://boatyard.example/dockside/lint-action.git
```

For an annotated tag, take the line that ends in `^{}`: that is the commit itself.

Masking does not save you: a script can print a secret backwards, and the stars do not appear.

## Rules for a branch
Without a rule, everybody with the role *write* can push to `main`, replace its history, or delete it. A **branch protection rule** changes that:

| Setting | Effect |
|---------|--------|
| Require a pull request, with approvals | nobody brings in code alone |
| Dismiss stale approvals | new commits need a new look |
| Review from **code owners** | for certain files, certain people must agree |
| Require status checks | a red test blocks the merge |
| Require signed commits | see lab 11 |
| Do not allow bypassing | counts for administrators too |
| Force pushes, deletions | off, unless you have a very good reason |

**Code owners** stand in a file, here `.boatyard/CODEOWNERS`. The last line that matches counts:

```
# the workflows run with our secrets
.boatyard/    @mira
```

A `SECURITY.md` tells strangers how to report a hole to you in private. Without it, they write a public issue, or nothing.

A rule that nobody has tested is only a hope. Try to break it yourself.

## The audit log
The organisation writes down who did what, when, and from which address: pushes, clones, new members, changed rules, tokens. Git's own history can be faked, this log cannot be changed by its users. You search it with words such as `actor:tom` or `action:git.clone`.

Look for: an unknown address, an odd hour, somebody who should be gone, a rule that was switched off for ten minutes.

## Names on other sites
| Boatyard | GitHub | GitLab |
|----------|--------|--------|
| Branch protection rule | Branch protection rule, or ruleset | Protected branches |
| `.boatyard/CODEOWNERS` | `.github/CODEOWNERS` | `CODEOWNERS` |
| Dependency alerts | Dependabot alerts | Dependency scanning |
| Audit log | Audit log | Audit events |

## In the simulation
The Authenticator is a window on the desktop. In real life it is on your phone, and that is what makes it a second factor. The codes are calculated in the same way as by real apps.

## Walkthrough
1. Revoke the unknown session, change the password.
2. Delete the old key and the old token.
3. Switch on 2FA.
4. Remove the former colleague.
5. Search the audit log.
6. Switch on dependency alerts and merge the update.
7. Read the log of the newest run.
8. Pin the action.
9. Add the two files.
10. Make the rule.
11. Try to push to `main`.
12. Look at the People page.

## Further reading
- [About protected branches, GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Secure use reference for workflows, GitHub Docs](https://docs.github.com/en/actions/reference/security/secure-use)
- [OpenSSF Scorecard](https://scorecard.dev/)
- [OWASP Top 10 CI/CD Security Risks](https://owasp.org/www-project-top-10-ci-cd-security-risks/)
