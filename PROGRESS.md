# Module 18: Databases and SQL. Progress

Kit: `src/kits/sql`. Labs: `labs/18-databases`. Branch m18-databases. Never push.

## Decisions
- Engine imitates PostgreSQL 16 (Ubuntu 24.04), database collation C.UTF-8.
- `psql` swaps `term.lang` and `term.sh` of the terminal, so tests see an idle prompt. `\q` puts them back.
- Checks compare the learner's result rows with a reference query, or look at the state of the database.
- Invented names: Tablewright (workbench window), Kelp (document store).
- Lessons say what the simulation leaves out. Never commit docs/.
- Real PostgreSQL 16 for comparison: `/tmp/pg18/ctl.sh start|stop` (port 5518, socket /tmp/pg18, user postgres). Stop it when not needed.
- Comparison scripts were in /tmp/cmp (run.sh runs a .sql file through both).
- Live board: see the last section of AUTHORING.md, number 18, plan 15.

## Done
- Engine: types, parse, funcs, expr, plan, exec, db, sysviews. Four long scripts give the same text as the real psql, except for a few corners. Fuzzed.
- psql.js (logic), table.js (output), psqlhelp.js

## Next
- [ ] cli.js (psql, pg_dump, pg_restore...), seed.js (Harbourline data), index.js (kit)
- [ ] workbench window, document store, shop for the injection lab
- [ ] labs: 1 tables, 2 filtering, 3 sorting, 4 joins, 5 aggregates, 6 subqueries, 7 changing data, 8 design and keys, 9 transactions, 10 indexes, 11 roles, 12 backups, 13 logs, 14 injection, 15 NoSQL, 16 case file
