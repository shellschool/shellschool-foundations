# Backups and restore

Save a database, prove that the copy works, then lose data on purpose and bring it back. Find out which of last week's backups would have let you down.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/12-backups) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Make a copy

### 1. Save the database `harbour` as SQL text in the file `harbour.sql` in your home folder

`pg_dump` writes a database as a long list of SQL statements. It is a program of the shell, not a command of psql. The text goes to the screen, so send it into a file with `>`.

```
pg_dump harbour > harbour.sql
```

### 2. Look into the file. How many tables bring their rows with a `COPY` command?

Open the file and scroll. First the tables, then the rows, then keys and indexes. Each table with rows has one `COPY` line, and the rows follow, with a tab between the values. You can read every customer in it, without any password.

- `less harbour.sql` lets you scroll. Counting is easier with another tool.
- `grep -c` counts lines. The ones that you want begin with `COPY`.

**Answer:** `6`

### 3. Save it once more, in the custom format, as `harbour.dump`

The custom format is smaller, and above all it is flexible. From one archive you can restore everything, or a single table, or only the structure. For a real backup, take this one.

```
pg_dump -Fc -f harbour.dump harbour
```

### 4. Show the list of contents of the archive. How many foreign keys (`FK CONSTRAINT`) are in it?

An archive has a table of contents. With `-l` you see it, and nothing is restored. It is also the quickest test: if the program can read the list, the file is at least not cut off at the start.

- `pg_restore` can list instead of restoring.
- `pg_restore -l harbour.dump`, and then count the right lines.

**Answer:** `7`

## Prove it

### 5. Make a new database `harbour_test` and restore the archive into it

Now the step that most companies forget. Restore into a new and empty database, so that nothing can break. If tables, rows and keys are there, you have a backup. Before that, you had a file.

```
createdb harbour_test
pg_restore -d harbour_test harbour.dump
```

### 6. Now the accident, on purpose: delete all rows of `invoices` in `harbour`

You have a tested copy, so you can afford an accident. Delete the rows of `invoices`. The table itself stays. This is what happens when somebody forgets the `WHERE`, and nobody notices until the accountant calls.

```
psql harbour -c "DELETE FROM invoices;"
```

### 7. Bring the rows of this one table back from your archive, and touch nothing else

The table exists, only the rows are gone. So you need the data, and only of this table. `-a` means data only. Everything that people have changed in the other tables since the backup stays as it is.

```
pg_restore -a -t invoices -d harbour harbour.dump
```

## Protect it

### 8. The roles are not in these files. Save them, too, in `roles.sql`. Only the superuser may read them

Roles belong to the server, not to one database. Without them, a restore on a new computer fails at every `GRANT`. Only the superuser may read them, because the scrambled passwords are among them.

```
sudo -u postgres pg_dumpall --globals-only > roles.sql
```

### 9. All three files contain secrets. Make sure that only you can read them

Look at the files with `ls -l`. Everybody on this server can read them, and with them every salary. The rights of the database do not protect a file. Mode 600 means: the owner may read and write, all others nothing.

```
chmod 600 harbour.sql harbour.dump roles.sql
```

### 10. Let your own crontab save `harbour` every night at 02:30 in the custom format, as `/home/learner/nightly.dump`

A backup that depends on a person will be forgotten. Cron runs a line at a fixed time. The fields are minute, hour, day, month, weekday. Use a full path for the file, because cron does not start in your folder.

```
echo '30 2 * * * pg_dump -Fc -f /home/learner/nightly.dump harbour' | crontab -
```

## Last week's backups

### 11. In `/var/backups/db` lie the copies of four nights. One of them is unusable. Which day?

Four files with the right names. That is all that anybody ever checked. One of them was cut off, perhaps because the disk was full that night. Ask each file for its list of contents, and one of them will not answer.

- `ls -l` already gives you a suspect. Then ask `pg_restore`.
- `pg_restore -l` with each file, and look for the one with an error.

**Answer:** `harbour-2026-11-16.dump`

### 12. Restore the newest good one into a database `check17`. How many invoices are in it?

In an emergency, you take the newest copy that works. Each hour that has passed since then is lost work. Compare the number of invoices with the 142 of today, and you see what the company would have to type again.

- The same two steps as before, with another name and another file.
- `createdb check17`, then `pg_restore -d check17` with the file of 17 November. Then count in `check17`.

**Answer:** `141`
