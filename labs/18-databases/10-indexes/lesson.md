# Indexes and query plans

A query that takes a millisecond with a thousand rows can take minutes with ten million. The cure is often one line. But which one? The server tells you how it works through a query, if you ask. Slow queries are also a question of security: one search field without an index is enough to bring a server down.

## What you'll learn
- How to read the plan of a query
- What an index is, and when it helps
- Which special kinds of indexes are worth knowing
- Why too many indexes hurt
- How a slow query becomes an attack

## Without an index
You look for a word in a book that has no index at the end. You read every page. The server does the same and calls it **Seq Scan**, a sequential scan. For a small table that is fine and even the fastest way. For a large one it is a waste:

```
harbour=> EXPLAIN ANALYZE SELECT * FROM events WHERE device = 'dev-042';
 Seq Scan on events  (cost=0.00..1042.00 rows=100 width=43) (actual time=0.171..14.617 rows=100 loops=1)
   Filter: (device = 'dev-042'::text)
   Rows Removed by Filter: 49900
```
100 rows were wanted, 49,900 were read for nothing.

## Reading a plan
| Command | Does |
|---|---|
| `EXPLAIN SELECT ...` | shows the plan, does not run the query |
| `EXPLAIN ANALYZE SELECT ...` | **runs** it and adds the real times and numbers |

| Part | Meaning |
|---|---|
| `Seq Scan on events` | reads the whole table |
| `Index Scan using x` | looks into the index `x`, then fetches the rows |
| `Bitmap Index Scan` and `Bitmap Heap Scan` | the same for many rows: first collects all places, then fetches them page by page |
| `Index Only Scan` | the index alone was enough |
| `cost=0.00..1042.00` | an estimate in points, not in seconds. Up to the first row, and up to the last |
| `rows=100` | how many rows the server expects |
| `actual ... rows=100` | how many there really were |
| `Rows Removed by Filter` | read and thrown away |

A plan is a tree. The lines that are indented most run first. In Tablewright, the button **Explain** draws it with bars.

If the expected number and the real number are far apart, the statistics are old. `ANALYZE events;` collects new ones. The server does that by itself as well, after many changes.

## With an index
```sql
CREATE INDEX events_device_idx ON events (device);
```
An index is a second structure beside the table. It holds the values in sorted order, in the form of a tree, and for each value the place of the row. The usual kind is called **B-tree**. In a table with a million rows, it finds a value in about three steps.

The server uses the index by itself. You do not change your query. `\di` lists indexes, `\d events` shows those of one table, `DROP INDEX name;` removes one. For a table that is in use, take `CREATE INDEX CONCURRENTLY`, or else nobody can write while it is built.

**A primary key and a `UNIQUE` rule always bring their own index.** A foreign key does **not**. The column that points to another table often needs one.

## When an index does not help
- **Many rows fit.** If two thirds of the table have the value, reading everything is cheaper than jumping around.
- **The table is small.** A few pages are read faster than an index.
- **The column is hidden in a function.** `WHERE lower(user_name) = 'mira'` cannot use an index on `user_name`. The index holds the original text.
- **The pattern starts with a wildcard.** `LIKE '%042'` is like looking for all words that **end** in "ing" in a dictionary.

## Special indexes
| Kind | Example | For |
|---|---|---|
| **combined** | `(user_name, at)` | conditions on the first column, or on both. Sorted by the second one inside the first |
| **partial** | `(at) WHERE kind = 'alarm'` | a small part of the table that is asked for often |
| **on an expression** | `(lower(user_name))` | conditions with exactly that expression |
| **unique** | `CREATE UNIQUE INDEX ... (lower(email))` | a rule and an index in one |

The order in a combined index matters. `(user_name, at)` is a phone book: sorted by last name, and by first name inside. It helps with the last name alone, or with both, but not with the first name alone. If the query also sorts by the second column, the rows come out in the right order, and there is no `Sort` in the plan.

Uniqueness without regard to big and small letters is a matter of security. If `Mira@x.lab` and `mira@x.lab` can be two accounts, somebody may take over the mail of another one with a "forgot my password" function.

## The price
Every index needs space, and must be changed with every `INSERT`, `UPDATE` and `DELETE`. So do not make them just in case. The server counts how often each one is used:

```sql
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE relname = 'events';
```
An index with 0 after some weeks can go. Exceptions are those that belong to a primary key or a unique rule: they work even if nobody searches with them.

## Slow queries as a weapon
An attacker does not need many computers to stop a shop. A search field that forces the server to read a huge table is enough, if it is sent a few hundred times. This is a **denial of service** through resources (CWE-400). What helps: an index for everything that visitors can search for, a `LIMIT`, `statement_timeout`, and a limit on requests for each visitor.

## Walkthrough
1. Put `EXPLAIN` in front of the query.
2. `EXPLAIN ANALYZE`, and read `Rows Removed by Filter`.
3. `CREATE INDEX ON events (device);`
4. The arrow key brings the first statement back.
5. `EXPLAIN SELECT * FROM events WHERE id = 4711;`
6. An index on `kind`, and the plan for the most common value.
7. `CREATE INDEX ON events (at) WHERE kind = 'alarm';`
8. `CREATE INDEX ON events (user_name, at);`
9. `ORDER BY at DESC LIMIT 5` with `EXPLAIN` in front.
10. `CREATE INDEX ON events (lower(user_name));`
11. `CREATE UNIQUE INDEX ON customers (lower(email));`
12. Look for `idx_scan = 0`, then `DROP INDEX`.

The times in this simulation come from your browser. The costs and the choice of the plan follow the rules of the real server closely, but not in every detail.

## Further reading
- [Using EXPLAIN](https://www.postgresql.org/docs/16/using-explain.html)
- [Indexes](https://www.postgresql.org/docs/16/indexes.html)
- [Use The Index, Luke: a free book about SQL performance](https://use-the-index-luke.com/)
- [CWE-400: uncontrolled resource consumption](https://cwe.mitre.org/data/definitions/400.html)
