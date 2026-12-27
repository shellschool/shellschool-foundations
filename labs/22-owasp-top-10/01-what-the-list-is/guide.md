# Meet the list
## new > What changed since 2021
The list is made new every three or four years. The changes tell you where the trade has a problem today. Number 10 of 2025 was not in the list before: programs that do the wrong thing when something unexpected happens.
? You are in the folder `~/top10`. `cat 2021.csv` and `cat 2025.csv` show both lists.
? Go through 2025 from top to bottom, and look for each name in 2021. Some names have only changed a little.
? It is the last one, A10: **Mishandling of Exceptional Conditions**.
~ ans security misconfiguration: It was number 5 in 2021.
~ ans software supply chain failures: This one is wider than before, but it comes from "Vulnerable and Outdated Components" of 2021. Look for a name without any older brother.
~ ans insecure design: It was new in 2021. Which one is new in 2025?
## gone > What changed since 2021
Ten places are ten places. When something new comes in, something else has to move. The mistake is not gone from the world: it lives in A01 now, because the server lets somebody go where he may not go.
? Now the other way round: look for each name of 2021 in the list of 2025.
? It is the last line of `2021.csv`.
? It is **SSRF**, server-side request forgery.
~ ans vulnerable and outdated components: This one became A03, Software Supply Chain Failures. Look for one that has no successor.
~ ans security misconfiguration: It is number 2 now.
## map > Categories and CWE numbers
A **category** is a box with a name that people can remember. In the box lie weaknesses from the **CWE** list. A scanner and a test report give you the CWE number, and this table tells you the box.
? The file is `cwe-map.csv`. Search with `grep`.
? `grep '^CWE-89,' cwe-map.csv`. With the comma, you do not get CWE-890 or others.
? The line says **A05:2025**, Injection.
~ ans a03: That was right for the edition of 2021. Look into the table of 2025.
~ prog grep
## small > Categories and CWE numbers
A box with 40 weaknesses is found more easily than a box with 5. This is one reason why places in the list say little about your own application. Count the lines of one category.
? `grep -c` counts lines.
? `grep -c 'A09:2025' cwe-map.csv`
? There are **5**.
~ ans 40: That is A01, the largest box.
~ ans 249: That is the number of all lines. Count only the ones with `A09:2025`.
~ prog grep
# How it is made
## most > Findings or applications
This survey is invented, but it has the shape of the real data: an application, a weakness, and how often it was found there. Your first idea is to add up the findings. `awk` does it in one line.
? `head survey.csv` shows the columns. The third one is the number of findings.
? `tail -n +2 survey.csv | awk -F, '{s[$2]+=$3} END {for (k in s) print s[k], k}' | sort -nr`
? The first line is **CWE-79**, with 311 findings.
~ ans cwe-862: This one is found in the most applications. Here you add up the findings, column 3.
~ ans cwe-1104: Good, that is the second one. Which one has even more?
~ prog awk
## spread > Findings or applications
One old application with the same mistake on 41 pages can push a weakness to the top. That says something about this application, and nothing about the world. So OWASP asks another question: how many applications have it **at least once**? Each line of the file is one application with one weakness.
? Now the third column does not matter. Count the lines for each CWE.
? `tail -n +2 survey.csv | cut -d, -f2 | sort | uniq -c | sort -nr`
? It is **CWE-862**, missing authorization, in 22 applications.
~ ans cwe-79: It has the most findings, but they sit in only 14 applications.
~ ans cwe-16: Very near. It is number 2, with 19 applications.
~ prog sort
## percent > Findings or applications
The number of applications alone does not help, because every company tests a different number of them. A percentage can be compared. In the real data, the average for a category is only a few percent, because it is the average over all its weaknesses.
? You have counted 22 applications, and 40 were tested.
? 22 divided by 40, times 100. `echo $((100 * 22 / 40))`
? It is **55** percent.
~ ans 22: That is the number of applications. How many percent of 40 are they?
~ ans 0.55: Right as a share. As percent, take it times 100.
## rate > From the numbers to the places
The place in the list is not the incidence rate alone. OWASP also looks at how easily a weakness is exploited, how much damage it does, and how much of it was tested at all. And the survey among professionals can lift two categories.
? `head -1 2025.csv` shows the names of the columns. `avg_incidence` is number 5.
? `tail -n +2 2025.csv | sort -t, -k5 -nr`
? The first line is **A03:2025**, with 5.72 percent.
~ ans a01: Number 1 of the list has 3.74 percent. Sort by the fifth column.
~ ans a02: You have sorted by the highest value, `max_incidence`. Take the column `avg_incidence`.
~ prog sort
# Five steps with a small mistake
## see > Five steps
From here on, each lab of this module goes the same way. First you look at the application like a visitor. The board shows four notices. The feed is made for a screen in the canteen, and nobody has ever read it with his own eyes.
? Open `https://pinboard.harbourline.lab/`, and then the link `Feed`.
? Or in the terminal: `curl -s https://pinboard.harbourline.lab/feed.json`
? Two notices have the status `draft`. The office in **Leith** will be closed.
~ ans harbourline: Read the notices with `"status": "draft"`.
~ prog curl
## read > Five steps
Now you change sides, and read the program. It is short. Three functions give out notices. The first two compare the status. Mistakes like this one are born when somebody adds a function later, and forgets the rule of the others.
? `cat ~/pinboard/app.py`, or open the Code Editor.
? Look for the word `published`. Which function does not have it?
? It is **feed**.
~ ans board: `board()` has the comparison: `if n["status"] == "published"`.
~ ans notice: `notice()` compares the status in the same line as the number.
~ ans jsonify: That is a function of Flask, called inside of the one that you are looking for.
## trace > Five steps
Is this only a theory, or has somebody read the drafts already? The web server writes a line for each request. Requests from our own network begin with `10.`. The screen in the canteen asks once a day.
? `grep 'feed.json' /var/log/nginx/pinboard.access.log`
? Your own requests are at the end of the file. Look at the older ones, and leave out everything that begins with `10.`: `| grep -v '^10\.'`
? It was **198.51.100.201**, on 16 November in the evening.
~ ans 10.20.4.60: This is the screen in the canteen. Which address does not begin with `10.`?
~ ans 10.20.4.61: These are your own requests, from this server.
~ prog grep
## repair > Five steps
You know the right line already: it stands in `board()`. The feed needs the same filter. After the change, restart the service, because it has read the program only once, at its start.
? The filter is `[n for n in notices if n["status"] == "published"]`.
? In `feed()`, change the last line to `return jsonify([n for n in notices if n["status"] == "published"])`
? Save, then `sudo systemctl restart pinboard`. The answer below does the change with `patch`: lines with `-` go, lines with `+` come.
! cd ~/pinboard
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -30,2 +30,2 @@
!      """The same news for other programs."""
! -    return jsonify(notices)
! +    return jsonify([n for n in notices if n["status"] == "published"])
! EOF
! sudo systemctl restart pinboard
~ if srcLike(pinboard, app.py, /jsonify\([\s\S]*published/) && open(pinboard, F1): The program looks good. Did you restart the service? `sudo systemctl restart pinboard`
~ if !srcLike(pinboard, data/notices.json, /Leith/): You have changed the data. Then the plan is lost for the office too. Put it back, and repair the program.
~ cmd /systemctl restart pinboard/: Restarted. If the task stays open, `retest` says what is still wrong.
## prove > Five steps
"It works for me" is no proof. A proof has two sides: the bad case is closed, and the good case still works. In this module the command `retest` checks both. Later you write such tests yourself.
? Type `retest` in the terminal.
? If it says `FAIL`, read the line below it.
? All four cases must say `ok`.
! retest
~ if retested(pinboard) && open(pinboard, F1): A case still fails. Repair the function `feed()`, and restart the service.
