# The CIS Controls, put to work

Eighteen controls, and a first group that even a company of twelve people can manage. This time you do not only read. You check Harbourline against five measures, with lists and commands, and you repair what does not fit on the server.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/09-cis-controls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who needs how much?

### 1. Which group fits which company? Answer the first three entries in **Which group?**

Before you check anything, ask how much a company needs. Too little is dangerous, and too much is never finished. Three companies from the region: look at their people, their data, and at what happens when they stand still.

- Keller Ropes `IG1`, harbour authority `IG2`, electricity grid `IG3`.

### 2. How many safeguards belong to the first group in total?

The file `controls.csv` has all 18 controls. The last column says how many of their safeguards belong to the first group. Add them up. You will use the same line of awk several times today.

- `awk -F,` cuts at every comma. `$4` is the fourth column.
- Skip the heading with `NR > 1`, add up with `n += $4`, and print at the end.

**Answer:** `56`

### 3. How many of the 18 controls have nothing at all in the first group?

The first group does not contain a bit of everything. Some controls are left out completely, because they only make sense when the basics are there. How many are that? Look at which ones they are as well.

- You look for lines in which the fourth column is 0.
- `awk -F, 'NR > 1 && $4 == 0' ~/audit/controls.csv`

**Answer:** `3`

### 4. Ten measures, six controls. Sort the first board

Before you go on, a look at the content. Ten measures as people would say them in a kitchen. Find the control under which they stand. If you are not sure, ask: is it about a device, a program, an account, a log, a copy or a bad day?

- Control 1: weekly, list.
- Control 2: programs, updates. 5 and 6: dormant accounts, second account, second proof. 8: logs. 11: backup. 17: telephone numbers.

## Checking Harbourline

### 5. **Safeguard 2.3.** One program on the laptops is not on the list of allowed ones. Which one?

Now it gets real. Safeguard 2.3 demands that programs which nobody has allowed are removed. There are 24 laptops with seven or eight programs each. Nobody wants to compare that by eye.

- You need two sorted lists: all programs without repetition, and the allowed ones.
- `tail -n +2 ~/audit/programs.csv | cut -d, -f2 | sort -u` gives the first list.

**Answer:** `freeconvert toolbar`

### 6. **Safeguard 5.3.** How many accounts have not been used for more than 45 days?

Safeguard 5.3: accounts that nobody has used for 45 days. The date is written as year, month, day. So it can be compared like a text, from left to right. 45 days ago was 4 October.

- The third column is the last sign-in.
- `awk -F, 'NR > 1 && $3 < "2026-10-04"' ~/audit/accounts.csv`

**Answer:** `5`

### 7. Two of them exist on this server, `dylan` and `summer`. Lock both, but do not delete them

Two of the five have an account on this server. Dylan has gone to a competitor, and the summer intern is back at school. Lock both. Do not delete them: files belong to them, and perhaps somebody has questions later.

```
sudo usermod -L dylan
sudo usermod -L summer
```

### 8. **Safeguard 5.2.** Without a second proof, a password should have at least 14 characters. Set this on the server

On this server there is no second proof. Then the safeguard demands 14 characters. At the moment, 8 are enough. The setting stands in one line of a file, and it counts for every new password.

```
sudo sed -i 's/^minlen = .*/minlen = 14/' /etc/security/pwquality.conf
```

### 9. **Safeguard 4.3.** A laptop must lock itself after 15 minutes at the latest. How many do not?

Somebody goes for lunch, and the laptop stays open. Safeguard 4.3 says: lock after 15 minutes at the latest. The file `laptops.csv` has the setting of every laptop. Read the README before you count. One value means something else than you think.

- 0 does not mean "at once". It means "never".
- You need two conditions, connected with "or": larger than 15, or equal to 0.

**Answer:** `4`

## Logs that last

### 10. **Safeguard 8.10.** The log of the portal is changed every week, and four old files are kept. How many days can you look back?

Imagine you notice an attack that began seven weeks ago. How far back can you look? The file for logrotate has two words that you must multiply: how often a new file is begun, and how many old ones are kept.

- `cat /etc/logrotate.d/portal`
- `weekly` and `rotate 4`.

**Answer:** `28`

### 11. The safeguard demands at least 90 days. Change the settings

28 days are too few, the safeguard demands 90. You only have to change one number. Think: how many weeks do you need, so that it is at least 90 days?

```
sudo sed -i 's/rotate 4/rotate 13/' /etc/logrotate.d/portal
```

## What we recommend

### 12. Look back at the night on WS-12: which safeguard would have stopped it at the door?

Now connect both worlds. You know the night on WS-12 from lab 4. Four safeguards that all sound good. But only one of them stands exactly at the door through which he came.

- 6.4: second proof for remote access.

### 13. Write the recommendation for the small members: sort the second board, *The plan for small members*

Finish with something that helps. The association wants a page for companies with twelve people. Sort nine measures by when they can be done. The best plan is the one that somebody really begins.

- First month: list, lock accounts, automatic updates, telephone numbers.
- This year: second proof, backups, training.
- Later: central logs, penetration test.
