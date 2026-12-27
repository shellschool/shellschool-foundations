# Databases without tables

Not every database speaks SQL. Search a store of documents, learn when that is a good idea and when it is not, and close a server that stood open for the whole world.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/15-nosql) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look around

### 1. Open the database `harbour` with the shell of Kelp, `kelpsh`, and list its collections

Kelp has a shell of its own, as psql is for PostgreSQL. The prompt shows the database. Read the lines at the start: the server itself warns that nobody has to log in. A **collection** is what a table is in SQL.

```
kelpsh harbour
show collections
```

### 2. How many documents are in the collection `devices`?

A document is a record with named fields. Each command starts with `db`, then comes the collection, then what you want to do, with dots between them. The brackets at the end are always needed.

- `db.devices.` and then a word for counting documents.
- `countDocuments()`

**Answer:** `12`

### 3. Show all documents of the kind `camera`

A filter is a document, too: it names the fields and the values that must fit. Look at the answer. The three cameras do not have the same fields. In a table, that would mean empty columns.

```
db.devices.find({ kind: 'camera' })
```

## Ask precisely

### 4. Show the devices on floor 2. The floor is inside of `location`

The floor is not a field of the device. It is a field inside of `location`. Write the way to it with a dot. Because of the dot, the name needs quotes, or the shell does not understand it.

```
db.devices.find({ 'location.floor': 2 })
```

### 5. Show the devices that nobody has seen since 1 October 2026 (`lastSeen`)

Comparisons are operators with a dollar sign. `$lt` means less than, and for dates that is earlier. A device that is silent for months is broken, stolen or forgotten. A forgotten one gets no updates, and it still has a place in your network.

```
db.devices.find({ lastSeen: { $lt: ISODate('2026-10-01') } })
```

### 6. Show only the `name` and the `kind` of the devices that have no `owner` at all

In SQL you would look for NULL. Here the field can be missing completely, and `$exists` asks for that. A second pair of brackets chooses the fields that you want to see. `_id` always comes with it, unless you write `_id: 0`.

```
db.devices.find({ owner: { $exists: false } }, { name: 1, kind: 1 })
```

### 7. OpenSSL 1.0.2k gets no public updates any more. Which device with this version has no owner?

`software` is a list. `$elemMatch` means that **one** entry of the list must fit both conditions. A question like this one comes with every new hole in a well-known program: where do we have it, and who takes care of it?

- One entry must have the name `openssl` **and** the version `1.0.2k`.
- `software: { $elemMatch: { name: 'openssl', version: '1.0.2k' } }`. Add the filter for the missing owner, or look for the field in the answer.

**Answer:** `srv-gate`

### 8. Count the devices of each `kind` with `aggregate`

`aggregate` is a list of steps. In `$group`, the field behind `_id` decides the groups. The dollar sign in `'$kind'` means: the value of this field, not the text itself. `{ $sum: 1 }` adds one for each document.

```
db.devices.aggregate([ { $group: { _id: '$kind', count: { $sum: 1 } } } ])
```

## Change

### 9. Give `srv-gate` the owner `it`, and change nothing else in the document

The filter says which document, `$set` says what to change. All other fields stay. Without `$set`, the server refuses, because it would have to replace the whole document. Now somebody is responsible for this old server.

```
db.devices.updateOne({ name: 'srv-gate' }, { $set: { owner: 'it' } })
```

### 10. Add a device with a mistake: `{ name: 'cam-04', kind: 'camera', onwer: 'ops' }`. Does the server accept it?

Type the mistake exactly as it stands there. A table would answer: column "onwer" does not exist. Kelp says `acknowledged: true`. From now on, a search for devices of `ops` misses this camera, and nobody gets an error.

```
db.devices.insertOne({ name: 'cam-04', kind: 'camera', onwer: 'ops' })
```

### 11. Leave Kelp. PostgreSQL can store documents, too: show the `name` of the things in building `B` from the column `doc` of `old_inventory`

PostgreSQL keeps a document in a column of the type `jsonb`. `->` steps into it, `->>` takes a value out as text. The last step of a comparison needs `->>`, because you compare it with a text.

```
exit
psql harbour
SELECT doc->>'name' FROM old_inventory WHERE doc->'location'->>'building' = 'B';
```

## Close the door

### 12. Nobody had to log in so far. Back in Kelp, make a user `keeper` in `harbour` with the password `shellschool`, who may read and write

You read and changed everything, and nobody asked who you are. Before you switch the accounts on, there must be one, or you lock yourself out. The role `readWrite` counts for this one database.

```
\q
kelpsh harbour
db.createUser({ user: 'keeper', pwd: 'shellschool', roles: ['readWrite'] })
```

### 13. Change `/etc/kelp.conf`: accounts are required, and only this computer may connect. Then restart the service `kelp`

`0.0.0.0` means every network, and `disabled` means everybody is welcome. Each of the two is bad. Together they are how companies lost their data in 2017. The server reads the file only when it starts.

```
exit
sudo sed -i 's/0\.0\.0\.0/127.0.0.1/; s/authorization: disabled/authorization: enabled/' /etc/kelp.conf
sudo systemctl restart kelp
```

### 14. Log in as `keeper`, and count the devices once more

Test both sides. Without a name, the shell still opens, but every command is refused. With the name and the password, it works. Let the shell ask for the password, so that it does not stay in the history of the terminal.

```
kelpsh harbour -u keeper -p
db.devices.countDocuments()
```
