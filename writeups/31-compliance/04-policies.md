# Policies that people can follow

Martin has written a password policy with forty rules, and everybody goes around it. Find out where it hurts, write a better one, let your colleagues live with it for a month, and make sure that the servers know the same rules as the paper.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/04-policies) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why the old one fails

### 1. "Policy" is only one of four kinds of documents. Sort the six examples in **Kinds of documents**

People say "policy" to everything that is written down. If you mix the four kinds, you get a document of thirty pages that needs a signature for every small change. Ask of each example: what we want, how much exactly, how to do it, or what would be nice?

- Access and health data: `Policy`. 14 characters: `Standard`.
- New colleague and restoring: `Procedure`.
- Five ideas: `Guideline`.

### 2. Read the old password policy in the **Reader**. Mark the rules that nobody can check, and those that nobody can keep

Read the old policy like a colleague who wants to do everything right. After each rule ask two questions. Can I keep this and still work? And could somebody else check whether I have kept it? There are two pens, one for each kind of failure.

- `Nobody can check this`: 1, 5, 8.
- `Nobody can keep this`: 2, 4, 7.
- Rules 3 and 6 are good.
- Then `Check my marks`.

### 3. Which rule costs the most time? Add up the minutes for each rule in `~/helpdesk/october.csv`. How many minutes is it for the worst one?

Before you change a rule, find out where it hurts. The help desk has written down every call of October, with the rule and the minutes. Do not count the calls, add up the minutes: a rule with few calls can cost more than one with many.

- The rule is in column 3, the minutes are in column 4. `awk` can keep one sum for each rule.
- `awk -F, 'NR>1 {s[$3]+=$4} END {for (r in s) print s[r], r}' ~/helpdesk/october.csv | sort -rn`

**Answer:** `195`

## Write a better one

### 4. Open the **Policy Workshop**. Let your colleagues work with the old wording for a month, and look at what they do

The Workshop begins with the old wording. Do not change anything yet. Let six colleagues live with it for a month, and read what each of them really does. This is the part that no policy says: what happens on Monday at 06:30?

- Press `Let people work with it for a month`, and read all six stories.

### 5. Now write a better policy. After a month, nobody may be stuck, and nobody may go around a rule

Now choose a wording for each of the five rules, and try again. The right one is not the strictest, and not the kindest. It is the one with which Grace, Owen and Dylan can work, and which Mary could check. You may try as often as you like.

- `At least 14 characters`, `When somebody may know it`, `In the password manager`, `Never.
- If somebody needs access`, `Ask for an exception`.
- Then let them work for a month.

### 6. A policy needs an owner, an approval and a date. Choose the three

The policy of 2023 had no owner and no date. So nobody looked at it for three years, although everybody knew that it did not work. Three small fields at the top of the page prevent that. They are the first things an auditor reads.

- `Martin Olson, IT`, `Mary Oakley, management`, `In one year, or when something changes`.

### 7. The Workshop has written the text to `~/policies/password-policy.md`. Publish it: copy it to `~/intranet/policies`

A policy that lies in your own folder counts for nobody. The Workshop has saved the text, with every change that you made. Put it where the colleagues look. Read it once more before: it is only half a page.

```
cp ~/policies/password-policy.md ~/intranet/policies/
```

## Keep it alive

### 8. Three colleagues have not confirmed yet that they have read it. Write their names into `~/people/reminder.txt`

An auditor will not ask "do you have a policy?" He will stop somebody in the corridor and ask "where do you find it?" Eleven of fourteen have confirmed so far. Who is missing? Let the computer compare the lists, and write a friendly reminder, not a threat.

```
comm -23 ~/people/staff.txt ~/people/has-read.txt > ~/people/reminder.txt
```

### 9. Look at `~/policies/exceptions.csv`. Which exception is over, but still in the list?

Four people have an exception. All four had a good reason on the day when they got it. But an exception is like milk: look at the date. Compare the column "ends" with today.

- `cat ~/policies/exceptions.csv`, or `column -s, -t ~/policies/exceptions.csv` for a tidy table.
- `awk -F, 'NR>1 && $5<"2026-11-18"' ~/policies/exceptions.csv` shows what is over.

**Answer:** `EX-03`

### 10. It is the one of Simon, and he has written to you. Open **Requests for exceptions**

Simon has written to you himself, which is a good sign. Do not be a policeman, and do not be a friend who looks away. Look at the reason for the exception: does it still exist? Then think about tonight, and about the list.

- `No extension`, then `No data of customers on it`, then `Close it with today's date`.

### 11. Paper is patient. How many characters does this server demand for a new password?

The new policy says 14 characters. But what happens if somebody types a new password with nine? The server does not read the intranet. It reads its own file. Look at what is really demanded there.

- The file is `/etc/security/pwquality.conf`. Everybody may read it.
- `grep minlen /etc/security/pwquality.conf`

**Answer:** `8`

### 12. Set it to the value of the new policy

Bring the two together, and leave the other settings as they are. From now on, nobody has to check by hand whether new passwords are long enough. This is the best kind of rule: one that keeps itself.

```
sudo sed -i 's/^minlen = 8/minlen = 14/' /etc/security/pwquality.conf
```
