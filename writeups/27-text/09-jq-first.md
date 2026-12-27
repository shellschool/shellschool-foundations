# jq, read JSON

Cloud services and modern tools write JSON. Find your way through it, pick what you need, repair a broken file, and spot a service account that works at night.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/09-jq-first) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find your way

### 1. `inventory.json` is one endless line. Print it in a form that people can read

Programs do not care about line breaks, so they leave them out. A dot is the filter that changes nothing, and jq prints the result with one entry per line. This is what you do first with every JSON file.

```
jq . inventory.json
```

### 2. Open the **JSON Explorer**. Find the server `db01`, and click on its used disk space, `used_gb`

To write a filter, you need the path to the value. In the JSON Explorer, you open the boxes one by one, and it writes the path for you. Notice the number in it: arrays count from 0, so `[3]` is the fourth server.

- Above the tree it now says `.servers[3].disk.used_gb`.
- The button **Use as filter** runs it.

### 3. How many servers does the list have? Let jq count them

Do not count by hand. `.servers` is the array, and `length` tells you how many entries it has. The pipe between them stands inside of the quotes, because it belongs to jq and not to the shell.

- Which word gives the number of entries?
- `.servers | length`, in single quotes.

**Answer:** `6`

### 4. Write the names of all servers to `~/servers.txt`, one per line and without quotes

`[]` without a number means "every entry". The names come out one by one. For a list that other tools can read, you do not want the quotes, so use `-r`.

```
jq -r '.servers[].name' inventory.json > ~/servers.txt
```

## Choose

### 5. Which server has port 5900 open? That is a remote control for the screen

`select` lets only some servers through. `.ports` is an array, and `index(5900)` looks for the number in it. A kiosk in the lobby with an open remote control is not a good idea.

- Go through all servers, and choose with `select( )`.
- The test is `.ports | index(5900)`. The number has no quotes.

**Answer:** `kiosk-3`

### 6. How many servers have the tag `customer-data`?

Tags are labels that people put on servers. If they are right, they answer the most important question after an incident within a second: where are the data of our customers?

- The same as with the ports, only with a text.
- A text needs double quotes: `index("customer-data")`.

**Answer:** `2`

### 7. Write a list to `~/hosts.txt`: address, a space, name. One server per line

With `\( )`, you put values into a text of your own. So jq can write any format: a list, a command, a line of a configuration.

```
jq -r '.servers[] | "\(.ip) \(.name)"' inventory.json > ~/hosts.txt
```

### 8. A program refuses to start because of `broken.json`. Let jq tell you why, and repair the file

JSON is strict, and a small mistake stops a whole service. jq tells you the line in which it gave up. The reason is often one line higher: a comma promises that something else will come.

```
jq . broken.json
sed -i 's/"ops",/"ops"/' broken.json
jq . broken.json
```

## The audit log

### 9. Now `cloud.json`, with one event per line. How many events failed, so that `ok` is false?

This file is a long row of objects, one per line. jq runs the filter for each of them. `-c` keeps every result in one line, so that `wc -l` counts events and not lines of nice output.

- Choose the events with `ok` equal to false.
- `select(.ok == false)`. With `-c`, each event is one line.

**Answer:** `20`

### 10. Which action appears most often in the log?

jq takes out the value, and the chain from lab 5 counts it. This is how you get to know an unknown log: which kinds of events are there, and which ones are rare? The rare ones are often more interesting.

- Print only `.action`, without quotes.
- Then `sort | uniq -c | sort -rn`.

**Answer:** `storage.ListObjects`

### 11. The address from the other logs, 198.51.100.201, is here too. Which account did it use?

A service account belongs to a program. This one normally works from inside, from 10.20.4.25. The same account from an address outside means that somebody has its key.

- The address stands in `source_ip`. The name is one level deeper, in `user`.
- `select(.source_ip == "198.51.100.201") | .user.name`

**Answer:** `svc-deploy`

### 12. It created a new account with `iam.CreateUser`. What is its name?

An intruder does not want to depend on a stolen key. So they create an account of their own, with a harmless name. If you only change the stolen key, they are still inside.

- Choose the event with this action, and look at all of it.
- `jq 'select(.action == "iam.CreateUser")' cloud.json`. The details stand in `request`.

**Answer:** `support-tmp`

### 13. Save all events from this address to `~/stranger.json`, still as JSON with one event per line

Keep the evidence, and keep it as JSON. With `-c`, each event stays in one line, so that you and others can go on working with it. In the next lab, you turn it into a report.

```
jq -c 'select(.source_ip == "198.51.100.201")' cloud.json > ~/stranger.json
```
