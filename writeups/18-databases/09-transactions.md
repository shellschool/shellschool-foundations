# Transactions and locks

Two people change the same data at the same moment. Play both of them in two windows, see what the other one sees, run into a deadlock, and free a table that somebody has blocked for hours.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/09-transactions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## All or nothing

### 1. Move 500 from `operations` to `fuel`: two updates in one transaction, then keep it

Between `BEGIN` and `COMMIT`, the two updates belong together. If the server lost power after the first one, it would take it back at the next start. The total of all accounts is never wrong, not even for a moment.

```
psql harbour
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE name = 'operations';
UPDATE accounts SET balance = balance + 500 WHERE name = 'fuel';
COMMIT;
```

### 2. Try to move 900 from `repairs`, which has only 800, inside a transaction. Then type `COMMIT;`. What does the server answer?

The table has a rule: no balance below zero. The update breaks it, and from then on the transaction is lost. The server accepts nothing more, and turns even your `COMMIT` into its opposite. Half a transaction does not exist.

- Three statements: begin, the update that fails, commit. Read the last answer.
- The prompt with `!` tells you that the transaction has failed.

**Answer:** `ROLLBACK`

## Two windows

### 3. In the first window: begin a transaction and set the balance of `fuel` to 0. Do not end it

Now play two people. The first one changes something and does not finish: a phone rings, or a program hangs. The star in the prompt shows the open transaction. The row `fuel` is locked from now on.

```
BEGIN;
UPDATE accounts SET balance = 0 WHERE name = 'fuel';
```

### 4. Open **Terminal 2** and connect to `harbour` as well. Which balance does `fuel` have there?

The second window is another session, like another person at another desk. The server keeps the old version of the row for everybody else until you commit. Reading does not wait, and it never shows unfinished work.

- Open Terminal 2 from the desktop and connect with psql as before.
- `SELECT * FROM accounts;` in Terminal 2.

**Answer:** `3000`

### 5. In Terminal 2, add 100 to the balance of `fuel`. Watch what happens to the window

Two sessions cannot change the same row at the same time. The second one waits, without a message, and the prompt does not come back. This is what users mean when they say that the program hangs.

```
[term2] psql harbour
[term2] UPDATE accounts SET balance = balance + 100 WHERE name = 'fuel';
```

### 6. In the first window, look at `pg_stat_activity`. What kind of thing does the stuck session wait for? See `wait_event_type`

`pg_stat_activity` shows every session, what it does and what it waits for. This is the first place to look when everything hangs. You can ask from the first window, although its transaction is open.

- The view has a column `wait_event_type`. Take only the sessions of this database.
- `SELECT pid, usename, state, wait_event_type, query FROM pg_stat_activity WHERE datname = 'harbour';`

**Answer:** `Lock`

### 7. Take back the change in the first window, and see Terminal 2 finish its work

The end of the first transaction frees the row. In the same moment, the waiting update goes on, with the balance as it is **now**. After your `ROLLBACK` that is 3000, so the result is 3100.

```
ROLLBACK;
```

## Finer control

### 8. In one transaction: add an account `travel` with 300, set a savepoint, add `party` with 5000, go back to the savepoint, and commit

A savepoint is a mark inside a transaction. You can go back to it and keep what came before. Programs use it to try something that may fail, without losing the rest.

```
BEGIN;
INSERT INTO accounts VALUES ('travel', 300);
SAVEPOINT a;
INSERT INTO accounts VALUES ('party', 5000);
ROLLBACK TO a;
COMMIT;
```

### 9. First window: open a `REPEATABLE READ` transaction and add up all balances. Terminal 2: add 1000 to `operations`. First window: add up again, then commit

In a report, page 1 and page 5 must show the same state. `REPEATABLE READ` freezes the picture at the start of the transaction, for you alone. The others go on working, and you do not disturb them.

```
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT sum(balance) FROM accounts;
[term2] UPDATE accounts SET balance = balance + 1000 WHERE name = 'operations';
SELECT sum(balance) FROM accounts;
COMMIT;
```

### 10. Which total did the first window show the second time, inside that transaction?

The first window has its own frozen picture. It is not wrong, it is a little old, and it fits together. After `COMMIT` you see the new state. With the normal level, the second total would have been 1000 higher in the middle of your report.

- Scroll up in the first window. Compare the two totals before the `COMMIT`.
- Both are the same: 9500 and 3100 and 800 and 300.

**Answer:** `13700`

## Trouble

### 11. Make a deadlock: each window begins a transaction and changes one of `fuel` and `repairs`, then each wants the other one

Each one holds what the other one needs. Nobody can go on, and waiting does not help. The server finds the circle after a moment and ends one of the two with an error. The other one gets its row and never knows how close it was.

```
BEGIN;
UPDATE accounts SET balance = balance + 1 WHERE name = 'fuel';
[term2] BEGIN;
[term2] UPDATE accounts SET balance = balance + 1 WHERE name = 'repairs';
UPDATE accounts SET balance = balance + 2 WHERE name = 'repairs';
[term2] UPDATE accounts SET balance = balance + 2 WHERE name = 'fuel';
```

### 12. End both transactions. Then, in the first window, read the row `repairs` in a new transaction and lock it at the same time

"Read, think, write" is dangerous when two do it at once. `FOR UPDATE` locks the row already when you read it. The next one who wants to change it, or to read it for a change, has to wait for you.

```
COMMIT;
[term2] ROLLBACK;
BEGIN;
SELECT balance FROM accounts WHERE name = 'repairs' FOR UPDATE;
```

### 13. In Terminal 2, set a lock timeout of 2 seconds, then try to change `repairs`

Waiting for ever is a bad plan for a program. With a timeout, it gets an error after two seconds, and can tell the user to try again. The first window still holds the row, so this must fail now.

```
[term2] SET lock_timeout = '2s';
[term2] UPDATE accounts SET balance = 0 WHERE name = 'repairs';
```

### 14. Somebody has kept a transaction open for hours. Find the session and end it

A session that is `idle in transaction` for hours blocks others and keeps old rows alive. Look who it is and since when, before you do anything. Ending it takes its open work back, so nothing half done stays behind.

```
SELECT pid, usename, application_name, xact_start, state FROM pg_stat_activity WHERE state LIKE 'idle in%';
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'reports';
```
