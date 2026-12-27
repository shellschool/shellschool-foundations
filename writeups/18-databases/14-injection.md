# SQL injection and its cure

Watch how a quote in a search field becomes a command, seen from the side of the database. Then repair the shop so that data stays data, and make sure that even a mistake does little harm.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/14-injection) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See it

### 1. Search the shop for `mug`, and look at the statement on the right

On the left is the shop, as every visitor sees it. On the right you see what no visitor sees: the statement that the shop sends to the database. What the visitor typed has a colour. Remember where the colour ends.

- Type `mug` in the field and press Search.
- On the right, your word stands between two `%` signs, inside the quotes.

### 2. Search for `captain's`. The database reports a syntax error at or near which letter?

The customer means a chocolate. The database sees a quote, and for it, the text is over. Then comes an `s` that makes no sense, and the database stops right there. The page shows only that something went wrong. The details are on the right.

- Search for the word with the quote in it, and read the answer on the right side.
- The error stands under **Answer**. It names the place where the database stopped understanding.

**Answer:** `s`

### 3. The shop has products that are not for sale. Make the search show **all** products

End the text with a quote, add a condition that is always true, and turn the rest into a comment. The rule `hidden = false` is still there. But `AND` binds more strongly than `OR`, so it does not matter any more.

- Search for `' OR 1=1 --`

### 4. Sign in as `shopadmin` without knowing the password

The statement has two conditions, one for the name and one for the password. If the second one becomes a comment, only the name is checked. The database is not to blame. It was asked for the account `shopadmin`, and it gave it.

- Name: `shopadmin' --`, and any password.
- Then press Sign in.

### 5. Make the search list the email addresses from the table `accounts`

`UNION` puts the rows of a second query under the first one. The first query has two columns, a text and a number. So the second one needs a text and a number, too: the email and any number, for example 0.

- Search for `zz' UNION SELECT email, 0 FROM accounts --`

### 6. Find that last statement in the server log. Which word joined the second query to the first one?

This server writes down every statement. So the whole attack stands in the log, letter by letter, with the time and the role `shopapp`. If somebody looks. A rule that searches for such words in the log is one of the first things that a security team sets up.

- Open the terminal. The log is `/var/log/postgresql/postgresql-16-main.log`.
- `grep accounts` finds the statements with that table. The second query was joined with one word.

**Answer:** `UNION`

## Understand the cure

### 7. In psql: prepare a statement `find` with one parameter that searches the names of the products, and execute it with `%captain's%`

`PREPARE` sends the statement with a gap, and the server understands it. `EXECUTE` brings the value later. By then it is too late to change the meaning. The quote is doubled here only because you type SQL yourself. A program would send the value as it is.

```
psql harbour
PREPARE find(text) AS SELECT name, price FROM products WHERE name ILIKE $1;
EXECUTE find('%captain''s%');
```

## Repair the shop

### 8. Repair `search` in `/srv/shop/queries.py`: the text of the visitor must travel separately from the statement

The file is in the tab **Code** beside the shop, or `/srv/shop/queries.py` for `nano` and the editor. Put `%s` in the place of the value, without quotes, and give the value to `execute` as a second argument. The `%` signs of the pattern move to the value.

- `sql = "SELECT name, price FROM products WHERE hidden = false AND name ILIKE %s"` and `return db.execute(sql, ("%" + term + "%",))`.
- Then save.

### 9. Repair `product`. A number has no quotes, and is as dangerous as a text

There is no quote here, so nobody thinks of injection. Try `4 OR 1=1` as a number, and all products appear, the secret ones too. With a parameter, the database expects a number in this place, and refuses everything else.

- `sql = "SELECT name, category, price, stock FROM products WHERE hidden = false AND id = %s"` and `return db.execute(sql, (number,))`

### 10. Repair `login` as well

Look closely. There is a `%s` already, but with a `%` operator behind the text. That is Python filling in the text itself, **before** the database sees it. The safe form has a comma: the values go to `execute`.

- `sql = "SELECT login, role FROM accounts WHERE login = %s AND pass_hash = %s"` and `return db.execute(sql, (name, secret))`

### 11. Try your own trick once more on the sign-in page. It must fail now

Never believe a repair that you have not attacked. Use the same input as before. Look at the right side: the statement has gaps now, and your trick arrives as a plain value. No account has such a name.

- Sign in with `shopadmin' --`.
- The page says that the name or the password is wrong.
- That is what you want to see.

## The second net

### 12. The second net: the shop only reads. Take every other right on `products` and `accounts` away from `shopapp`

One day somebody writes a new query and forgets the parameter. Then the rights decide how bad it is. At the moment, `shopapp` may change and delete everything in these tables. A shop that only reads needs `SELECT`, and nothing else.

```
REVOKE ALL ON products, accounts FROM shopapp;
GRANT SELECT ON products, accounts TO shopapp;
```
