# Three ways to lose

Three things went wrong in one morning, and each of them hurts in a different way. Find out what was read, what was changed and what was missing, and repair it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/01-cia-triad) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three red lamps

### 1. Look at **Operations**. How many problems are there now?

The window **Operations** shows the company as it is at this moment. It follows what happens on the server. Every red lamp is a promise that is broken right now, and some of them cost money every hour.

- The window is open already. If not, choose `Operations` on the desktop.
- The number at the top left counts the red lamps.

**Answer:** `3`

### 2. For each of them, choose in **Operations** which goal was hit: confidentiality, integrity or availability

Three incidents, and three different kinds of damage. Before you repair anything, name what was lost: was something **read**, was something **changed**, or was it **not there**? The name tells you which tool you need.

- Salary list: `Confidentiality`.
- Crane 2: `Integrity`.
- Customer portal: `Availability`.

## Somebody read it

### 3. The salary list: three people opened it today. Which of them does not belong to the personnel office?

The file server writes down who opens which file. Look for the salary list in this log, and compare the names with the members of the group `personnel`. Your account belongs to the group `adm`, so you may read logs.

- `grep salaries /var/log/samba/audit.log`
- `getent group personnel` shows the members: lily and jason.

**Answer:** `tyler`

### 4. Of how many people does he know the salary now?

How large is the damage? In a real incident this is one of the first questions, because each person on the list may have to be told. Count the lines, but not the heading.

- `cat /srv/office/crew/salaries.csv` shows the file.
- `tail -n +2 /srv/office/crew/salaries.csv | wc -l` starts at line 2 and counts.

**Answer:** `14`

### 5. Close the file for everybody else, so that Lily and Jason can still work

Now close the door. But be careful with the pendulum: if you take the rights away from everybody, the personnel office cannot work, and the next lamp turns red. Tyler still knows the numbers. That part cannot be repaired.

```
sudo chmod 640 /srv/office/crew/salaries.csv
```

## Somebody changed it

### 6. Now the crane. Which file in `/srv/yard` is not the approved one any more?

Every evening, Tyler approves the plan of the next day, and a fingerprint of each file is written down. So you do not have to read the files. The computer can tell you which one is not the approved one.

- Go to the folder: `cd /srv/yard`
- `sha256sum -c SHA256SUMS` compares each file with its fingerprint.

**Answer:** `loading-plan.csv`

### 7. What is the true weight of the container, in kilograms?

A fingerprint says that something is different, but not what. For that you need a good copy. Here it is one single character that is missing, and it was enough to break a rope.

- `diff` compares two files.
- `diff /srv/yard/loading-plan.csv /srv/yard/approved/loading-plan.csv`

**Answer:** `24100`

### 8. Bring back the approved plan, and prove it with the check sums

Integrity can be repaired, if there is a good copy that the attacker could not reach. Copy it back, and then do not only believe that it is right: check it.

```
sudo cp /srv/yard/approved/loading-plan.csv /srv/yard/loading-plan.csv
cd /srv/yard
sha256sum -c SHA256SUMS
```

### 9. Under which account was the plan changed?

Who did it, and was it a mistake or a plan? The log knows the account. Look at it, and then ask yourself what you can do with this answer.

- `grep loading-plan /var/log/samba/audit.log`
- Look for the line with `w`, for writing.

**Answer:** `yard`

## Somebody is missing

### 10. The portal: who stopped it?

Customers think of hackers when a site is down. You should look into the journal first. Everything that a service does is written there, also when a person stops it.

- `systemctl status portal` shows the state.
- `journalctl -u portal` shows its history.

**Answer:** `martin`

### 11. Bring the portal back, now and after every restart of the server

No attacker, no evil plan, and still thousands of pounds are lost. Start the portal, and make sure that it also comes back by itself after the server was restarted.

```
sudo systemctl enable --now portal
```

### 12. All lamps are green. Answer the question of Mary in the **Mailbox**

A radical idea from the management: no network, no danger. It sounds like security, and it would destroy the company in a week. Think of all three goals, and then answer her.

- The answer that names two goals is the good one: `It would be safe, and useless`.
