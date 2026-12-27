# The map
## count > Reasons and ways
Before you use a map, look at its edge. The columns of the ATT&CK matrix are the tactics: the reasons why an attacker does something. For years there were fourteen of them. Since April 2026 there is one more.
? The library is open on the page `Tactics`.
? The number stands above the table: Enterprise Tactics.
? There are **15**.
~ ans 14: This was right until April 2026. Then one of them was split in two.
~ ans 227: These are the techniques, the ways. We look for the reasons.
## why > The fifteen tactics
For the next steps you need a feeling for the reasons. Eight moments of an attack. The trick: do not ask which tool he uses, but what he has afterwards that he did not have before.
? Open the `Sorting Board` and choose the tab `What does he want now?`.
? Is he getting in, running something, staying, looking around, going further, or doing damage?
? Mail: Initial Access. Macro: Execution. New account and scheduled task: Persistence. whoami and the question for computers: Discovery. Remote Desktop: Lateral Movement. Encrypting: Impact.
~ if lane.why.rdp == ia: He is inside already, on the laptop of Tyler. Now he goes on.
~ if lane.why.n >= 6: Nearly. Look at the red cards: what does he have afterwards?
## ttp > Reasons and ways
Many people mix up these three words, also in real reports. A tactic is a goal. A technique is a way that many attackers use. A procedure is what happened exactly here, with names, times and addresses.
? Choose the tab `Tactic, technique, procedure`.
? Is there a path, a time, an address or a file name on the card? Then it is a procedure.
? Tactics: Persistence, Credential Access, Exfiltration. Techniques: Registry Run Keys, Password Spraying, Exfiltration to Cloud Storage. The other three are procedures.
~ if lane.ttp.cloud == ta: "Exfiltration" is the goal. "To Cloud Storage" says how.
~ if lane.ttp.n >= 7: Nearly. Look at the red cards.
## most > Reading a technique page
Some reasons have few ways, others have very many. You could open 15 pages and compare. But the same data lies in a file, and you can count with one line. That is how people work with ATT&CK every day.
? `jq -r '.[].name' ~/attack/matrix.json` shows the names. Each entry also has a list `techniques`.
? `jq -r '.[] | "\(.techniques | length) \(.name)"' ~/attack/matrix.json | sort -n`
? The last line is **Discovery**, with 34. There are many ways to look around.
~ ans persistence: Persistence has 22 techniques. One tactic has 34. Sort the list as numbers.
~ ans stealth: Close: 31. There is one with more.
~ prog jq
# One page in detail
## search > Reading a technique page
Now you go to one single technique. You do not need its number. A word is enough, because the search also looks into the names. In practice, this is how you find most of them.
? Type into the search field at the top of the Technique Library.
? Search for `spraying`.
? Click on `T1110.003`, or press Enter in the search field.
~ if atlas.T1110: This is the parent, Brute Force. Open the sub-technique Password Spraying.
~ if atlas.T1110.001: This is guessing: many passwords for one account. Open its sister .003.
## subs > Reading a technique page
Password Spraying has a parent and some sisters. Attackers of one family look similar, so you should know all of them before you choose a number. Look at the card on the page, or at the list below it.
? On the page of T1110.003 there is a line `Other sub-techniques of Brute Force`. Do not forget the one on which you are.
? Click on `T1110` in the card. The page of the parent lists all of them.
? There are **4**: guessing, cracking, spraying and stuffing.
~ ans 3: These are the other ones. Password Spraying itself is one as well.
~ prog jq
## mit > Reading a technique page
Three mitigations are listed. All three help, but they do different things. One makes bad passwords rarer, one locks accounts, and one makes sure that the right password alone does not open the door.
? Go back to T1110.003 and read the table `Mitigations`.
? What do you need at the bank besides your password?
? It is **M1032**, Multi-factor Authentication.
~ ans M1027: Better passwords are guessed less often. But if one is guessed, the door is open.
~ ans M1036: A lock after failed tries. The attacker tries only one password for each account, so it hardly helps here.
## data > Reading a technique page
Further down stands how to notice it. Each analytic is for another platform, but all of them live from the same data. This is the most practical part of the page: if you do not collect this data, you can write as many rules as you like.
? Look at the table `Detection strategy`, last column.
? The entry is the same in every line.
? **User Account Authentication**, DC0002: the log of the sign-ins.
~ ans DET0487: This is the number of the strategy. We look for the data, it begins with DC.
~ ans AN1336: This is one analytic. Which data does it need?
# Three nights
## na > Three attacks on passwords
Now with real traces. Do not read the lines one by one. Count: how many different users, and how many different passwords? These two numbers are enough to know which sister it is.
? `head ~/signins/night-a.log` shows how a line is built. Field 3 is the user, field 5 the password.
? `cut -d' ' -f3 ~/signins/night-a.log | sort -u | wc -l`, and the same with `-f5`.
? One user, 64 different passwords: Password Guessing, **T1110.001**.
~ ans T1110: The right family. The two numbers tell you which sister.
~ ans T1110.003: That would be many users with the same password. Count the users.
~ prog cut
## nb > Three attacks on passwords
The second night looks calmer. Between two lines there is up to a minute, and no user has more than two failures. An alarm for "five wrong tries for one account" stays silent. Count again.
? The same two commands, with `night-b.log`.
? 24 users, but only 2 different passwords.
? One password for all, a long pause, then the next one: **T1110.003**. And one account, nora, had such a weak password.
~ ans T1110.001: Then one user would have many passwords. Count the passwords here.
~ ans T1110.004: Then every user would have a password of his own. Count the passwords.
~ prog cut
## nc > Three attacks on passwords
The third night is very quick. And look at the names: most of these people have never worked at Harbourline. Where does a stranger get such a list, with a different password for every single person?
? Compare the number of users with the number of passwords.
? 30 users and 30 passwords, each pair only once. The pairs come from the leak of another website.
? Credential Stuffing, **T1110.004**. One pair fitted: Lily used the same password in two places.
~ ans T1110.003: Then many users would have the same password. Here everybody has his own.
~ ans T1110.001: He does not guess. Each pair is tried only once.
~ prog cut
# Read it like a professional
## four > The fifteen tactics
T1078 means: he signs in with a real account. This can be the way in, a way to stay, a way to more rights, and a very good way not to be noticed. So the same technique stands in several columns.
? Search for `T1078` and look at the card.
? Count the entries behind `Tactics`.
? **4**: Initial Access, Persistence, Privilege Escalation, Stealth.
~ ans 1: Look at the line Tactics in the card. There is more than one.
~ prog jq
## old > Numbers change
The report of Tidewell from 2024 is good work: it even names the version, ATT&CK v16. But one of its numbers leads nowhere today. If you put it into a new report, readers will be confused. Look all four up.
? `cat ~/reports/2024-tidewell.txt`, then search for the numbers in the library.
? Three of them still exist. T1562.001 is marked as an old number.
? T1562.001 was replaced by **T1685**, Disable or Modify Tools.
~ ans T1562.001: This is the old one. Its page names the new one.
~ ans T1562: This one was revoked as well. Open T1562.001 in the library.
