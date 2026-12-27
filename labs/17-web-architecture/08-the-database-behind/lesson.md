# The database behind the application

## What you'll learn
- How an application connects to its database, and what a pool is
- How to see all queries that one page sends
- Two reasons for slow pages, and how to cure them: N+1 queries and a missing index
- How much an application should be allowed to do in the database

## From a click to a query
The visitor clicks a link. The application turns this into a **query**, usually in SQL, and the answer into a page. For the database, all visitors look the same. It sees only one user: the application.

```
browser            GET /track?ref=HB-26-0147
application        SELECT at, place, what FROM tracking WHERE ref = $1 ...
database           20 rows
```

The address of the database stands in the settings, often in one single line:

```
DATABASE_URL=postgresql://moorings:PASSWORD@127.0.0.1:5432/harbour
              kind        user     password host      port name
```

Many programmers do not write SQL themselves. They use an **ORM** (object relational mapper), a library that makes the queries: `Sailing.objects.all()` instead of `SELECT * FROM sailings`. That is comfortable, but you no longer see how many queries there are. So it is important to know where to look.

## The connection pool
Opening a connection to a database takes some milliseconds: TCP, encryption, sign-in. So an application opens a few connections when it starts, and lends them to its requests. This is the **pool**. In Moorings its size is `DB_POOL`.

You can see the connections in the database itself:

```
SELECT usename, application_name, state, count(*)
FROM pg_stat_activity GROUP BY 1, 2, 3;
```

What others are doing is private: for the connections of `moorings`, the column `state` stays empty for you. A superuser sees `idle` there, which means that the connection is open and waits for work.

A database allows only a limited number of connections (`max_connections`, normally 100). Calculate before you start more copies: 10 copies with 4 processes each and a pool of 5 make 200. If the pool is too small, requests have to wait for a free connection. If it is too large, the database runs out of them.

## Where do the queries come from?
| Where you look | What you see |
|---|---|
| a trace (Wake) | every query of one page, in order, with its time |
| the log of the application | the number of queries, and slow ones |
| the log of the database (`log_statement`, `log_min_duration_statement`) | everything from all programs |

In Wake, click a span of `postgresql`. The operation is the text of the query, and the tag `rows` tells how many rows came back.

## One question for each row
The page shows 24 sailings. A program can do it like this:

```
sailings = "SELECT * FROM sailings"              1 query
for each sailing:
    "SELECT name FROM ships WHERE id = ..."      24 queries
    "SELECT name FROM ports WHERE code = ..."    24 queries for the origin
    "SELECT name FROM ports WHERE code = ..."    24 queries for the destination
```

Each query takes only one or two milliseconds. Together they take more than a tenth of a second, and with 1,000 sailings the page would be dead. This is the **N+1 problem**: 1 query for the list, and N more for its entries. It hides well, because it is fast on the computer of the programmer with his five rows.

The cure is one query that brings everything. You know `JOIN` from the module about databases:

```
SELECT s.id, h.name AS ship, o.name AS origin, d.name AS destination, ...
FROM sailings s
JOIN ships h ON h.id = s.ship_id
JOIN ports o ON o.code = s.origin
JOIN ports d ON d.code = s.destination;
```

## Reading the whole table
A second reason: the query is only one, but the database has to read every row to answer it. `EXPLAIN` shows the plan:

```
EXPLAIN SELECT * FROM tracking WHERE ref = 'HB-26-0147';
 Seq Scan on tracking  (cost=0.00..1250.00 rows=20 width=...)
```

**Seq Scan** (sequential scan) means: read everything from the first to the last row. With an **index** the database jumps to the right place, like you do with the index at the end of a book:

```
CREATE INDEX ON tracking (ref);
```

An index costs space, and each `INSERT` becomes a little slower. So you make one for columns that are searched often, and not for all of them.

Other ways to take work from a database: a cache (lab 5), work that is done later (lab 9), and a **replica**, a second database that copies the first one and answers reading queries. Writing goes only to the first one, so a replica can be a moment behind.

## The value of the visitor
The number of the shipment comes from a visitor, and a visitor can type anything. If the program glued his text into the query, he could change the query itself. That is **SQL injection**. Moorings sends the text and the value separately. In the text stands only a placeholder: `$1` in PostgreSQL, `?` or `%s` in many libraries. This is called a **parameterized query**. In a trace you can check it: the text of the query must never contain what the visitor typed.

## What may the application do?
The application signs in as the role `moorings`. Whoever takes over the application has the rights of this role. So the question is: what could he do with it?

| Bad | Good |
|---|---|
| the application is the owner of the tables, or even superuser | the tables belong to somebody else |
| `GRANT ALL ON ALL TABLES` | only the needed rights, table by table |
| one role for all programs | one role for each program |

`\dp TABLE` in `psql` shows the rights as letters: `r` read (SELECT), `a` add (INSERT), `w` write (UPDATE), `d` delete. `REVOKE DELETE ON documents FROM moorings;` takes one away. After such a change, test the application. You will notice quickly if it needed the right.

## Walkthrough
1. `sudo cat /etc/moorings/moorings.env`, line `DATABASE_URL`.
2. `curl` the start page, then `psql harbour` with the query from the lesson.
3. `journalctl -u moorings -n 1`. Look for `queries=`.
4. In Wake, open `GET /`. Read the queries after the first one, until the pattern repeats.
5. Change the setting, restart, load the page. Compare the time.
6. Put quotes around the address. Then read the journal.
7. `EXPLAIN` in front of the query. It only plans, it does not run it.
8. `CREATE INDEX ON tracking (ref);`, then load the page again.
9. Click the newest query on `tracking` in Wake.
10. `psql 'postgresql://moorings:...@127.0.0.1:5432/harbour' -c 'DELETE FROM customers'`
11. `REVOKE DELETE ON documents FROM moorings;` in `psql harbour`.
12. Sign in with `curl -c jar.txt`, then `/account` with `-b jar.txt`.

## Further reading
- [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/16/using-explain.html)
- [PostgreSQL: Privileges](https://www.postgresql.org/docs/16/ddl-priv.html)
- [Django: Database access optimization](https://docs.djangoproject.com/en/stable/topics/db/optimization/)
- [OWASP: Query parameterization](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html)
