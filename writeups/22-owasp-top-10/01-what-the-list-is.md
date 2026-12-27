# What the OWASP Top 10 is

Ten families of mistakes, made from the tests of 2.8 million applications and a survey. Read the numbers yourself, see why counting is harder than it looks, and take one small mistake through the five steps of this module.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/01-what-the-list-is) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Meet the list

### 1. In `~/top10`, compare `2021.csv` with `2025.csv`. Which category is **completely new** in 2025?

The list is made new every three or four years. The changes tell you where the trade has a problem today. Number 10 of 2025 was not in the list before: programs that do the wrong thing when something unexpected happens.

- You are in the folder `~/top10`. `cat 2021.csv` and `cat 2025.csv` show both lists.
- Go through 2025 from top to bottom, and look for each name in 2021. Some names have only changed a little.

**Answer:** `mishandling of exceptional conditions`

### 2. One category of 2021 has no line of its own any more. It is a part of A01 now. Which one?

Ten places are ten places. When something new comes in, something else has to move. The mistake is not gone from the world: it lives in A01 now, because the server lets somebody go where he may not go.

- Now the other way round: look for each name of 2021 in the list of 2025.
- It is the last line of `2021.csv`.

**Answer:** `ssrf`

### 3. Each category is a box of weaknesses with a CWE number. In which category lies `CWE-89`, SQL injection? Ask `cwe-map.csv`

A **category** is a box with a name that people can remember. In the box lie weaknesses from the **CWE** list. A scanner and a test report give you the CWE number, and this table tells you the box.

- The file is `cwe-map.csv`. Search with `grep`.
- `grep '^CWE-89,' cwe-map.csv`. With the comma, you do not get CWE-890 or others.

**Answer:** `a05`

### 4. The boxes are not of the same size. How many weaknesses belong to **A09**, logging and alerting?

A box with 40 weaknesses is found more easily than a box with 5. This is one reason why places in the list say little about your own application. Count the lines of one category.

- `grep -c` counts lines.
- `grep -c 'A09:2025' cwe-map.csv`

**Answer:** `5`

## How it is made

### 5. Now make a list yourself. `survey.csv` has the results of 40 tests. Add up the column `findings` for each CWE. Which CWE was **found most often**?

This survey is invented, but it has the shape of the real data: an application, a weakness, and how often it was found there. Your first idea is to add up the findings. `awk` does it in one line.

- `head survey.csv` shows the columns. The third one is the number of findings.
- `tail -n +2 survey.csv | awk -F, '{s[$2]+=$3} END {for (k in s) print s[k], k}' | sort -nr`

**Answer:** `cwe-79`

### 6. And now count applications, not findings. Which CWE do **most applications** have?

One old application with the same mistake on 41 pages can push a weakness to the top. That says something about this application, and nothing about the world. So OWASP asks another question: how many applications have it **at least once**? Each line of the file is one application with one weakness.

- Now the third column does not matter. Count the lines for each CWE.
- `tail -n +2 survey.csv | cut -d, -f2 | sort | uniq -c | sort -nr`

**Answer:** `cwe-862`

### 7. In how many percent of the 40 applications was it? This number is called the **incidence rate**

The number of applications alone does not help, because every company tests a different number of them. A percentage can be compared. In the real data, the average for a category is only a few percent, because it is the average over all its weaknesses.

- You have counted 22 applications, and 40 were tested.
- 22 divided by 40, times 100. `echo $((100 * 22 / 40))`

**Answer:** `55`

### 8. Sort the real numbers in `2025.csv` by `avg_incidence`. Which category has the highest rate? It is **not** number 1 of the list

The place in the list is not the incidence rate alone. OWASP also looks at how easily a weakness is exploited, how much damage it does, and how much of it was tested at all. And the survey among professionals can lift two categories.

- `head -1 2025.csv` shows the names of the columns. `avg_incidence` is number 5.
- `tail -n +2 2025.csv | sort -t, -k5 -nr`

**Answer:** `a03`

## Five steps with a small mistake

### 9. Step 1, see it. The pinboard has a feed for other programs: `https://pinboard.harbourline.lab/feed.json`. Which office will be closed? This was never published

From here on, each lab of this module goes the same way. First you look at the application like a visitor. The board shows four notices. The feed is made for a screen in the canteen, and nobody has ever read it with his own eyes.

- Open `https://pinboard.harbourline.lab/`, and then the link `Feed`.
- Or in the terminal: `curl -s https://pinboard.harbourline.lab/feed.json`

**Answer:** `leith`

### 10. Step 2, read the code. In `~/pinboard/app.py`, two functions look at the `status` of a notice. Which one forgets it?

Now you change sides, and read the program. It is short. Three functions give out notices. The first two compare the status. Mistakes like this one are born when somebody adds a function later, and forgets the rule of the others.

- `cat ~/pinboard/app.py`, or open the Code Editor.
- Look for the word `published`. Which function does not have it?

**Answer:** `feed`

### 11. Step 3, find the trace. Which address from **outside** has read the feed, according to `/var/log/nginx/pinboard.access.log`?

Is this only a theory, or has somebody read the drafts already? The web server writes a line for each request. Requests from our own network begin with `10.`. The screen in the canteen asks once a day.

- `grep 'feed.json' /var/log/nginx/pinboard.access.log`
- Your own requests are at the end of the file. Look at the older ones, and leave out everything that begins with `10.`: `| grep -v '^10\.'`

**Answer:** `198.51.100.201`

### 12. Step 4, repair it. The feed shall give out only notices with the status `published`. Then `sudo systemctl restart pinboard`

You know the right line already: it stands in `board()`. The feed needs the same filter. After the change, restart the service, because it has read the program only once, at its start.

```
cd ~/pinboard
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -30,2 +30,2 @@
     """The same news for other programs."""
-    return jsonify(notices)
+    return jsonify([n for n in notices if n["status"] == "published"])
EOF
sudo systemctl restart pinboard
```

### 13. Step 5, prove it. Run `retest`: the drafts must be gone, and the feed must still work

"It works for me" is no proof. A proof has two sides: the bad case is closed, and the good case still works. In this module the command `retest` checks both. Later you write such tests yourself.

```
retest
```
