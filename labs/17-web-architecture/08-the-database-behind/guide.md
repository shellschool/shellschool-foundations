# The connection
## url > From a click to a query
Before Moorings can ask anything, it has to sign in to the database. It does this like you with `psql`: with a user name, a password, an address and the name of the database. All of it stands in one line.
? Only root may read the settings: `sudo cat /etc/moorings/moorings.env`
? Look at `DATABASE_URL`. The user name stands between `//` and the next colon.
? It is **moorings**.
~ ans postgres: That would be the superuser. An application should never use it. Look between `//` and the colon.
~ ans harbour: That is the name of the database, at the end of the line.
## pool > The connection pool
A thousand visitors do not mean a thousand connections. The application opens a few, and shares them out. The database can tell you who is connected.
? First load the start page with `curl`, so that the application needs its connections.
? `psql harbour -c "SELECT usename, count(*) FROM pg_stat_activity GROUP BY usename"`
? The role `moorings` has **3** connections. The setting `DB_POOL` says the same.
~ ans 1: Is that your own connection? Look at the line with `moorings`.
~ ans 0: Load a page of Moorings first. It opens its connections when it needs them.
# One page, many questions
## many > Where do the queries come from?
Now the page that Lily finds slow. The application writes one line for each request, and at its end stands the number of queries. Guess first: how many would you need for one list?
? `curl -s https://moorings.harbourline.lab/ > /dev/null`, then `journalctl -u moorings -n 1`
? The end of the line says `queries=`.
? There are **73**.
~ ans 24: That is the number of sailings. How many queries does the line in the journal name?
~ ans 1: Then the setting was changed already. What did it say before?
## same > One question for each row
73 is a strange number for 24 sailings. A trace shows each query in order. Look at the first four after the list, and you see a pattern.
? In Wake, open the newest `GET /`. It has 75 spans.
? After `SELECT * FROM sailings` come: a ship, a port, a port. Then it begins again.
? For each sailing there are **3** more queries. 1 + 24 x 3 = 73.
~ ans 73: That is all of them together. How many belong to one single sailing?
~ ans 2: Do not forget the ship. There are two ports as well.
## join > One question for each row
The program has a better way built in: one query with a `JOIN`. In real life a programmer would have to change the code. Here one setting is enough.
? `BOARD_QUERY=join` in `/etc/moorings/moorings.env`, then restart the application.
? `sudo sed -i 's/^BOARD_QUERY=.*/BOARD_QUERY=join/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
? Load the start page. In Wake, compare the time with the one before.
! sudo sed -i 's/^BOARD_QUERY=.*/BOARD_QUERY=join/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -s -o /dev/null -w '%{time_total}\n' https://moorings.harbourline.lab/
~ if has(/etc/moorings/moorings.env, /^BOARD_QUERY=join/m) && !runs(BOARD_QUERY == join): The file is right. The application reads it only at the start, so restart it.
~ if runs(BOARD_QUERY == join): It is running. Now load the start page.
~ prog systemctl
# One question, a whole table
## slow > Where do the queries come from?
The page for tracking has another illness. It sends few queries, but one of them takes long. Moorings writes a warning when a query needs more than 200 milliseconds.
? `curl -s 'https://moorings.harbourline.lab/track?ref=HB-26-0147'`, then read the journal.
? `journalctl -u moorings -n 5`. The warning contains the text of the query. The table stands behind `FROM`.
? It is the table **tracking**.
~ ans shipments: This one is asked as well, but it is small. Read the line with `slow query`.
~ prog journalctl
## plan > Reading the whole table
Ask the database how it wants to find the rows. `EXPLAIN` in front of a query shows the plan, without running it.
? `psql harbour -c "EXPLAIN SELECT * FROM tracking WHERE ref = 'HB-26-0147'"`
? The first words of the first line are the answer.
? It is a **Seq Scan**: it reads all 60,000 rows, to find 20 of them.
~ ans index scan: That comes after the next task. Then you have done it already. What was it before?
~ prog psql
## index > Reading the whole table
Nobody reads a book from the first page to find one word. The table needs an index for the column that is searched. This takes one line.
? You know the command from the module about databases.
? `psql harbour -c "CREATE INDEX ON tracking (ref)"`, then load the page again.
! psql harbour -c "CREATE INDEX ON tracking (ref)"
! curl -s -o /dev/null -w '%{time_total}\n' 'https://moorings.harbourline.lab/track?ref=HB-26-0147'
~ if sql(SELECT count(*) >= 1 FROM pg_indexes WHERE tablename = 'tracking' AND indexdef LIKE '%ref%'): The index is there. Now load `/track?ref=HB-26-0147` again, and look at the time.
~ if sql(SELECT count(*) >= 2 FROM pg_indexes WHERE tablename = 'tracking'): An index on another column does not help this search. It looks for `ref`.
~ prog psql
# Can it be trusted?
## param > The value of the visitor
A visitor can type anything into the search field. Would he be able to change the query? The trace shows you what the database really gets.
? In Wake, open the newest trace of `GET /track`, and click a line of `postgresql`.
? Look behind `WHERE ref =`. The number of the shipment is not there. It stands separately, in the tag `parameters`.
? There stands **$1**, the placeholder for the first value.
~ ans HB-26-0147: That is the value, in the tag `parameters`. What stands in the text of the query?
## rights > What may the application do?
Imagine that somebody has read the settings file. He has the password now, and he signs in like Moorings does. See for yourself how far he gets. In this lab you may.
? Copy the complete value of `DATABASE_URL`, and give it to `psql`, in single quotes.
? `psql 'postgresql://moorings:Slack-Water-31@127.0.0.1:5432/harbour' -c 'DELETE FROM customers'`
? The answer must be `permission denied`.
! psql 'postgresql://moorings:Slack-Water-31@127.0.0.1:5432/harbour' -c 'DELETE FROM customers'
~ if failedLike(/delete from customers[^]*foreign key/i): You did this as yourself, the owner of the table. Luckily other tables still needed the customers. Use the address of Moorings.
~ prog psql
## toomuch > What may the application do?
Reading customers would still be possible, and that is bad enough. But every right that is not needed is a present for a thief. Moorings adds documents and reads them. It never deletes one.
? You need the opposite of `GRANT`. You are the owner of the table, so do it in your own session.
? `psql harbour -c "REVOKE DELETE ON documents FROM moorings"`
! psql harbour -c "REVOKE DELETE ON documents FROM moorings"
~ if sql(SELECT NOT has_table_privilege('moorings', 'documents', 'SELECT')): Too much: now Moorings cannot even read the list. Give it back: `GRANT SELECT, INSERT ON documents TO moorings;`
~ prog psql
## down > What may the application do?
After every change of rights comes a test. An application without a right that it needs fails somewhere, and usually on a Friday evening. The account page reads the documents, so it is a good test.
? `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? `curl -i -b jar.txt https://moorings.harbourline.lab/account`
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! curl -i -b jar.txt https://moorings.harbourline.lab/account
~ if sinceRawLike(toomuch, / \/account [\s\S]*=>\nHTTP\/\S+ 500/): An error 500. Read `journalctl -u moorings -n 3`: which right is missing?
~ if sinceRawLike(toomuch, / \/account [\s\S]*=>\nHTTP\/\S+ 302/): 302 sends you to the sign-in page. Sign in with `-c jar.txt` first, then use `-b jar.txt`.
~ prog curl
