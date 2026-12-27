# Backups and restore

Disks die, people forget a `WHERE`, and criminals encrypt whole companies. A backup is the only thing that helps against all three. But only if it exists, if it is complete, if somebody can find it, and if somebody has practised how to bring it back.

## What you'll learn
- How to save a database with `pg_dump`
- How to restore everything, or a single table
- What is **not** in a dump
- How to protect, test and schedule backups

## Two kinds of dumps
`pg_dump` connects like any other client, reads everything in one transaction and writes it to a file. The database stays in use, and all tables fit together, because the dump shows one single moment.

| | Plain text | Custom format |
|---|---|---|
| Command | `pg_dump harbour > harbour.sql` | `pg_dump -Fc -f harbour.dump harbour` |
| Content | SQL statements, readable | a compressed archive |
| Restore with | `psql -d target -f harbour.sql` | `pg_restore -d target harbour.dump` |
| One table only | by hand, painful | `-t name` |
| Good for | small databases, looking inside | everything else |

The text file has a clear order: first the tables, then the rows with `COPY ... FROM stdin`, and at the end keys, indexes and rights. That way the loading is fast, and foreign keys do not get in the way.

Useful options of `pg_dump`: `-s` only the structure, `-a` only the data, `-t ships` only one table, `-O` without owners.

**Never copy the files under `/var/lib/postgresql` while the server runs.** They change while you copy, and the copy is worthless.

## Restoring
```
createdb harbour_test
pg_restore -d harbour_test harbour.dump
```
Restore into a **new, empty database** first. Look at it, compare, and only then decide what to do with the real one. This is also how you test a backup.

| Option of `pg_restore` | Does |
|---|---|
| `-l` | lists the contents, restores nothing |
| `-d name` | restores into this database |
| `-t invoices` | only this table |
| `-a` | only the rows. The table exists already |
| `-c --if-exists` | drops the objects first |
| `-1` | all or nothing, in one transaction |

If the table still exists and only the rows are lost, use `-a -t invoices`. Without `-a`, it tries to make the table again and reports that it is there already.

## What is missing in a dump
A dump holds **one database**. Roles and their passwords belong to the whole server, so they are not in it. Save them separately:
```
sudo -u postgres pg_dumpall --globals-only > roles.sql
```
The settings in `/etc/postgresql` are missing as well. Without the roles, a restore on a new server ends in a long list of errors: *role "sales_read" does not exist*.

In `roles.sql` stand the scrambled passwords of all roles that have one. They look like `SCRAM-SHA-256$4096:...`. Nobody can read them directly, but an attacker can try to guess them on his own computer, without any limit.

## A backup is a copy of all secrets
The dump has every row, and no `GRANT` protects it any more. Many of the largest data leaks were backup files in a public folder.
- `chmod 600`, so that only the owner can read it.
- A folder that others cannot even list.
- Encrypt copies that leave the building.
- Delete old ones. Data that you had to delete by law must not live on in a dump of 2019.

## A plan
| Question | Name | Example |
|---|---|---|
| How much work may be lost? | **recovery point** (RPO) | one day |
| How long may it take until we work again? | **recovery time** (RTO) | four hours |

**3-2-1** is the usual rule: three copies, on two kinds of storage, one of them somewhere else. Today people add: one that nobody can change, not even an administrator, because of ransomware.

Let the computer do it. A line in the crontab:
```
30 2 * * * pg_dump -Fc -f /home/learner/nightly.dump harbour
```
The five fields are minute, hour, day, month and weekday. A file with a fixed name is overwritten each night. Real scripts put the date into the name and remove old files. In a crontab, a `%` must be written as `\%`.

**Test on a schedule as well.** A script can restore the newest file each week, count some rows and send a mail. A file can have the right name and be cut off in the middle, because the disk was full that night.

For large and busy databases there is a second way: a copy of all files with `pg_basebackup`, plus the **write-ahead log**, in which the server writes down every change. With both, you can go back to any minute, for example to the one before the `DELETE`. This is called point-in-time recovery. It is not part of this simulation.

## Walkthrough
1. `pg_dump harbour > harbour.sql`
2. `less harbour.sql`, then `grep -c '^COPY' harbour.sql`
3. `pg_dump -Fc -f harbour.dump harbour`
4. `pg_restore -l harbour.dump`
5. `createdb harbour_test`, then `pg_restore -d harbour_test harbour.dump`
6. `psql harbour -c "DELETE FROM invoices;"`
7. `pg_restore -a -t invoices -d harbour harbour.dump`
8. `sudo -u postgres pg_dumpall --globals-only > roles.sql`
9. `chmod 600 harbour.sql harbour.dump roles.sql`
10. `crontab -e`
11. `pg_restore -l` for each file in `/var/backups/db`.
12. `createdb check17`, restore, count.

## Further reading
- [Backup and restore](https://www.postgresql.org/docs/16/backup.html)
- [pg_dump](https://www.postgresql.org/docs/16/app-pgdump.html)
- [NIST SP 800-34, a guide to contingency planning](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
