# Portfolio, CV and the advertisement

Owen wants to apply. His best work contains the secrets of other people, his CV says "team player", and the advertisement asks for five years of experience in a beginner's job. Clean up, rewrite, and learn to read between the lines.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/13-portfolio-cv) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## May this go online?

### 1. What may go into a public portfolio? Decide about Owen's three ideas in **May I, and is it real?**

Owen has three ideas for his portfolio. All three are technically interesting. But for one of them he could lose his job, and for another one he could go to court. Ask the same three questions each time: was I allowed, to whom does it belong, and what is in it?

- Practice server: yes, after cleaning.
- Case at work: only with written permission.
- Neighbour: no, never.

### 2. Before anything goes online: search the whole folder `~/portfolio` for passwords. In which file is one?

One idea remains. Before it goes online, search. Do not rely on your memory: Owen has put a file into this folder weeks ago, and forgotten it. Search all subfolders at once.

- `grep` with `-r` goes through all folders.
- `grep -ri passw ~/portfolio` finds password, Password and passwd.

**Answer:** `old-config.txt`

### 3. This file has no place here. Remove it from the portfolio

A file with the password of the backup server, copied home "to look at it". It has no place in a portfolio. And because it was on a private computer, somebody at work must hear about it as well, and the password must be changed.

```
rm ~/portfolio/notes/old-config.txt
```

### 4. How many lines of `analysis.md` contain the name of the company, *harbourline*?

Now the analysis itself. It is good work, but a stranger learns more from it than he should. First count: in how many lines does the name of the company stand?

- `grep -c` counts lines. `-i` ignores big and small letters.
- `grep -ci harbourline ~/portfolio/analysis.md`

**Answer:** `2`

### 5. Clean `analysis.md`: no name of the company, no name of a person, no internal address (`10.20.4.`)

Replace the names, do not delete the lines. The text must still make sense afterwards: a server, an account, an address of the office. The addresses of the attackers may stay, and so may all numbers.

```
sed -i 's/files01\.harbourline\.lab/server1/g; s/tyler\.marsh@[a-z.]*/user1/g; s/10\.20\.4\./192.0.2./g' ~/portfolio/analysis.md
```

### 6. Write a `README.md` for the portfolio with four headings: `## Question`, `## Method`, `## Result`, `## Limits`

Somebody finds the page of Owen and has one minute. What does he need, to understand and to believe it? Four headings, with one or two sentences below each. The last one is the most honest and the most convincing.

```
printf '## Question\nDoes somebody guess passwords?\n\n## Method\ngrep and awk, see count.sh\n\n## Result\nTwo addresses caused 98 per cent.\n\n## Limits\nOnly one week, only one server.\n' > ~/portfolio/README.md
```

## What do they want?

### 7. Owen has collected six advertisements. In how many of them does *Linux* stand?

Owen looks at one advertisement and worries about every line. It is better to read several, and to look for what they have in common. He has collected six. Count, as you have done with logs.

- `grep -il` shows the files that contain a word.
- `grep -il linux ~/ads/*.txt`

**Answer:** `3`

### 8. And which one ability is wanted in all six of them, in different words?

Linux in three, Python in three, shifts in two. But there is one ability that all six want. Each of them says it a little differently, so a simple search is not enough. Read them.

- `cat ~/ads/*.txt`
- "clear writing", "you write down what you do", "to explain things in writing" ...

**Answer:** `writing`

### 9. Read the advertisement of Northgate line by line, in the **CV Desk**. What does each line really say?

Now the one that matters. Ten lines, and only a few of them are real conditions. Sort them. When you do not know, ask: could somebody do this job without it?

- Condition: logs, writing.
- Wish: Python, cloud.
- The work itself: alarms, shifts.
- Ask about it: five years, reachable at any time.
- Says nothing: family, rock star.

## The application

### 10. Now his CV: choose the version of each line that a stranger can believe

Every line has three versions: one boasts, one says nothing or too much, and one can be proved. Imagine you do not know Owen, and you have twenty of these on your desk. Which version makes you curious, and stands up to a question?

- Planner ... moving into security.
- Harbour Town, ready for shift work.
- Analysed 4,212 lines.
- Run a Debian server.
- Plan 40 departures.
- Gave a talk.
- Learning now.

### 11. Look at the finished CV as others see it

You have seen the lines one by one. Now look at the whole thing, as somebody sees it who does not know him. Half a minute: do you know who he is, what he can do, and when he can begin?

- `As others see it`

### 12. Owen has got another offer, and it sounds wonderful. What is it?

In the evening, Owen is very happy: another offer, without any interview, well paid, from home. He only has to do three small things tonight. Look at it before he does them.

- A fraud.
- Report it to the real Northgate, and do not open anything.
