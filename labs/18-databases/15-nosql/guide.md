# Look around
## conn > Searching
Kelp has a shell of its own, as psql is for PostgreSQL. The prompt shows the database. Read the lines at the start: the server itself warns that nobody has to log in. A **collection** is what a table is in SQL.
? The program is `kelpsh`, and it takes the name of the database.
? Inside, `show` lists things.
? `kelpsh harbour`, then `show collections`
! kelpsh harbour
! show collections
~ cmd /^kelpsh\s*$/: That opens the empty database `test`. Type `use harbour`, then `show collections`.
~ cmd /\\dt/: That belongs to psql. Here it is `show collections`.
## count > Searching
A document is a record with named fields. Each command starts with `db`, then comes the collection, then what you want to do, with dots between them. The brackets at the end are always needed.
? `db.devices.` and then a word for counting documents.
? `countDocuments()`
? `db.devices.countDocuments()` answers **12**.
! db.devices.countDocuments()
~ ans 2: That is the number of collections. How many documents are in `devices`?
~ ans 1: That is the collection `notes`. Count in `devices`.
## find > Searching
A filter is a document, too: it names the fields and the values that must fit. Look at the answer. The three cameras do not have the same fields. In a table, that would mean empty columns.
? `find` takes a filter in round and curly brackets.
? The filter is `{ kind: 'camera' }`.
? `db.devices.find({ kind: 'camera' })`
! db.devices.find({ kind: 'camera' })
~ cmd /find\(\s*kind/: The filter needs curly brackets: `find({ kind: 'camera' })`.
~ cmd /find\(\{\s*kind\s*=/: Between the name and the value stands a colon.
~ cmd /find\(\{\s*kind:\s*camera/: `camera` is a text, so it needs quotes.
# Ask precisely
## deep > Searching
The floor is not a field of the device. It is a field inside of `location`. Write the way to it with a dot. Because of the dot, the name needs quotes, or the shell does not understand it.
? The path is `location.floor`.
? A name with a dot stands in quotes. The value is a number, without quotes.
? `db.devices.find({ 'location.floor': 2 })`
! db.devices.find({ 'location.floor': 2 })
~ cmd /find\(\{\s*location\.floor/: The name has a dot in it, so it needs quotes: `'location.floor'`.
~ cmd /location:\s*\{\s*floor:\s*2/: That looks for a location that is **exactly** `{ floor: 2 }`, with no building in it. Use the dot: `'location.floor': 2`.
~ cmd /floor'?:\s*'2'/: The floor is a number. `'2'` is a text and fits nothing.
## old > Searching
Comparisons are operators with a dollar sign. `$lt` means less than, and for dates that is earlier. A device that is silent for months is broken, stolen or forgotten. A forgotten one gets no updates, and it still has a place in your network.
? The filter for `lastSeen` is a document with an operator in it.
? `{ lastSeen: { $lt: ... } }`, and the date is `ISODate('2026-10-01')`.
? `db.devices.find({ lastSeen: { $lt: ISODate('2026-10-01') } })`
! db.devices.find({ lastSeen: { $lt: ISODate('2026-10-01') } })
~ cmd /\$lt:\s*'2026/: That is a text, and the field is a date. The two never fit. Write `ISODate('2026-10-01')`.
~ cmd /\$gt:\s*ISODate/: Greater means later. You are looking for the ones from **before** October.
## noown > Searching
In SQL you would look for NULL. Here the field can be missing completely, and `$exists` asks for that. A second pair of brackets chooses the fields that you want to see. `_id` always comes with it, unless you write `_id: 0`.
? First the filter with `$exists`, then a comma, then the fields.
? The filter is `{ owner: { $exists: false } }`, the fields are `{ name: 1, kind: 1 }`.
? `db.devices.find({ owner: { $exists: false } }, { name: 1, kind: 1 })`
! db.devices.find({ owner: { $exists: false } }, { name: 1, kind: 1 })
~ cmd /exists:\s*false\s*\}\s*\}\s*\)/: Right devices. Now show only two fields: after the filter comes `, { name: 1, kind: 1 }`.
~ cmd /[^$]exists:/: Operators start with a dollar sign: `$exists`.
## ssl > Searching
`software` is a list. `$elemMatch` means that **one** entry of the list must fit both conditions. A question like this one comes with every new hole in a well-known program: where do we have it, and who takes care of it?
? One entry must have the name `openssl` **and** the version `1.0.2k`.
? `software: { $elemMatch: { name: 'openssl', version: '1.0.2k' } }`. Add the filter for the missing owner, or look for the field in the answer.
? `db.devices.find({ software: { $elemMatch: { name: 'openssl', version: '1.0.2k' } }, owner: { $exists: false } })` finds **srv-gate**.
! db.devices.find({ software: { $elemMatch: { name: 'openssl', version: '1.0.2k' } }, owner: { $exists: false } })
~ ans cam-02: That one has the old version, but its owner is `ops`. Look for the one without an owner.
~ ans cam-03: That camera has no owner, but it has no OpenSSL either.
## group > Groups
`aggregate` is a list of steps. In `$group`, the field behind `_id` decides the groups. The dollar sign in `'$kind'` means: the value of this field, not the text itself. `{ $sum: 1 }` adds one for each document.
? The outer form is `db.devices.aggregate([ { $group: { ... } } ])`.
? `_id: '$kind'` and `count: { $sum: 1 }`
? `db.devices.aggregate([ { $group: { _id: '$kind', count: { $sum: 1 } } } ])`
! db.devices.aggregate([ { $group: { _id: '$kind', count: { $sum: 1 } } } ])
~ cmd /_id:\s*'kind'/: Without the dollar sign, everything falls into one group with the name kind. Write `'$kind'`.
~ cmd /aggregate\(\[?.*\$group.*\$kind/: Good. Check the number: the field must be called `count`, and its value is `{ $sum: 1 }`.
# Change
## upd > Changing
The filter says which document, `$set` says what to change. All other fields stay. Without `$set`, the server refuses, because it would have to replace the whole document. Now somebody is responsible for this old server.
? `updateOne` takes two documents: the filter and the change.
? The change is `{ $set: { owner: 'it' } }`.
? `db.devices.updateOne({ name: 'srv-gate' }, { $set: { owner: 'it' } })`
! db.devices.updateOne({ name: 'srv-gate' }, { $set: { owner: 'it' } })
~ cmd /updateOne\(\{[^}]*\},\s*\{\s*owner/: Put the change into `$set`: `{ $set: { owner: 'it' } }`.
~ cmd /updateMany\(\s*\{\s*\}/: An empty filter means every document. Now all devices belong to `it`. Press Reset at the top of the lab.
## typo > The price of freedom
Type the mistake exactly as it stands there. A table would answer: column "onwer" does not exist. Kelp says `acknowledged: true`. From now on, a search for devices of `ops` misses this camera, and nobody gets an error.
? `insertOne` takes one document.
? Copy the document from the task into the brackets, with the wrong name in it.
? `db.devices.insertOne({ name: 'cam-04', kind: 'camera', onwer: 'ops' })`
! db.devices.insertOne({ name: 'cam-04', kind: 'camera', onwer: 'ops' })
~ cmd /insertOne\(.*owner/: You have corrected it. That is a good habit, but try the mistake `onwer` this time.
## json > JSON in PostgreSQL
PostgreSQL keeps a document in a column of the type `jsonb`. `->` steps into it, `->>` takes a value out as text. The last step of a comparison needs `->>`, because you compare it with a text.
? Leave Kelp with `exit`, then open `psql harbour`.
? The name is `doc->>'name'`. The building is one level deeper: `doc->'location'->>'building'`.
? `SELECT doc->>'name' FROM old_inventory WHERE doc->'location'->>'building' = 'B';`
! exit
! psql harbour
! SELECT doc->>'name' FROM old_inventory WHERE doc->'location'->>'building' = 'B';
~ if failedLike(/invalid input syntax for type json/): You compare JSON with a text. Use `->>` for the last step.
~ cmd /doc->>'location'->/: After `->>` you have a text, and you cannot step into a text. First `->`, then `->>` at the end.
~ cmd /doc\.location/: The dot is for Kelp. Here it is `doc->'location'->>'building'`.
# Close the door
## user > An open server
You read and changed everything, and nobody asked who you are. Before you switch the accounts on, there must be one, or you lock yourself out. The role `readWrite` counts for this one database.
? Leave psql with `\q` and go back into `kelpsh harbour`.
? `db.createUser({ user: ..., pwd: ..., roles: [ ... ] })`
? `db.createUser({ user: 'keeper', pwd: 'shellschool', roles: ['readWrite'] })`
! \q
! kelpsh harbour
! db.createUser({ user: 'keeper', pwd: 'shellschool', roles: ['readWrite'] })
~ cmd /createUser\(.*password:/: The field for the password is called `pwd`.
~ cmd /createUser\(.*roles:\s*'/: The roles are a list, in square brackets: `roles: ['readWrite']`.
## close > An open server
`0.0.0.0` means every network, and `disabled` means everybody is welcome. Each of the two is bad. Together they are how companies lost their data in 2017. The server reads the file only when it starts.
? Leave the shell with `exit`. The file belongs to root, so you need `sudo`.
? In the file: `bindIp: 127.0.0.1` and `authorization: enabled`. Then restart the service.
? `sudo sed -i 's/0\.0\.0\.0/127.0.0.1/; s/authorization: disabled/authorization: enabled/' /etc/kelp.conf`, then `sudo systemctl restart kelp`. Or use `sudo nano /etc/kelp.conf`.
! exit
! sudo sed -i 's/0\.0\.0\.0/127.0.0.1/; s/authorization: disabled/authorization: enabled/' /etc/kelp.conf
! sudo systemctl restart kelp
~ if has(/etc/kelp.conf, /authorization: enabled/) && has(/etc/kelp.conf, /bindIp: 127/): The file is right, but the server has not read it yet. `sudo systemctl restart kelp`
~ if kelpset(auth, on): Accounts are on. The server still listens to every network: change `bindIp` to `127.0.0.1`, and restart.
~ if kelpset(bind, 127.0.0.1): The network is closed. Now switch `authorization` to `enabled`, and restart.
## proof > An open server
Test both sides. Without a name, the shell still opens, but every command is refused. With the name and the password, it works. Let the shell ask for the password, so that it does not stay in the history of the terminal.
? `kelpsh harbour` alone gives errors now. There are options for the name and the password.
? `-u keeper` and `-p`. The `-p` stands at the very end, so that the shell asks for the password.
? `kelpsh harbour -u keeper -p`, with the password `shellschool`, then `db.devices.countDocuments()`
! kelpsh harbour -u keeper -p
! db.devices.countDocuments()
~ if kelpranLike(/createUser/) && !kelpset(as, keeper): `Command ... requires authentication` is the right answer for a stranger. Leave with `exit`, and come back with `kelpsh harbour -u keeper -p`.
