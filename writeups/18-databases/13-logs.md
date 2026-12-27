# Logs and auditing

Somebody was in the database last night. Read the server log, find out how they got in and what they took, lock the door, and set up the log so that next time you know more.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/13-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What happened last night?

### 1. How many times did a password fail? Count in `/var/log/postgresql/postgresql-16-main.log`

Begin with a number, not with reading 590 lines. Everybody mistypes a password now and then. Two or three failures a day are normal. The count tells you whether this day was normal.

- `grep` finds lines, and one option makes it count them.
- The text is `password authentication failed`. The path of the file stands in the task.

**Answer:** `49`

### 2. From which address did an outsider try the most passwords?

The line with the failure has no address. It stands one line before, where the connection was received. `grep -B1` prints that line too. Then count the addresses. One of them is a colleague in our own network, the others are not.

- You need the line before each failure, and from it only the address.
- `grep -B1 'authentication failed' FILE | grep -o 'host=[0-9.]*' | sort | uniq -c`

**Answer:** `198.51.100.201`

### 3. One account was opened from that address in the end. Which one?

Many failures and then a success from the same address: the password was guessed. The line `connection authorized` follows two lines after `connection received`, so `grep -A2` brings it. From here on, the account counts as stolen.

- Look for the lines with this address, and always for the two lines after it.
- Among them, one line contains `connection authorized`. It names the user.

**Answer:** `shopapp`

### 4. What did they copy out of the database? Name the table

Every line of one session has the same number in square brackets. Search for that number, and you see everything that this visitor caused. The big copy is there only because it was slow. The server logs what takes longer than a second.

- Note the number in the brackets of the line `authorized` at 02:12.
- `grep '\[30095\]' FILE` shows the whole session.

**Answer:** `customers`

### 5. They tried to delete a table as well, and failed. Which one?

The same session shows what failed. The attacker looked for salaries and passwords, and then wanted to destroy something. The rights that you learned about in the lab on roles have stopped all three. Imagine this account as a superuser.

- Look at the errors in the same session. Each `ERROR` is followed by its `STATEMENT`.
- The statement to remove a table begins with `DROP TABLE`.

**Answer:** `shipments`

## First aid

### 6. Save evidence: copy the log to `~/evidence.log`, and write its SHA-256 checksum into `~/evidence.sha256`

Logs are rotated and overwritten, and whoever gets enough rights can change them. Make a copy now. The checksum is like a fingerprint of the file. If somebody asks in a year, you can show that not a single letter has changed.

```
cp /var/log/postgresql/postgresql-16-main.log ~/evidence.log
sha256sum ~/evidence.log > ~/evidence.sha256
```

### 7. The outsider is still connected. End that session

The log shows a second connection at 02:21, and no line about its end. So somebody is still in there, right now. As superuser you can see the session with its address, and end it.

```
sudo -u postgres psql harbour
SELECT pid, usename, client_addr, backend_start, state FROM pg_stat_activity WHERE client_addr IS NOT NULL;
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE client_addr = '198.51.100.201';
```

### 8. Stop the account from logging in, until the shop has a new password

The visitor knows the password, and will be back in a minute. Close the account. The shop stops working for a while, and somebody will complain. Tell them why. Then give the shop a new, long password and open the account again.

```
ALTER ROLE shopapp NOLOGIN;
```

## Know more next time

### 9. Change the settings of the server: write down every statement that changes data or structure (`log_statement`)

You were lucky that the copy took more than a second. `log_statement` decides which statements are always written down. `mod` means all that change data or structure. `ALTER SYSTEM` stores the setting, and the reload makes it valid.

```
ALTER SYSTEM SET log_statement = 'mod';
SELECT pg_reload_conf();
```

### 10. Statements that take longer than 200 milliseconds shall be in the log as well

Slow statements are interesting twice: for speed, and for security. Whoever copies a whole table needs time. The limit was one second. A smaller table would have gone out without a trace.

```
ALTER SYSTEM SET log_min_duration_statement = '200ms';
SELECT pg_reload_conf();
```

### 11. Test it: change the `price` of the shipment `HB-26-0150` to 1900, and find your statement in the log

A setting that you did not test is a guess. Cause one line yourself, and find it. Look at what stands in it: time, process, role, database and the statement. Is the address missing? That is a setting too: `%h` in `log_line_prefix`.

```
UPDATE shipments SET price = 1900 WHERE ref = 'HB-26-0150';
\q
grep 'statement: UPDATE' /var/log/postgresql/postgresql-16-main.log
```

### 12. Lower the price of `HB-26-0149` to 350, and let the **same** statement write a line into the table `price_log`

One statement, two effects: the price changes, and a line about it is written. If one of the two fails, neither happens. `who` and `changed_at` come from the defaults of the table, so a program cannot forget them.

```
psql harbour
WITH c AS (UPDATE shipments SET price = 350 WHERE ref = 'HB-26-0149' RETURNING ref, price)
INSERT INTO price_log (ref, new_price) SELECT ref, price FROM c;
```
