# What happened last night?
## count > The server log
Begin with a number, not with reading 590 lines. Everybody mistypes a password now and then. Two or three failures a day are normal. The count tells you whether this day was normal.
? `grep` finds lines, and one option makes it count them.
? The text is `password authentication failed`. The path of the file stands in the task.
? `grep -c 'password authentication failed' /var/log/postgresql/postgresql-16-main.log` shows **49**.
! grep -c 'password authentication failed' /var/log/postgresql/postgresql-16-main.log
~ cmd /journalctl/: The database writes its own file. Use the path from the task.
~ ans 98: Each failure has two lines, FATAL and DETAIL. Count only the lines with `password authentication failed`.
## addr > Following a session
The line with the failure has no address. It stands one line before, where the connection was received. `grep -B1` prints that line too. Then count the addresses. One of them is a colleague in our own network, the others are not.
? You need the line before each failure, and from it only the address.
? `grep -B1 'authentication failed' FILE | grep -o 'host=[0-9.]*' | sort | uniq -c`
? The pipeline shows 42 tries from **198.51.100.201**.
! grep -B1 'authentication failed' /var/log/postgresql/postgresql-16-main.log | grep -o 'host=[0-9.]*' | sort | uniq -c
~ ans 10.20.4.52: That is a computer in our own network, with two typing mistakes at nine in the morning.
~ ans 203.0.113.77: That one tried five times and gave up. Somebody else was more patient.
~ ans 10.20.4.20: That is our own web server. It connects often, and it works.
## acc > Following a session
Many failures and then a success from the same address: the password was guessed. The line `connection authorized` follows two lines after `connection received`, so `grep -A2` brings it. From here on, the account counts as stolen.
? Look for the lines with this address, and always for the two lines after it.
? Among them, one line contains `connection authorized`. It names the user.
? `grep -A2 'host=198.51.100.201' FILE | grep authorized` shows user=**shopapp**.
! grep -A2 'host=198.51.100.201' /var/log/postgresql/postgresql-16-main.log | grep authorized
~ ans postgres: They tried it, but `postgres` has no password, so nobody can log in with one. Look for `connection authorized`.
~ ans admin: There is no such role here. Which login **worked**? Look for `authorized`.
## took > Following a session
Every line of one session has the same number in square brackets. Search for that number, and you see everything that this visitor caused. The big copy is there only because it was slow. The server logs what takes longer than a second.
? Note the number in the brackets of the line `authorized` at 02:12.
? `grep '\[30095\]' FILE` shows the whole session.
? One line says `COPY customers TO STDOUT`. They took the table **customers**.
! grep '\[30095\]' /var/log/postgresql/postgresql-16-main.log
~ ans staff: They tried, but the line says `permission denied`. What did work?
~ ans pg_authid: That is where the passwords are. The server refused. What did work?
## tried > Following a session
The same session shows what failed. The attacker looked for salaries and passwords, and then wanted to destroy something. The rights that you learned about in the lab on roles have stopped all three. Imagine this account as a superuser.
? Look at the errors in the same session. Each `ERROR` is followed by its `STATEMENT`.
? The statement to remove a table begins with `DROP TABLE`.
? They sent `DROP TABLE shipments`, and the server said: must be owner of table **shipments**.
! grep 'DROP TABLE' /var/log/postgresql/postgresql-16-main.log
~ ans customers: That one was copied. Look for the statement with `DROP`.
# First aid
## save > First aid
Logs are rotated and overwritten, and whoever gets enough rights can change them. Make a copy now. The checksum is like a fingerprint of the file. If somebody asks in a year, you can show that not a single letter has changed.
? Two commands of the shell: one copies, one calculates the checksum.
? `sha256sum FILE` prints the checksum. Send it into a file with `>`.
? `cp /var/log/postgresql/postgresql-16-main.log ~/evidence.log`, then `sha256sum ~/evidence.log > ~/evidence.sha256`
! cp /var/log/postgresql/postgresql-16-main.log ~/evidence.log
! sha256sum ~/evidence.log > ~/evidence.sha256
~ if exists(/home/learner/evidence.log): The copy is there. Now the checksum: `sha256sum ~/evidence.log > ~/evidence.sha256`.
~ cmd /md5sum/: MD5 can be tricked: two different files can have the same sum. Use `sha256sum`.
## kick > First aid
The log shows a second connection at 02:21, and no line about its end. So somebody is still in there, right now. As superuser you can see the session with its address, and end it.
? You need the superuser, because the session belongs to another role. `sudo -u postgres psql harbour`
? `pg_stat_activity` has a column `client_addr`. `pg_terminate_backend(pid)` ends a session.
? `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE client_addr = '198.51.100.201';`
! sudo -u postgres psql harbour
! SELECT pid, usename, client_addr, backend_start, state FROM pg_stat_activity WHERE client_addr IS NOT NULL;
! SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE client_addr = '198.51.100.201';
~ if failedLike(/permission denied to terminate/): Your own role may not do that. Leave psql and come back with `sudo -u postgres psql harbour`.
~ cmd /pg_cancel_backend/i: That only stops a running statement. The session would stay. Use `pg_terminate_backend`.
## lock > First aid
The visitor knows the password, and will be back in a minute. Close the account. The shop stops working for a while, and somebody will complain. Tell them why. Then give the shop a new, long password and open the account again.
? Roles have an attribute for logging in, and it has an opposite with NO.
? `ALTER ROLE shopapp ...`
? `ALTER ROLE shopapp NOLOGIN;`
! ALTER ROLE shopapp NOLOGIN;
~ cmd /drop role/i: Then all its rights are lost, and you must set up everything again. `NOLOGIN` is enough.
~ cmd /password/i: A new password is right in the end. But first close the account, as the task says: `NOLOGIN`.
# Know more next time
## more > What the server writes down
You were lucky that the copy took more than a second. `log_statement` decides which statements are always written down. `mod` means all that change data or structure. `ALTER SYSTEM` stores the setting, and the reload makes it valid.
? You need `ALTER SYSTEM`, and then the server must read its settings again.
? `ALTER SYSTEM SET log_statement = 'mod';`
? `ALTER SYSTEM SET log_statement = 'mod';` and then `SELECT pg_reload_conf();`
! ALTER SYSTEM SET log_statement = 'mod';
! SELECT pg_reload_conf();
~ if ranLike(/alter\s+system\s+set\s+log_statement/i): It is stored, but not valid yet. `SELECT pg_reload_conf();` and then check with `SHOW log_statement;`.
~ cmd /^set log_statement/i: That is only for your own session. Use `ALTER SYSTEM SET`, for the whole server.
## slow > What the server writes down
Slow statements are interesting twice: for speed, and for security. Whoever copies a whole table needs time. The limit was one second. A smaller table would have gone out without a trace.
? The setting is `log_min_duration_statement`, and it takes a time.
? The same two steps as before, with the value `'200ms'`.
? `ALTER SYSTEM SET log_min_duration_statement = '200ms';` and then `SELECT pg_reload_conf();`
! ALTER SYSTEM SET log_min_duration_statement = '200ms';
! SELECT pg_reload_conf();
~ if ranLike(/alter\s+system\s+set\s+log_min_duration/i): Stored. Did you reload? And is the value 200 milliseconds? `SHOW log_min_duration_statement;`
## see > What the server writes down
A setting that you did not test is a guess. Cause one line yourself, and find it. Look at what stands in it: time, process, role, database and the statement. Is the address missing? That is a setting too: `%h` in `log_line_prefix`.
? Change the price in psql, then leave psql and look at the end of the log.
? `UPDATE shipments SET price = 1900 WHERE ref = 'HB-26-0150';`, then `grep` for `UPDATE` in the log.
? After the update: `\q`, then `grep 'statement: UPDATE' /var/log/postgresql/postgresql-16-main.log`
! UPDATE shipments SET price = 1900 WHERE ref = 'HB-26-0150';
! \q
! grep 'statement: UPDATE' /var/log/postgresql/postgresql-16-main.log
~ if sql(SELECT price = 1900 FROM shipments WHERE ref = 'HB-26-0150'): The price is changed. Now find your line in the log, with `grep` or `tail`.
## hist > A history inside the database
One statement, two effects: the price changes, and a line about it is written. If one of the two fails, neither happens. `who` and `changed_at` come from the defaults of the table, so a program cannot forget them.
? Look at the example in the lesson. The first step is an `UPDATE` with `RETURNING`, the second one is an `INSERT`.
? `WITH c AS (UPDATE ... RETURNING ref, price) INSERT INTO price_log (ref, new_price) SELECT ref, price FROM c;`
? `WITH c AS (UPDATE shipments SET price = 350 WHERE ref = 'HB-26-0149' RETURNING ref, price) INSERT INTO price_log (ref, new_price) SELECT ref, price FROM c;`
! psql harbour
! WITH c AS (UPDATE shipments SET price = 350 WHERE ref = 'HB-26-0149' RETURNING ref, price)
! INSERT INTO price_log (ref, new_price) SELECT ref, price FROM c;
~ if sql(SELECT price = 350 FROM shipments WHERE ref = 'HB-26-0149') && sql(SELECT count(*) = 0 FROM price_log): The price is changed, but nothing is in the history. Do both in one statement, with `WITH`.
~ if failedLike(/does not have a RETURNING clause/): The second part needs the changed rows. Add `RETURNING ref, price` to the `UPDATE`.
