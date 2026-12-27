# Cut, sort, sed and awk

Turn raw logs and spreadsheets into answers, without opening a spreadsheet.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/08-text-tools) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Answers from a table

### 1. In `/srv/share/shipments.csv`, how many shipments came from the depot `north`?

A **CSV** file is a table in plain text, with commas between the columns. `cut -d, -f3` takes the third column. Look at the first lines with `head`, so you know which column you need.

- Look at the table first: `head /srv/share/shipments.csv`. In which column is the depot?
- It is column 2. Cut it out, then count how often each name appears with `sort` and `uniq -c`.

**Answer:** `27`

### 2. How many shipments have the status `held`?

`awk` reads a table row by row. `$1` is the first column, `$2` the second. It prints the rows where your condition is true. Text needs double quotes inside the single quotes.

- The status is in column 5. You want the rows where it says held.
- `awk -F, '$5 == "held"'` and the file prints those rows. Then count them.

**Answer:** `18`

### 3. What do all shipments weigh together?

`awk` can remember a value from row to row. `{s += $4}` adds column 4 to `s` for each row, and `END {print s}` prints it once at the end.

- The weight is in column 4. You need a running total.
- For each row, add column 4 to a variable: `{s += $4}`. At the end, print it once: `END {print s}`.

**Answer:** `697916`

## Questions for a log

### 4. Which address has the most failed logins in `/var/log/auth.log`?

This is the pipeline analysts use every day. Keep the lines you want, cut out the address, then `sort | uniq -c | sort -rn`. Build it one step at a time and look at each result.

- Break it into steps. First only the lines with "Failed password".
- Then pull out the addresses with `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'`. Then sort, count, and sort by number.

**Answer:** `203.0.113.77`

### 5. How many requests in the web log ended in 404?

Web servers write one line per request. Spaces separate the columns, and that is what `awk` expects without `-F`. **404** means that a page was not found.

- Look at one line with `head -n 1 /var/log/nginx/access.log`, and count the columns up to the status.
- It is column 9. Print the rows where it equals 404, and count them.

**Answer:** `105`

## Change text

### 6. Print `hostname` in capital letters

`tr` replaces characters one for one. `tr a-z A-Z` turns small letters into capitals. It reads only from a pipe, so send it something.

```
hostname | tr a-z A-Z
```

### 7. Print only lines 10 to 12 of `/etc/passwd`

`sed` edits text as it flows past. With `-n` it stays quiet, and `p` prints only the lines you name. For example, `sed -n '3,5p' file`.

```
sed -n '10,12p' /etc/passwd
```

### 8. In `app.env`, change both `localhost` to `10.20.4.25`, saved in the file

`s/old/new/` replaces text. Without `-i` you only see the result, and with `-i` the file itself changes. Try it without first.

```
sed -i 's/localhost/10.20.4.25/g' app.env
```

### 9. Show the csv file as a neat table

`column -t` lines text up in columns. `-s,` tells it that commas separate them. It is much easier on the eyes.

```
column -t -s, /srv/share/shipments.csv | head
```

## Check what you downloaded

### 10. Decode `message.b64` and read the flag

**Base64** writes any data with plain letters and numbers. It looks like a secret code, but anyone can turn it back. It is not encryption.

- Look at it with `cat message.b64`. Only letters, numbers and an equals sign at the end: that is typical for Base64.
- The command has the same name as the format. One option means "decode".

**Answer:** `SHELLSCHOOL{encoded_not_hidden}`

### 11. One file in `downloads` was changed after its checksum was published. Which?

A **checksum** is a fingerprint of a file. Change a single letter and it is completely different. The list says what the fingerprints should be, and `-c` compares them.

- Go into the folder: `cd downloads`. The file SHA256SUMS holds the correct fingerprints.
- `sha256sum` with `-c` reads such a list and checks every file in it.

**Answer:** `tool-b.sh`
