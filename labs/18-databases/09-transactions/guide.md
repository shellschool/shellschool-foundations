# All or nothing
## move > All or nothing
Between `BEGIN` and `COMMIT`, the two updates belong together. If the server lost power after the first one, it would take it back at the next start. The total of all accounts is never wrong, not even for a moment.
? Open the transaction, take away here, add there, and keep it.
? `UPDATE accounts SET balance = balance - 500 WHERE name = 'operations';` and the other one with a plus.
? `BEGIN;`, then `UPDATE accounts SET balance = balance - 500 WHERE name = 'operations';`, then `UPDATE accounts SET balance = balance + 500 WHERE name = 'fuel';`, then `COMMIT;`
! psql harbour
! BEGIN;
! UPDATE accounts SET balance = balance - 500 WHERE name = 'operations';
! UPDATE accounts SET balance = balance + 500 WHERE name = 'fuel';
! COMMIT;
~ if ranLike(/^\s*update accounts[^]*fuel/i): Both updates ran. Is the transaction finished? Without `COMMIT;` nobody else sees it.
~ if sql(SELECT sum(balance) <> 13300 FROM accounts): The total is not 13300 any more, so one side is missing. You can set the balances by hand: 9500 and 3000.
## abort > All or nothing
The table has a rule: no balance below zero. The update breaks it, and from then on the transaction is lost. The server accepts nothing more, and turns even your `COMMIT` into its opposite. Half a transaction does not exist.
? Three statements: begin, the update that fails, commit. Read the last answer.
? The prompt with `!` tells you that the transaction has failed.
? After the error, `COMMIT;` answers **ROLLBACK**.
! BEGIN;
! UPDATE accounts SET balance = balance - 900 WHERE name = 'repairs';
! COMMIT;
~ ans COMMIT: That would be the answer without an error. Did the update fail before? Look at what the server really prints.
~ ans ERROR: The error came from the update. What is the answer to `COMMIT;` after it?
# Two windows
## open > What the others see
Now play two people. The first one changes something and does not finish: a phone rings, or a program hangs. The star in the prompt shows the open transaction. The row `fuel` is locked from now on.
? `BEGIN;` and one update. Then stop.
? `UPDATE accounts SET balance = 0 WHERE name = 'fuel';`
? `BEGIN;` then `UPDATE accounts SET balance = 0 WHERE name = 'fuel';` and leave the window like that.
! BEGIN;
! UPDATE accounts SET balance = 0 WHERE name = 'fuel';
~ if sql(SELECT balance = 0 FROM accounts WHERE name = 'fuel'): It is saved already, because there was no `BEGIN`. Set `fuel` back to 3000, then begin a transaction and do it again.
## see > What the others see
The second window is another session, like another person at another desk. The server keeps the old version of the row for everybody else until you commit. Reading does not wait, and it never shows unfinished work.
? Open Terminal 2 from the desktop and connect with psql as before.
? `SELECT * FROM accounts;` in Terminal 2.
? Terminal 2 still shows **3000.00** for `fuel`, although the first window has set it to 0.
~ ans 0: That is what the first window sees. Look in Terminal 2.
~ ans 2500: That was the balance at the very beginning. You moved 500 to it in the first task.
## wait > Locks
Two sessions cannot change the same row at the same time. The second one waits, without a message, and the prompt does not come back. This is what users mean when they say that the program hangs.
? In Terminal 2, run an update of the same row.
? `UPDATE accounts SET balance = balance + 100 WHERE name = 'fuel';`
? Type `UPDATE accounts SET balance = balance + 100 WHERE name = 'fuel';` in **Terminal 2**. The prompt does not come back. That is right.
! [term2] psql harbour
! [term2] UPDATE accounts SET balance = balance + 100 WHERE name = 'fuel';
~ if sql(SELECT count(*) = 0 FROM pg_stat_activity WHERE state = 'idle in transaction' AND query ILIKE '%accounts%'): Nobody holds the row. The first window must have an open transaction with an update of `fuel`.
## who > Locks
`pg_stat_activity` shows every session, what it does and what it waits for. This is the first place to look when everything hangs. You can ask from the first window, although its transaction is open.
? The view has a column `wait_event_type`. Take only the sessions of this database.
? `SELECT pid, usename, state, wait_event_type, query FROM pg_stat_activity WHERE datname = 'harbour';`
? The session with the update of `fuel` waits for a **Lock**.
! SELECT pid, usename, state, wait_event_type, query FROM pg_stat_activity WHERE datname = 'harbour';
~ ans Client: `Client` means that the server waits for the next command of somebody. Look at the row with your stuck update.
~ ans transactionid: That is the column `wait_event`. The question is about `wait_event_type`.
## free > Locks
The end of the first transaction frees the row. In the same moment, the waiting update goes on, with the balance as it is **now**. After your `ROLLBACK` that is 3000, so the result is 3100.
? The first window must end its transaction. The change to 0 was wrong anyway.
? `ROLLBACK;` in the first window, and look at Terminal 2.
? Type `ROLLBACK;` in the first window. Terminal 2 answers `UPDATE 1`.
! ROLLBACK;
~ if sql(SELECT balance = 100 FROM accounts WHERE name = 'fuel'): You committed the 0, and then 100 were added. Set the balance to 3100 to go on.
~ if sql(SELECT balance = 3000 FROM accounts WHERE name = 'fuel'): The update of Terminal 2 is missing. Run it again: `balance + 100`.
# Finer control
## save > All or nothing
A savepoint is a mark inside a transaction. You can go back to it and keep what came before. Programs use it to try something that may fail, without losing the rest.
? The order is: begin, insert, savepoint, insert, back to the savepoint, commit.
? `SAVEPOINT a;` sets the mark, and `ROLLBACK TO a;` goes back to it.
? `BEGIN;` `INSERT INTO accounts VALUES ('travel', 300);` `SAVEPOINT a;` `INSERT INTO accounts VALUES ('party', 5000);` `ROLLBACK TO a;` `COMMIT;`
! BEGIN;
! INSERT INTO accounts VALUES ('travel', 300);
! SAVEPOINT a;
! INSERT INTO accounts VALUES ('party', 5000);
! ROLLBACK TO a;
! COMMIT;
~ if failedLike(/SAVEPOINT can only be used in transaction blocks/): There is no open transaction. Start with `BEGIN;`.
~ if sql(SELECT count(*) = 1 FROM accounts WHERE name = 'party'): The party is booked. Delete it, delete `travel` as well, and try again with `ROLLBACK TO` before the `COMMIT`.
~ if ranLike(/rollback\s+to/i): You went back to the mark. Now `COMMIT;` keeps the account `travel`.
## iso > What the others see
In a report, page 1 and page 5 must show the same state. `REPEATABLE READ` freezes the picture at the start of the transaction, for you alone. The others go on working, and you do not disturb them.
? The first window starts with `BEGIN ISOLATION LEVEL REPEATABLE READ;` and reads. Then it is the turn of Terminal 2.
? The total is `SELECT sum(balance) FROM accounts;`. Run it before and after the change in Terminal 2.
? First window: `BEGIN ISOLATION LEVEL REPEATABLE READ;` and `SELECT sum(balance) FROM accounts;`. Terminal 2: `UPDATE accounts SET balance = balance + 1000 WHERE name = 'operations';`. First window: the same `SELECT`, then `COMMIT;`.
! BEGIN ISOLATION LEVEL REPEATABLE READ;
! SELECT sum(balance) FROM accounts;
! [term2] UPDATE accounts SET balance = balance + 1000 WHERE name = 'operations';
! SELECT sum(balance) FROM accounts;
! COMMIT;
~ if ranLike(/repeatable\s+read/i): The first window is ready. Now add the 1000 in Terminal 2, and then ask for the total again in the first one.
## sum > What the others see
The first window has its own frozen picture. It is not wrong, it is a little old, and it fits together. After `COMMIT` you see the new state. With the normal level, the second total would have been 1000 higher in the middle of your report.
? Scroll up in the first window. Compare the two totals before the `COMMIT`.
? Both are the same: 9500 and 3100 and 800 and 300.
? The second total is **13700** again, although Terminal 2 has added 1000.
~ ans 14700: That is the total after the `COMMIT`, or with the normal level. What did the first window show inside the transaction?
# Trouble
## dead > Deadlocks
Each one holds what the other one needs. Nobody can go on, and waiting does not help. The server finds the circle after a moment and ends one of the two with an error. The other one gets its row and never knows how close it was.
? First, each window begins a transaction and changes **its own** row. Then each one tries the row of the other.
? First window: `fuel`, Terminal 2: `repairs`. Then first window: `repairs`. It waits. Then Terminal 2: `fuel`.
? First window: `BEGIN;` and an update of `fuel`. Terminal 2: `BEGIN;` and an update of `repairs`. First window: an update of `repairs`. Terminal 2: an update of `fuel`.
! BEGIN;
! UPDATE accounts SET balance = balance + 1 WHERE name = 'fuel';
! [term2] BEGIN;
! [term2] UPDATE accounts SET balance = balance + 1 WHERE name = 'repairs';
! UPDATE accounts SET balance = balance + 2 WHERE name = 'repairs';
! [term2] UPDATE accounts SET balance = balance + 2 WHERE name = 'fuel';
~ if sql(SELECT count(*) = 1 FROM pg_stat_activity WHERE wait_event_type = 'Lock'): One window waits, so half of the circle is there. Now the other window must ask for the row that the first one holds.
~ if sql(SELECT count(*) < 3 FROM pg_stat_activity WHERE state LIKE 'idle in transaction%'): Both windows need an open transaction. Each one starts with `BEGIN;`.
## forup > Race conditions
"Read, think, write" is dangerous when two do it at once. `FOR UPDATE` locks the row already when you read it. The next one who wants to change it, or to read it for a change, has to wait for you.
? End the open transactions in both windows first, with `COMMIT;` or `ROLLBACK;`.
? A normal `SELECT` in a transaction, with two more words at the end.
? `BEGIN;` then `SELECT balance FROM accounts WHERE name = 'repairs' FOR UPDATE;`
! COMMIT;
! [term2] ROLLBACK;
! BEGIN;
! SELECT balance FROM accounts WHERE name = 'repairs' FOR UPDATE;
~ if failedLike(/current transaction is aborted/): This window still has the failed transaction. Type `ROLLBACK;` first.
~ cmd /^select .* from accounts where name = 'repairs'\s*;/i: That reads, but it does not lock. Add `FOR UPDATE` before the semicolon.
## time > Locks
Waiting for ever is a bad plan for a program. With a timeout, it gets an error after two seconds, and can tell the user to try again. The first window still holds the row, so this must fail now.
? In Terminal 2, change the setting `lock_timeout`, then send an update.
? `SET lock_timeout = '2s';`
? In Terminal 2: `SET lock_timeout = '2s';` then `UPDATE accounts SET balance = 0 WHERE name = 'repairs';` The answer is: canceling statement due to lock timeout.
! [term2] SET lock_timeout = '2s';
! [term2] UPDATE accounts SET balance = 0 WHERE name = 'repairs';
~ if ranLike(/set\s+lock_timeout/i): The timeout is set. If the update worked at once, nobody holds the row. The first window needs an open transaction with `FOR UPDATE`.
~ cmd /set lock_timeout\s*(=|to)?\s*2\s*;/i: Without a unit, that is 2 milliseconds. Write `'2s'`.
## kill > Locks
A session that is `idle in transaction` for hours blocks others and keeps old rows alive. Look who it is and since when, before you do anything. Ending it takes its open work back, so nothing half done stays behind.
? Look for the state `idle in transaction`, and at the time in `xact_start`.
? `SELECT pid, usename, application_name, xact_start, state FROM pg_stat_activity WHERE state = 'idle in transaction';` shows the program `nightly-report`. Then use its `pid`.
? `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'reports';`
! SELECT pid, usename, application_name, xact_start, state FROM pg_stat_activity WHERE state LIKE 'idle in%';
! SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'reports';
~ cmd /pg_cancel_backend/i: That stops a running statement. This session does not run anything, it only holds its transaction. You need `pg_terminate_backend`.
~ if failedLike(/terminating connection due to administrator command/): You ended your own session, and psql has connected again. Look at the column `usename` before you choose a `pid`.
