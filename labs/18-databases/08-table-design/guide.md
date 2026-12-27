# Understand the mess
## raw > From one list to several tables
When a fact is typed again and again, it gets several forms. For a person, three spellings are one company. For the server they are three. Look for such things before you design anything, because they tell you what must be stored only once.
? You want each value once. There is a word for that right after `SELECT`.
? `SELECT DISTINCT company`, and then the table.
? `SELECT DISTINCT company FROM visits_raw;` Hansa Glass has three forms, and Delft Tiles has two. Some differ only by a space.
! psql harbour
! SELECT DISTINCT company FROM visits_raw;
~ cmd /select company from visits_raw/i: That shows a line for every visit. Add `DISTINCT` after `SELECT`.
~ cmd /count\s*\(\s*distinct/i: That gives a number. Show the spellings themselves this time.
# Companies and people
## comp > Creating a table
A **primary key** is the official name of a row. A number without a meaning is best, because it never has to change. The rules on `name` make a second Hansa Glass impossible from now on.
? The statement is `CREATE TABLE companies ( ... );` with one line per column.
? `id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, then `name text` with two rules.
? `CREATE TABLE companies (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL UNIQUE);`
! CREATE TABLE companies (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL UNIQUE);
~ if failedLike(/relation "companies" already exists/): The table is there already. Remove it with `DROP TABLE companies;` and make it again.
~ if ranLike(/create\s+table\s+companies/i): The table exists, but a rule is missing. Compare `\d companies` with the task. The `id` must count by itself, the `name` needs `NOT NULL` and `UNIQUE`.
## fill > Cleaning while you move
`INSERT` can take its rows from a `SELECT`. Repair the values on the way: cut the spaces off, make the letters equal, and remove duplicates **after** that. The unique rule tells you at once if two spellings are left.
? `INSERT INTO companies (name) SELECT ...` without `VALUES`.
? `trim` removes the spaces, `initcap` makes a big letter at the start of each word. `DISTINCT` stands in front.
? `INSERT INTO companies (name) SELECT DISTINCT initcap(trim(company)) FROM visits_raw;`
! INSERT INTO companies (name) SELECT DISTINCT initcap(trim(company)) FROM visits_raw;
~ if sql(SELECT count(*) > 4 FROM companies): There are too many. Some spellings are left. Empty the table with `DELETE FROM companies;` and clean the names with `initcap(trim(company))`.
~ if failedLike(/companies_name_key/): A name came twice, and your rule caught it. Put `DISTINCT` right after `SELECT`.
## vis > Creating a table
One company has many visitors, so the visitor carries the key. `REFERENCES` makes it a **foreign key**: the number must exist in `companies`. The name of the company is not stored here a second time.
? Three columns: `id`, `full_name` and `company_id`.
? `company_id integer REFERENCES companies(id)`
? `CREATE TABLE visitors (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, full_name text NOT NULL, company_id integer REFERENCES companies(id));`
! CREATE TABLE visitors (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, full_name text NOT NULL, company_id integer REFERENCES companies(id));
~ if ranLike(/create\s+table\s+visitors/i): The table exists, but something is missing. Look at `\d visitors`: is there a primary key, a `not null` at `full_name`, and a foreign key at the end? `DROP TABLE visitors;` lets you start again.
## people > Cleaning while you move
The raw list has the name of the company, your table wants its number. A join finds it. The names must be cleaned in the same way, or some visitors find no partner and disappear without a word.
? You need `visits_raw` and `companies`, joined on the clean name.
? `ON c.name = initcap(trim(r.company))`. Karl came three times, so use `DISTINCT`.
? `INSERT INTO visitors (full_name, company_id) SELECT DISTINCT r.visitor, c.id FROM visits_raw r JOIN companies c ON c.name = initcap(trim(r.company));`
! INSERT INTO visitors (full_name, company_id) SELECT DISTINCT r.visitor, c.id
! FROM visits_raw r JOIN companies c ON c.name = initcap(trim(r.company));
~ if sql(SELECT count(*) > 5 FROM visitors): Somebody is there more than once. Empty the table with `DELETE FROM visitors;` and add `DISTINCT`.
~ if sql(SELECT count(*) BETWEEN 1 AND 4 FROM visitors): Some are missing. Did you clean the name of the company in the join as well?
# Visits with rules
## visits > When the parent goes
A visit without a visitor means nothing, so it may go away together with the person. That is `ON DELETE CASCADE`. A default for `came_at` means that the reception types less, and that nobody forgets the time.
? Five columns: `id`, `visitor_id`, `came_at`, `left_at`, `badge`. Two of them need `NOT NULL`.
? `visitor_id integer NOT NULL REFERENCES visitors(id) ON DELETE CASCADE` and `came_at timestamptz NOT NULL DEFAULT now()`
? `CREATE TABLE visits (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, visitor_id integer NOT NULL REFERENCES visitors(id) ON DELETE CASCADE, came_at timestamptz NOT NULL DEFAULT now(), left_at timestamptz, badge integer);`
! CREATE TABLE visits (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
! visitor_id integer NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
! came_at timestamptz NOT NULL DEFAULT now(), left_at timestamptz, badge integer);
~ if ranLike(/create\s+table\s+visits\b/i): The table exists, but it does not fit yet. Check with `\d visits`: `ON DELETE CASCADE` at the end, `not null` and a default at `came_at`, a timestamp for `left_at`. `DROP TABLE visits;` lets you start again.
## chk > Rules: constraints
A `CHECK` is a condition that every row must fulfil, for ever and for everybody. You can add it later with `ALTER TABLE`. Then the server first tests the rows that are already there.
? `ALTER TABLE visits ADD ...`
? The condition is `badge BETWEEN 1 AND 40`, in brackets behind the word `CHECK`.
? `ALTER TABLE visits ADD CONSTRAINT real_badge CHECK (badge BETWEEN 1 AND 40);`
! ALTER TABLE visits ADD CONSTRAINT real_badge CHECK (badge BETWEEN 1 AND 40);
~ cmd /check\s+badge/i: The condition stands in brackets: `CHECK (badge BETWEEN 1 AND 40)`.
~ cmd /alter table visits\s+check/i: Between the table and the rule stands the word `ADD`.
## test > Rules: constraints
A rule that you never tested is a hope. Try to break it once. The error message names the rule and shows the row that was refused. Nothing is stored.
? Add a visit for a visitor that exists, with a badge that does not.
? `INSERT INTO visits (visitor_id, badge) VALUES (1, 99);`
? `INSERT INTO visits (visitor_id, badge) VALUES (1, 99);` The server answers: violates check constraint.
! INSERT INTO visits (visitor_id, badge) VALUES (1, 99);
~ if failedLike(/visits[^]*violates foreign key/i): That was the other rule. Take a `visitor_id` that exists. `SELECT * FROM visitors;` shows them.
~ if sql(SELECT count(*) > 0 FROM visits WHERE badge > 40): The server took it, so the rule is not there. Delete the row and add the `CHECK`.
## ghost > Rules: constraints
A foreign key is a promise about another table: this number exists there. The server checks it at every insert and every change. Its message names the rule, and the `DETAIL` line names the missing value.
? The same `INSERT`, with a visitor who does not exist and a badge that is fine.
? The name of the rule stands in double quotes at the end of the first line.
? `INSERT INTO visits (visitor_id, badge) VALUES (999, 5);` breaks the rule **visits_visitor_id_fkey**.
! INSERT INTO visits (visitor_id, badge) VALUES (999, 5);
~ ans visits: That is the table. The name of the rule is longer, and ends in `fkey`.
~ ans real_badge: That rule is about the badge. Use a badge from 1 to 40, and the visitor 999.
# In use
## load > Cleaning while you move
Now the visits. The raw columns are texts, your columns have real types. `::` converts them, and refuses what makes no sense. The join turns the name of the visitor into the number.
? The columns are `visitor_id, came_at, badge`. They come from a join of `visits_raw` and `visitors`.
? `SELECT v.id, r.came::timestamptz, r.badge::integer FROM visits_raw r JOIN visitors v ON v.full_name = r.visitor`
? `INSERT INTO visits (visitor_id, came_at, badge) SELECT v.id, r.came::timestamptz, r.badge::integer FROM visits_raw r JOIN visitors v ON v.full_name = r.visitor;`
! INSERT INTO visits (visitor_id, came_at, badge)
! SELECT v.id, r.came::timestamptz, r.badge::integer FROM visits_raw r JOIN visitors v ON v.full_name = r.visitor;
~ if failedLike(/is of type (timestamp|integer)[^]*but expression is of type text/): The raw column is a text. Convert it with `::timestamptz` or `::integer`.
~ if sql(SELECT count(*) > 8 FROM visits): There are more than 8 rows. Did the statement run twice, or is a test row left? `DELETE FROM visits;` and load again.
## alt > Changing a table later
A table grows with its tasks. A new column that must never be empty needs a default, because the rows that are there have to get something. No is the honest start: nobody has signed yet.
? `ALTER TABLE visitors ADD COLUMN ...`
? The type is `boolean`, with `NOT NULL` and `DEFAULT false`.
? `ALTER TABLE visitors ADD COLUMN signed_rules boolean NOT NULL DEFAULT false;`
! ALTER TABLE visitors ADD COLUMN signed_rules boolean NOT NULL DEFAULT false;
~ if failedLike(/column "signed_rules"[^]*contains null values/): The old rows would be empty. Add `DEFAULT false`.
~ if failedLike(/column "signed_rules"[^]*already exists/): The column is there, but with other rules. Drop it with `ALTER TABLE visitors DROP COLUMN signed_rules;` and add it again.
## audit > From one list to several tables
This was the question on the first day. With clean tables, it is one query with two joins. Turn the moment into a day for the comparison, or use a range with two ends.
? Start with `visits`, join `visitors`, then `companies`.
? The condition is `came_at::date = '2026-11-09'`.
? `SELECT v.full_name, c.name, x.came_at FROM visits x JOIN visitors v ON v.id = x.visitor_id JOIN companies c ON c.id = v.company_id WHERE x.came_at::date = '2026-11-09';`
! SELECT v.full_name, c.name, x.came_at FROM visits x JOIN visitors v ON v.id = x.visitor_id
! JOIN companies c ON c.id = v.company_id WHERE x.came_at::date = '2026-11-09';
~ cmd /came_at\s*=\s*'2026-11-09'/i: That means exactly midnight. Compare the day: `came_at::date = '2026-11-09'`.
~ cmd /from visits_raw/i: Use your new tables. The old list goes into the bin soon.
## casc > When the parent goes
You delete one row in `visitors`, and his visits go with it, because you decided so with `CASCADE`. The server only says `DELETE 1`. It does not mention the other rows, so know your keys before you delete.
? Delete him by his name or his `id`, then count the rows of `visits`.
? Karl had 3 of the 8 visits.
? `DELETE FROM visitors WHERE full_name = 'Karl Weiss';`, then `SELECT count(*) FROM visits;` shows **5**.
! DELETE FROM visitors WHERE full_name = 'Karl Weiss';
! SELECT count(*) FROM visits;
~ ans 8: Delete him first, then count. If it is still 8, the key has no `ON DELETE CASCADE`.
~ ans 4: That is the number of visitors that are left. Count the rows of `visits`.
