# Three red lamps
## red > The CIA triad
The window **Operations** shows the company as it is at this moment. It follows what happens on the server. Every red lamp is a promise that is broken right now, and some of them cost money every hour.
? The window is open already. If not, choose `Operations` on the desktop.
? The number at the top left counts the red lamps.
? There are **3** problems: the salary list, crane 2 and the customer portal.
~ ans 4: Pay day is still green. Count only the red ones.
## goals > The CIA triad
Three incidents, and three different kinds of damage. Before you repair anything, name what was lost: was something **read**, was something **changed**, or was it **not there**? The name tells you which tool you need.
? Below each red lamp there are three buttons.
? The salaries were read. The weight was changed. The portal is not there.
? Salary list: `Confidentiality`. Crane 2: `Integrity`. Customer portal: `Availability`.
~ if goal.staff == I || goal.staff == A: The salary list is complete and correct. But people know numbers that they should not know.
~ if goal.crane == A || goal.crane == C: The plan could be opened, and it is no secret. But the crane trusted a wrong number.
~ if goal.portal == C || goal.portal == I: Nobody stole or changed anything in the portal. It does not answer.
# Somebody read it
## who > Who read it?
The file server writes down who opens which file. Look for the salary list in this log, and compare the names with the members of the group `personnel`. Your account belongs to the group `adm`, so you may read logs.
? `grep salaries /var/log/samba/audit.log`
? `getent group personnel` shows the members: lily and jason.
? The third name in the log is **tyler**. He works in planning.
~ ans lily: Lily belongs to the personnel office. Look at `getent group personnel`.
~ ans jason: Jason belongs to the personnel office. Look at `getent group personnel`.
~ prog grep
## count > Who read it?
How large is the damage? In a real incident this is one of the first questions, because each person on the list may have to be told. Count the lines, but not the heading.
? `cat /srv/office/crew/salaries.csv` shows the file.
? `tail -n +2 /srv/office/crew/salaries.csv | wc -l` starts at line 2 and counts.
? It is **14** people. Everybody in the company.
~ ans 15: Almost. The first line is only the heading.
## close > Who read it?
Now close the door. But be careful with the pendulum: if you take the rights away from everybody, the personnel office cannot work, and the next lamp turns red. Tyler still knows the numbers. That part cannot be repaired.
? Look at the rights first: `ls -l /srv/office/crew`. The last three characters are for everybody else.
? The owner may read and write (6), the group may read (4), others may do nothing (0).
? `sudo chmod 640 /srv/office/crew/salaries.csv`
! sudo chmod 640 /srv/office/crew/salaries.csv
~ if ops.pay == bad: Too much. Now the personnel office is locked out as well. The group needs the right to read: 640.
~ cmd /^chmod/: The file belongs to Lily. You need `sudo`.
~ prog chmod
# Somebody changed it
## sums > Is it still true?
Every evening, Tyler approves the plan of the next day, and a fingerprint of each file is written down. So you do not have to read the files. The computer can tell you which one is not the approved one.
? Go to the folder: `cd /srv/yard`
? `sha256sum -c SHA256SUMS` compares each file with its fingerprint.
? The one with FAILED is **loading-plan.csv**.
~ ans berths.csv: This one is OK. Look for the word FAILED.
~ cmd /sha256sum -c \/srv/: The list contains names without a folder. Go there first: `cd /srv/yard`.
~ prog sha256sum
## truth > Is it still true?
A fingerprint says that something is different, but not what. For that you need a good copy. Here it is one single character that is missing, and it was enough to break a rope.
? `diff` compares two files.
? `diff /srv/yard/loading-plan.csv /srv/yard/approved/loading-plan.csv`
? The line with `>` is from the approved file. The weight is **24100** kg.
~ ans 2410: This is the number in the changed file. The approved one is in the line with `>`.
~ prog diff
## repair > Is it still true?
Integrity can be repaired, if there is a good copy that the attacker could not reach. Copy it back, and then do not only believe that it is right: check it.
? Copy the file from `approved` over the changed one. You need `sudo`, and the password is `shellschool`.
? `sudo cp /srv/yard/approved/loading-plan.csv /srv/yard/loading-plan.csv`
? Then `cd /srv/yard` and `sha256sum -c SHA256SUMS`.
! sudo cp /srv/yard/approved/loading-plan.csv /srv/yard/loading-plan.csv
! cd /srv/yard
! sha256sum -c SHA256SUMS
~ if ops.crane == good: The plan is right again. Now prove it with `sha256sum -c SHA256SUMS`.
~ cmd /^cp /: You may not write there. Put `sudo` in front.
~ prog cp
## shared > Is it still true?
Who did it, and was it a mistake or a plan? The log knows the account. Look at it, and then ask yourself what you can do with this answer.
? `grep loading-plan /var/log/samba/audit.log`
? Look for the line with `w`, for writing.
? The account is **yard**. Twelve people share it, so you will never know who it was.
~ ans tyler: Tyler only opened the plan, with `r`. Look for the `w`.
# Somebody is missing
## why > Is it there?
Customers think of hackers when a site is down. You should look into the journal first. Everything that a service does is written there, also when a person stops it.
? `systemctl status portal` shows the state.
? `journalctl -u portal` shows its history.
? It was **martin**. He stopped it for an update, and then the telephone rang.
~ ans systemd: systemd did the work, but somebody gave the order. Read the lines before it.
~ prog journalctl
## start > Is it there?
No attacker, no evil plan, and still thousands of pounds are lost. Start the portal, and make sure that it also comes back by itself after the server was restarted.
? `systemctl start` starts it now, `systemctl enable` starts it at every boot.
? Both together: `sudo systemctl enable --now portal`
! sudo systemctl enable --now portal
~ if active(portal): It runs. But after the next restart it would be missing again: `sudo systemctl enable portal`.
~ if enabled(portal): It will start at the next boot. Start it now, too: `sudo systemctl start portal`.
~ prog systemctl
## mary > More of one, less of another
A radical idea from the management: no network, no danger. It sounds like security, and it would destroy the company in a week. Think of all three goals, and then answer her.
? Open the `Mailbox`. If there is no mail from Mary, one lamp in Operations is still red.
? Open the mail, press `Reply` and choose one of the answers.
? The answer that names two goals is the good one: `It would be safe, and useless`.
~ if mail.pull.reply == unplug: Then no ship can be loaded any more. The board would be red for ever. Use `Reset` to try again, or think about what this means.
~ if mail.pull.reply == cloud: Ask the driver of crane 2 if only confidentiality counts.
