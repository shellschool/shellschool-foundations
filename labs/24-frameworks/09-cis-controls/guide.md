# Who needs how much?
## groups > Three groups
Before you check anything, ask how much a company needs. Too little is dangerous, and too much is never finished. Three companies from the region: look at their people, their data, and at what happens when they stand still.
? Open `Which group?`. The first three entries are companies.
? Nobody for security: IG1. Own people and sensitive data: IG2. Experts, and many people suffer if it fails: IG3.
? Keller Ropes `IG1`, harbour authority `IG2`, electricity grid `IG3`.
~ if case.rope == ok && case.port == ok: Two are right. How many people would sit in the dark?
~ if case.port == open: They have two people for security, and rules of the state. But are they a target for states?
## sum > Checking with data
The file `controls.csv` has all 18 controls. The last column says how many of their safeguards belong to the first group. Add them up. You will use the same line of awk several times today.
? `awk -F,` cuts at every comma. `$4` is the fourth column.
? Skip the heading with `NR > 1`, add up with `n += $4`, and print at the end.
? `awk -F, 'NR > 1 {n += $4} END {print n}' ~/audit/controls.csv` gives **56**.
~ ans 153: These are all safeguards, column 3. We look for the first group, column 4.
~ prog awk
## zero > Checking with data
The first group does not contain a bit of everything. Some controls are left out completely, because they only make sense when the basics are there. How many are that? Look at which ones they are as well.
? You look for lines in which the fourth column is 0.
? `awk -F, 'NR > 1 && $4 == 0' ~/audit/controls.csv`
? There are **3**: Network Monitoring and Defense, Application Software Security, and Penetration Testing.
~ prog awk
## which > A list with an order
Before you go on, a look at the content. Ten measures as people would say them in a kitchen. Find the control under which they stand. If you are not sure, ask: is it about a device, a program, an account, a log, a copy or a bad day?
? Open the `Sorting Board`, first tab.
? The unknown computer belongs to devices, the program that nobody allowed belongs to software.
? Control 1: weekly, list. Control 2: programs, updates. 5 and 6: dormant accounts, second account, second proof. 8: logs. 11: backup. 17: telephone numbers.
~ if lane.which.n >= 8: Nearly. Look at the red cards.
# Checking Harbourline
## soft > Checking with data
Now it gets real. Safeguard 2.3 demands that programs which nobody has allowed are removed. There are 24 laptops with seven or eight programs each. Nobody wants to compare that by eye.
? You need two sorted lists: all programs without repetition, and the allowed ones.
? `tail -n +2 ~/audit/programs.csv | cut -d, -f2 | sort -u` gives the first list.
? `comm -23 <(tail -n +2 ~/audit/programs.csv | cut -d, -f2 | sort -u) ~/audit/allowed.txt` shows **FreeConvert Toolbar**.
~ ans WS-16: This is the computer. Which program is it?
~ prog comm
~ prog grep
## dorm > Checking with data
Safeguard 5.3: accounts that nobody has used for 45 days. The date is written as year, month, day. So it can be compared like a text, from left to right. 45 days ago was 4 October.
? The third column is the last sign-in.
? `awk -F, 'NR > 1 && $3 < "2026-10-04"' ~/audit/accounts.csv`
? There are **5**: two people who have left, one long absence, one illness, and a program that does not exist any more.
~ ans 6: Did you count the heading as well? Begin with `NR > 1`.
~ prog awk
## lock > Five safeguards at Harbourline
Two of the five have an account on this server. Dylan has gone to a competitor, and the summer intern is back at school. Lock both. Do not delete them: files belong to them, and perhaps somebody has questions later.
? Locking an account is a job for `usermod` or `passwd`, with sudo.
? The option is `-L` for usermod, and `-l` for passwd.
? `sudo usermod -L dylan`, then `sudo usermod -L summer`
! sudo usermod -L dylan
! sudo usermod -L summer
~ if locked(jason): Jason still works here. Open his account again: `sudo usermod -U jason`.
~ if !account(dylan) || !account(summer): One account is gone. The task was to lock it. Press Reset at the top to begin again.
~ if locked(dylan): Dylan is locked. Now summer.
~ if locked(summer): summer is locked. Now dylan.
~ prog usermod
~ prog passwd
## len > Five safeguards at Harbourline
On this server there is no second proof. Then the safeguard demands 14 characters. At the moment, 8 are enough. The setting stands in one line of a file, and it counts for every new password.
? `cat /etc/security/pwquality.conf` shows the line with `minlen`.
? Change it with an editor and sudo, or with sed.
? `sudo sed -i 's/^minlen = .*/minlen = 14/' /etc/security/pwquality.conf`
! sudo sed -i 's/^minlen = .*/minlen = 14/' /etc/security/pwquality.conf
~ if has(/etc/security/pwquality.conf, /^\s*#\s*minlen\s*=\s*14/m): The line begins with #. Then it is only a comment.
~ cmd /^sed .*pwquality/: The file belongs to root. Put `sudo` before it.
~ prog sed
~ prog nano
## screen > Checking with data
Somebody goes for lunch, and the laptop stays open. Safeguard 4.3 says: lock after 15 minutes at the latest. The file `laptops.csv` has the setting of every laptop. Read the README before you count. One value means something else than you think.
? 0 does not mean "at once". It means "never".
? You need two conditions, connected with "or": larger than 15, or equal to 0.
? `awk -F, 'NR > 1 && ($4 > 15 || $4 == 0)' ~/audit/laptops.csv | wc -l` gives **4**.
~ ans 2: These are the ones with 30 and 60 minutes. And what does 0 mean?
~ prog awk
# Logs that last
## days > Five safeguards at Harbourline
Imagine you notice an attack that began seven weeks ago. How far back can you look? The file for logrotate has two words that you must multiply: how often a new file is begun, and how many old ones are kept.
? `cat /etc/logrotate.d/portal`
? `weekly` and `rotate 4`.
? Four weeks are **28** days.
~ ans 4: These are weeks. How many days?
~ ans 30: Count exactly: 4 times 7.
~ prog cat
## keep > Five safeguards at Harbourline
28 days are too few, the safeguard demands 90. You only have to change one number. Think: how many weeks do you need, so that it is at least 90 days?
? 12 weeks are 84 days. That is not enough.
? 13 weeks are 91 days. The file belongs to root.
? `sudo sed -i 's/rotate 4/rotate 13/' /etc/logrotate.d/portal`
! sudo sed -i 's/rotate 4/rotate 13/' /etc/logrotate.d/portal
~ if has(/etc/logrotate.d/portal, /weekly[\s\S]*rotate 12\b/): 12 weeks are 84 days. It needs one more.
~ cmd /^sed .*logrotate/: The file belongs to root. Put `sudo` before it.
~ if has(/etc/logrotate.d/portal, /weekly[\s\S]*rotate 9\d\b/): This counts weeks, so you would keep nearly two years. It is allowed, but does the disk have room for it? 13 are enough.
~ prog sed
~ prog nano
# What we recommend
## night > From the check to a plan
Now connect both worlds. You know the night on WS-12 from lab 4. Four safeguards that all sound good. But only one of them stands exactly at the door through which he came.
? Open the last entry in `Which group?`
? He had the right password. What would have been missing?
? 6.4: second proof for remote access.
~ if case.night == open: He knew the password. Which safeguard asks for more than a password?
## plan > From the check to a plan
Finish with something that helps. The association wants a page for companies with twelve people. Sort nine measures by when they can be done. The best plan is the one that somebody really begins.
? Second tab of the Sorting Board. What costs only hours, and nothing else?
? What stands in the first group, but needs money, a date or a test? And what needs somebody who looks at it every day?
? First month: list, lock accounts, automatic updates, telephone numbers. This year: second proof, backups, training. Later: central logs, penetration test.
~ if lane.plan.pen == year: Control 18 has nothing in the first group. First close what you know.
~ if lane.plan.n >= 7: Nearly. Look at the red cards.
