# The database behind the application

Each click becomes a question to the database. Watch these questions, find a page that asks 73 times for one list, repair a search that reads a whole table, and check what the application is allowed to do.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/08-the-database-behind) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The connection

### 1. How does Moorings find its database? One setting in `/etc/moorings/moorings.env` contains everything. Under which **user name** does it sign in?

Before Moorings can ask anything, it has to sign in to the database. It does this like you with `psql`: with a user name, a password, an address and the name of the database. All of it stands in one line.

- Only root may read the settings: `sudo cat /etc/moorings/moorings.env`
- Look at `DATABASE_URL`. The user name stands between `//` and the next colon.

**Answer:** `moorings`

### 2. Open the start page once. Then ask the database who is connected, in `pg_stat_activity`. How many connections has the user `moorings`?

A thousand visitors do not mean a thousand connections. The application opens a few, and shares them out. The database can tell you who is connected.

- First load the start page with `curl`, so that the application needs its connections.
- `psql harbour -c "SELECT usename, count(*) FROM pg_stat_activity GROUP BY usename"`

**Answer:** `3`

## One page, many questions

### 3. The start page shows 24 sailings. How many **queries** did it need? The journal of the application counts them

Now the page that Lily finds slow. The application writes one line for each request, and at its end stands the number of queries. Guess first: how many would you need for one list?

- `curl -s https://moorings.harbourline.lab/ > /dev/null`, then `journalctl -u moorings -n 1`
- The end of the line says `queries=`.

**Answer:** `73`

### 4. Open the trace of `GET /` in Wake, and look at the queries. The first one reads the list. How many queries follow for **each** single sailing?

73 is a strange number for 24 sailings. A trace shows each query in order. Look at the first four after the list, and you see a pattern.

- In Wake, open the newest `GET /`. It has 75 spans.
- After `SELECT * FROM sailings` come: a ship, a port, a port. Then it begins again.

**Answer:** `3`

### 5. Moorings can also ask once, with a `JOIN`. Change `BOARD_QUERY` to `join`, restart, and load the start page

The program has a better way built in: one query with a `JOIN`. In real life a programmer would have to change the code. Here one setting is enough.

```
sudo sed -i 's/^BOARD_QUERY=.*/BOARD_QUERY=join/' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -s -o /dev/null -w '%{time_total}\n' https://moorings.harbourline.lab/
```

## One question, a whole table

### 6. Now the other page: ask for `/track?ref=HB-26-0147`. The journal warns about a slow query. Which table does it read?

The page for tracking has another illness. It sends few queries, but one of them takes long. Moorings writes a warning when a query needs more than 200 milliseconds.

- `curl -s 'https://moorings.harbourline.lab/track?ref=HB-26-0147'`, then read the journal.
- `journalctl -u moorings -n 5`. The warning contains the text of the query. The table stands behind `FROM`.

**Answer:** `tracking`

### 7. Ask the database how it searches: `EXPLAIN SELECT * FROM tracking WHERE ref = 'HB-26-0147'`. Which kind of scan does it use?

Ask the database how it wants to find the rows. `EXPLAIN` in front of a query shows the plan, without running it.

- `psql harbour -c "EXPLAIN SELECT * FROM tracking WHERE ref = 'HB-26-0147'"`
- The first words of the first line are the answer.

**Answer:** `Seq Scan`

### 8. Give the table an index on the column `ref`, and see the page become fast

Nobody reads a book from the first page to find one word. The table needs an index for the column that is searched. This takes one line.

```
psql harbour -c "CREATE INDEX ON tracking (ref)"
curl -s -o /dev/null -w '%{time_total}\n' 'https://moorings.harbourline.lab/track?ref=HB-26-0147'
```

## Can it be trusted?

### 9. Look at this query in Wake. The number of the shipment came from a visitor. What stands in the query **in its place**?

A visitor can type anything into the search field. Would he be able to change the query? The trace shows you what the database really gets.

- In Wake, open the newest trace of `GET /track`, and click a line of `postgresql`.
- Look behind `WHERE ref =`. The number of the shipment is not there. It stands separately, in the tag `parameters`.

**Answer:** `$1`

### 10. What could a thief do with the account of the application? Sign in to the database like Moorings does, and try to delete all customers

Imagine that somebody has read the settings file. He has the password now, and he signs in like Moorings does. See for yourself how far he gets. In this lab you may.

```
psql 'postgresql://moorings:Slack-Water-31@127.0.0.1:5432/harbour' -c 'DELETE FROM customers'
```

### 11. One right is too much. Moorings never deletes documents, but it could. Take the right `DELETE` on `documents` away from the role `moorings`

Reading customers would still be possible, and that is bad enough. But every right that is not needed is a present for a thief. Moorings adds documents and reads them. It never deletes one.

```
psql harbour -c "REVOKE DELETE ON documents FROM moorings"
```

### 12. Check that you broke nothing: sign in as `nora` with `curl`, and get `/account` with the status 200

After every change of rights comes a test. An application without a right that it needs fails somewhere, and usually on a Friday evening. The account page reads the documents, so it is a good test.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
curl -i -b jar.txt https://moorings.harbourline.lab/account
```
