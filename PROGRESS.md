# Module 18: Databases and SQL. Progress

Kit: `src/kits/sql`. Labs: `labs/18-databases` (16 labs, 200 tasks). Branch m18-databases. Never push.

## Decisions
- The engine imitates PostgreSQL 16 (Ubuntu 24.04), database collation C.UTF-8.
- `psql` swaps `term.lang` and `term.sh` of the terminal, so tests see an idle prompt. `\q` puts them back.
- Checks compare the learner's result rows with a reference query, or look at the state of the database.
- Invented names: Tablewright (graphical client), Kelp (document store).
- Lessons say what the simulation leaves out. Never commit docs/.

## Files
- Engine: types, parse, funcs, expr, plan, exec, db, sysviews. Server with log and settings: server.js. Practice data: seed.js, nightlog.js.
- Programs: psql.js, psqlhelp.js, table.js, cli.js, dump.js, tablewright.js, kelp.js, shop.js with minipy.js, shopfront.js.
- index.js: options of a lab and the atoms for checks are described at its top.

## Tests
- `node tests/mods/18-databases.test.mjs`: 700 random queries against stored answers of the real PostgreSQL 16, 6,000 broken statements, output of psql, dumps, the shop and Kelp.
- `node tests/mods/headless.mjs 18-databases/NN`: plays a lab without a browser.
- `tests/by-hand/18-databases.mjs`: browser steps for labs 01, 14 and 16.

## Known differences from the real PostgreSQL
- EXPLAIN: estimates differ a little. No merge join, no semi join: `IN (SELECT ...)` is shown as `hashed SubPlan`.
- `SET work_mem = 'abc'` is accepted. No functions, triggers or extensions written by the user.
