# What is wrong here?
## super > Roles
Your own role may not change others. The superuser `postgres` may. On the server itself, Linux proves who you are, so you become the Linux account `postgres` for this one program. The prompt ends with `#`, as a warning.
? The program is still psql. Another Linux user must start it.
? `sudo -u postgres` in front of a command runs it as that user.
? `sudo -u postgres psql harbour`, with the password `shellschool`.
! sudo -u postgres psql harbour
~ cmd /^psql\s+-U\s*postgres/i: The method `peer` compares your Linux account with the role, and you are `learner`. Use `sudo -u postgres`.
~ cmd /^sudo psql/: Then you are the Linux user root, and there is no role with that name. Write `sudo -u postgres psql harbour`.
## list > Roles
A superuser can read and change everything, and even start programs on the server. There should be one such role, for people who look after the server. A role for an application with this attribute is a finding in every audit.
? The backslash command for roles has a **u** in it, for users.
? `\du`, and look for the word Superuser.
? `\du` shows two superusers. `postgres` is right, **shopapp** is not.
! \du
~ ans postgres: That one is the built-in superuser. Which other role has the same power?
~ ans backup: It has only `Replication`, which a backup program really needs.
## nosup > Roles
`ALTER ROLE` changes the attributes of a role. Each attribute has an opposite with NO in front. From now on, normal rights count for the shop, and at the moment it has none. You will give it the right ones in a minute.
? You change an existing role. The attribute has a NO in front.
? `ALTER ROLE shopapp ...`
? `ALTER ROLE shopapp NOSUPERUSER;`
! ALTER ROLE shopapp NOSUPERUSER;
~ cmd /drop role/i: The shop still needs its role. Change it, do not remove it.
~ cmd /nologin/i: The shop must be able to connect. Only the superuser attribute has to go.
## wide > Rights on objects
In the list of rights, each entry has the form `who=rights/given by`. When nothing stands before the equals sign, it is for `PUBLIC`, and that means every role on this server, also those that are made next year.
? A backslash command lists the privileges of all tables: **d** and **p**.
? `\dp`, and look for a line that starts with `=`.
? `\dp` shows `=arwdDxt/learner` for the table **staff**. That is the one with the salaries.
! \dp
~ ans shipments: There, only `depot_oslo` has an extra right to read. Look for an entry with nothing before the `=`.
## revoke > Rights on objects
`REVOKE` is the opposite of `GRANT`. `ALL` takes every kind of right in one go. The owner keeps his own rights, so nothing breaks for him. If something else breaks now, you have found out who depended on it.
? Take **from** somebody. Everybody has a name in SQL.
? `REVOKE ALL ON staff FROM ...`
? `REVOKE ALL ON staff FROM PUBLIC;`
! REVOKE ALL ON staff FROM PUBLIC;
~ cmd /revoke select/i: That leaves the rights to change and delete. Use `ALL`.
~ if sql(SELECT count(*) > 0 FROM information_schema.table_privileges WHERE grantee = 'PUBLIC' AND table_schema = 'public'): `PUBLIC` still has rights on a table. `\dp` shows which.
# Rights for a job
## group > Roles
A right should belong to a job, not to a person. So make a role for the job, without login, and give the rights to it. People come and go, the group stays.
? Two statements: one makes the role, one gives it the right to read two tables.
? `GRANT SELECT ON customers, shipments TO sales_read;`
? `CREATE ROLE sales_read NOLOGIN;` and then `GRANT SELECT ON customers, shipments TO sales_read;`
! CREATE ROLE sales_read NOLOGIN;
! GRANT SELECT ON customers, shipments TO sales_read;
~ cmd /grant all/i: `ALL` includes changing and deleting. The job is to read: `SELECT`. Take the rest back with `REVOKE`.
~ if sql(SELECT rolcanlogin FROM pg_roles WHERE rolname = 'sales_read'): The group can log in. Change that with `ALTER ROLE sales_read NOLOGIN;`.
## user > Roles
Yusuf gets a role of his own, with login. He has no rights himself, he gets them as a member. In real life you would let him choose the password with `\password yusuf`, because a password in a statement can end up in a log.
? `CREATE ROLE yusuf` with two attributes, and a membership.
? `LOGIN PASSWORD '...'` and at the end `IN ROLE sales_read`.
? `CREATE ROLE yusuf LOGIN PASSWORD 'shellschool' IN ROLE sales_read;`
! CREATE ROLE yusuf LOGIN PASSWORD 'shellschool' IN ROLE sales_read;
~ cmd /password\s+shellschool/i: The password is a text and needs single quotes.
~ if sql(SELECT NOT pg_has_role('yusuf', 'sales_read', 'MEMBER')): He exists, but he is not in the group. `GRANT sales_read TO yusuf;`
~ if sql(SELECT NOT rolcanlogin FROM pg_roles WHERE rolname = 'yusuf'): He cannot log in. `ALTER ROLE yusuf LOGIN;`
## test > Testing
Never believe a right that you have not tried. `SET ROLE` lets you see the database through his eyes. Test what must work, and above all what must not work.
? Change your role, then read the table.
? `SET ROLE yusuf;`, and then a `SELECT` on `staff`.
? `SET ROLE yusuf;` then `SELECT * FROM staff;` then `RESET ROLE;`
! SET ROLE yusuf;
! SELECT count(*) FROM shipments;
! SELECT * FROM staff;
! RESET ROLE;
~ cmd /^select .* from staff/i: If you see the rows, you are still the superuser. `SET ROLE yusuf;` comes first.
## col > Rights on objects
A right can stop at the column. Then a phone list is possible, and the salary stays secret. `SELECT *` will fail for this group, because the star means all columns, also the forbidden ones.
? It is a normal `GRANT SELECT`, with a list of columns behind the word `SELECT`.
? You must be the superuser again: `RESET ROLE;`. Then `GRANT SELECT (first_name, ...) ON staff TO ...`
? `GRANT SELECT (first_name, last_name, team, job) ON staff TO sales_read;`
! GRANT SELECT (first_name, last_name, team, job) ON staff TO sales_read;
~ if sql(SELECT has_table_privilege('sales_read', 'staff', 'SELECT')): Now the group can read the whole table, with the salaries. `REVOKE SELECT ON staff FROM sales_read;` and grant the columns only.
~ if failedLike(/grant[^]*(permission denied|must be owner)/i): You are still `yusuf`. Type `RESET ROLE;` first.
## app > Rights on objects
Write down what the program does, and grant exactly that. The shop shows customers and adds shipments. It never deletes one. If somebody breaks into the shop, they cannot delete one either.
? Two tables with different rights, so two statements.
? `SELECT` on `customers`, and `SELECT, INSERT` on `shipments`.
? `GRANT SELECT ON customers TO shopapp;` and `GRANT SELECT, INSERT ON shipments TO shopapp;`
! GRANT SELECT ON customers TO shopapp;
! GRANT SELECT, INSERT ON shipments TO shopapp;
~ if sql(SELECT has_table_privilege('shopapp', 'shipments', 'UPDATE,DELETE') FROM pg_roles WHERE rolname = 'shopapp' AND NOT rolsuper): That is too much. The shop never changes or deletes a shipment. `REVOKE UPDATE, DELETE, TRUNCATE ON shipments FROM shopapp;`
~ cmd /grant select, insert on customers/i: The shop only reads customers. It adds shipments.
# Rows and doors
## rls > Rights on rows
Row level security adds a hidden condition to every query of a role. First switch it on for the table. From then on, nobody but the owner sees anything, until a policy allows it. The policy names the role and the condition.
? Two statements: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`, and then `CREATE POLICY`.
? `CREATE POLICY oslo_only ON shipments FOR SELECT TO depot_oslo USING (...)`, with the condition for the origin.
? `ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;` then `CREATE POLICY oslo_only ON shipments FOR SELECT TO depot_oslo USING (origin = 'NOOSL');`
! ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
! CREATE POLICY oslo_only ON shipments FOR SELECT TO depot_oslo USING (origin = 'NOOSL');
! CREATE POLICY others ON shipments TO sales_read, shopapp USING (true);
~ if sql(SET ROLE depot_oslo; SELECT count(*) = 0 FROM shipments): Now the role sees nothing. Row security is on, but no policy lets it see its own rows.
~ if sql(SELECT count(*) = 1 AND bool_and(NOT rowsecurity) FROM pg_tables WHERE tablename = 'shipments' AND EXISTS (SELECT 1 FROM pg_policies)): The policy is there, but it sleeps. Switch it on: `ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;`
## hba > Who may connect
The method `trust` asks for nothing. Any computer that can reach this server may say "I am postgres", and it is believed. Read the comment above the line: temporary, two years ago. The first line that fits decides, so this one also beats the safe lines below it.
? Leave psql with `\q`. The file belongs to `postgres`, so you need `sudo` to change it.
? `sudo nano /etc/postgresql/16/main/pg_hba.conf`. Delete the line with `trust`, or put a `#` in front of it. Then reload the service.
? `sudo sed -i '/trust/d' /etc/postgresql/16/main/pg_hba.conf`, then `sudo systemctl reload postgresql`.
! \q
! sudo sed -i '/trust$/d' /etc/postgresql/16/main/pg_hba.conf
! sudo systemctl reload postgresql
~ if !has(/etc/postgresql/16/main/pg_hba.conf, /^host.*trust/): The file is right. But the server still works with the old one. `sudo systemctl reload postgresql`
~ cmd /chmod|chown/: The rights of the file are fine. Use `sudo` to change it.
~ if ranLike(/pg_reload_conf/i): The server has read the file again. If the task is still open, there is a line with `trust` left.
## login > Who may connect
Over the network, also to `localhost`, the lines with `host` count. Now the first one that fits asks for a password with SCRAM. Before your change, this would have worked with any password, or none.
? psql has options for the host and for the user.
? `-h localhost` and `-U yusuf`. The database comes last.
? `psql -h localhost -U yusuf harbour`, with the password `shellschool`.
! psql -h localhost -U yusuf harbour
~ cmd /^psql -U yusuf harbour/: Without `-h localhost` you use the socket, and there the method `peer` compares Linux names. Add `-h localhost`.
~ cmd /^psql.*-p\s*shell/i: `-p` is the port. The password is asked for by itself.
