# jq, read JSON

## What you'll learn
- How JSON is built
- How to write the path to a value
- How to choose only the entries that interest you
- How to find the mistake in a file that no program wants to read

## JSON in five minutes
**JSON** is a way to write data as text. Programs use it to talk to each other, and cloud services write their logs in it. There are only six kinds of values:

| Kind | Example |
|---|---|
| Text (string) | `"web01"` |
| Number | `443`, `12.5` |
| Yes or no (boolean) | `true`, `false` |
| Nothing | `null` |
| List (array) | `[22, 80, 443]` |
| Object | `{"name": "web01", "ip": "10.20.4.20"}` |

An **object** has names and values, with a colon between them. The names are called **keys**. An **array** is a list in a fixed order. Both can hold other objects and arrays, as deep as you like.

The rules are strict: double quotes only, no comma after the last entry, no comments.

## A path to every value
**jq** reads JSON and runs a **filter** on it. The simplest filter is a dot. It means "everything", and jq prints it nicely:

```
jq . inventory.json
```

| Filter | Gives |
|---|---|
| `.owner` | The value of the key owner |
| `.servers[0]` | The first entry of the array. Counting begins at 0 |
| `.servers[-1]` | The last entry |
| `.servers[]` | Every entry, one after the other |
| `.servers[].name` | The name of every entry |
| `.servers[3].disk.used_gb` | A value deep inside |
| `."last login"` | A key with a space or a hyphen needs quotes |

If a key does not exist, you get `null`, not an error.

The JSON Explorer shows the path when you click on a value, and runs a filter while you type. In the terminal, put the filter in single quotes. Many characters in it mean something to the shell.

## A pipe inside of jq
`|` hands the result of one filter to the next, as in the shell. But this pipe stands **inside** the quotes.

```
jq '.servers | length' inventory.json
jq '.servers[] | .name, .ip' inventory.json
```

`length` counts the entries of an array, the keys of an object, or the characters of a text. `keys` lists the keys. A comma gives several results.

## Output
| Option | Does |
|---|---|
| `-r` | Raw: text without quotes. For files and other programs |
| `-c` | Compact: each result in one line |
| `-s` | Slurp: read everything into one big array first |

To build a line of text, write `\( )` inside of a text. jq puts in the value:

```
jq -r '.servers[] | "\(.ip) \(.name)"' inventory.json
```

## Choose with select
`select(test)` lets a value through if the test is true, and drops it otherwise.

| Filter | Keeps |
|---|---|
| `select(.ok == false)` | Events that failed |
| `select(.ok \| not)` | The same |
| `select(.user.name == "mira")` | Events of mira |
| `select(.disk.used_gb > 400)` | Servers with more than 400 GB in use |
| `select(.ports \| index(445))` | Servers with 445 in the list |
| `select(.action \| startswith("iam."))` | Actions that begin with iam. |
| `select(.name \| test("^web"))` | A regular expression |

Combine tests with `and`, `or` and `not`. A text stands in double quotes, a number does not. `"443"` and `443` are different things.

## One event per line
Logs in JSON often have one object per line. This form is called **JSON Lines** or NDJSON. The file as a whole is not one JSON value, but a long row of them. jq does not mind: it runs the filter for each one.

```
jq -r .action cloud.json | sort | uniq -c | sort -rn
```

jq and the small tools from lab 5 are a good team. With `-c`, your result is JSON Lines again, so you can go on working with it.

## Reading an audit log
An **audit log** of a cloud service records who did what. The names differ between providers, the questions are the same:

| Question | Here |
|---|---|
| When? | `time`, always in UTC |
| Who? | `user.name`, and how they logged in: `user.auth` |
| What? | `action` and `resource` |
| From where? | `source_ip`, `region` |
| Did it work? | `ok`, and `error` if not |

`iam` stands for identity and access management: accounts, keys and rights. A **service account** belongs to a program, not to a person. It always does the same things from the same place. If it suddenly lists users or creates accounts, somebody else is using its key.

## Broken JSON
If the file breaks a rule, jq says where it gave up:

```
jq: parse error: Expected another key-value pair at line 5, column 1
```

The mistake stands there or just **before**. The usual ones:

| Mistake | Message contains |
|---|---|
| A comma after the last entry | `Expected another` |
| Single quotes, or no quotes | `Invalid numeric literal` |
| A missing bracket at the end | `Unfinished JSON term` |
| A missing comma | `Expected separator` |

`jq . file > /dev/null && echo fine` checks a file before a service reads it.

## Walkthrough
1. `jq . inventory.json`
2. JSON Explorer: servers, 3, disk, used_gb
3. `jq '.servers | length' inventory.json`
4. `jq -r '.servers[].name' inventory.json > ~/servers.txt`
5. `jq -r '.servers[] | select(.ports | index(5900)) | .name' inventory.json`
6. `jq -r '.servers[] | select(.tags | index("customer-data")) | .name' inventory.json`
7. `jq -r '.servers[] | "\(.ip) \(.name)"' inventory.json > ~/hosts.txt`
8. `jq . broken.json`, then remove the comma after `"ops"`
9. `jq -c 'select(.ok == false)' cloud.json | wc -l`
10. `jq -r .action cloud.json | sort | uniq -c | sort -rn | head`
11. `jq -r 'select(.source_ip == "198.51.100.201") | .user.name' cloud.json | sort -u`
12. `jq 'select(.action == "iam.CreateUser")' cloud.json`
13. `jq -c 'select(.source_ip == "198.51.100.201")' cloud.json > ~/stranger.json`

## Further reading
- [The jq manual](https://jqlang.org/manual/)
- [RFC 8259: the JSON standard](https://www.rfc-editor.org/rfc/rfc8259)
