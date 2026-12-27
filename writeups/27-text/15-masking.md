# Clean before you share

A software company needs your logs to find a bug. They do not need your customers. Mask, replace and round, and learn why a hash is not a hiding place.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/15-masking) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is in there?

### 1. First find out what is in there. How many different mail addresses appear in `app.log`?

You cannot hide what you have not found. Mail addresses are easy to recognise: some characters, an `@`, some more characters. `grep -o` prints only the matches, and then you count each one once.

- Which characters can stand before and behind the `@`?
- `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+` with `-oE`. Then each one only once.

**Answer:** `6`

### 2. Something worse is in there too: a password, in one single line. Which one?

An old form sent the password in the address of the page. So it landed in the log, in the history of the browser, and perhaps in ten other places. Search for the usual words: password, passwd, token, key, secret.

- Search for the word password.
- `grep password app.log` shows one line. The value stands behind the equals sign.

**Answer:** `Sail-Away-77`

## Rules for the log

### 3. Write `~/share/app.log`, in which every mail address is replaced by `<email>`. The number of lines stays the same

Begin a file with rules, `~/mask.sed`. You always run it on the original, and the result goes into the folder that will be sent. So you can add a rule at any time and run it again.

```
echo 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/<email>/g' > ~/mask.sed
sed -E -f ~/mask.sed app.log > ~/share/app.log
```

### 4. In `~/share/app.log`, the values of `password=` and `token=` must be `***`. The rest of the address stays

Whoever has a valid token is this user, without a password. The support needs to see that there was a token, but not which one. Group 1 keeps the name, and everything up to the next `&` or space disappears.

```
echo 's/((token|password)=)[^& ]+/\1***/g' >> ~/mask.sed
sed -E -f ~/mask.sed app.log > ~/share/app.log
```

### 5. Only the last four digits of each card number may remain, with `****` in front of them

The last four digits help a customer to recognise the card, and they are useless for a thief. More should never have been in this log at all: the rules of the card companies forbid it. That is another sentence for your report.

```
echo 's/(card=)[0-9]+([0-9]{4})/\1****\2/' >> ~/mask.sed
sed -E -f ~/mask.sed app.log > ~/share/app.log
```

### 6. Round the addresses: `192.0.2.41` becomes `192.0.2.0`. And hide the phone numbers completely

Rounded to the network, an address still says from which area a request came, but no longer from whom. Phone numbers are of no use to the support, so they go completely. Look at "4 of 4 in use" afterwards: your rules must not damage the error message.

```
echo 's/\b(([0-9]{1,3}\.){3})[0-9]{1,3}\b/\10/g' >> ~/mask.sed
echo 's/phone="[^"]*"/phone="***"/' >> ~/mask.sed
sed -E -f ~/mask.sed app.log > ~/share/app.log
```

## Names and numbers

### 7. In `logins.csv`, the support has to see **which events belong together**, but not who it was. Write `~/share/logins.csv` with `user-01`, `user-02` and so on, the same name always with the same number, in the order in which the names first appear

The support wants to see that one person failed five times in a row. So the replacement has to be the same each time. awk gives out numbers at the first meeting and remembers them. And the column with the address would give everybody away, so it is rounded too.

```
awk -F, -v OFS=, 'NR == 1 {print; next} !($2 in m) {m[$2] = sprintf("user-%02d", ++n); print m[$2] "," $2 > "map.csv"} {$2 = m[$2]; $3 = "10.20.4.0"; print}' logins.csv > ~/share/logins.csv
```

### 8. Keep the list that says who is `user-01`, as `~/map.csv`. Only you may read it

If the support finds something about user-05, you need to know who that is. This small list is the key to the whole file. It never goes into the shared folder, and only you may read it.

```
chmod 600 ~/map.csv
```

### 9. Martin thinks that a hash hides everything. Read `badge.txt`. All our badges are between 4400 and 4599. Which one is it?

Martin is right that nobody can calculate a hash backwards. But you can go forwards: calculate the hash of all 200 badges, and compare. For a computer that is nothing. The badge even turns out to be his own.

- A loop over all numbers: `for n in $(seq 4400 4599)`.
- In the loop: `printf %s $n | sha256sum` gives the hash. Compare the first 64 characters with the file.

**Answer:** `4431`

## Tables without names

### 10. `survey.csv` has no names. But how many people are the **only one** with their age, department and site?

No names, so everything is fine? Count how many people share the same three values. If there is only one, everybody in this department knows whose answer it is. In this small table, that is nearly everyone.

- Build one name from three columns: `$1 "," $2 "," $3`, and count.
- At the end, count the drawers in which the number is 1.

**Answer:** `27`

### 11. Write `~/share/survey.csv` with only `age_group`, `department` and `answer`, and ages like `20-29`. Then at least three people share every group

Rounding the age and leaving out the site makes the groups bigger. Now nobody is alone, and the survey still answers the question which department is unhappy. The other company never needed more.

```
awk -F, 'NR == 1 {print "age_group,department,answer"; next} {d = int($1 / 10) * 10; print d "-" d + 9 "," $2 "," $4}' survey.csv > ~/share/survey.csv
```

### 12. Before you send anything: search the whole folder `~/share` once more. One file, written by somebody else, still has a private phone number. Which one?

You have cleaned your own files. But the folder is sent as a whole. So at the end, search the folder, and not your memory. A friendly note from a colleague is the classic mistake.

- Search all files in the folder for the beginning of a phone number.
- `grep -rnE '\+[0-9]' ~/share`

**Answer:** `case.txt`
