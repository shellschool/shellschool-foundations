# PCI DSS: prove it

"We do that" is not evidence. An assessor reads every file that you hand in, and sends back what is empty, too old, or contains a secret. Collect proof with real commands from the server, the logs and the database, and repair what you find on the way.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/06-pci-evidence) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Files, not stories

### 1. Request 1.2.7: write the rules of the firewall into `~/evidence/firewall.txt`, and hand the file in

The first request is the simplest: run a command, write its output into a file, look at the file, hand it in. The same four steps come back in every task. Do not skip the third one: an error message appears on the screen, while the file stays empty.

- In the `Evidence Room`, choose `1.2.7`, choose the file `firewall.txt`, and press `Hand in`.

### 2. Request 8.3.2: Martin has prepared a file. Hand in `passwords-martin.txt`, and read the answer

Martin wanted to save you some work. Look into his file with `cat`, and think for a moment about who will read this folder. Then hand it in all the same, once, here in the lab where it does no harm. Ellen's answer is one that you will remember.

- Choose `8.3.2`, then `passwords-martin.txt`, and press `Hand in`.

### 3. Do it better: delete Martin's file, and hand in the **setting** from `/etc/pam.d/common-password` instead

Ellen does not want to know the passwords, and not their hashes either. She wants to know whether they are stored in a good way. One single line in a settings file says that. Take away the dangerous file first, because this folder is copied every evening.

- `grep pam_unix.so /etc/pam.d/common-password > ~/evidence/passwords.txt`, then hand in `passwords.txt` for `8.3.2`.

### 4. Request 10.6.1: prove that the clock of this server is synchronised

An assessor compares the log of the door, the log of the server and the log of the bank. This only works if all three have the same time. So there is a requirement for the clocks alone. One command shows whether the server gets its time from the network.

- `timedatectl > ~/evidence/time.txt`, then hand it in for `10.6.1`.

## Look before she does

### 5. Request 8.3.4: look at `/etc/security/faillock.conf` before the assessor does. Repair it, and hand it in

Now do not hand in blindly. Read the setting, and compare it with the request: at most 10 attempts, at least 30 minutes. One look before is better than a finding afterwards. The file counts in seconds, and it belongs to root.

- `sudo sed -i -e 's/^deny = .*/deny = 10/' -e 's/^unlock_time = .*/unlock_time = 1800/' /etc/security/faillock.conf`, then `cat /etc/security/faillock.conf > ~/evidence/lockout.txt`, and hand it in for `8.3.4`.

### 6. Request 8.4.2: show that remote control needs a key **and** a code

Everybody who reaches this server over the network must show two things: something he has, and something he knows or gets on his telephone. The setting looks harmless, but one single character decides whether it means "both" or "one of them".

- Hand in `ssh.txt` for `8.4.2`.
- In real life you would show `sudo sshd -T` as well: these are the settings that really count.

### 7. Request 10.5.1: the logs are in `/var/log/pay`, one file for each month. Which month is **missing**?

Twelve months of logs: do we have them? You could hand in the list and wait. Count first. The names have the month in them, so a hole is easy to see if you go through them one by one, from November 2025 to November 2026.

- `ls /var/log/pay` shows one file for each month.
- After February comes April.

**Answer:** `2026-03`

### 8. Look for it below `/var/backups`, bring it back to `/var/log/pay`, and hand in a list with names, sizes and dates

In March, somebody moved a file to make room and never brought it back. You are lucky: a copy lies in the backups. Put it back where it belongs, and make the list. If it had been lost, the honest answer would have been: lost, since then we have an alarm for it.

- Then `ls -l /var/log/pay > ~/evidence/logs.txt`, and hand it in for `10.5.1`.

## Ask the database

### 9. Request 3.5.1: hand in five rows of the table `payments` from the database `pay`

Last week you cleaned up the files. Now show how the database stores a card. Ellen wants whole rows, because a list without a column makes an assessor curious. `psql` runs one statement and ends, so its answer can go straight into a file.

- Look at it with `cat`, and hand it in for `3.5.1`.

### 10. Before request 8.2.6: how many **active** accounts have had no sign-in since 20 August 2026?

An account that nobody uses is a door that nobody watches. 90 days before today is 20 August. Count first, so that you know what to expect. And do not count those that are switched off already: they are a door that is closed.

- Two conditions: `active`, and `last_login` before `'2026-08-20'`.
- `psql pay -c "SELECT * FROM accounts WHERE active AND last_login < '2026-08-20'"`

**Answer:** `2`

### 11. Switch these accounts off, and hand in the list of all active accounts with their last sign-in

Sarah has done nothing wrong, she is on a long leave. The rule counts for her all the same: when she is back, Paige switches her account on again in a minute. The test account with admin rights is another story. Change both, and then make the list.

- `psql pay -c "SELECT username, last_login FROM accounts WHERE active ORDER BY last_login" > ~/evidence/idle.txt`, then hand it in for `8.2.6`.

### 12. Request 8.2.5: compare the active accounts with `~/people/staff.txt`. One person has left. Switch the account off, and hand in the list with the real names

The list of the database knows accounts, the list of Lily knows people. Put them side by side. Somebody has an active account and is not on Lily's list, and he signed in in September for the last time. The 90 days do not catch him: he left only seven weeks ago.

- `psql pay -c "SELECT username, person FROM accounts WHERE active" > ~/evidence/people.txt`, then hand it in for `8.2.5`.

## Seal it

### 13. All nine are accepted. Write the check sums of all files in `~/evidence` into `~/evidence.sha256`, so that everybody can see if one of them changes

Nine files, nine times "accepted". Months later, somebody may say: "this file looked different then". With a check sum you can answer. Change one letter in a file, and its sum is another one. Put the list outside of the folder, or it would try to contain itself.

- If a request is still open in the Evidence Room, finish it first.
- Then run the command, and test it with `sha256sum -c ~/evidence.sha256`.
