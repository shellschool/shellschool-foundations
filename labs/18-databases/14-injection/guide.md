# See it
## use > Data becomes command
On the left is the shop, as every visitor sees it. On the right you see what no visitor sees: the statement that the shop sends to the database. What the visitor typed has a colour. Remember where the colour ends.
? Use the search field on the page of the shop.
? Type `mug` and press **Search**.
? Type `mug` in the field and press Search. On the right, your word stands between two `%` signs, inside the quotes.
~ if shop.search: That search ran. Now try exactly the word `mug`.
## crash > Data becomes command
The customer means a chocolate. The database sees a quote, and for it, the text is over. Then comes an `s` that makes no sense, and the database stops right there. The page shows only that something went wrong. The details are on the right.
? Search for the word with the quote in it, and read the answer on the right side.
? The error stands under **Answer**. It names the place where the database stopped understanding.
? The database says: syntax error at or near **s**.
~ ans quote: That is what you typed. Which letter does the error name?
## hide > What an attacker does with it
End the text with a quote, add a condition that is always true, and turn the rest into a comment. The rule `hidden = false` is still there. But `AND` binds more strongly than `OR`, so it does not matter any more.
? What do you have to type so that the condition is true for every row?
? Three pieces: a quote, `OR 1=1`, and two minus signs for a comment.
? Search for `' OR 1=1 --`
~ if shop.broke: The statement is broken. Look at the right side: is the rest behind your input switched off with `--`?
~ if shop.search: Begin with a single quote. Otherwise all your words stay inside the text.
## admin > What an attacker does with it
The statement has two conditions, one for the name and one for the password. If the second one becomes a comment, only the name is checked. The database is not to blame. It was asked for the account `shopadmin`, and it gave it.
? Go to **Sign in**. You know the name. Which signs make the rest of the statement disappear?
? After the name comes a quote, then two minus signs.
? Name: `shopadmin' --`, and any password. Then press Sign in.
~ if shop.tab: Look at the statement on the right. The part with `pass_hash` must stand behind `--`.
## mails > What an attacker does with it
`UNION` puts the rows of a second query under the first one. The first query has two columns, a text and a number. So the second one needs a text and a number, too: the email and any number, for example 0.
? Search for something that no product has, end the text, and join a second query.
? The second query is `SELECT email, 0 FROM accounts`. In front of it stands `UNION`, and the rest is a comment.
? Search for `zz' UNION SELECT email, 0 FROM accounts --`
~ if shop.broke == each UNION query must have the same number of columns: The first query has two columns. Add a number to yours: `SELECT email, 0`.
~ if shop.broke ~ /UNION types/: The second column is a price, so it must be a number: `0`.
## log > How it looks in the log
This server writes down every statement. So the whole attack stands in the log, letter by letter, with the time and the role `shopapp`. If somebody looks. A rule that searches for such words in the log is one of the first things that a security team sets up.
? Open the terminal. The log is `/var/log/postgresql/postgresql-16-main.log`.
? `grep accounts` finds the statements with that table. The second query was joined with one word.
? `grep 'FROM accounts --' /var/log/postgresql/postgresql-16-main.log` shows your statement with **UNION** in it.
~ ans SELECT: Both queries have a `SELECT`. Which word stands **between** them?
~ ans OR: That was in the attack before. Look at the statement with `email`.
# Understand the cure
## prep > The cure: parameters
`PREPARE` sends the statement with a gap, and the server understands it. `EXECUTE` brings the value later. By then it is too late to change the meaning. The quote is doubled here only because you type SQL yourself. A program would send the value as it is.
? `PREPARE find(text) AS SELECT ... WHERE name ILIKE $1;`
? The value for the pattern is `'%captain''s%'`, with a doubled quote.
? `PREPARE find(text) AS SELECT name, price FROM products WHERE name ILIKE $1;` and then `EXECUTE find('%captain''s%');`
! psql harbour
! PREPARE find(text) AS SELECT name, price FROM products WHERE name ILIKE $1;
! EXECUTE find('%captain''s%');
~ cmd /'\$1'|%\$1%/i: Inside quotes, `$1` is only a text. It stands alone: `ILIKE $1`. The `%` signs belong to the value.
~ if ranLike(/prepare\s+find/i): Prepared. Now `EXECUTE find('%captain''s%');`, with the quote written twice.
# Repair the shop
## fix1 > The cure: parameters
The file is in the tab **Code** beside the shop, or `/srv/shop/queries.py` for `nano` and the editor. Put `%s` in the place of the value, without quotes, and give the value to `execute` as a second argument. The `%` signs of the pattern move to the value.
? Two things change: the statement gets a placeholder, and `db.execute` gets a second argument.
? The statement ends in `name ILIKE %s"`. The value is `"%" + term + "%"`.
? `sql = "SELECT name, price FROM products WHERE hidden = false AND name ILIKE %s"` and `return db.execute(sql, ("%" + term + "%",))`. Then save.
~ if has(/srv/shop/queries.py, /ILIKE '%?%s%?'/): There are still quotes around the placeholder. It must stand alone: `ILIKE %s`.
~ if has(/srv/shop/queries.py, /term\.replace/): Doubling the quotes by hand works for texts, until somebody forgets it. Use a parameter.
~ if has(/srv/shop/queries.py, /ILIKE %s/): Nearly. The value needs the `%` signs, and it goes into brackets with a comma: `("%" + term + "%",)`. Try `mug` in the shop and read the right side.
## fix2 > The cure: parameters
There is no quote here, so nobody thinks of injection. Try `4 OR 1=1` as a number, and all products appear, the secret ones too. With a parameter, the database expects a number in this place, and refuses everything else.
? The same change as before. The placeholder is `%s` for numbers as well.
? Take away the `f` in front of the text, and write `id = %s`. The second argument is `(number,)`, with a comma.
? `sql = "SELECT name, category, price, stock FROM products WHERE hidden = false AND id = %s"` and `return db.execute(sql, (number,))`
~ if has(/srv/shop/queries.py, /\(sql, \(number\)\)/): `(number)` is only a number in brackets. The comma makes a list with one value: `(number,)`.
~ if has(/srv/shop/queries.py, /id = '%s'|id = '\{number\}'/): Quotes do not help, the visitor can end them again. Use `%s` alone, and a second argument.
~ if has(/srv/shop/queries.py, /\{int\(number\)\}/): That stops this trick, but the statement is still glued together. Use `%s` and a second argument.
## fix3 > The cure: parameters
Look closely. There is a `%s` already, but with a `%` operator behind the text. That is Python filling in the text itself, **before** the database sees it. The safe form has a comma: the values go to `execute`.
? The two `%s` can stay, without the quotes. The `% (name, secret)` behind the text must go.
? `execute` gets the two values as its second argument.
? `sql = "SELECT login, role FROM accounts WHERE login = %s AND pass_hash = %s"` and `return db.execute(sql, (name, secret))`
~ if has(/srv/shop/queries.py, /" % \(name, secret\)/): The `%` behind the text still builds the statement in Python. Remove it, and give `(name, secret)` to `db.execute`.
~ if has(/srv/shop/queries.py, /login = '%s'/): Take the single quotes around `%s` away. The placeholder stands alone.
## again > The cure: parameters
Never believe a repair that you have not attacked. Use the same input as before. Look at the right side: the statement has gaps now, and your trick arrives as a plain value. No account has such a name.
? Sign out first, if you are still the administrator. Then try the same name as before.
? Name `shopadmin' --`, any password.
? Sign in with `shopadmin' --`. The page says that the name or the password is wrong. That is what you want to see.
~ if shop(login): The function is safe now. Try the name `shopadmin' --` on the page **Sign in**.
# The second net
## least > The second net
One day somebody writes a new query and forgets the parameter. Then the rights decide how bad it is. At the moment, `shopapp` may change and delete everything in these tables. A shop that only reads needs `SELECT`, and nothing else.
? The tables belong to you, so you can do it in psql as yourself.
? First take all away with `REVOKE ALL`, then give `SELECT` back.
? `REVOKE ALL ON products, accounts FROM shopapp;` and then `GRANT SELECT ON products, accounts TO shopapp;`
! REVOKE ALL ON products, accounts FROM shopapp;
! GRANT SELECT ON products, accounts TO shopapp;
~ if sql(SELECT NOT has_table_privilege('shopapp', 'products', 'SELECT')): Now the shop cannot even read. Give it `SELECT` back.
~ if failedLike(/must be owner|permission denied/): The tables belong to `learner`. Connect with `psql harbour`.
