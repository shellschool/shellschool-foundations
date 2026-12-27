# Case file: the night shift

This is the last lab of the module, and it needs nearly everything that you have learned. There is no new command. There is a method, for the moment when something is wrong and everybody looks at you.

## What you'll learn
- Work in an order that keeps the evidence
- Put the history and the audit log next to each other
- Find all traces, not only the first one
- Repair without destroying the work of others
- Write a report that helps

## The order of work
| Phase | Question | Tools |
|-------|----------|-------|
| 1. **Look** | What happened, when, by whom? | `git log`, signatures, audit log |
| 2. **Contain** | How do I stop it right now? | roles, tokens, keys, secrets |
| 3. **Clean** | What did they leave behind? | diffs, settings, workflows |
| 4. **Repair** | How do I get back to a good state? | `git revert`, a signed commit |
| 5. **Learn** | How do we prevent the next one? | rules, report |

In real life, containment comes first if the intruder is active at this moment. If he is gone since hours, ten minutes of looking are well spent, because then you close **all** doors and not only one. Before you change anything, make a copy: `git clone --mirror`, and an export of the audit log.

## Names are not facts
| Source | Who can fake it? |
|--------|------------------|
| author and committer in a commit | everybody |
| dates in a commit | everybody |
| a valid signature | only somebody with the private key |
| the audit log of the site | not the users |

So you ask two questions about each suspicious commit. Is it signed? And which **account** has pushed it?

```bash
git log --format='%h %G? %an %cd %s'
```

`G` is a good signature, `N` means none. If a team signs everything, each `N` is a question.

The audit log of the organisation can be searched: `actor:martin`, `action:git.push`, `ip:203.0.113`. Compare the times. The site uses UTC.

## Read a suspicious change
A good disguise is boring: *Fix the spaces*, *Speed up the test*, *Update dependencies*. Look for contradictions:

- The title says spaces, but `git show --stat` counts an added line.
- A line is pushed far to the right, out of the window. In the terminal, long lines wrap, so you see them there. `git show -w` hides changes of spaces and leaves the rest.
- A test suddenly needs the network, or prints a secret in another form.

**Encoding is not encryption.** Base64 turns a text into other characters so that it survives the transport. Everybody can turn it back:

```bash
echo aGVsbG8K | base64 -d
```

The hosting site hides secrets in logs only in their original form.

## Find every door
Once inside, intruders make a second entrance. Go through the list of everything that gives access:

- **Members and roles**: somebody new, or a role that is too big?
- **Tokens** of the account that was used
- **SSH keys** of accounts, and **deploy keys** of repositories, above all those that may write
- **Secrets**: everything that a workflow could read during that time counts as stolen
- **Workflows, hooks, tags**: were they changed?
- **Other repositories**: what else did the same account and the same address touch?

And what has been carried away? Files that were copied cannot be brought back. The people who are affected must be told.

## Repair
Revert keeps the bad commits in the history, as evidence, and leaves the later work of others alone. You can revert several commits. Begin with the newest:

```bash
git revert --no-edit NEWER OLDER
```

Sign the result. Push. Then look at the files once more, not only at the messages.

## Learn
A good report is short: what happened, how it was possible, what was taken, what has been done, what changes now. It names causes, not culprits. In this case, one careless `git add .` met a token without an end date, a role that was too big, and a branch without a rule. Any **one** of them less, and nothing would have happened.

## In the simulation
All repositories, people and addresses are invented. The hidden line does nothing here. Before an investigation in the real world, you need the order of the owner, and often a lawyer and the data protection officer too.

## Walkthrough
1. Count the commits without a signature.
2. Find the account in the audit log.
3. Note the address.
4. Search the history of `martin/dotfiles`.
5. Read the first commit closely.
6. Decode the output of the workflow.
7. Reduce the role.
8. Remove the deploy key.
9. Replace the secret.
10. Revert both commits, signed, and push.
11. Make the rule.
12. Write the report.

## Further reading
- [NIST SP 800-61 Rev. 3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Reviewing the audit log for your organization, GitHub Docs](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization)
- [Postmortem Culture, the Google SRE book](https://sre.google/sre-book/postmortem-culture/)
