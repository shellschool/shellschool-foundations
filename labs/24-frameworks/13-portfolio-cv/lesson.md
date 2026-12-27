# Portfolio, CV and the advertisement

## What you'll learn
- What belongs into a portfolio, and what may never go there
- To find and remove secrets and names
- To write a CV with evidence instead of adjectives
- To read an advertisement, and to recognise a false one

## Show your work
Everybody writes "I know Linux". Hardly anybody shows it. A **portfolio** is a small collection of your own work that strangers may look at: two or three analyses, a script, a talk. On a website of your own or in a public Git repository. Three good pieces are better than twenty that are half finished.

For each piece, a stranger should find answers in one minute. These four headings are enough:

```
## Question      What did I want to know?
## Method        How did I do it? So that somebody can repeat it
## Result        What came out?
## Limits        What do I not know? What would I do better next time?
```

The last one makes the difference. Whoever knows the limits of his work has understood it.

## May I publish that?
Three questions, in this order:

1. **Was I allowed to do it?** Own devices, labs, or written permission. If not, it is a crime, and publishing it makes it worse.
2. **To whom does it belong?** What you do at work belongs to your employer. The story as well. Without written permission: no.
3. **What is in it that I have overlooked?** Passwords, names, mail addresses, internal addresses, the name of a customer.

If you publish a solution of a lab from somewhere else, read its rules first. Some do not want solutions to be public.

## Finding secrets
Search before you publish, never afterwards. `grep -r` goes through all folders, `-i` ignores big and small letters, `-l` shows only the file names:

```
grep -ri 'passw\|secret\|token\|key' ~/portfolio
grep -rn '10\.20\.' ~/portfolio              internal addresses
grep -ci harbourline FILE                    in how many lines?
```

Then replace names by neutral ones, so that the text still makes sense:

```
sed -i 's/files01\.harbourline\.lab/server1/g; s/10\.20\.4\./192.0.2./g' FILE
sed -i 's/tyler\.marsh@[a-z.]*/user1/g' FILE
```

(The addresses 192.0.2.0 to 192.0.2.255 are reserved for examples. They belong to nobody.)

What was online for five minutes counts as known. Programs look for passwords on public pages day and night. **Deleting is not enough: change the password.** And in Git, the old version stays in the history, as you know from the module about Git.

## A CV that can be believed
Whoever reads applications has perhaps half a minute for each on the first round. Help him:

| Weak | Strong |
|---|---|
| Very good knowledge of log analysis | Analysed 4,212 lines of a log, found two attackers, script in the portfolio |
| Responsible for various tasks | Plan 40 departures a week with four departments |
| Dynamic team player | (leave it out) |
| 9 of 10 points in Linux | Run a server since August, restored a backup |

The pattern is always the same: **what did I do, with what, what came out, where can one see it.**

- One or two pages. The most important things at the top.
- Use the words of the advertisement where they are true. Many companies let a program search first.
- Other work counts. Planning, a cash desk, a shift in a hospital: reliability, calm, writing.
- Say openly what you are learning at the moment.
- Do not tell secrets of your employer. The next one thinks: soon ours.
- What belongs to a CV differs between countries. In the UK and the US: no photo, no date of birth, nothing about your family.

## Reading an advertisement
Sort every line into one of five drawers:

| Drawer | Signs |
|---|---|
| **Condition** | "you can", and without it the work is impossible |
| **Wish** | "a plus", "ideally", "nice to have" |
| **The work itself** | verbs: you sort, you write, you advise |
| **Ask about it** | five years of experience for a beginner, reachable at any time, no word about the working hours |
| **Says nothing** | rock star, family, dynamic |

If the conditions fit more or less, apply. And collect several advertisements: what do *many* companies want? That tells you more than a single one.

```
grep -il python ~/ads/*.txt | wc -l         in how many files?
```

## False offers
People who look for a job are a good target. Signs of a fraud:

- You get the job without an interview.
- You shall pay for something, or send a photo of your passport at once.
- You shall start a program, "for the test". Even experienced developers have been attacked in this way.
- The domain of the sender is not the domain of the company.
- Everything is very urgent.

Look for the job on the real website of the company, and ask there.

## Walkthrough
1. Practice server: yes, after cleaning. Case at work: only with written permission. Neighbour: never.
2. `grep -ri passw ~/portfolio`: notes/old-config.txt.
3. `rm ~/portfolio/notes/old-config.txt`
4. `grep -ci harbourline ~/portfolio/analysis.md`: 2.
5. The two `sed` commands above.
6. A README.md with four headings.
7. `grep -il linux ~/ads/*.txt | wc -l`: 3.
8. Every one of the six wants writing.
9. Advertisement: logs and writing are conditions, Python and cloud are wishes, five years and reachable at any time are questions, family and rock star say nothing.
10. CV: always the line with what, result and proof.
11. Tab `As others see it`.
12. The other offer is a fraud.

## Further reading
- [NCSC: Phishing scams, how to spot and report them](https://www.ncsc.gov.uk/guidance/suspicious-email-actions)
- [FTC: Job scams](https://consumer.ftc.gov/articles/job-scams)
- [NIST: NICE Framework, resources for learners](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center)
