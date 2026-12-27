# Designing tables and keys

Turn a messy visitor list into clean tables. Choose types, set keys, and write rules that no program and no tired person can break.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/08-table-design) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Understand the mess

### 1. Open `harbour`. Show every different spelling of `company` in the table `visits_raw`, each one once

When a fact is typed again and again, it gets several forms. For a person, three spellings are one company. For the server they are three. Look for such things before you design anything, because they tell you what must be stored only once.

```
psql harbour
SELECT DISTINCT company FROM visits_raw;
```

## Companies and people

### 2. Make a table `companies`: an `id` that counts by itself and is the primary key, and a `name` that must be there and is unique

A **primary key** is the official name of a row. A number without a meaning is best, because it never has to change. The rules on `name` make a second Hansa Glass impossible from now on.

```
CREATE TABLE companies (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL UNIQUE);
```

### 3. Fill `companies` from the raw list, each company once and cleanly written. There are 4

`INSERT` can take its rows from a `SELECT`. Repair the values on the way: cut the spaces off, make the letters equal, and remove duplicates **after** that. The unique rule tells you at once if two spellings are left.

```
INSERT INTO companies (name) SELECT DISTINCT initcap(trim(company)) FROM visits_raw;
```

### 4. Make a table `visitors`: `id` as before, `full_name` that must be there, and `company_id` that points to `companies`

One company has many visitors, so the visitor carries the key. `REFERENCES` makes it a **foreign key**: the number must exist in `companies`. The name of the company is not stored here a second time.

```
CREATE TABLE visitors (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, full_name text NOT NULL, company_id integer REFERENCES companies(id));
```

### 5. Add the 5 visitors, each one once, with the number of the right company

The raw list has the name of the company, your table wants its number. A join finds it. The names must be cleaned in the same way, or some visitors find no partner and disappear without a word.

```
INSERT INTO visitors (full_name, company_id) SELECT DISTINCT r.visitor, c.id
FROM visits_raw r JOIN companies c ON c.name = initcap(trim(r.company));
```

## Visits with rules

### 6. Make a table `visits`: `id`, a required `visitor_id` whose visits go away with the visitor, a required `came_at` with the present moment as default, `left_at`, and a whole number `badge`

A visit without a visitor means nothing, so it may go away together with the person. That is `ON DELETE CASCADE`. A default for `came_at` means that the reception types less, and that nobody forgets the time.

```
CREATE TABLE visits (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
visitor_id integer NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
came_at timestamptz NOT NULL DEFAULT now(), left_at timestamptz, badge integer);
```

### 7. There are badges from 1 to 40. Add a rule to `visits` that allows no other number

A `CHECK` is a condition that every row must fulfil, for ever and for everybody. You can add it later with `ALTER TABLE`. Then the server first tests the rows that are already there.

```
ALTER TABLE visits ADD CONSTRAINT real_badge CHECK (badge BETWEEN 1 AND 40);
```

### 8. Test the rule: try to add a visit with the badge 99, and let the server refuse it

A rule that you never tested is a hope. Try to break it once. The error message names the rule and shows the row that was refused. Nothing is stored.

```
INSERT INTO visits (visitor_id, badge) VALUES (1, 99);
```

### 9. Try to add a visit for the visitor 999. What is the name of the rule that stops you?

A foreign key is a promise about another table: this number exists there. The server checks it at every insert and every change. Its message names the rule, and the `DETAIL` line names the missing value.

- The same `INSERT`, with a visitor who does not exist and a badge that is fine.
- The name of the rule stands in double quotes at the end of the first line.

**Answer:** `visits_visitor_id_fkey`

## In use

### 10. Bring the 8 visits over from `visits_raw`, with real times and numbers

Now the visits. The raw columns are texts, your columns have real types. `::` converts them, and refuses what makes no sense. The join turns the name of the visitor into the number.

```
INSERT INTO visits (visitor_id, came_at, badge)
SELECT v.id, r.came::timestamptz, r.badge::integer FROM visits_raw r JOIN visitors v ON v.full_name = r.visitor;
```

### 11. The auditors want more: add a column `signed_rules` to `visitors`, a yes or no that is never empty and starts with no

A table grows with its tasks. A new column that must never be empty needs a default, because the rows that are there have to get something. No is the honest start: nobody has signed yet.

```
ALTER TABLE visitors ADD COLUMN signed_rules boolean NOT NULL DEFAULT false;
```

### 12. Answer the auditors: show `full_name`, company and `came_at` of everybody who came on 9 November 2026

This was the question on the first day. With clean tables, it is one query with two joins. Turn the moment into a day for the comparison, or use a range with two ends.

```
SELECT v.full_name, c.name, x.came_at FROM visits x JOIN visitors v ON v.id = x.visitor_id
JOIN companies c ON c.id = v.company_id WHERE x.came_at::date = '2026-11-09';
```

### 13. Kyle Woods asks you to delete his data. Remove him from `visitors`. How many visits are left?

You delete one row in `visitors`, and his visits go with it, because you decided so with `CASCADE`. The server only says `DELETE 1`. It does not mention the other rows, so know your keys before you delete.

- Delete him by his name or his `id`, then count the rows of `visits`.
- Kyle had 3 of the 8 visits.

**Answer:** `5`
