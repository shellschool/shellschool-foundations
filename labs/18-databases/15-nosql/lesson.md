# Databases without tables

Tables are strict: every row has the same columns. Sometimes that hurts. A camera has a lens, a printer has pages, a server has a list of software. For such data, and for very fast or very large systems, there are databases that work differently. People call them **NoSQL**, which today means "not only SQL".

## What you'll learn
- The main kinds of NoSQL databases
- How to search and change documents
- What you gain, and what you lose
- How to work with JSON in PostgreSQL
- How to close an open database server

## The kinds
| Kind | Stores | Good for | Known examples |
|---|---|---|---|
| **document** | records with free fields | catalogues, inventories, profiles | MongoDB, CouchDB |
| **key-value** | one value for each key, often in memory | sessions, caches, counters | Redis, Valkey |
| **wide column** | very large tables over many servers | huge amounts of events | Cassandra |
| **graph** | things and the relations between them | networks, attack paths | Neo4j |
| **search** | texts with an index for words | logs, full text search | Elasticsearch, OpenSearch |

You will meet the last two in security work: tools for Active Directory draw attack paths from a graph, and many log systems are search databases.

In this lab you use **Kelp**. The name is invented. Its commands, operators and messages work like those of the well-known document stores and their shell.

## Documents
```
{
  _id: ObjectId('673a1c0f2b9d41c7e8004a10'),
  name: 'cam-01',
  kind: 'camera',
  location: { building: 'A', floor: 0 },
  software: [ { name: 'openssl', version: '3.0.13' } ]
}
```
A **document** is a set of fields with values. A value can be a text, a number, a date, a list in `[ ]`, or another set in `{ }`. The form comes from **JSON**, the format that web programs use everywhere. `_id` is the primary key. The server makes one if you do not.

| SQL | Document store |
|---|---|
| table | **collection** |
| row | document |
| column | field |
| `SELECT ... WHERE` | `find({ ... })` |
| `JOIN` | rare. The data is stored together instead |

## Searching
Start the shell with `kelpsh harbour`. `show collections` lists the collections, `exit` leaves.

```
db.devices.find({ kind: 'printer' })
```
| You want | Filter |
|---|---|
| all | `find()` |
| two conditions | `{ kind: 'server', owner: 'it' }` |
| one or the other | `{ $or: [ { kind: 'server' }, { kind: 'laptop' } ] }` |
| larger, smaller | `{ pages: { $gt: 10000 } }`, also `$gte`, `$lt`, `$lte`, `$ne` |
| one of a list | `{ kind: { $in: ['server', 'laptop'] } }` |
| a pattern | `{ name: /^srv/ }` |
| a field inside another one | `{ 'location.building': 'C' }` **with quotes**, because of the dot |
| a date | `{ lastSeen: { $lt: ISODate('2026-01-01') } }` |
| the field is missing | `{ owner: { $exists: false } }` |
| an entry of a list that fits all | `{ software: { $elemMatch: { name: 'nginx', version: '1.24.0' } } }` |

Operators start with a dollar sign. A second pair of brackets chooses the fields, 1 for yes and 0 for no: `find({ kind: 'server' }, { name: 1, ip: 1 })`.

After `find` you can go on with a dot: `.sort({ name: 1 })`, `.limit(5)`. `db.devices.countDocuments({ ... })` counts.

A wrong name of a collection is **not** an error. `db.devics.find()` simply finds nothing. Keep that in mind when a search comes back empty.

## Groups
`aggregate` takes a list of steps, like a pipe in the shell:
```
db.devices.aggregate([
  { $match: { kind: 'server' } },
  { $group: { _id: '$location.building', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])
```
`$match` is the `WHERE`, `$group` is the `GROUP BY`. The field to group by stands behind `_id`, as a text with a dollar sign. `{ $sum: 1 }` adds one for each document.

## Changing
```
db.devices.insertOne({ name: 'lap-07', kind: 'laptop' })
db.devices.updateOne({ name: 'lap-07' }, { $set: { owner: 'priya' } })
db.devices.deleteOne({ name: 'lap-07' })
```
`$set` changes only the named fields. The filter comes first. There are also `updateMany` and `deleteMany`, and an empty filter `{ }` means **all**, as in SQL.

## The price of freedom
A table refuses a column that it does not know. A document store takes everything. Write `onwer` instead of `owner`, and the document is stored, and no search for an owner will ever find it. Different programs write different fields, and after three years nobody knows what is in there.

So the usual advice is: take a relational database, unless you have a clear reason not to. Some reasons are good: the things really are all different, or there is far too much data for one server.

There is also a middle way.

## JSON in PostgreSQL
The type `jsonb` stores a document in a normal column:

| Expression | Gives |
|---|---|
| `doc->'location'` | the part under this name, still JSON |
| `doc->>'name'` | the same as **text** |
| `doc->'location'->>'building'` | a text from one level deeper |
| `doc @> '{"kind": "scale"}'` | true if the document contains this |

```sql
SELECT doc->>'name' FROM old_inventory WHERE doc->>'kind' = 'door';
```
Columns with rules for what every row has, and one `jsonb` column for the rest: many modern systems are built like that.

## An open server
Many document stores and caches were made for trusted networks, and started without any password. In 2017, attackers searched the internet for such servers, copied or deleted tens of thousands of databases, and left a note that asked for money. They did not need an exploit. The door was open.

Two settings close it:

| Setting in `/etc/kelp.conf` | Bad | Good |
|---|---|---|
| `bindIp` | `0.0.0.0`, all networks | `127.0.0.1`, or only the address that the application needs |
| `authorization` | `disabled` | `enabled` |

**The order matters.** Make a user first, then switch the accounts on. In a real shop, make an administrator as well, or you lock yourself out.

```
use harbour
db.createUser({ user: 'anna', pwd: '...', roles: ['read'] })
```
The roles `read` and `readWrite` are for one database. Least privilege holds here, too. In this simulation you type the password into the command. In a real shell use a function that asks for it, so that it does not stay in the history.

After a change in the file: `sudo systemctl restart kelp`. Then log in with `kelpsh harbour -u anna -p`. `-p` at the very end makes the shell ask for the password.

**Injection** exists here as well. If a program passes on what the visitor sends, the visitor sends `{ $ne: null }` instead of a password. The filter then means "any password that is not empty". The cure is the same idea as before: check that a value is a text, and never let input become an operator.

## Walkthrough
1. `kelpsh harbour`, then `show collections`
2. `db.devices.countDocuments()`
3. `db.devices.find({ kind: 'camera' })`
4. The name of the inner field in quotes, with a dot.
5. `$lt` with `ISODate('2026-10-01')`
6. `$exists`, and a second pair of brackets for the fields.
7. `$elemMatch` with name and version, plus the filter of before.
8. `$group` with `_id: '$kind'`
9. `updateOne` with `$set`
10. `insertOne`, with the mistake in it.
11. `exit`, then `psql harbour`. Use `->` and `->>`.
12. `\q`, `kelpsh harbour`, then `db.createUser(...)`.
13. `exit`, `sudo nano /etc/kelp.conf`, then `sudo systemctl restart kelp`.
14. `kelpsh harbour -u keeper -p`

## Further reading
- [JSON types in PostgreSQL](https://www.postgresql.org/docs/16/datatype-json.html)
- [MongoDB: query documents](https://www.mongodb.com/docs/manual/tutorial/query-documents/)
- [OWASP: NoSQL security](https://cheatsheetseries.owasp.org/cheatsheets/NoSQL_Security_Cheat_Sheet.html)
