# Designing tables and keys

A table lives longer than the program that made it. Mistakes in its design come back for years: names in five spellings, dates that are texts, orders without a customer. A good design makes wrong data **impossible** instead of unlikely. This is cheaper than any clean-up, and it is a part of security too.

## What you'll learn
- How to split one big list into tables
- Which types to choose
- Rules that the database enforces
- How foreign keys behave when a row is deleted
- How to change a table that is already in use

## From one list to several tables
A spreadsheet repeats itself:

| visitor | company | came | badge |
|---|---|---|---|
| Kyle Woods | Hansa Glass | 2 Nov | 12 |
| Kyle Woods | hansa glass | 9 Nov | 12 |

Three problems hide in there. The company has two spellings, so a count is wrong. If Kyle changes his job, you must change many lines. And a company without a visit cannot be stored at all.

The cure is called **normalisation**. Two questions lead you there:
1. **What are the things?** Companies, visitors, visits. Each kind gets a table.
2. **How many of the one belong to one of the other?**

| Relation | Example | How |
|---|---|---|
| one to many | one company, many visitors | the **many** side gets the key: `visitors.company_id` |
| many to many | one visit, several areas. One area, many visits | a table in between with two keys |
| one to one | a visitor and a parking permit | a key that is also unique |

Every fact stands in exactly one place. Everything else points to it.

## Creating a table
```sql
CREATE TABLE parking (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  plate    text NOT NULL UNIQUE,
  spot     integer CHECK (spot BETWEEN 1 AND 20),
  valid_to date NOT NULL DEFAULT current_date + 30
);
```
One line per column: name, type, rules. Names are small letters with an underscore. If you write `Parking` in the statement, PostgreSQL stores `parking`.

`GENERATED ALWAYS AS IDENTITY` makes a number that counts by itself. Older code uses the type `serial` for the same.

## Choosing types
| Data | Type | Not |
|---|---|---|
| whole numbers | `integer`, `bigint` for very many | |
| money | `numeric(10,2)` | `real`. 0.1 + 0.2 is not 0.3 there |
| text | `text`, or `varchar(50)` if there is a real limit | |
| yes or no | `boolean` | `'Y'` and `'N'` |
| a day | `date` | `text` |
| a moment | `timestamptz`, with time zone | `timestamp`, if the servers are in several countries |
| phone numbers, postcodes | `text`. You never calculate with them, and the zero at the start matters | `integer` |
| network addresses | `inet` | `text` |

With the right type, the server refuses the 31st of November. With `text`, it takes everything.

## Rules: constraints
| Constraint | Promise |
|---|---|
| `NOT NULL` | there is always a value |
| `UNIQUE` | no value appears twice. NULL may |
| `PRIMARY KEY` | unique, never NULL, and the official name of the row |
| `CHECK (...)` | your own condition, for example `CHECK (left_at > came_at)` |
| `REFERENCES other(id)` | the row over there exists: a **foreign key** |
| `DEFAULT value` | not a rule, but the value when nobody gives one |

The web form may check the same things. But imports, scripts and people with psql do not use the form. **Checks in the form are for the comfort of the user. Checks in the database are for the truth.**

The server gives each constraint a name, such as `visits_badge_check`, and the error message shows it. You can choose the name yourself: `CONSTRAINT real_badge CHECK (...)`.

A CHECK with a NULL value passes, because the answer is not false. If the value must be there, add `NOT NULL`.

## When the parent goes
| Rule on the foreign key | Deleting the row that others point to |
|---|---|
| nothing written (`NO ACTION`) | refused |
| `ON DELETE CASCADE` | the rows that point to it are deleted too |
| `ON DELETE SET NULL` | they stay, and the key becomes empty |

`CASCADE` fits for parts that mean nothing alone, such as the lines of an order. For people it can be a help, too: laws like the GDPR in Europe give them the right to have their data deleted, unless you must keep it for another reason. For invoices it would be a disaster. Choose for each key.

## Changing a table later
```sql
ALTER TABLE visitors ADD COLUMN email text;
ALTER TABLE visitors ALTER COLUMN email SET NOT NULL;
ALTER TABLE visits ADD CONSTRAINT real_badge CHECK (badge BETWEEN 1 AND 40);
ALTER TABLE visits RENAME COLUMN badge TO badge_no;
ALTER TABLE visits DROP COLUMN badge_no;
DROP TABLE visits_raw;
```
A new rule is tested against all rows that are there. If one breaks it, the statement fails, and you clean up first. A new column that is `NOT NULL` needs a `DEFAULT`, or else the old rows would have nothing.

## Cleaning while you move
Move data with `INSERT INTO ... SELECT`, and repair it on the way:

| Repair | Expression |
|---|---|
| spaces at the ends | `trim(company)` |
| big and small letters | `initcap(name)`, `lower(email)` |
| text to number | `badge::integer` |
| text to time | `came::timestamptz` |
| name to number | join with the table that has the name |

Check afterwards: same number of rows, no empty keys. Drop the old table only then.

## Walkthrough
1. `SELECT DISTINCT company FROM visits_raw;`
2. `CREATE TABLE companies (id ..., name text NOT NULL UNIQUE);`
3. `INSERT INTO companies (name) SELECT DISTINCT initcap(trim(company)) FROM visits_raw;`
4. `company_id integer REFERENCES companies(id)`
5. `SELECT DISTINCT` with a join on the clean name.
6. `visitor_id integer NOT NULL REFERENCES visitors(id) ON DELETE CASCADE`
7. `ALTER TABLE visits ADD CHECK (badge BETWEEN 1 AND 40);`
8. An `INSERT` with 99.
9. An `INSERT` with visitor 999. Read the first line of the error.
10. `INSERT INTO visits ... SELECT ... FROM visits_raw JOIN visitors ...`
11. `ADD COLUMN signed_rules boolean NOT NULL DEFAULT false`
12. Join three tables, and filter by the day.
13. `DELETE FROM visitors WHERE full_name = 'Kyle Woods';`, then count.

## Further reading
- [Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html)
- [Changing tables](https://www.postgresql.org/docs/16/ddl-alter.html)
- [OWASP: Input validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
