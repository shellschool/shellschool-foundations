create table t(id int, name text);
insert into t values (1,'a'),(2,E'two\nlines'),(3,null),(4,E'tab\there');
select * from t;
\pset null '(null)'
select * from t;
\pset border 2
select * from t;
\x
select * from t;
select id from t where id=1;
\pset border 1
select id from t where id=1;
select id as averyveryverylongcolumnname from t where id=1;
\pset border 0
select * from t where id < 3;
\x
select * from t;
\pset border 1
\a
select * from t;
\t
select * from t;
\a
select * from t;
\t
\pset format csv
select * from t;
\pset format html
select * from t where id=1;
\pset format aligned
\pset linestyle unicode
select * from t;
\pset border 2
select * from t;
\pset title 'My title'
select * from t where false;
\pset
\echo hello :foo 'x y'
\set foo 3
select * from t where id = :foo;
\set n 'a'
select :'n', :"n" from (select 1 as a) z;
\pset linestyle ascii
\pset border 1
select 1 as x \gset
\echo :x
select 1;select 2;
select 1 \; select 2;
select 1 \gx
select 'very long' as "Mixed Case", 1.5::float8, 'x'::char(5), 'é' as u;
copy t to stdout;
copy t to stdout with (format csv, header);
copy t from stdin;
7	seven
8	\N
\.
select * from t order by id desc limit 2;
copy t from stdin with csv;
9,"a,b"
x,1
\.
\timing off
insert into t select 10, 'x' returning id;
create table if not exists t(id int);
drop table if exists nope;
truncate t;
begin; insert into t values (1,'z'); savepoint a; insert into t values(2,'q'); rollback to a; commit; select * from t;
commit;
rollback;
abort
;
create or replace view vv as select * from t; alter table t add column e int not null default 5; select * from t; alter table t drop column name;
alter table t drop column name cascade;
alter table t rename column e to f; alter table t rename to tt; \d tt
create type mood as enum ('sad','ok','happy'); create table p(m mood, j jsonb, u uuid, ts timestamptz default now(), ip inet, a int[]); insert into p values ('ok','{"a":1,"b":[1,2]}','a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11','2026-01-02 03:04:05+00','10.20.4.7','{1,2}'); select * from p; select j->'b'->>0, m > 'sad', ip << '10.20.4.0/24' from p; \d p
\dT
insert into p(m) values ('mad');
select '2026-01-31'::date + interval '1 month', age('2026-12-27','2000-02-29'), to_char(timestamp '2026-12-27 14:05:06','YYYY-MM-DD HH24:MI:SS Day Mon'), date_trunc('month', date '2026-12-27'), extract(dow from date '2026-12-27');
select g, sum(g) over (order by g), row_number() over (), lag(g) over (order by g) from generate_series(1,3) g;
with recursive r as (select 1 n union all select n+1 from r where n < 3) select * from r;
comment on table p is 'people'; comment on column p.m is 'mood'; \dt+ p
\d+ p
