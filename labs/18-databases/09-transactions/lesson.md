# Transactions and locks

A database serves hundreds of people at once. They read and change the same rows, sometimes in the same millisecond, and computers crash in the worst moment. **Transactions** are the reason why the numbers are right in the end. If a program does not use them properly, somebody can order for free.

## What you'll learn
- How to tie several changes together
- What other sessions see of your work
- What a lock is, and how to find who holds it
- How a deadlock happens, and how to avoid it
- How to end a session that blocks everybody

## All or nothing
A transfer is two changes: less here, more there. If the power fails between them, money is lost. So put both into one **transaction**:

```sql
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE name = 'operations';
UPDATE accounts SET balance = balance + 500 WHERE name = 'fuel';
COMMIT;
```
The server promises four things. Together they are called **ACID**:

| Letter | Word | Promise |
|---|---|---|
| A | atomic | all changes happen, or none |
| C | consistent | all rules hold at the end |
| I | isolated | nobody sees half of it |
| D | durable | after `COMMIT` it survives a power cut |

Without `BEGIN`, every statement is a transaction of its own. That is called **autocommit**.

**After an error** in a transaction, the server refuses everything else: *current transaction is aborted, commands ignored until end of transaction block*. The prompt shows an exclamation mark: `harbour=!>`. Even if you type `COMMIT` now, the answer is `ROLLBACK`. Half a transaction does not exist.

A **savepoint** lets you take back only a part:
```sql
SAVEPOINT before_party;
...
ROLLBACK TO before_party;
```

## What the others see
As long as you do not commit, all others see the **old** state. Reading never waits, because the server keeps the old version of the row until nobody needs it any more. This is called **MVCC**, multi-version concurrency control.

How much a transaction notices of the commits of others is its **isolation level**:

| Level | You see |
|---|---|
| `READ COMMITTED` (default) | everything that was committed before the present **statement** |
| `REPEATABLE READ` | the state from the start of your **transaction**, all the time |
| `SERIALIZABLE` | the same, and the result is as if all transactions had run one after the other |

`BEGIN ISOLATION LEVEL REPEATABLE READ;` is right for a report with several queries that must fit together, and for a backup. The price: if you want to change a row that somebody else has changed in the meantime, you get an error and must start again.

## Locks
Two sessions cannot change the same row at the same time. The first one **locks** it, the second one **waits** until the first commits or rolls back. The window of the second one just stands there. No message.

`pg_stat_activity` is a view with one row for each session:

```sql
SELECT pid, usename, state, wait_event_type, xact_start, query
FROM pg_stat_activity
WHERE datname = 'harbour';
```
| Column | Look for |
|---|---|
| `state` | `active` works, `idle` rests, **`idle in transaction`** has forgotten to finish |
| `wait_event_type` | `Lock` means: waits for somebody else |
| `xact_start` | when the open transaction began |

`pg_blocking_pids(1234)` tells you who blocks the session 1234.

| Command | Does |
|---|---|
| `SELECT ... FOR UPDATE` | reads a row and locks it, for "read, think, then change" |
| `SET lock_timeout = '2s';` | do not wait longer than that |
| `SELECT pg_cancel_backend(1234);` | stops the running statement of that session |
| `SELECT pg_terminate_backend(1234);` | ends the whole session. Its open transaction is taken back |

To end sessions of others you must be a superuser or a member of `pg_signal_backend`. In real life, first ask who it is.

An open transaction that nobody ends is a danger for the whole system. One forgotten window can stop a shop. An attacker who can open many of them has a simple **denial of service**. Servers therefore set `idle_in_transaction_session_timeout`.

## Deadlocks
Window 1 has `fuel` and wants `repairs`. Window 2 has `repairs` and wants `fuel`. Each waits for the other, for ever. That is a **deadlock**.

The server notices the circle after about one second, and ends one of the two:
```
ERROR:  deadlock detected
DETAIL:  Process 21868 waits for ShareLock on transaction 748; blocked by process 21871.
```
The other one goes on as if nothing had happened. To avoid it: change rows **always in the same order**, for example sorted by the key, and keep transactions short.

## Race conditions
Reading a value, thinking, and writing it back is dangerous when two do it together:

| Time | Session 1 | Session 2 |
|---|---|---|
| 1 | reads: 1 ticket left | |
| 2 | | reads: 1 ticket left |
| 3 | sells it, writes 0 | |
| 4 | | sells it, writes 0 |

Both have the last ticket. This is a **race condition** (CWE-362). Vouchers used twice and accounts below zero are the classic results. Two cures:
- One statement with a condition: `UPDATE stock SET n = n - 1 WHERE id = 7 AND n > 0;` and then look if it says `UPDATE 1`.
- `SELECT ... FOR UPDATE` in a transaction. The second session waits already when it reads.

A rule such as `CHECK (balance >= 0)` in the table is the last net below.

## Walkthrough
1. `BEGIN;`, two updates, `COMMIT;`
2. `BEGIN;`, an update that breaks the rule, `COMMIT;`
3. `BEGIN;`, set `fuel` to 0, and leave it.
4. Open **Terminal 2**, `psql harbour`, and read the balance.
5. Send the update there. The window waits.
6. Query `pg_stat_activity` in the first window.
7. `ROLLBACK;` in the first window.
8. `SAVEPOINT`, and `ROLLBACK TO`.
9. `BEGIN ISOLATION LEVEL REPEATABLE READ;`
10. Compare the two totals.
11. Four updates, crosswise.
12. `SELECT ... FOR UPDATE;`
13. `SET lock_timeout = '2s';`
14. Look for `idle in transaction`, then `pg_terminate_backend`.

This simulation shows the locks on rows and tables that you meet every day. The real server knows a few more kinds.

## Further reading
- [Transactions, a tutorial](https://www.postgresql.org/docs/16/tutorial-transactions.html)
- [Isolation levels](https://www.postgresql.org/docs/16/transaction-iso.html)
- [Locks and deadlocks](https://www.postgresql.org/docs/16/explicit-locking.html)
- [CWE-362: race condition](https://cwe.mitre.org/data/definitions/362.html)
