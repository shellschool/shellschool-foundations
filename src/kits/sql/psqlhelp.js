// Help texts of psql: the commands that this simulation has, in the order of the real program, in our own words.
export const HELPQ = String.raw`General
  \errverbose            the last error again, with every detail
  \g [FILE]              run the query (and send the result to FILE)
  \gdesc                 show the columns of the result
  \gexec                 run the query, then run every value in its result
  \gset [PREFIX]         run the query and keep the result in variables
  \gx                    like \g, with expanded output
  \q                     quit psql
  \watch [SEC]           run the query again every SEC seconds

Help
  \? [commands]          this list
  \? options             options of the command line
  \? variables           special variables
  \h [NAME]              syntax of an SQL command, * for all

Query Buffer
  \e [FILE]              change the query or a file in the editor
  \p                     show the query buffer
  \r                     empty the query buffer
  \s                     show the history
  \w FILE                write the query buffer to a file

Input/Output
  \copy ...              SQL COPY with files of this computer (the client)
  \echo [-n] [STRING]    write text to the output
  \i FILE                run the commands in a file
  \o [FILE]              send results to a file
  \qecho [-n] [STRING]   write text to where \o sends results
  \warn [-n] [STRING]    write text to the error output

Conditional
  \if EXPR               begin a conditional block
  \elif EXPR             another case
  \else                  the last case
  \endif                 end of the block

Informational
  (options: S = system objects too, + = more detail)
  \d[S+]                 list tables, views and sequences
  \d[S+]  NAME           describe a table, view, sequence or index
  \ddp    [PATTERN]      list default privileges
  \di[S+] [PATTERN]      list indexes
  \dm[S+] [PATTERN]      list materialized views
  \dn[S+] [PATTERN]      list schemas
  \dp[S]  [PATTERN]      list who may do what with tables
  \drg[S] [PATTERN]      list which role is a member of which
  \ds[S+] [PATTERN]      list sequences
  \dt[S+] [PATTERN]      list tables
  \dT[S+] [PATTERN]      list data types
  \du[S+] [PATTERN]      list roles
  \dv[S+] [PATTERN]      list views
  \dx[+]  [PATTERN]      list extensions
  \dconfig [PATTERN]     list settings
  \l[+]   [PATTERN]      list databases
  \sv     VIEWNAME       show the definition of a view
  \z[S]   [PATTERN]      same as \dp

Formatting
  \a                     change between unaligned and aligned output
  \C [STRING]            set a title for tables
  \f [STRING]            field separator for unaligned output
  \H                     HTML output on or off
  \pset [NAME [VALUE]]   set an option of the output
                         (border|csv_fieldsep|expanded|fieldsep|footer|format|
                         linestyle|null|pager|recordsep|tableattr|title|
                         tuples_only)
  \t [on|off]            only rows, no heads and no footer
  \x [on|off|auto]       expanded output (one line per column)

Connection
  \c[onnect] {[DBNAME|- USER|- HOST|- PORT|-]}
                         connect to another database
  \conninfo              show the current connection
  \encoding              show the encoding
  \password [USERNAME]   change a password safely

Operating System
  \cd [DIR]              change the folder
  \prompt [TEXT] NAME    ask for the value of a variable
  \timing [on|off]       show how long commands take
  \! COMMAND             run a command in the shell

Variables
  \set [NAME [VALUE]]    set a variable, or list all
  \unset NAME            delete a variable
`;
export const USAGE = `psql is the interactive terminal of PostgreSQL.

Usage:
  psql [OPTION]... [DBNAME [USERNAME]]

General options:
  -c, --command=COMMAND    run one command (SQL or internal) and exit
  -d, --dbname=DBNAME      name of the database
  -f, --file=FILENAME      run the commands in a file, then exit
  -l, --list               list the databases, then exit
  -v, --set=, --variable=NAME=VALUE
                           set psql variable NAME to VALUE
                           (for example, -v ON_ERROR_STOP=1)
  -V, --version            show the version, then exit
  -X, --no-psqlrc          do not read ~/.psqlrc
  -1, --single-transaction run everything as one transaction
  -?, --help               this help, then exit

Input and output options:
  -a, --echo-all           show all input
  -e, --echo-queries       show commands before they run
  -o, --output=FILENAME    send results to a file
  -q, --quiet              no messages, only results

Output format options:
  -A, --no-align           unaligned output
      --csv                CSV output
  -F, --field-separator=STRING
                           field separator for unaligned output (default "|")
  -H, --html               HTML output
  -P, --pset=VAR[=ARG]     set an output option, see \\pset
  -t, --tuples-only        rows only
  -x, --expanded           expanded output

Connection options:
  -h, --host=HOSTNAME      server, or folder of the socket
  -p, --port=PORT          port of the server (default "5432")
  -U, --username=USERNAME  user name for the database
  -w, --no-password        never ask for a password
  -W, --password           ask for a password
`;
const W = '[ WITH query_name AS (select) [, ...] ]';
export const HELP = {
  'SELECT': ['read rows from tables or views', `${W}
SELECT [ ALL | DISTINCT [ ON (expression [, ...]) ] ]
    { * | expression [ [ AS ] output_name ] } [, ...]
    [ FROM from_item [, ...] ]
    [ WHERE condition ]
    [ GROUP BY expression [, ...] ]
    [ HAVING condition ]
    [ { UNION | INTERSECT | EXCEPT } [ ALL ] select ]
    [ ORDER BY expression [ ASC | DESC ] [ NULLS { FIRST | LAST } ] [, ...] ]
    [ LIMIT count ]
    [ OFFSET start ]
    [ FOR { UPDATE | SHARE } [ NOWAIT | SKIP LOCKED ] ]

from_item is one of:
    table_name [ [ AS ] alias ]
    ( select ) [ AS ] alias
    from_item { [ INNER ] JOIN | { LEFT | RIGHT | FULL } [ OUTER ] JOIN }
        from_item { ON condition | USING (column [, ...]) }
    from_item CROSS JOIN from_item`],
  'INSERT': ['add rows to a table', `${W}
INSERT INTO table_name [ (column_name [, ...]) ]
    { DEFAULT VALUES | VALUES ( { expression | DEFAULT } [, ...] ) [, ...] | query }
    [ ON CONFLICT [ (column_name) ] { DO NOTHING | DO UPDATE SET column = value [, ...] } ]
    [ RETURNING { * | expression } [, ...] ]`],
  'UPDATE': ['change rows of a table', `${W}
UPDATE table_name [ [ AS ] alias ]
    SET column_name = { expression | DEFAULT } [, ...]
    [ FROM from_item [, ...] ]
    [ WHERE condition ]
    [ RETURNING { * | expression } [, ...] ]`],
  'DELETE': ['remove rows from a table', `${W}
DELETE FROM table_name [ [ AS ] alias ]
    [ USING from_item [, ...] ]
    [ WHERE condition ]
    [ RETURNING { * | expression } [, ...] ]`],
  'TRUNCATE': ['remove all rows of a table at once', 'TRUNCATE [ TABLE ] table_name [, ...] [ RESTART IDENTITY ] [ CASCADE | RESTRICT ]'],
  'CREATE TABLE': ['make a new table', `CREATE [ TEMPORARY | UNLOGGED ] TABLE [ IF NOT EXISTS ] table_name (
    { column_name data_type [ column_constraint [ ... ] ] | table_constraint } [, ...]
)

column_constraint is:
    [ CONSTRAINT name ]
    { NOT NULL | NULL | DEFAULT expression | CHECK (condition) | UNIQUE | PRIMARY KEY |
      GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY |
      GENERATED ALWAYS AS (expression) STORED |
      REFERENCES other_table [ (column) ] [ ON DELETE action ] [ ON UPDATE action ] }

table_constraint is:
    [ CONSTRAINT name ]
    { CHECK (condition) | UNIQUE (column [, ...]) | PRIMARY KEY (column [, ...]) |
      FOREIGN KEY (column [, ...]) REFERENCES other_table [ (column [, ...]) ]
        [ ON DELETE action ] [ ON UPDATE action ] }

action is: NO ACTION | RESTRICT | CASCADE | SET NULL | SET DEFAULT`],
  'CREATE TABLE AS': ['make a new table from the result of a query', 'CREATE [ TEMPORARY ] TABLE [ IF NOT EXISTS ] table_name AS query'],
  'ALTER TABLE': ['change the definition of a table', `ALTER TABLE [ IF EXISTS ] name action [, ...]
ALTER TABLE name RENAME [ COLUMN ] column_name TO new_name
ALTER TABLE name RENAME TO new_name

action is one of:
    ADD [ COLUMN ] column_name data_type [ column_constraint [ ... ] ]
    DROP [ COLUMN ] [ IF EXISTS ] column_name [ CASCADE ]
    ALTER [ COLUMN ] column_name TYPE data_type [ USING expression ]
    ALTER [ COLUMN ] column_name { SET DEFAULT expression | DROP DEFAULT }
    ALTER [ COLUMN ] column_name { SET | DROP } NOT NULL
    ADD table_constraint
    DROP CONSTRAINT constraint_name [ CASCADE ]
    { ENABLE | DISABLE | FORCE | NO FORCE } ROW LEVEL SECURITY
    OWNER TO role_name`],
  'DROP TABLE': ['remove a table', 'DROP TABLE [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]'],
  'CREATE INDEX': ['make a new index', `CREATE [ UNIQUE ] INDEX [ CONCURRENTLY ] [ [ IF NOT EXISTS ] name ] ON table_name [ USING method ]
    ( { column_name | (expression) } [ ASC | DESC ] [ NULLS { FIRST | LAST } ] [, ...] )
    [ INCLUDE (column_name [, ...]) ]
    [ WHERE condition ]`],
  'DROP INDEX': ['remove an index', 'DROP INDEX [ CONCURRENTLY ] [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]'],
  'CREATE VIEW': ['make a new view', 'CREATE [ OR REPLACE ] VIEW name [ (column_name [, ...]) ] AS query'],
  'DROP VIEW': ['remove a view', 'DROP VIEW [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]'],
  'CREATE MATERIALIZED VIEW': ['make a view that stores its rows', 'CREATE MATERIALIZED VIEW [ IF NOT EXISTS ] name AS query'], 'REFRESH MATERIALIZED VIEW': ['fill a materialized view again', 'REFRESH MATERIALIZED VIEW name'],
  'CREATE SCHEMA': ['make a new schema', 'CREATE SCHEMA [ IF NOT EXISTS ] name [ AUTHORIZATION role_name ]'], 'DROP SCHEMA': ['remove a schema', 'DROP SCHEMA [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]'],
  'CREATE DATABASE': ['make a new database', 'CREATE DATABASE name [ OWNER role_name ] [ TEMPLATE template ]'], 'DROP DATABASE': ['remove a database', 'DROP DATABASE [ IF EXISTS ] name'], 'CREATE SEQUENCE': ['make a new sequence', 'CREATE SEQUENCE [ IF NOT EXISTS ] name [ INCREMENT [ BY ] n ] [ START [ WITH ] n ]'], 'CREATE TYPE': ['make a new data type', "CREATE TYPE name AS ENUM ( [ 'label' [, ...] ] )"],
  'CREATE ROLE': ['make a new role', `CREATE ROLE name [ [ WITH ] option [ ... ] ]

option is one of:
    SUPERUSER | NOSUPERUSER | CREATEDB | NOCREATEDB | CREATEROLE | NOCREATEROLE
    INHERIT | NOINHERIT | LOGIN | NOLOGIN | REPLICATION | BYPASSRLS
    CONNECTION LIMIT n | PASSWORD 'password' | VALID UNTIL 'timestamp'
    IN ROLE role_name [, ...]`],
  'CREATE USER': ['make a new role that may log in', 'CREATE USER name [ [ WITH ] option [ ... ] ]\n\nThe options are those of CREATE ROLE. LOGIN is already on.'], 'ALTER ROLE': ['change a role', 'ALTER ROLE name [ WITH ] option [ ... ]\nALTER ROLE name RENAME TO new_name\nALTER ROLE name SET parameter = value'], 'DROP ROLE': ['remove a role', 'DROP ROLE [ IF EXISTS ] name [, ...]'],
  'GRANT': ['give privileges, or membership in a role', `GRANT { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER } [, ...] | ALL [ PRIVILEGES ]
    ON { [ TABLE ] table_name [, ...] | ALL TABLES IN SCHEMA schema_name [, ...] }
    TO role_name [, ...] [ WITH GRANT OPTION ]

GRANT { SELECT | INSERT | UPDATE | REFERENCES } (column_name [, ...]) ON table_name TO role_name
GRANT { USAGE | SELECT | UPDATE } ON SEQUENCE sequence_name TO role_name
GRANT { CREATE | CONNECT | TEMPORARY } ON DATABASE database_name TO role_name
GRANT { CREATE | USAGE } ON SCHEMA schema_name TO role_name
GRANT role_name [, ...] TO role_name [, ...] [ WITH ADMIN OPTION ]`],
  'REVOKE': ['take privileges away', `REVOKE [ GRANT OPTION FOR ] { privilege [, ...] | ALL [ PRIVILEGES ] }
    ON { [ TABLE ] table_name | SCHEMA name | DATABASE name | ALL TABLES IN SCHEMA name }
    FROM role_name [, ...] [ CASCADE | RESTRICT ]
REVOKE role_name [, ...] FROM role_name [, ...]`],
  'ALTER DEFAULT PRIVILEGES': ['set the privileges of tables that are made later', 'ALTER DEFAULT PRIVILEGES [ FOR ROLE role_name ] [ IN SCHEMA schema_name ]\n    { GRANT privilege [, ...] ON { TABLES | SEQUENCES } TO role_name | REVOKE ... }'], 'ALTER SYSTEM': ['change a setting of the server', 'ALTER SYSTEM SET parameter = value\nALTER SYSTEM RESET parameter'],
  'CREATE POLICY': ['make a row-level security policy', 'CREATE POLICY name ON table_name\n    [ AS { PERMISSIVE | RESTRICTIVE } ]\n    [ FOR { ALL | SELECT | INSERT | UPDATE | DELETE } ]\n    [ TO role_name [, ...] ]\n    [ USING (condition) ]\n    [ WITH CHECK (condition) ]'], 'DROP POLICY': ['remove a policy', 'DROP POLICY [ IF EXISTS ] name ON table_name'], 'SET ROLE': ['become another role in this session', 'SET ROLE role_name\nRESET ROLE'],
  'BEGIN': ['start a transaction', 'BEGIN [ TRANSACTION ] [ ISOLATION LEVEL { SERIALIZABLE | REPEATABLE READ | READ COMMITTED } ] [ READ ONLY ]'], 'COMMIT': ['keep the changes of the transaction', 'COMMIT [ TRANSACTION ]'], 'ROLLBACK': ['undo the changes of the transaction', 'ROLLBACK [ TRANSACTION ]\nROLLBACK TO [ SAVEPOINT ] savepoint_name'], 'SAVEPOINT': ['mark a point inside a transaction', 'SAVEPOINT savepoint_name'], 'LOCK': ['lock a table', 'LOCK [ TABLE ] name [ IN lockmode MODE ] [ NOWAIT ]'],
  'EXPLAIN': ['show how a query is run', 'EXPLAIN [ ( option [, ...] ) ] statement\nEXPLAIN [ ANALYZE ] [ VERBOSE ] statement\n\noption is one of: ANALYZE, VERBOSE, COSTS, BUFFERS, TIMING, SUMMARY, FORMAT { TEXT | JSON }'], 'ANALYZE': ['collect statistics for the planner', 'ANALYZE [ table_name [, ...] ]'], 'VACUUM': ['clean up deleted rows', 'VACUUM [ ( { FULL | ANALYZE | VERBOSE } [, ...] ) ] [ table_name [, ...] ]'],
  'COPY': ['move rows between a table and a file', "COPY table_name [ (column [, ...]) ] FROM { 'filename' | STDIN } [ [ WITH ] ( option [, ...] ) ]\nCOPY { table_name [ (column [, ...]) ] | (query) } TO { 'filename' | STDOUT } [ [ WITH ] ( option [, ...] ) ]\n\noption is one of: FORMAT { text | csv }, HEADER, DELIMITER 'x', NULL 'text'"],
  'PREPARE': ['prepare a statement with parameters', 'PREPARE name [ (data_type [, ...]) ] AS statement'], 'EXECUTE': ['run a prepared statement', 'EXECUTE name [ (value [, ...]) ]'], 'DEALLOCATE': ['forget a prepared statement', 'DEALLOCATE { name | ALL }'], 'COMMENT': ['describe an object', "COMMENT ON { TABLE | COLUMN | DATABASE | SCHEMA | ROLE | VIEW | INDEX } name IS 'text'"], 'SET': ['change a setting of the session', 'SET [ LOCAL ] parameter = value'], 'SHOW': ['show a setting', 'SHOW { parameter | ALL }'], 'VALUES': ['calculate rows', 'VALUES ( expression [, ...] ) [, ...]'],
};
