# Few and good sources
## hours > What it costs
Every source looks harmless on its own. Together they eat the week. Work it out once, and choosing gets easier.
? Sources times articles times days gives the minutes.
? 14 x 20 x 5 = 1400 minutes. An hour has 60 of them.
? 1400 / 60 = 23.3, so about **23** hours.
~ ans 1400: Those are minutes. Divide by 60.
~ ans 4.7: That is one day. The week has five.
~ ans 5: That is about one day. The week has five.
## src > What it costs
Read how often each one comes, what it writes about, and who pays for it. The programs that you use every day should be among them.
? Open **Lookout** and the tab Sources.
? Leave out what shouts, what sells, and what comes a hundred times a day.
? Follow the national cyber centre, Harbour Tools, the list of exploited weaknesses, and The Quay Weekly.
~ if feed.src.raw == on: More than 100 entries a day, unsorted. That is food for a program, not for you.
~ if feed.src.zero == on: 60 alarms a day without sources. After a week you will not look at any alarm, also not at the real one.
~ if feed.src.shop == on: A firm that sells firewalls finds that you need a firewall. Every time.
~ if feed.sources == no: Four sources are worth it. Which one tells you about holes in your own tools?
## triage > Does it concern me?
Four questions: do I have it or a client, in this version, is it exploited, and how bad can it get? A high number alone says nothing about you.
? `cat ~/feeds/inventory.txt` shows what you have. In lab 7, the test system of Northpier told you its program: Quayside 2.1.4.
? Open each article and choose. If a choice does not fit, a sentence tells you what you have missed.
? Today: tidescan and Quayside. This week: tidescan 3.0.0. Worth reading: the port in the north, and the testing guide. Not for you: FormMill.
! cat ~/feeds/inventory.txt
~ if feed.i5 == now: 9.8 looks terrible. But who of you has a system for paper mills?
~ if feed.i2 == skip: Not on your computer, right. But a client of yours has it.
~ if feed.i1 == week: The systems that you test can attack you through this hole. Do not wait.
# Let the computer look
## adv > Let the computer look
The same work with data: for each advisory, look if you have the program, and compare the versions. A version that is newer than the repaired one is fine.
? `jq -r '.[] | .package + " " + .fixed' advisories.json` prints name and repaired version.
? Compare with `cat inventory.txt`. keel 1.4.2 is newer than 1.4.1, and sluice 5.2 is newer than 5.1.
? 2.2.0 is older than 2.3.1, so it is **tidescan**.
! jq -r '.[] | .package + " " + .fixed' advisories.json
! cat inventory.txt
~ ans keel: You have 1.4.2, and the hole was closed in 1.4.1. That one is fine.
~ ans sluice: You have 5.2, and the hole was closed in 5.1. That one is fine.
~ ans mooring: This one has a hole, but it is not in your inventory.
## update > Let the computer look
A repair within the same main version changes little, so it can come at once. Write the exact version, so that the whole team has the same.
? The tool was installed with `pipx`, see lab 5. Version 3.0.0 is the newest, and it is not what you want today.
? `pipx install --force` replaces what is there.
? `pipx install --force tidescan==2.3.1`
! pipx install --force tidescan==2.3.1
~ if pipx(tidescan, 3.0.0): That is the new main version, with other options and another output. The team changes together, next week. Today: `==2.3.1`.
~ if pipx(tidescan, 2.3.1) && !pinnedpipx(tidescan): The version is right, but it is not pinned. Name it: `pipx install --force tidescan==2.3.1`.
~ cmd /^pipx upgrade/: `pipx upgrade` jumps to the newest version, 3.0.0. Install the exact one: `pipx install --force tidescan==2.3.1`.
~ cmd /^pipx install (?!.*--force)/: It is installed already, so pipx does nothing. Add `--force`.
## kev > Three numbers
CVSS says how bad it would be, EPSS how likely, and `exploited` that it happens already. The last one weighs the most.
? `jq` can choose: `select(.exploited)` keeps only those with `true`.
? `jq -r '.[] | select(.exploited) | .product' weaknesses.json`. Which of the two did you see at Northpier in lab 7?
? The header `X-Powered-By` said **Quayside** 2.1.4.
! jq -r '.[] | select(.exploited) | .product + "  " + .versions' weaknesses.json
~ ans BerthCam: It is exploited, but Northpier does not have it, as far as you know. What did the header of their test system say?
~ ans FormMill: 9.8, but `exploited` is false.
## rss > Let the computer look
An RSS feed is a text file with `<item>` parts. The order is not always the order of the versions, so let `sort -V` decide.
? `grep keel releases.xml` shows the lines.
? `grep -oE 'keel v[0-9.]+' releases.xml | sort -V`. The last one is the newest.
? It is **v1.5.0**.
! grep -oE 'keel v[0-9.]+' releases.xml | sort -V
~ ans v1.4.2: That is the one that you have. There is a newer one.
~ ans 3.0.0: That is tidescan.
## watch > Comparing two lists
Run it with the samples first. Two things are wrong: `crane` also finds `crane-extra`, and `pilot` is printed although nothing is new.
? Compare the whole first column: `latest=$(awk -v n="$name" '$1 == n { print $2 }' "$2")`.
? Print only if there is another version: `[ -n "$latest" ] && [ "$have" != "$latest" ]`.
? Edit `watch.sh` with `nano` or the Editor. The whole `if` stands in the lesson.
! sed -i "s/latest=.*/latest=\$(awk -v n=\"\$name\" '\$1 == n { print \$2 }' \"\$2\")/; s/^  echo \(.*\)/  if [ -n \"\$latest\" ] \&\& [ \"\$have\" != \"\$latest\" ]; then echo \1; fi/" watch.sh
! bash watch.sh samples/have.txt samples/latest.txt
~ if script.watch == found: `bash watch.sh samples/have.txt samples/latest.txt` must print the line `crane 1.0 -> 1.2`.
~ if script.watch == same: `pilot` has the same version in both lists, and is printed anyway. Print only what differs.
~ if script.watch == name: `crane-extra` is another program. Compare the whole name, not only a part.
~ if script.watch == none: With `samples/same.txt` there is nothing new, so there must be no output, not even an empty line.
## cron > Comparing two lists
What you have to start by hand, you forget by February. Cron starts in your home folder, so go to the right one first.
? `crontab -e` opens the table. The fields: minute, hour, day, month, day of the week. Monday is 1.
? The time is `30 8 * * 1`. Then `cd ~/feeds &&`, and the command.
? `30 8 * * 1 cd ~/feeds && bash watch.sh inventory.txt latest.txt > news.txt`
! (crontab -l 2>/dev/null; echo '30 8 * * 1 cd ~/feeds && bash watch.sh inventory.txt latest.txt > news.txt') | crontab -
! crontab -l
~ if crontab(learner, /^8 30 /m): Minutes come first, then the hour: `30 8`.
~ if crontab(learner, /^30 8 \* \* \*/m): That is every day. The last field is the day of the week: 1 for Monday.
~ if crontab(learner, /watch\.sh/) && !crontab(learner, /news\.txt/): Where does the result go? Add `> news.txt`.
~ if crontab(learner, /watch\.sh/) && !crontab(learner, /inventory\.txt.*latest\.txt/): The script needs two files: first `inventory.txt`, then `latest.txt`.
# Your way
## carry > After Foundations
Each track stands on certain modules. If one of them is shaky, go back to it first. That is quicker than getting stuck in the track.
? Open the **Track Map** and click on Detection Engineering.
? Count the lines below "These modules of Foundations carry it".
? Linux administration, Windows, packet analysis, frameworks, working with text, and security operations: **6**.
~ ans 5: Count once more. Is another track still selected?
~ ans 9: That is Web Application Security. Choose Detection Engineering.
## plan > A plan that holds
There is no right track. There are only plans that hold, and plans that are too big. The window tells you what it does not believe.
? Choose a track, the hours in a week, three steps, and a day to look back.
? At least one step should be something that you do, and one something that you can show.
? For example 4 hours, "Finish the first five labs of the track", "Build a target in the own lab and attack it", "Write one page about something that I understood", and Friday. Then "Save my plan".
~ if path.saved == no: The window says below the button what is missing.
## diary > A plan that holds
Three lines are enough. The open question is the best of them, because it tells you where to go on.
? The file is `~/learning-log.md`. The date of today is 2026-11-18.
? A question ends with a question mark.
? `printf '## 2026-11-18\nUnderstood: a high CVSS is not my problem if I do not have the product.\nOpen: how is EPSS calculated?\n' > ~/learning-log.md`
! printf '## 2026-11-18\nUnderstood: a high CVSS is not my problem if I do not have the product.\nOpen: how is EPSS calculated?\n' > ~/learning-log.md
~ if has(/home/learner/learning-log.md, /2026-11-18/) && !has(/home/learner/learning-log.md, /\?/): What do you not understand yet? Write it down as a question, with a question mark.
~ if exists(/home/learner/learning-log.md) && !has(/home/learner/learning-log.md, /2026-11-18/): The date is missing: 2026-11-18.
