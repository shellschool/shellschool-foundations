# Keeping up

More than a hundred new weaknesses are published on a normal day. Nobody reads that, and nobody has to. People who seem to know everything have done two things: they have chosen few sources, and they know exactly what they own. Then most of the news answers itself.

## What you'll learn

- How to choose sources, and how to leave the others
- How to decide in a minute whether a warning concerns you
- How a small script watches your tools
- How to make a learning plan for the time after Foundations

## What it costs

Count before you subscribe. 14 sources, 20 articles a day each, one minute for each article, five days:

```bash
echo $((14 * 20 * 5 / 60))      # hours in a week
```

That is more than half of a job. So somebody who follows everything reads nothing. A good source has these signs:

| Good | Leave it |
|---|---|
| names versions, and says what to do | only says that it is terrible |
| links to the original | "experts say" |
| corrects its own mistakes openly | deletes them quietly |
| lives from its readers or from a public budget | ends each article with its own product |
| comes rarely | comes every hour |

A mix that works for many people: **one** official warning service of your country, the **makers** of your own tools, a list of holes that are **really exploited**, and **one** editor who sorts the rest for you.

Once in three months, go through the list. What did you not open for a month? Away with it.

## Does it concern me?

Module 23 explains how a company deals with weaknesses. For your own toolkit, a small version is enough. Four questions, in this order:

1. Do I have it, or does one of my clients?
2. In this version?
3. Is it exploited at the moment?
4. What can happen in the worst case?

| Answer | What you do |
|---|---|
| mine, my version, and dangerous | act today |
| mine, but no hurry | plan it for this week |
| not mine, but I can learn from it | put it on the reading list |
| anything else | next |

For the first question you need a list of what you have: the **inventory** from lab 1. Without it, every warning costs half an hour.

Your tools are special in one way: they read what strangers send. A scanner that has a hole can be attacked **by the server that it scans**. So a warning about your own scanner comes before one with a higher number about something else.

And if a client has it, tell your lead, and not the whole world. The lead decides who calls.

### Three numbers

| Name | Question | Made by |
|---|---|---|
| **CVSS**, 0 to 10 | How bad would it be? | the maker, or a database |
| **EPSS**, 0 to 1 | How likely is an attack within the next 30 days? | FIRST, calculated anew each day |
| **KEV** | Is it being exploited already? | CISA, a list with dates |

A 9.8 with an EPSS of 0.03 in a program that you do not have is no reason to get up at night.

## Let the computer look

Many makers publish their warnings as data. Then a program can ask the first two questions for you:

```bash
jq -r '.[] | "\(.package) repaired in \(.fixed)"' advisories.json
jq -r '.[] | select(.exploited) | .product' weaknesses.json
```

New versions often come as **RSS** or **Atom**, a list in XML that has been there for 25 years and still works everywhere. Most pages with releases have one, often with `.atom` or `/feed` at the end of the address. It needs no account, and nobody measures what you read.

```bash
grep -oE 'keel v[0-9.]+' releases.xml | sort -V | tail -1
```

`sort -V` sorts versions as people do: 1.10 comes after 1.9. The newest entry does not always stand at the top, because old versions get repairs as well.

### Comparing two lists

`watch.sh` reads what you have, and looks for each name in the list of the newest versions. Two mistakes are common:

- `grep crane` also finds `crane-extra`. Compare the whole word in the first column: `awk -v n="$name" '$1 == n { print $2 }' FILE`.
- It prints everything. A message that comes every week and says "nothing new" is not read after a month. **Silence means: all is well.**

```bash
if [ -n "$latest" ] && [ "$have" != "$latest" ]; then
  echo "$name $have -> $latest"
fi
```

With `cron` (module 03), it runs by itself:

```text
30 8 * * 1  cd ~/feeds && bash watch.sh inventory.txt latest.txt > news.txt
```

The script tells you, and you decide. A new main version, like 3.0.0 after 2.3.1, may change options and results. Never let it come in on its own in the middle of a job. A repair, like 2.3.1 after 2.2.0, should come fast.

## After Foundations

Foundations is the trunk. The specialist tracks are branches, and they fall into five groups:

| Group | Tracks, for example | You like it if |
|---|---|---|
| Attack, with permission | web, API, network, Active Directory, red teaming | you want to know how it breaks |
| Find and answer attacks | detection, DFIR, malware, threat intelligence, OSINT | you like riddles and patience |
| Attack and harden platforms | cloud, containers, AI | you like it when things run, and want to know why they fall |
| Look inside | reverse engineering, binaries, firmware, Android, iOS, IoT, wireless | you take clocks apart |
| Practise with real tools and cases | security tools, real-world CVEs, field simulator | you learn best with your hands on it |

They need each other. Who writes rules against attacks must know attacks. Who attacks websites reads the same HTTP as somebody who defends them. Choose **one** for the next months. The choice is not for life, and nothing that you learn there is lost.

## A plan that holds

Most plans die in the second week, because they are too big. This helps:

- **Few hours, but every week.** Two times two hours beat one weekend a month.
- **Do, do not only read.** At least one step in which your hands work, in your own lab.
- **Show something.** One page, one small tool, one note for a colleague. What you can explain, you have understood.
- **Repeat after some days**, without help. That feels harder than reading it again, and that is why it works.
- **Look back** on a fixed day: what worked, what do I leave out?

A **diary of learning** needs three lines: date, what I have understood, what I still do not understand. The open questions are the most valuable part, because they are your next plan.

And practise only on what is yours, or where somebody has allowed it in writing. That does not change in any track.

## Walkthrough

1. Calculate: 14 x 20 x 5 minutes, in hours.
2. Lookout, Sources: the four that name versions, come rarely, and do not sell anything.
3. Lookout, Articles: compare each with `inventory.txt` and your clients.
4. `advisories.json` and `inventory.txt` next to each other.
5. `pipx install --force tidescan==2.3.1`.
6. `weaknesses.json`: select what is exploited.
7. `releases.xml`: `sort -V`.
8. `watch.sh`: compare the whole name, and print only differences.
9. `crontab -e`.
10. Track Map: Detection Engineering.
11. Your own track, hours, three steps, a day.
12. `~/learning-log.md`.

## Further reading

- [CISA: Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [FIRST: Exploit Prediction Scoring System](https://www.first.org/epss/)
- [NIST SP 800-40 Rev. 4, Guide to Enterprise Patch Management Planning](https://csrc.nist.gov/pubs/sp/800/40/r4/final)
- [NIST: NICE Framework, the roles in cybersecurity](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center)
