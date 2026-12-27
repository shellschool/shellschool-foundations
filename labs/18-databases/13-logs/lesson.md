# Logs and auditing

Sooner or later somebody asks: who was that? A database can tell you, but only if it was told to write things down **before** it happened. In this lab you read the log of a bad night, and then you make sure that the next log says more.

## What you'll learn
- Where the server log is, and how its lines are built
- How to follow one session through the log
- What to do first when an account was stolen
- Which settings decide what is written
- How to keep a history of changes inside the database

## The server log
On Ubuntu and Debian: `/var/log/postgresql/postgresql-16-main.log`. Members of the Linux group `adm` may read it. `pg_lsclusters` shows the path.

```
2026-11-17 09:12:00.031 UTC [30002] learner@harbour FATAL:  password authentication failed for user "learner"
2026-11-17 09:12:00.031 UTC [30002] learner@harbour DETAIL:  Connection matched file "/etc/postgresql/16/main/pg_hba.conf" line 18: ...
```
| Part | Meaning |
|---|---|
| `2026-11-17 09:12:00.031 UTC` | time. Mind the time zone |
| `[30002]` | number of the server process. **One session, one number** |
| `learner@harbour` | role and database. `[unknown]@[unknown]` before the login |
| `FATAL`, `ERROR`, `LOG` | how bad it is |
| `DETAIL`, `STATEMENT` | belong to the line above |

A detail such as `Role "root" does not exist.` stands only in the log. The person at the other end sees nothing but "authentication failed". That is on purpose. An attacker must not learn which names exist.

## Following a session
The address stands only in the first line of a session, `connection received: host=...`. All later lines have the process number. A login that worked writes three lines: `connection received` (from where), `connection authenticated` (how they proved who they are) and `connection authorized` (role and database). So work in two steps:

```
grep 'connection received: host=203.0.113.77' FILE      # gives the numbers
grep '\[30005\]' FILE                                   # everything from one session
```
Good tools from the Linux modules: `grep -A2` also prints the two lines after a hit, `grep -B1` the line before. `sort | uniq -c | sort -rn` counts equal lines.

What to look for:
- many `password authentication failed` from one address: **guessing**
- a `connection authorized` from an address, at a time, or for an account that does not fit
- `permission denied`: somebody tests how far they can go. A program that works does not cause such errors
- `COPY ... TO STDOUT` or a `SELECT` without limit on a table with people

## First aid
1. **Save the evidence.** Copy the log and calculate a checksum: `sha256sum evidence.log > evidence.sha256`. With it you can show later that nobody changed the copy.
2. **Throw them out.** `pg_terminate_backend(pid)`, with the pid from `pg_stat_activity`.
3. **Close the door.** `ALTER ROLE name NOLOGIN;`. A new password alone does not end sessions that are open.
4. **Find out how far they came.** What did the account have rights to? What is in the log, and what could be missing in it?
5. **Tell the people who must know.** If personal data is gone, laws set short limits. The GDPR allows 72 hours to report to the authority.

Do not repair and delete in a hurry. Write down what you did, with the time.

## What the server writes down
By default, PostgreSQL logs errors, but **not** successful logins and **not** statements that worked. A careful thief is invisible.

| Setting | Values | Writes |
|---|---|---|
| `log_connections`, `log_disconnections` | `on` | who came and when they left |
| `log_statement` | `none`, `ddl`, `mod`, `all` | nothing, changes of structure, also changes of data, everything |
| `log_min_duration_statement` | `200ms` | every statement that is slower. `0` means all, `-1` none |
| `log_line_prefix` | `'%m [%p] %q%u@%d %h '` | what stands in front. `%h` adds the address |

There are two ways to change a setting for good:
- in the file `/etc/postgresql/16/main/postgresql.conf`
- with SQL, as superuser: `ALTER SYSTEM SET log_statement = 'mod';`

Afterwards the server must read its files again: `SELECT pg_reload_conf();`, or `sudo systemctl reload postgresql`. A few settings, such as `listen_addresses`, need a restart.

More is not always better. A log of everything fills the disk, and it holds names, addresses and sometimes passwords. For banks and hospitals there is the extension **pgaudit**, which writes a log for the auditors. Companies send all logs to one central place, where rules watch them day and night.

## A history inside the database
The log is for people who look after the server. Often the company itself wants to know who changed a price. For that, use a table, and write to it in the **same transaction** as the change. This statement does both:

```sql
WITH changed AS (
  UPDATE ships SET capacity = 4000 WHERE name = 'Tern'
  RETURNING name, capacity
)
INSERT INTO ship_log (name, capacity)
SELECT name, capacity FROM changed;
```
The columns `who` and `changed_at` fill themselves with `DEFAULT current_user` and `DEFAULT now()`. Programs may only `INSERT` into such a table, never `UPDATE` or `DELETE`.

In real systems, a **trigger** does this: a small function that the server runs at every change, so that nobody can forget it. Triggers are not part of this simulation.

## Walkthrough
1. `grep -c 'password authentication failed' FILE`
2. `grep -B1 'authentication failed' FILE`, and count the addresses.
3. `grep -A2 'host=198.51.100.201' FILE | grep authorized`
4. Take the process number of that session, and search for it.
5. The same lines show what failed.
6. `cp`, then `sha256sum`
7. `sudo -u postgres psql harbour`, then look into `pg_stat_activity`.
8. `ALTER ROLE shopapp NOLOGIN;`
9. `ALTER SYSTEM SET log_statement = 'mod';` and `SELECT pg_reload_conf();`
10. The same for `log_min_duration_statement`.
11. An `UPDATE`, then `tail` or `grep` on the log.
12. `WITH ... UPDATE ... RETURNING`, then `INSERT INTO price_log`.

## Further reading
- [Error reporting and logging](https://www.postgresql.org/docs/16/runtime-config-logging.html)
- [NIST SP 800-92, a guide to log management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [pgaudit](https://www.pgaudit.org/)
- [MITRE ATT&CK T1110.001: password guessing](https://attack.mitre.org/techniques/T1110/001/)
