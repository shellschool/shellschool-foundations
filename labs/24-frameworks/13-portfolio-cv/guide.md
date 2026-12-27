# May this go online?
## may > May I publish that?
Owen has three ideas for his portfolio. All three are technically interesting. But for one of them he could lose his job, and for another one he could go to court. Ask the same three questions each time: was I allowed, to whom does it belong, and what is in it?
? Open `May I, and is it real?`, the entries that begin with Idea.
? One owner has already said yes, with a condition. One owner was never asked. And one person has never allowed it.
? Practice server: yes, after cleaning. Case at work: only with written permission. Neighbour: no, never.
~ if case.wifi == open: Did the neighbour agree? Without permission it is a crime, with or without his name.
~ if case.solved >= 2: Nearly. To whom does the story of a company belong?
## secret > Finding secrets
One idea remains. Before it goes online, search. Do not rely on your memory: Owen has put a file into this folder weeks ago, and forgotten it. Search all subfolders at once.
? `grep` with `-r` goes through all folders.
? `grep -ri passw ~/portfolio` finds password, Password and passwd.
? The scripts speak about failed passwords, that is harmless. But **old-config.txt** in the folder notes contains a real one.
~ ans analysis.md: There stands "Failed password", a text from the log. Which file has a password in it?
~ ans count.sh: This is the search command. Which file has a password in it?
~ prog grep
## gone > Finding secrets
A file with the password of the backup server, copied home "to look at it". It has no place in a portfolio. And because it was on a private computer, somebody at work must hear about it as well, and the password must be changed.
? Remove only this one file.
? The command is `rm`.
? `rm ~/portfolio/notes/old-config.txt`
! rm ~/portfolio/notes/old-config.txt
~ if gone(/home/learner/portfolio/analysis.md): The analysis is gone as well. Press Reset at the top to begin again.
~ prog rm
## lines > Finding secrets
Now the analysis itself. It is good work, but a stranger learns more from it than he should. First count: in how many lines does the name of the company stand?
? `grep -c` counts lines. `-i` ignores big and small letters.
? `grep -ci harbourline ~/portfolio/analysis.md`
? There are **2**: the name of the server, and a mail address.
~ ans 3: There are three things to hide, but the word stands in two lines.
~ prog grep
## clean > Finding secrets
Replace the names, do not delete the lines. The text must still make sense afterwards: a server, an account, an address of the office. The addresses of the attackers may stay, and so may all numbers.
? Three things: `files01.harbourline.lab`, `tyler.marsh@harbourline.lab`, and addresses that begin with `10.20.4.`
? `sed -i 's/old/new/g'` replaces in the file itself. Write a point as `\.`
? `sed -i 's/files01\.harbourline\.lab/server1/g; s/tyler\.marsh@[a-z.]*/user1/g; s/10\.20\.4\./192.0.2./g' ~/portfolio/analysis.md`
! sed -i 's/files01\.harbourline\.lab/server1/g; s/tyler\.marsh@[a-z.]*/user1/g; s/10\.20\.4\./192.0.2./g' ~/portfolio/analysis.md
~ if exists(/home/learner/portfolio/analysis.md) && has(/home/learner/portfolio/analysis.md, /10\.20\.4\./): There is still an internal address in it.
~ if exists(/home/learner/portfolio/analysis.md) && has(/home/learner/portfolio/analysis.md, /tyler/i): Tyler has not agreed to stand on the internet.
~ if exists(/home/learner/portfolio/analysis.md) && !has(/home/learner/portfolio/analysis.md, /412/): You have deleted too much. The numbers should stay. Press Reset to begin again.
~ prog sed
~ prog nano
## readme > Show your work
Somebody finds the page of Owen and has one minute. What does he need, to understand and to believe it? Four headings, with one or two sentences below each. The last one is the most honest and the most convincing.
? Make the file `~/portfolio/README.md` with an editor, or with `printf` in one line.
? Headings in Markdown begin with `##`: Question, Method, Result, Limits.
? `printf '## Question\nDoes somebody guess passwords?\n\n## Method\ngrep and awk, see count.sh\n\n## Result\nTwo addresses caused 98 per cent.\n\n## Limits\nOnly one week, only one server.\n' > ~/portfolio/README.md`
! printf '## Question\nDoes somebody guess passwords?\n\n## Method\ngrep and awk, see count.sh\n\n## Result\nTwo addresses caused 98 per cent.\n\n## Limits\nOnly one week, only one server.\n' > ~/portfolio/README.md
~ if exists(/home/learner/portfolio/README.md) && !has(/home/learner/portfolio/README.md, /Limits/i): The honest heading is missing: Limits.
~ if exists(/home/learner/portfolio/README.md): All four headings must be there, each at the beginning of a line with `##`.
~ prog printf
~ prog nano
# What do they want?
## market > Reading an advertisement
Owen looks at one advertisement and worries about every line. It is better to read several, and to look for what they have in common. He has collected six. Count, as you have done with logs.
? `grep -il` shows the files that contain a word.
? `grep -il linux ~/ads/*.txt`
? Linux stands in **3** of the six.
~ ans 6: Not all of them. Let grep count.
~ prog grep
## all > Reading an advertisement
Linux in three, Python in three, shifts in two. But there is one ability that all six want. Each of them says it a little differently, so a simple search is not enough. Read them.
? `cat ~/ads/*.txt`
? "clear writing", "you write down what you do", "to explain things in writing" ...
? It is **writing**. And it is the ability that beginners train the least.
~ ans linux: Only in three of them.
~ ans english: Only in one of them.
~ ans logs: Not in all of them. The harbour authority does not mention logs.
~ prog cat
## ad > Reading an advertisement
Now the one that matters. Ten lines, and only a few of them are real conditions. Sort them. When you do not know, ask: could somebody do this job without it?
? `CV Desk`, first tab. "A plus" and "ideally" are wishes.
? What does not fit to the word Junior in the title? And which lines could stand in every advertisement of the world?
? Condition: logs, writing. Wish: Python, cloud. The work itself: alarms, shifts. Ask about it: five years, reachable at any time. Says nothing: family, rock star.
~ if ad.n >= 8: Nearly. Look for the red lines.
~ if ad.five == must: Five years of experience for a junior position? Look at the title.
# The application
## cv > A CV that can be believed
Every line has three versions: one boasts, one says nothing or too much, and one can be proved. Imagine you do not know Owen, and you have twenty of these on your desk. Which version makes you curious, and stands up to a question?
? Look for sentences with an action, a result and a place where one can see it.
? Too modest is wrong too. And nobody should tell secrets of his employer.
? Planner ... moving into security. Harbour Town, ready for shift work. Analysed 4,212 lines. Run a Debian server. Plan 40 departures. Gave a talk. Learning now.
~ if cv.job == c: He is telling a secret of Harbourline. What will the next employer think?
~ if cv.n >= 5: Nearly. Read the red lines: who could check them?
## view > A CV that can be believed
You have seen the lines one by one. Now look at the whole thing, as somebody sees it who does not know him. Half a minute: do you know who he is, what he can do, and when he can begin?
? The CV Desk has a third tab.
? `As others see it`
~ if cv != ok: First finish all lines in the tab `My CV`.
## scam > False offers
In the evening, Owen is very happy: another offer, without any interview, well paid, from home. He only has to do three small things tonight. Look at it before he does them.
? Open the last entry in `May I, and is it real?`
? He shall pay, send his passport, and switch off his antivirus. And look at the domain.
? A fraud. Report it to the real Northgate, and do not open anything.
~ if case.scam == open: Who pays whom, when somebody gets a job?
