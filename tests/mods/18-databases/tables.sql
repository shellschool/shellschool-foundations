create table ships(id serial primary key, name varchar(40) not null unique, tonnage numeric(10,2) check (tonnage > 0), built date, active boolean default true, notes text);
insert into ships(name,tonnage,built) values ('Osprey',1200.5,'2001-04-03'),('Heron',900,'1999-12-31'),('Gull',null,null);
select * from ships;
\d ships
\d+ ships
\dt
\dt+
\d
\di
\di+
\ds
\d ships_id_seq
\d ships_pkey
create table cargo(id int generated always as identity primary key, ship_id int not null references ships(id) on delete cascade, what text, kg int default 0, val numeric(8,2) generated always as (kg * 1.5) stored, unique(ship_id, what));
\d cargo
\d ships
insert into cargo(ship_id,what,kg) values (1,'apples',10),(1,'iron',500),(2,'wool',30) returning *;
insert into cargo(ship_id,what,kg) values (9,'x',10);
insert into cargo(ship_id,what,kg) values (1,'apples',10);
insert into ships(name,tonnage) values ('Bad',-1);
insert into ships(name) values (null);
insert into ships(name,tonnage) values ('Osprey',3);
select s.name, c.what, c.kg from ships s join cargo c on c.ship_id = s.id order by 1,2;
select s.name, count(c.id), sum(c.kg) from ships s left join cargo c on c.ship_id = s.id group by s.name order by 1;
select name, kg from ships;
select nme from ships;
select * from shps;
select * form ships;
selct 1;
select name from ships where;
select name, count(*) from ships;
select 'abc;
';
select * from ships where name = "Osprey";
select 1/0;
select * from ships where id = 'x';
select avg(tonnage), max(name), min(built), count(distinct active) from ships;
delete from ships where id = 1;
select * from cargo;
drop table ships;
drop table ships cascade;
\dt
\x
select * from cargo;
\x
begin;
insert into cargo(ship_id, what) values (7,'z');
select 1/0;
select 1;
commit;
select * from cargo;
\du
\l
\dn
\dn+
create view v as select what, kg*2 as dbl from cargo where kg > 5;
\d v
\d+ v
\dv
select * from v;
create role reader login password 'x';
create role grp;
grant grp to reader;
grant select on cargo to reader;
grant update (kg) on cargo to grp;
\dp
\du
\drg
set role reader;
select * from cargo;
insert into cargo(ship_id, what) values (7,'z');
update cargo set kg = 1;
delete from cargo;
select * from v;
reset role;
\foo
\d nothere
select null as a, '' as b, true as c, 1.50 as d, now()::date - now()::date as e, array[1,2] as f;
select upper('a'), length('abc'), round(3.456,2), 7/2, 7%2, 7/2.0, 2^3, '5'+3, 'a'||1;
select * from generate_series(1,3) g;
values (1,'a'),(2,'b');
