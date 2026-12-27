# Indexes and query plans

Find out why a query is slow, and make it a hundred times faster with one line. Read the plan of the server, choose the right index, and remove the ones that only cost.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/10-indexes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why is it slow?

### 1. Open `harbour`. Show how the server would run `SELECT * FROM events WHERE device = 'dev-042';`, without running it

`EXPLAIN` does not run the query. It shows how the server **would** do it. The first word of the plan tells the most important thing: does it read the whole table, or does it look into an index?

```
psql harbour
EXPLAIN SELECT * FROM events WHERE device = 'dev-042';
```

### 2. Now really run it with `EXPLAIN ANALYZE`. How many rows were read and thrown away?

With `ANALYZE`, the server really runs the query and counts. The line about removed rows is the waste: they were read, checked and thrown away. With ten million rows, that is what makes people wait.

- Add a second word after `EXPLAIN`.
- `EXPLAIN ANALYZE SELECT ...`, then look for `Rows Removed by Filter`.

**Answer:** `49900`

### 3. Make an index on the column `device` of `events`

An index keeps the values of one column in sorted order, with the place of each row. You make it once. From then on, the server keeps it up to date and uses it by itself when it helps.

```
CREATE INDEX events_device_idx ON events (device);
```

### 4. Show the plan of the same query again. The server must use your index now

The same question, another plan. The server reads a few pages instead of all. `Bitmap` means that it first collects all places from the index, and then fetches the rows page by page.

```
EXPLAIN ANALYZE SELECT * FROM events WHERE device = 'dev-042';
```

## When it helps, and when not

### 5. Look at the plan for `WHERE id = 4711`. Nobody made an index for it by hand. What is its name?

A primary key must be unique. To check that quickly, the server needs an index, so it makes one together with the key. The same happens for `UNIQUE`. It does **not** happen for foreign keys.

- Ask for the plan of a search by `id`.
- `EXPLAIN SELECT * FROM events WHERE id = 4711;` The name stands after `using`.

**Answer:** `events_pkey`

### 6. Make an index on `kind`, then look at the plan for `kind = 'heartbeat'`. Which scan does the server use?

Two thirds of all events are heartbeats. To fetch them through the index, the server would jump to nearly every page of the table, and read the index as well. It knows from its statistics how common each value is, and reads everything.

- Make the index, then ask for the plan of the most common value.
- `CREATE INDEX ON events (kind);` and `EXPLAIN SELECT * FROM events WHERE kind = 'heartbeat';`

**Answer:** `Seq Scan`

## The right index

### 7. Alarms are rare and important. Make an index on `at` that contains only the rows with `kind = 'alarm'`

Why should an index carry 50,000 rows when only 50 of them are interesting? A **partial** index has a `WHERE`. It is tiny, and an insert of a normal event does not touch it at all.

```
CREATE INDEX events_alarm_idx ON events (at) WHERE kind = 'alarm';
```

### 8. The dashboard shows the 5 newest events of one user. Make one index that fits: first `user_name`, then `at`

Think of a phone book: sorted by last name, and inside by first name. An index on `(user_name, at)` has all events of one user next to each other, already in the order of time. So the server finds the place, reads 5 entries, and is done.

```
CREATE INDEX events_user_at_idx ON events (user_name, at);
```

### 9. Prove it: show the plan for the 5 newest events of `paige`. There must be no `Sort` in it

A plan without `Sort` means that the rows come out of the index in the right order. With `LIMIT 5`, the server stops after five. It does not matter any more if the user has a hundred events or a million.

```
EXPLAIN SELECT * FROM events WHERE user_name = 'paige' ORDER BY at DESC LIMIT 5;
```

### 10. `WHERE lower(user_name) = 'mary'` does not use that index. Make one that fits to it

The index holds the names as they were typed. The query asks for the names after `lower( )`, and those stand nowhere. So make an index on exactly that expression. A typical case is a login that does not care about big letters.

```
CREATE INDEX events_user_lower_idx ON events (lower(user_name));
```

### 11. No two customers may have the same email address, whether it is written big or small. Let an index enforce it

A unique index is a rule and an index in one. With `lower( )` in it, `Hello@x.example` and `hello@x.example` count as the same. Without that, two accounts could have nearly the same address, and one of them could receive the password mail of the other.

```
CREATE UNIQUE INDEX customers_email_idx ON customers (lower(email));
```

## Clean up

### 12. One index of `events` was there before you came, and no query has ever used it. Find it in `pg_stat_user_indexes` and remove it

Each index slows down every insert a little. The server counts how often each one has helped. A zero that stays zero for weeks is a candidate. Leave out the ones that you have just made, and those that belong to a key.

```
SELECT indexrelname, idx_scan FROM pg_stat_user_indexes WHERE relname = 'events';
DROP INDEX events_bytes_idx;
```
