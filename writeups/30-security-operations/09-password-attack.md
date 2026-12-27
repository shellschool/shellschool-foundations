# The loud one and the quiet one

Six hundred wrong passwords in one hour, and nothing happened. Seventy-one wrong passwords in one evening, and somebody is inside. Learn to tell brute force from password spraying, and follow a stolen password through the house.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/09-password-attack) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The loud one

### 1. Begin with the loud one, A-2201. How many times was a wrong password tried on `web01` from `203.0.113.77`, on 17 November between 02:00 and 03:00?

One every four seconds, for root, admin and test. This is a hammer. It makes the most noise of the night, and your colleague thinks that it must be the most important thing.

- "Look at the events" in the alert, or search yourself.
- `host=web01 src=203.0.113.77 action=failure`, from 2026-11-17 02:00 to 03:00.

**Answer:** `640`

### 2. The only question that counts: how many times did **this address** get in, anywhere, in the last 7 days?

Before you spend an hour on the hammer, ask whether the door is still closed. This one search tells you how much time the attack deserves.

- No index this time. You want to know about every door of the house.
- `src=203.0.113.77 action=success`, last 7 days.

**Answer:** `0`

## The quiet one

### 3. Now the VPN, the last 24 hours. Make a table with one row per address (`src`), the number of failures, and how many **different users** each one tried

Turn the table around. Nobody has more than three mistakes, so per user everything looks fine. Per address, one of them stands out at once.

- The first row should say 203.0.113.140, 71, 24.

### 4. This address was patient. How many times did it try **each** user?

Three keys for each door, that is all. Compare it with the hammer: 640 tries for three names there, 72 tries for 24 names here.

- Now only this address: `index=vpn src=203.0.113.140`.
- Count by user: `| stats count by user`.

**Answer:** `3`

### 5. Why was there no alert "Several wrong passwords for one account"? That rule wants 4 within 10 minutes. How many minutes lie between two attempts for the same user?

The rule counts four mistakes in ten minutes. He makes one in half an hour. Whoever knows the limits stays below them, and a limit is easy to guess.

- Look at the times of one single user, for example mary.
- `index=vpn src=203.0.113.140 user=mary`: 21:40, 22:10, 22:40.

**Answer:** `30`

### 6. 72 attempts, 71 failures. For which user did the password fit?

Here it is, the event of the evening. It looks like all the others in the row, only one word is different.

- The same address, but `action=success`.
- `index=vpn src=203.0.113.140 action=success`

**Answer:** `judy`

### 7. Every sign-in from outside needs a second factor. What does the log say about the second factor in this one?

The company was sure that everybody has a second factor. On Tuesday afternoon, this was wrong for one person. Seven hours later, somebody tried the handle.

- Open the event, and look at the field `mfa`.
- In A-2202, click on `judy`: a new telephone, and the second factor is still to be set up.

**Answer:** `not set up`

## Inside

### 8. 28 minutes later, Judy's account signed in to the VPN once more, from another address. Which one?

The one who finds the password and the one who uses it are often two different people. Access is traded like any other goods.

- All VPN events of Judy, on Tuesday evening.
- `index=vpn user=judy`, Last 24 hours. The newest one is at 23:12.

**Answer:** `198.51.100.44`

### 9. The VPN gave this visitor an address of the house (`assigned`). Which administrator account did he attack from there?

From now on he has an address of the house, and the firewall treats him like a colleague. For you, this address is the thread that you follow.

- In the event at 23:12, the field `assigned` says 10.20.9.144.
- Search for `src=10.20.9.144`, without an index, and look at the field `user`.

**Answer:** `adm-owen`

### 10. Look at the last failure of this account. Its `Status` is not the same as that of the others. Which code says "the account is locked"?

Good news in a dull code: after five mistakes, the account was locked, and he had to stop. Locking is a clumsy defence, but here it has bought you a night.

- Search `src=10.20.9.144 user=adm-owen EventID=4625`, and open the newest one.
- The table in the lesson explains the codes. Compare the field `Status`.

**Answer:** `0xC0000234`

## Stop and learn

### 11. Lock Judy's account

He has had ten hours. Locking closes the account and all of its sessions. Judy can work again as soon as she has a new password and a second factor that is really set up.

- "New password and new second factor" is right as well.

### 12. Close all three alerts with a reason, and put the two that belong together into one case

Three alerts, two stories. The loud one stands alone. The other two are the first and the second chapter of the same visit.

- Close each with "True positive" and a sentence.
- Then put A-2202 into a new case, and A-2203 into the same one.

### 13. Write a search that would have found the quiet one: of the last 24 hours, only addresses with failures for **10 or more** different users. Save it

Next time, you do not want to find this by chance. A search with a limit is already half a rule. In lab 12 you will turn it into a real one.

- Then "Save as...", "Saved search", with a name such as `One address, many users`.
