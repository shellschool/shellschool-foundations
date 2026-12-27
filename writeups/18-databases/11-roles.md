# Roles and least privilege

Decide who may read and change what. Take a dangerous right away from an application, give a colleague exactly the columns that he needs, and close a door that let everybody in without a password.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/11-roles) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is wrong here?

### 1. Connect to `harbour` as the superuser `postgres`, with `sudo`

Your own role may not change others. The superuser `postgres` may. On the server itself, Linux proves who you are, so you become the Linux account `postgres` for this one program. The prompt ends with `#`, as a warning.

```
sudo -u postgres psql harbour
```

### 2. List the roles. One of them is a superuser and should not be. Which one?

A superuser can read and change everything, and even start programs on the server. There should be one such role, for people who look after the server. A role for an application with this attribute is a finding in every audit.

- The backslash command for roles has a **u** in it, for users.
- `\du`, and look for the word Superuser.

**Answer:** `shopapp`

### 3. Take that right away from the role. It must still be able to log in

`ALTER ROLE` changes the attributes of a role. Each attribute has an opposite with NO in front. From now on, normal rights count for the shop, and at the moment it has none. You will give it the right ones in a minute.

```
ALTER ROLE shopapp NOSUPERUSER;
```

### 4. One table can be read and changed by **everybody**. Which one?

In the list of rights, each entry has the form `who=rights/given by`. When nothing stands before the equals sign, it is for `PUBLIC`, and that means every role on this server, also those that are made next year.

- A backslash command lists the privileges of all tables: **d** and **p**.
- `\dp`, and look for a line that starts with `=`.

**Answer:** `staff`

### 5. Take all rights on that table away from everybody

`REVOKE` is the opposite of `GRANT`. `ALL` takes every kind of right in one go. The owner keeps his own rights, so nothing breaks for him. If something else breaks now, you have found out who depended on it.

```
REVOKE ALL ON staff FROM PUBLIC;
```

## Rights for a job

### 6. Make a role `sales_read` that cannot log in, and let it read `customers` and `shipments`, nothing more

A right should belong to a job, not to a person. So make a role for the job, without login, and give the rights to it. People come and go, the group stays.

```
CREATE ROLE sales_read NOLOGIN;
GRANT SELECT ON customers, shipments TO sales_read;
```

### 7. Make a role `simon` that can log in with the password `shellschool`, and make him a member of `sales_read`

Simon gets a role of his own, with login. He has no rights himself, he gets them as a member. In real life you would let him choose the password with `\password simon`, because a password in a statement can end up in a log.

```
CREATE ROLE simon LOGIN PASSWORD 'shellschool' IN ROLE sales_read;
```

### 8. Become `simon` for a moment, and try to read the table `staff`. The server must refuse

Never believe a right that you have not tried. `SET ROLE` lets you see the database through his eyes. Test what must work, and above all what must not work.

```
SET ROLE simon;
SELECT count(*) FROM shipments;
SELECT * FROM staff;
RESET ROLE;
```

### 9. Sales needs a phone list. Let `sales_read` see `first_name`, `last_name`, `team` and `job` of the staff, but not the salary

A right can stop at the column. Then a phone list is possible, and the salary stays secret. `SELECT *` will fail for this group, because the star means all columns, also the forbidden ones.

```
GRANT SELECT (first_name, last_name, team, job) ON staff TO sales_read;
```

### 10. The shop only has to read `customers`, and to read and add `shipments`. Give `shopapp` exactly that

Write down what the program does, and grant exactly that. The shop shows customers and adds shipments. It never deletes one. If somebody breaks into the shop, they cannot delete one either.

```
GRANT SELECT ON customers TO shopapp;
GRANT SELECT, INSERT ON shipments TO shopapp;
```

## Rows and doors

### 11. The role `depot_oslo` may read all 150 shipments. Limit it to those with the origin `NOOSL`

Row level security adds a hidden condition to every query of a role. First switch it on for the table. From then on, nobody but the owner sees anything, until a policy allows it. The policy names the role and the condition.

```
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
CREATE POLICY oslo_only ON shipments FOR SELECT TO depot_oslo USING (origin = 'NOOSL');
CREATE POLICY others ON shipments TO sales_read, shopapp USING (true);
```

### 12. Leave psql. One line in `pg_hba.conf` lets the whole world in without a password. Remove it or switch it off, and make the server read the file again

The method `trust` asks for nothing. Any computer that can reach this server may say "I am postgres", and it is believed. Read the comment above the line: temporary, two years ago. The first line that fits decides, so this one also beats the safe lines below it.

```
\q
sudo sed -i '/trust$/d' /etc/postgresql/16/main/pg_hba.conf
sudo systemctl reload postgresql
```

### 13. Prove that it works: connect as `simon` over the network to `localhost`, with his password

Over the network, also to `localhost`, the lines with `host` count. Now the first one that fits asks for a password with SCRAM. Before your change, this would have worked with any password, or none.

```
psql -h localhost -U simon harbour
```
