# Roles and least privilege

Most data does not leave a company through a clever hack. It leaves through an account that could see too much. The rule against it is old and short: everybody gets **what the job needs, and nothing more**. It is called **least privilege**, and a database can enforce it down to the single column and row.

## What you'll learn
- How to see who may do what
- Roles for people, groups and programs
- Rights on tables, columns and rows
- How the server decides who may connect at all

## Roles
PostgreSQL knows only **roles**. A role that may log in is what others call a user. A role without login is a group.

| Command | Does |
|---|---|
| `CREATE ROLE sales_read NOLOGIN;` | makes a group |
| `CREATE ROLE ana LOGIN PASSWORD '...';` | makes a user. `CREATE USER` is the same |
| `GRANT sales_read TO ana;` | makes ana a member |
| `ALTER ROLE ana NOSUPERUSER;` | changes an attribute |
| `DROP ROLE ana;` | removes it, once it owns nothing and has no rights |
| `\du` | lists roles and attributes |

| Attribute | Power |
|---|---|
| `SUPERUSER` | everything, with no check at all. Also files and programs on the server |
| `CREATEROLE` | makes and changes roles |
| `CREATEDB` | makes databases |
| `REPLICATION` | can copy the whole server |
| `BYPASSRLS` | sees all rows, whatever the policies say |

An application never needs one of these. **If a shop runs as superuser, a hole in the shop is a hole in the whole server.**

On this server, the superuser is `postgres`. There is a Linux account with the same name, and `sudo -u postgres psql harbour` uses it. Keep such a session short.

A password in `CREATE ROLE` can end up in the log and in the history of psql. For real accounts, use `\password ana`. It asks for the password without showing it, and sends only a scrambled form.

## Rights on objects
```sql
GRANT SELECT, INSERT ON shipments TO shopapp;
GRANT SELECT (first_name, team) ON staff TO sales_read;
REVOKE ALL ON staff FROM PUBLIC;
```
| Right | Allows | Letter in `\dp` |
|---|---|---|
| `SELECT` | reading | `r` |
| `INSERT` | adding | `a` |
| `UPDATE` | changing | `w` |
| `DELETE` | removing | `d` |
| `TRUNCATE` | emptying at once | `D` |
| `USAGE` on a schema | using what is inside | `U` |
| `CONNECT` on a database | connecting | `c` |

`\dp` shows the rights of all tables in a short form: `sales_read=r/learner` means that `sales_read` may read, and that `learner` gave the right. When there is **nothing in front of the equals sign**, as in `=arwdDxt/learner`, it means **PUBLIC**: every role that exists now or later. Look for that first in every audit.

The owner of a table may do everything with it. New tables belong to the one who made them, and nobody else has rights on them. `ALTER DEFAULT PRIVILEGES` can change that for the future.

**Columns.** A right can be limited to some columns. Then `SELECT *` fails, because the star includes the forbidden ones. A view with the allowed columns does the same job and is easier to use.

## Testing
A right that you did not test is a guess. As superuser you can become any role:
```sql
SET ROLE ana;
SELECT * FROM staff;
RESET ROLE;
```
The prompt changes from `#` to `>`. Test both: what must work, and what must **not** work.

## Rights on rows
Sometimes everybody may read the table, but not all of its rows. **Row level security** adds an invisible condition to every query:
```sql
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY hamburg_only ON shipments
  FOR SELECT TO depot_hamburg
  USING (origin = 'DEHAM');
```
- After `ENABLE`, a role sees **nothing**, until a policy allows something. That is a safe start, but it can stop other programs. Think of a policy for each role that needs the table.
- The owner and superusers are not affected.
- `\d shipments` lists the policies.

Many online services keep the data of all their customers in the same tables and separate them like this.

## Who may connect
Before any right counts, the server asks: may this person connect, from there, and how do they prove who they are? The answer stands in the file `/etc/postgresql/16/main/pg_hba.conf`. The server goes through it from the top, and **the first line that fits decides**.

```
# TYPE  DATABASE  USER      ADDRESS         METHOD
local   all       postgres                  peer
host    all       all       127.0.0.1/32    scram-sha-256
host    harbour   shopapp   10.20.4.20/32   scram-sha-256
```
| Type | Means |
|---|---|
| `local` | through the socket on the same computer |
| `host` | over the network, also from the same computer to `localhost` |

| Method | Checks |
|---|---|
| `peer` | the Linux account has the same name. Only for `local` |
| `scram-sha-256` | a password, sent safely |
| `md5` | a password, old method. Change it to scram |
| `trust` | **nothing.** Anybody can claim to be anybody, also `postgres` |
| `reject` | always refuses |

After a change: `sudo systemctl reload postgresql`. The view `pg_hba_file_rules` shows what the server understood.

The second lock is `listen_addresses` in `postgresql.conf`. With `localhost`, nobody from outside reaches the server at all. A database that answers the whole internet is found by scanners within hours.

## Walkthrough
1. `sudo -u postgres psql harbour`
2. `\du`, and read the attributes.
3. `ALTER ROLE shopapp NOSUPERUSER;`
4. `\dp`, and look for an entry with nothing before the `=`.
5. `REVOKE ALL ON staff FROM PUBLIC;`
6. `CREATE ROLE sales_read NOLOGIN;` and a `GRANT`.
7. `CREATE ROLE yusuf LOGIN PASSWORD 'shellschool' IN ROLE sales_read;`
8. `SET ROLE yusuf;`, try, `RESET ROLE;`
9. `GRANT SELECT (first_name, last_name, team, job) ON staff TO sales_read;`
10. Two `GRANT` for `shopapp`.
11. `ENABLE ROW LEVEL SECURITY`, then `CREATE POLICY`.
12. `\q`, change the file with `sudo nano`, then reload.
13. `psql -h localhost -U yusuf harbour`

## Further reading
- [Privileges](https://www.postgresql.org/docs/16/ddl-priv.html)
- [Row security policies](https://www.postgresql.org/docs/16/ddl-rowsecurity.html)
- [The pg_hba.conf file](https://www.postgresql.org/docs/16/auth-pg-hba-conf.html)
- [OWASP: Database security](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html)
