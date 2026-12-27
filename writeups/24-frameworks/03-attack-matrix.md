# ATT&CK: tactics and techniques

Fifteen reasons, more than two hundred ways, and countless real examples. Learn to move around in the most used map of attacks, read a page of it like a professional, and tell three very similar attacks apart by their traces.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/03-attack-matrix) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The map

### 1. How many tactics does ATT&CK for Enterprise have?

Before you use a map, look at its edge. The columns of the ATT&CK matrix are the tactics: the reasons why an attacker does something. For years there were fourteen of them. Since April 2026 there is one more.

- The library is open on the page `Tactics`.
- The number stands above the table: Enterprise Tactics.

**Answer:** `15`

### 2. Tactics are reasons. Sort the eight moments on the board *What does he want now?*

For the next steps you need a feeling for the reasons. Eight moments of an attack. The trick: do not ask which tool he uses, but what he has afterwards that he did not have before.

- Mail: Initial Access.
- Macro: Execution.
- New account and scheduled task: Persistence. whoami and the question for computers: Discovery.
- Remote Desktop: Lateral Movement.
- Encrypting: Impact.

### 3. Tactic, technique or procedure? Sort the first board

Many people mix up these three words, also in real reports. A tactic is a goal. A technique is a way that many attackers use. A procedure is what happened exactly here, with names, times and addresses.

- Tactics: Persistence, Credential Access, Exfiltration.
- Techniques: Registry Run Keys, Password Spraying, Exfiltration to Cloud Storage.
- The other three are procedures.

### 4. Which tactic has the most techniques?

Some reasons have few ways, others have very many. You could open 15 pages and compare. But the same data lies in a file, and you can count with one line. That is how people work with ATT&CK every day.

- `jq -r '.[].name' ~/attack/matrix.json` shows the names. Each entry also has a list `techniques`.
- `jq -r '.[] | "\(.techniques | length) \(.name)"' ~/attack/matrix.json | sort -n`

**Answer:** `discovery`

## One page in detail

### 5. Find the technique whose attackers try one password on many accounts, and open its page

Now you go to one single technique. You do not need its number. A word is enough, because the search also looks into the names. In practice, this is how you find most of them.

- Click on `T1110.003`, or press Enter in the search field.

### 6. How many sub-techniques does its parent, Brute Force, have?

Password Spraying has a parent and some sisters. Attackers of one family look similar, so you should know all of them before you choose a number. Look at the card on the page, or at the list below it.

- On the page of T1110.003 there is a line `Other sub-techniques of Brute Force`. Do not forget the one on which you are.
- Click on `T1110` in the card. The page of the parent lists all of them.

**Answer:** `4`

### 7. The page lists three mitigations. Which one makes a guessed password useless on its own?

Three mitigations are listed. All three help, but they do different things. One makes bad passwords rarer, one locks accounts, and one makes sure that the right password alone does not open the door.

- Go back to T1110.003 and read the table `Mitigations`.
- What do you need at the bank besides your password?

**Answer:** `M1032`

### 8. Which data do you have to collect to notice it? All analytics of this strategy name the same data component

Further down stands how to notice it. Each analytic is for another platform, but all of them live from the same data. This is the most practical part of the page: if you do not collect this data, you can write as many rules as you like.

- Look at the table `Detection strategy`, last column.
- The entry is the same in every line.

**Answer:** `User Account Authentication`

## Three nights

### 9. Now the logs. `night-a.log`: which sub-technique is it?

Now with real traces. Do not read the lines one by one. Count: how many different users, and how many different passwords? These two numbers are enough to know which sister it is.

- `head ~/signins/night-a.log` shows how a line is built. Field 3 is the user, field 5 the password.
- `cut -d' ' -f3 ~/signins/night-a.log | sort -u | wc -l`, and the same with `-f5`.

**Answer:** `T1110.001`

### 10. `night-b.log`: which one is it?

The second night looks calmer. Between two lines there is up to a minute, and no user has more than two failures. An alarm for "five wrong tries for one account" stays silent. Count again.

- The same two commands, with `night-b.log`.
- 24 users, but only 2 different passwords.

**Answer:** `T1110.003`

### 11. `night-c.log`: and this one?

The third night is very quick. And look at the names: most of these people have never worked at Harbourline. Where does a stranger get such a list, with a different password for every single person?

- Compare the number of users with the number of passwords.
- 30 users and 30 passwords, each pair only once. The pairs come from the leak of another website.

**Answer:** `T1110.004`

## Read it like a professional

### 12. Some techniques serve several goals. In how many tactics does T1078, Valid Accounts, stand?

T1078 means: he signs in with a real account. This can be the way in, a way to stay, a way to more rights, and a very good way not to be noticed. So the same technique stands in several columns.

- Search for `T1078` and look at the card.
- Count the entries behind `Tactics`.

**Answer:** `4`

### 13. In `~/reports/2024-tidewell.txt` stands a number that does not exist any more. Which number has replaced it?

The report of Tidewell from 2024 is good work: it even names the version, ATT&CK v16. But one of its numbers leads nowhere today. If you put it into a new report, readers will be confused. Look all four up.

- `cat ~/reports/2024-tidewell.txt`, then search for the numbers in the library.
- Three of them still exist. T1562.001 is marked as an old number.

**Answer:** `T1685`
