# Why is it slow?
## plan > Reading a plan
`EXPLAIN` does not run the query. It shows how the server **would** do it. The first word of the plan tells the most important thing: does it read the whole table, or does it look into an index?
? Put one word in front of the statement.
? The word is `EXPLAIN`. The start of the first line tells how the table is read.
? `EXPLAIN SELECT * FROM events WHERE device = 'dev-042';` The plan begins with `Seq Scan`. That means: read everything.
! psql harbour
! EXPLAIN SELECT * FROM events WHERE device = 'dev-042';
~ cmd /^select/i: That runs the query. To see the plan only, put `EXPLAIN` in front of it.
## waste > Reading a plan
With `ANALYZE`, the server really runs the query and counts. The line about removed rows is the waste: they were read, checked and thrown away. With ten million rows, that is what makes people wait.
? Add a second word after `EXPLAIN`.
? `EXPLAIN ANALYZE SELECT ...`, then look for `Rows Removed by Filter`.
? The server threw **49900** rows away, to find 100.
! EXPLAIN ANALYZE SELECT * FROM events WHERE device = 'dev-042';
~ ans 100: Those are the rows that fit. How many did it read for nothing?
~ ans 50000: That is the whole table. The 100 rows that fit were not thrown away.
## make > With an index
An index keeps the values of one column in sorted order, with the place of each row. You make it once. From then on, the server keeps it up to date and uses it by itself when it helps.
? The statement names the table, and the column in brackets.
? `CREATE INDEX` and then an optional name, `ON events (device)`.
? `CREATE INDEX events_device_idx ON events (device);`
! CREATE INDEX events_device_idx ON events (device);
~ cmd /create index on device/i: After `ON` comes the table. The column stands in brackets: `ON events (device)`.
~ cmd /create index\s+\w+\s+events/i: The word `ON` is missing before the table.
## again > Reading a plan
The same question, another plan. The server reads a few pages instead of all. `Bitmap` means that it first collects all places from the index, and then fetches the rows page by page.
? Use the arrow key to bring back the statement with `EXPLAIN`.
? `EXPLAIN SELECT * FROM events WHERE device = 'dev-042';` Compare the cost with the one from before.
? `EXPLAIN ANALYZE SELECT * FROM events WHERE device = 'dev-042';` Now the plan has `Bitmap Index Scan on events_device_idx`.
! EXPLAIN ANALYZE SELECT * FROM events WHERE device = 'dev-042';
~ cmd /^select/i: The rows are the same as before. Put `EXPLAIN` in front to see how they were found.
~ cmd /like/i: A pattern is a different question. Ask with `device = 'dev-042'`.
# When it helps, and when not
## key > With an index
A primary key must be unique. To check that quickly, the server needs an index, so it makes one together with the key. The same happens for `UNIQUE`. It does **not** happen for foreign keys.
? Ask for the plan of a search by `id`.
? `EXPLAIN SELECT * FROM events WHERE id = 4711;` The name stands after `using`.
? The index is called **events_pkey**, for primary key.
! EXPLAIN SELECT * FROM events WHERE id = 4711;
~ ans events: That is the table. The name of the index stands between `using` and `on`.
~ ans Index Scan: That is the kind of scan. The name comes after the word `using`.
## useless > When an index does not help
Two thirds of all events are heartbeats. To fetch them through the index, the server would jump to nearly every page of the table, and read the index as well. It knows from its statistics how common each value is, and simply reads everything.
? Make the index, then ask for the plan of the most common value.
? `CREATE INDEX ON events (kind);` and `EXPLAIN SELECT * FROM events WHERE kind = 'heartbeat';`
? It is still a **Seq Scan**. Try `kind = 'alarm'` as well: there the index is used.
! CREATE INDEX ON events (kind);
! EXPLAIN SELECT * FROM events WHERE kind = 'heartbeat';
~ ans Index Scan: Is that the plan for `heartbeat`? For `alarm` the server uses the index, but not for the most common value.
# The right index
## part > Special indexes
Why should an index carry 50,000 rows when only 50 of them are interesting? A **partial** index has a `WHERE`. It is tiny, and an insert of a normal event does not touch it at all.
? It is a normal index on `at`, with a condition at the end.
? `CREATE INDEX ... ON events (at) WHERE ...`
? `CREATE INDEX events_alarm_idx ON events (at) WHERE kind = 'alarm';`
! CREATE INDEX events_alarm_idx ON events (at) WHERE kind = 'alarm';
~ cmd /\(kind\)\s*where/i: Such an index would hold the same word again and again. Index the time: `(at)`, for the alarms only.
~ cmd /create index[^;]*\(at\)\s*;/i: That index holds all events. Add the condition: `WHERE kind = 'alarm'`.
## comb > Special indexes
Think of a phone book: sorted by last name, and inside by first name. An index on `(user_name, at)` has all events of one user next to each other, already in the order of time. So the server finds the place, reads 5 entries, and is done.
? Two columns in the same brackets, with a comma. The order matters.
? The column with the equals sign comes first, the one for sorting comes second.
? `CREATE INDEX events_user_at_idx ON events (user_name, at);`
! CREATE INDEX events_user_at_idx ON events (user_name, at);
~ cmd /\(at,\s*user_name\)/i: That is a phone book sorted by first name. Put `user_name` first.
~ if sql(SELECT count(*) > 0 FROM pg_indexes WHERE tablename = 'events' AND indexdef LIKE '%(user_name)'): An index on the user alone finds the rows, but they must be sorted afterwards. Put both columns into one index.
## comb2 > Reading a plan
A plan without `Sort` means that the rows come out of the index in the right order. With `LIMIT 5`, the server stops after five. It does not matter any more if the user has a hundred events or a million.
? The query needs the condition, the sort by `at` downwards, and a limit.
? `SELECT * FROM events WHERE user_name = 'paige' ORDER BY at DESC LIMIT 5;` with `EXPLAIN` in front.
? `EXPLAIN SELECT * FROM events WHERE user_name = 'paige' ORDER BY at DESC LIMIT 5;`
! EXPLAIN SELECT * FROM events WHERE user_name = 'paige' ORDER BY at DESC LIMIT 5;
~ cmd /explain(?!.*limit)/i: Without `LIMIT`, the server must fetch all events of the user, and another plan is better. Add `LIMIT 5`.
~ cmd /explain(?!.*order by)/i: The newest ones: you need `ORDER BY at DESC`.
## fn > When an index does not help
The index holds the names as they were typed. The query asks for the names after `lower( )`, and those stand nowhere. So make an index on exactly that expression. A typical case is a login that does not care about big letters.
? In the brackets of the index stands the same expression as in the query.
? `(lower(user_name))` with the function inside the brackets of the index.
? `CREATE INDEX events_user_lower_idx ON events (lower(user_name));`
! CREATE INDEX events_user_lower_idx ON events (lower(user_name));
~ cmd /lower\s*\(\s*'mary/i: The index is for all users, so it needs the column: `lower(user_name)`.
## uniq > Special indexes
A unique index is a rule and an index in one. With `lower( )` in it, `Hello@x.example` and `hello@x.example` count as the same. Without that, two accounts could have nearly the same address, and one of them could receive the password mail of the other.
? You need one more word between `CREATE` and `INDEX`, and an expression in the brackets.
? The table is `customers`, the expression is `lower(email)`.
? `CREATE UNIQUE INDEX customers_email_idx ON customers (lower(email));`
! CREATE UNIQUE INDEX customers_email_idx ON customers (lower(email));
~ cmd /unique index[^;]*\(email\)/i: That allows `Hello@...` next to `hello@...`. Put `lower( )` around the column.
~ cmd /^create index[^;]*lower\(email\)/i: That makes it fast, but not unique. The word `UNIQUE` is missing.
# Clean up
## drop > The price
Each index slows down every insert a little. The server counts how often each one has helped. A zero that stays zero for weeks is a candidate. Leave out the ones that you have just made, and those that belong to a key.
? The view is `pg_stat_user_indexes`. The columns are `indexrelname` and `idx_scan`.
? `SELECT indexrelname, idx_scan FROM pg_stat_user_indexes WHERE relname = 'events';` Which old one has a 0?
? Nobody searches by the number of bytes: `DROP INDEX events_bytes_idx;`
! SELECT indexrelname, idx_scan FROM pg_stat_user_indexes WHERE relname = 'events';
! DROP INDEX events_bytes_idx;
~ if sql(SELECT to_regclass('events_at_idx') IS NULL): The index on `at` is gone, but it had been used. Make it again with `CREATE INDEX events_at_idx ON events (at);`.
~ if failedLike(/cannot drop index events_pkey/): That one belongs to the primary key. The rule needs it, even if nobody searches with it.
