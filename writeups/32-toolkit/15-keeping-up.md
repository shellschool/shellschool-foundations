# Keeping up

Choose few and good sources, find out in minutes if a piece of news concerns you, let a script watch your tools, and make a plan for what comes after Foundations.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/15-keeping-up) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Few and good sources

### 1. A colleague follows 14 sources, each with 20 articles a day. He needs one minute for each. How many hours is that in a week with 5 days? Round to a whole number

Every source looks harmless on its own. Together they eat the week. Work it out once, and choosing gets easier.

- Sources times articles times days gives the minutes.
- 14 x 20 x 5 = 1400 minutes. An hour has 60 of them.

**Answer:** `23`

### 2. **Lookout**, tab Sources: follow the four sources that are worth your time, and nobody else

Read how often each one comes, what it writes about, and who pays for it. The programs that you use every day should be among them.

- Follow the national cyber centre, Harbour Tools, the list of exploited weaknesses, and The Quay Weekly.

### 3. Now the articles of these four. Decide for each one: today, this week, worth reading, or not for you

Four questions: do I have it or a client, in this version, is it exploited, and how bad can it get? A high number alone says nothing about you.

```
cat ~/feeds/inventory.txt
```

## Let the computer look

### 4. Do the same with data. `advisories.json` has four advisories of Harbour Tools. Which program of your `inventory.txt` is older than the repaired version?

The same work with data: for each advisory, look if you have the program, and compare the versions. A version that is newer than the repaired one is fine.

- `jq -r '.[] | .package + " " + .fixed' advisories.json` prints name and repaired version.
- Compare with `cat inventory.txt`. keel 1.4.2 is newer than 1.4.1, and sluice 5.2 is newer than 5.1.

**Answer:** `tidescan`

### 5. Close the hole on kestrel: bring it to version 2.3.1, pinned as before

A repair within the same main version changes little, so it can come at once. Write the exact version, so that the whole team has the same.

```
pipx install --force tidescan==2.3.1
```

### 6. `weaknesses.json` holds five holes. Two are exploited at this moment. Which **product** of these two does your client Northpier use?

CVSS says how bad it would be, EPSS how likely, and `exploited` that it happens already. The last one weighs the most.

- `jq` can choose: `select(.exploited)` keeps only those with `true`.
- `jq -r '.[] | select(.exploited) | .product' weaknesses.json`. Which of the two did you see at Northpier in lab 7?

**Answer:** `Quayside`

### 7. `releases.xml` is the feed of Harbour Tools. Which version of `keel` is the newest in it?

An RSS feed is a text file with `<item>` parts. The order is not always the order of the versions, so let `sort -V` decide.

- `grep keel releases.xml` shows the lines.
- `grep -oE 'keel v[0-9.]+' releases.xml | sort -V`. The last one is the newest.

**Answer:** `v1.5.0`

### 8. `watch.sh` compares two lists, but it prints everything, and it mixes up names that begin in the same way. Repair it: only a line for each program with **another** version

Run it with the samples first. Two things are wrong: `crane` also finds `crane-extra`, and `pilot` is printed although nothing is new.

```
sed -i "s/latest=.*/latest=\$(awk -v n=\"\$name\" '\$1 == n { print \$2 }' \"\$2\")/; s/^  echo \(.*\)/  if [ -n \"\$latest\" ] \&\& [ \"\$have\" != \"\$latest\" ]; then echo \1; fi/" watch.sh
bash watch.sh samples/have.txt samples/latest.txt
```

### 9. Let it run every Monday at 08:30 with `inventory.txt` and `latest.txt`, and write the result into `news.txt`

What you have to start by hand, you forget by February. Cron starts in your home folder, so go to the right one first.

```
(crontab -l 2>/dev/null; echo '30 8 * * 1 cd ~/feeds && bash watch.sh inventory.txt latest.txt > news.txt') | crontab -
crontab -l
```

## Your way

### 10. After Foundations come the tracks. Open the **Track Map**, and look at `Detection Engineering`. How many modules of Foundations carry it?

Each track stands on certain modules. If one of them is shaky, go back to it first. That is quicker than getting stuck in the track.

- Open the **Track Map** and click on Detection Engineering.
- Count the lines below "These modules of Foundations carry it".

**Answer:** `6`

### 11. Choose the track that **you** want, and make a plan for the first month that holds

There is no right track. There are only plans that hold, and plans that are too big. The window tells you what it does not believe.

- For example 4 hours, "Finish the first five labs of the track", "Build a target in the own lab and attack it", "Write one page about something that I understood", and Friday.
- Then "Save my plan".

### 12. Start a diary of learning, `~/learning-log.md`: the date of today, one thing that you have understood, and one **question** that is still open

Three lines are enough. The open question is the best of them, because it tells you where to go on.

```
printf '## 2026-11-18\nUnderstood: a high CVSS is not my problem if I do not have the product.\nOpen: how is EPSS calculated?\n' > ~/learning-log.md
```
