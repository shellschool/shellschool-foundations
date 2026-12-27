# A whole model: the sailmaker's shop

A sailmaker with one server asks for help. Nobody gives you a drawing this time. Find out from her files how the shop really works, model it from an empty page, and repair the two worst things.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/07-small-shop) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is really there

### 1. Start with the facts. How many services does `compose.yaml` start?

People describe a system from the front. The file describes it from behind. Each service has one line with `image`, the packed program that it starts. Count them before you believe any number.

- `cat compose.yaml`. The services stand two spaces further in.
- `grep image: compose.yaml` shows one line for each of them.

**Answer:** `4`

### 2. Grace speaks of three programs in `interview.txt`. Which service has she forgotten?

She has not lied. For her it is no program, it is "that thing in the browser". Things like this are installed for one afternoon and stay for years. Compare her list with yours.

- `cat interview.txt`. She names the web server, the shop and the database.
- The names in the file are web, shop, db and one more.

**Answer:** `dbdesk`

### 3. Two services besides the web server have a line `ports`. One of them can be reached from the whole internet. At which port?

Under `ports`, the first number is the port outside. If an address stands in front of it, only this address can be used. If there is none, every network card listens, also the one towards the internet.

- Compare the lines under `ports` of `db` and `dbdesk`.
- `127.0.0.1` means: only this computer. Which line has no address in front?

**Answer:** `8081`

## From the empty page

### 4. Now draw. The `Visitor` sends an order to the `Shop`, which shows him the sails. The shop writes into the `Database` and reads from it

Begin with what earns the money. Two services are in the circle `Shop`: the web server and the program behind it. Between them, trust does not change. Give each arrow a name that says what moves.

- Names, for example: `order`, `sails and prices`, `order`, `articles`.

### 5. Add the forgotten tool as `DB desk`. `Grace` uses it to see and correct the orders in the database

This tool has a door of its own and can do everything with the data. So it is a circle of its own. Grace is outside of the system, although she owns it: the program sees only somebody with a password.

- Four arrows: Grace to DB desk, DB desk to Grace, DB desk to Database, Database to DB desk.

### 6. And the night: read `backup.sh`, and draw the `Backup` and `Boxroom` with their flows

What runs by itself in the night is easily forgotten, because nobody sees it. Read the script line by line: where does it read, where does it send? Boxroom belongs to somebody else.

- Process `Backup`, external entity `Boxroom`, arrows `Database` to `Backup` and `Backup` to `Boxroom`.

### 7. Draw the boundary `Server` around what runs on her machine. `Check the diagram` must have no remark left

What runs on her machine is under her control. Everything else is not. Look at the arrows that cross the line now. Four of them have nothing to do with visitors, and nobody has spoken about them.

- Then press `Check the diagram`, and correct what the list says.

### 8. Before you look for threats, look at what has happened already. `backup.log`: since which day are the copies empty?

Grace believes that nothing can be lost. The script has written down every night how large the copy was. Nobody has read it. A log that nobody reads is a diary.

- `cat backup.log` and look at the numbers.
- A database with 1,900 customers does not fit into 20 bytes. That is the size of an empty file, packed with gzip.

**Answer:** `2026-10-30`

## What can go wrong

### 9. In `Threats`, `New threat` offers five notes from your talk with Grace. Put each one on the right element, with the right letter

You know the letters. This time all five are new, and the drawing is yours. If the remark below the type is red, read the sentence once more: who does what, and which property is lost?

- The last one is about proof: Repudiation at `Grace`.

### 10. Rate all five by the facts

Each threat has facts now, and some of them come from her own logs. Take the number that follows from the facts, not from the feeling. Two of these threats have the same score, and quite different numbers.

- The empty copies: 2 and 4.
- The deleted orders: 3 and 2.

### 11. Choose a response and a measure that works for each of them

Ask for each measure: does the attacker still get what he wants? And for the copies: would she notice it the next time? The wrong measures are all from real life, and somebody has been proud of each of them.

- Only on the server itself.
- Encrypt before it leaves.
- The server looks up the price.
- Stop at an error and restore once a month.
- An account for each person.

## Do something

### 12. The worst one cannot wait. Change `compose.yaml` so that the tool listens only on the server itself, and give it another password

The tool may stay, Grace needs it. But only somebody who is already on the server may reach it, for example through SSH. Two lines of the file change. Compare with the database: there, her nephew has done it right.

```
sed -i 's/"8081:80"/"127.0.0.1:8081:80"/; s/PASSWORD: admin/PASSWORD: tide-lamp-quiet-7204/' compose.yaml
```

### 13. Why did nobody notice the empty copies? In `backup.sh`, `set -e` sees only the last command of a pipe. Add the option that makes it see the others, too

`pg_dump` failed, because the password of the database was changed on 29 October. `gzip` packed the nothing that came out, without a complaint. With one more option, the whole pipe fails, the script stops, and no wrong line gets into the log.

```
sed -i 's/^set -e$/set -eo pipefail/' backup.sh
```
