# Make a copy
## plain > Two kinds of dumps
`pg_dump` writes a database as a long list of SQL statements. It is a program of the shell, not a command of psql. The text goes to the screen, so send it into a file with `>`.
? You need the shell prompt. The program is called `pg_dump`, and it wants the name of the database.
? The sign `>` sends the output into a file.
? `pg_dump harbour > harbour.sql`
! pg_dump harbour > harbour.sql
~ cmd /^pg_dump\s+harbour\s*$/: That was the whole database on your screen. Send it into a file: `> harbour.sql`.
~ cmd /^cp\s.*postgresql/: The files of a running server change while you copy them. Such a copy is worthless. Use `pg_dump`.
## look > Two kinds of dumps
Open the file and scroll. First the tables, then the rows, then keys and indexes. Each table with rows has one `COPY` line, and the rows follow, with a tab between the values. You can read every customer in it, without any password.
? `less harbour.sql` lets you scroll. Counting is easier with another tool.
? `grep -c` counts lines. The ones that you want begin with `COPY`.
? `grep -c '^COPY' harbour.sql` shows **6**.
! grep -c '^COPY' harbour.sql
~ ans 12: Do you count `CREATE TABLE` as well? Only the lines that begin with `COPY`.
~ ans 5: The staff and the invoices are in this database too. Let `grep -c` do the counting.
## arch > Two kinds of dumps
The custom format is smaller, and above all it is flexible. From one archive you can restore everything, or a single table, or only the structure. For a real backup, take this one.
? One option chooses the format, another one names the file.
? `-Fc` is the format, `-f` the file.
? `pg_dump -Fc -f harbour.dump harbour`
! pg_dump -Fc -f harbour.dump harbour
~ cmd /pg_dump\s+-fc/: The options are not the same with small letters. The format is a big F: `-Fc`.
~ if has(/home/learner/harbour.dump, /^--/): That file is plain text. The option for the format is missing: `-Fc`.
## toc > Restoring
An archive has a table of contents. With `-l` you see it, and nothing is restored. It is also the quickest test: if the program can read the list, the file is at least not cut off at the start.
? `pg_restore` can list instead of restoring.
? `pg_restore -l harbour.dump`, and then count the right lines.
? `pg_restore -l harbour.dump | grep -c 'FK CONSTRAINT'` shows **7**.
! pg_restore -l harbour.dump | grep -c 'FK CONSTRAINT'
~ cmd /grep -c CONSTRAINT/: That counts the primary keys and unique rules as well. Look for `FK CONSTRAINT`.
~ ans 4: Those are the ones of `shipments`. Other tables point somewhere, too.
# Prove it
## test > Restoring
Now the step that most companies forget. Restore into a new and empty database, so that nothing can break. If tables, rows and keys are there, you have a backup. Before that, you had a file.
? First make the database, then fill it. Two programs of the shell.
? `createdb harbour_test`, and then `pg_restore` with the option for the target.
? `createdb harbour_test`, then `pg_restore -d harbour_test harbour.dump`
! createdb harbour_test
! pg_restore -d harbour_test harbour.dump
~ cmd /^pg_restore\s+harbour\.dump/: It needs to know where to: `-d harbour_test`.
~ cmd /^psql.*harbour\.dump/: psql reads text. For an archive you need `pg_restore`.
~ if sqlin(harbour_test: SELECT count(*) = 0 FROM information_schema.tables WHERE table_schema = 'public'): The database is there, but empty. Now restore into it.
## loss > What is missing in a dump
You have a tested copy, so you can afford an accident. Delete the rows of `invoices`. The table itself stays. This is what happens when somebody forgets the `WHERE`, and nobody notices until the accountant calls.
? A `DELETE` without a condition, in the real database `harbour`.
? Use psql, or give it the statement with `-c`.
? `psql harbour -c "DELETE FROM invoices;"`
! psql harbour -c "DELETE FROM invoices;"
~ cmd /drop table/i: Then the table is gone as well. That is another accident. You can bring all of it back with `pg_restore -t invoices`, but the keys will be missing.
~ if sqlin(harbour_test: SELECT count(*) = 0 FROM invoices): That was the test database. The accident happens in `harbour`.
## back > Restoring
The table exists, only the rows are gone. So you need the data, and only of this table. `-a` means data only. Everything that people have changed in the other tables since the backup stays as it is.
? `pg_restore` with two more options: one for data only, one for the table.
? `-a` and `-t invoices`
? `pg_restore -a -t invoices -d harbour harbour.dump`
! pg_restore -a -t invoices -d harbour harbour.dump
~ cmd /pg_restore\s+(?!.*-a).*-t invoices/: That tries to make the table again. It is still there, so you get an error. Add `-a`.
~ cmd /pg_restore\s+-d harbour harbour\.dump/: That tries to restore everything, and nearly everything is there already. Choose the table: `-a -t invoices`.
~ if sql(SELECT count(*) > 142 FROM invoices): Some invoices are there twice. Empty the table with `TRUNCATE invoices;` and restore once.
# Protect it
## roles > What is missing in a dump
Roles belong to the server, not to one database. Without them, a restore on a new computer fails at every `GRANT`. Only the superuser may read them, because the scrambled passwords are among them.
? The program is `pg_dumpall`, and it must run as `postgres`.
? The option `--globals-only`, or short `-g`, leaves the databases out.
? `sudo -u postgres pg_dumpall --globals-only > roles.sql`
! sudo -u postgres pg_dumpall --globals-only > roles.sql
~ cmd /^pg_dumpall/: You may not read the passwords of others. Put `sudo -u postgres` in front.
~ cmd /pg_dumpall(?!.*(-g|--globals|-r|--roles))/: That saves all databases as well. `--globals-only` is enough here.
## perm > A backup is a copy of all secrets
Look at the files with `ls -l`. Everybody on this server can read them, and with them every salary. The rights of the database do not protect a file. Mode 600 means: the owner may read and write, all others nothing.
? The command from the Linux module that changes the mode of files.
? `chmod 600` and the three names.
? `chmod 600 harbour.sql harbour.dump roles.sql`
! chmod 600 harbour.sql harbour.dump roles.sql
~ cmd /chmod\s+(o-r|go-r|go=|g-r)/: Check the result with `ls -l`. It should be `-rw-------` for all three.
~ cmd /chmod\s+(400|700)/: That keeps the others out, too, but 600 is the usual mode for a file that you will write again.
## night > A plan
A backup that depends on a person will be forgotten. Cron runs a line at a fixed time. The fields are minute, hour, day, month, weekday. Use a full path for the file, because cron does not start in your folder.
? `crontab -e` opens your own table of jobs.
? The time 02:30 is `30 2 * * *`. Then comes the same command as before, with the full path of the file.
? The line is `30 2 * * * pg_dump -Fc -f /home/learner/nightly.dump harbour`. In one step: `echo '30 2 * * * pg_dump -Fc -f /home/learner/nightly.dump harbour' | crontab -`
! echo '30 2 * * * pg_dump -Fc -f /home/learner/nightly.dump harbour' | crontab -
~ if crontab(learner, /^2 30 /m): Minute first, then hour: `30 2 * * *`.
~ if crontab(learner, /pg_dump/): There is a job with `pg_dump`. Compare the time, the option `-Fc` and the name `nightly.dump` with the task.
# Last week's backups
## old > A plan
Four files with the right names. That is all that anybody ever checked. One of them was cut off, perhaps because the disk was full that night. Ask each file for its list of contents, and one of them will not answer.
? `ls -l` already gives you a suspect. Then ask `pg_restore`.
? `pg_restore -l` with each file, and look for the one with an error.
? `for f in /var/backups/db/*.dump; do pg_restore -l $f > /dev/null || echo $f; done` finds **harbour-2026-11-16.dump**.
! ls -l /var/backups/db
! for f in /var/backups/db/*.dump; do pg_restore -l $f > /dev/null || echo $f; done
~ ans harbour-2026-11-14.dump: The oldest one is fine. Try `pg_restore -l` with each of them and look for an error.
~ ans harbour-2026-11-17.dump: Lucky, that one is fine. Look for the smallest file.
## newest > Restoring
In an emergency, you take the newest copy that works. Each hour that has passed since then is lost work. Compare the number of invoices with the 142 of today, and you see what the company would have to type again.
? The same two steps as before, with another name and another file.
? `createdb check17`, then `pg_restore -d check17` with the file of 17 November. Then count in `check17`.
? `createdb check17`, `pg_restore -d check17 /var/backups/db/harbour-2026-11-17.dump`, then `psql check17 -c "SELECT count(*) FROM invoices;"` shows **141**.
! createdb check17
! pg_restore -d check17 /var/backups/db/harbour-2026-11-17.dump
! psql check17 -c "SELECT count(*) FROM invoices;"
~ ans 142: That is the number in the real database. Count in `check17`.
