# Module 18: Databases and SQL. Progress

Kit: `src/kits/sql`. Labs: `labs/18-databases`. Branch m18-databases. Never push.

## Decisions
- Engine imitates PostgreSQL 16 (Ubuntu 24.04), database collation C.UTF-8 (sorting by code point, like SQLite, so the two can be compared).
- `psql` does not run a loop inside the command. It swaps `term.lang` and `term.sh` of the terminal, so tests see an idle prompt. `\q` puts them back.
- Checks compare the learner's result rows with a reference query: `result(SELECT ...)`.
- Invented names: Tablewright (workbench window), Kelp (document store).
- docs/ in the working tree comes from builds. Never commit it.

- Rule of the owner (26 Dec): like the original. psql output, prompts and errors exactly like the real psql 16. The workbench is organised like the common clients: connection tree, editor tabs, result grid, messages, explain plan. Lessons say what the simulation leaves out.
- Memory: node with --max-old-space-size=1200. Limits in the engine (rows, recursion, text size).
- A real PostgreSQL 16 is installed in the workspace. Private test server: `/tmp/pg18/ctl.sh start|stop` (port 5518, socket /tmp/pg18, user postgres). Stop it when not needed. If /tmp was cleared: initdb with --locale=C.UTF-8 again.

## Done
(nothing yet)

## Next
- [ ] engine: types, lexer, parser, planner, executor, catalog
- [ ] psql, workbench, document store
- [ ] tests against sqlite3
- [ ] labs 1 to 15
