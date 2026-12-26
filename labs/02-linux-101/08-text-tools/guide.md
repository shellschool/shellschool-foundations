# Answers from a table
## cut > Tools
A **CSV** file is a table in plain text, with commas between the columns. `cut -d, -f3` takes the third column. Look at the first lines with `head`, so you know which column you need.
? Look at the table first: `head /srv/share/shipments.csv`. In which column is the depot?
? It is column 2. Cut it out, then count how often each name appears with `sort` and `uniq -c`.
? `cut -d, -f2 /srv/share/shipments.csv | sort | uniq -c`. North has **27**.
~ cmd /^cut (?!.*-d)/: Tell `cut` what separates the columns: `-d,`
~ ans 28: One too many. Does your count include the header line or another word?
~ prog cut
## awk1 > awk in five lines
`awk` reads a table row by row. `$1` is the first column, `$2` the second. It prints the rows where your condition is true. Text needs double quotes inside the single quotes.
? The status is in column 5. You want the rows where it says held.
? `awk -F, '$5 == "held"'` and the file prints those rows. Then count them.
? `awk -F, '$5 == "held"' /srv/share/shipments.csv | wc -l` prints **18**.
~ cmd /awk .*\$5 ?= ?"held"/: One `=` changes the column. To compare, use two: `==`.
~ cmd /awk (?!.*-F)/: Tell awk that commas separate the columns: `-F,`
~ prog awk
## awk2 > awk in five lines
`awk` can remember a value from row to row. `{s += $4}` adds column 4 to `s` for each row, and `END {print s}` prints it once at the end.
? The weight is in column 4. You need a running total.
? For each row, add column 4 to a variable: `{s += $4}`. At the end, print it once: `END {print s}`.
? `awk -F, 'NR>1 {s += $4} END {print s}' /srv/share/shipments.csv` prints **697916**. `NR>1` skips the header.
~ cmd /awk .*print \$4/: Those are the single weights. Add them up with `{s += $4}`, and print `s` in `END`.
# Questions for a log
## ip > Tools
This is the pipeline analysts use every day. Keep the lines you want, cut out the address, then `sort | uniq -c | sort -rn`. Build it one step at a time and look at each result.
? Break it into steps. First only the lines with "Failed password".
? Then pull out the addresses with `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'`. Then sort, count, and sort by number.
? `grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort | uniq -c | sort -rn | head -3`. The first is **203.0.113.77**.
~ ans 198.51.100.23: That one is in second place. Did you sort the counts with `sort -rn`?
~ cmd /^grep .*Failed password.*auth\.log["']?$/: Those are the right lines. Next, pull out only the addresses with `grep -oE`.
## http > awk in five lines
Web servers write one line per request. Spaces separate the columns, and that is what `awk` expects without `-F`. **404** means that a page was not found.
? Look at one line with `head -n 1 /var/log/nginx/access.log`, and count the columns up to the status.
? It is column 9. Print the rows where it equals 404, and count them.
? `awk '$9 == 404' /var/log/nginx/access.log | wc -l` prints **105**.
~ cmd /^grep -c 404/: Close, but 404 can also appear in a size or an address. Check column 9 with `awk`.
~ ans 474: Those are the successful requests, status 200.
# Change text
## tr > Tools
`tr` replaces characters one for one. `tr a-z A-Z` turns small letters into capitals. It reads only from a pipe, so send it something.
? `tr` has no file name. It works on what comes through a pipe.
? First print the name with `hostname`, then send it on. `tr` needs two sets: from and to.
? `hostname | tr a-z A-Z` prints FILES01.
! hostname | tr a-z A-Z
~ cmd /^tr /: `tr` waits for input. Pipe something into it: `hostname | tr a-z A-Z`. Press Ctrl+C if it is waiting.
## sed1 > sed in five lines
`sed` edits text as it flows past. With `-n` it stays quiet, and `p` prints only the lines you name. For example, `sed -n '3,5p' file`.
? `sed` can print a range of lines.
? `-n` keeps it quiet, and `10,12p` prints from line 10 to line 12.
? Type `sed -n '10,12p' /etc/passwd`
! sed -n '10,12p' /etc/passwd
~ cmd /^sed ['"]?10,12p/: Those lines appear twice, because `sed` prints everything by default. Add `-n`.
~ cmd /^sed -n ['"]?10p/: That is one line. For a range, write `10,12p`.
## sed2 > sed in five lines
`s/old/new/` replaces text. Without `-i` you only see the result, and with `-i` the file itself changes. Try it without first.
? First see what it would do: `sed 's/localhost/10.20.4.25/g' app.env`. The file does not change yet.
? If the output looks right, add the option that edits the file in place.
? `sed -i 's/localhost/10.20.4.25/g' app.env`, then `cat app.env` to check.
! sed -i 's/localhost/10.20.4.25/g' app.env
~ cmd /^sed (?!.*-i)['"]?s\/localhost/: That shows the result, but the file is unchanged. Add `-i`.
~ prog sed
## col > Tools
`column -t` lines text up in columns. `-s,` tells it that commas separate them. It is much easier on the eyes.
? The command is called `column`.
? It needs two options: `-t` for a table and `-s,` because commas separate the values.
? `column -t -s, /srv/share/shipments.csv | head`
! column -t -s, /srv/share/shipments.csv | head
# Check what you downloaded
## b64 > Encoding, hashing, encryption
**Base64** writes any data with plain letters and numbers. It looks like a secret code, but anyone can turn it back. It is not encryption.
? Look at it with `cat message.b64`. Only letters, numbers and an equals sign at the end: that is typical for Base64.
? The command has the same name as the format. One option means "decode".
? `base64 -d message.b64`. The flag is in the last line.
~ cmd /^base64 message/: That encodes it a second time. To decode, add `-d`.
## sum > Encoding, hashing, encryption
A **checksum** is a fingerprint of a file. Change a single letter and it is completely different. The list says what the fingerprints should be, and `-c` compares them.
? Go into the folder: `cd downloads`. The file SHA256SUMS holds the correct fingerprints.
? `sha256sum` with `-c` reads such a list and checks every file in it.
? `sha256sum -c SHA256SUMS` says FAILED for **tool-b.sh**. `cat tool-b.sh` shows the added line: it downloads something and runs it.
~ cmd /^sha256sum -c downloads\//: The names in the list have no folder, so go into it first: `cd downloads`.
~ cmd /^sha256sum tool/: You could compare them by eye. `sha256sum -c SHA256SUMS` does it for you.
