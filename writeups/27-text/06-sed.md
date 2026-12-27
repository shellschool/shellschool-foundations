# sed, the editor without hands

Change text while it flows past. Repair configurations, turn dates around, and cut a crash out of a log, without opening a single file.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/06-sed) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Replace

### 1. Print `booking.conf` with `port = 3100` instead of `port = 3000`. Do not change the file yet

sed reads the file, changes the text on the way, and prints it. The file stays as it is. That is your safety net: look first, change later. The first match in each line is enough here.

```
sed 's/3000/3100/' booking.conf
```

### 2. Now change it in the file itself, and let sed keep the old version as `booking.conf.bak`

Now it is right, so change the file. With an ending directly behind `-i`, sed keeps the old version. On a server, this copy has saved many evenings.

```
sed -i.bak 's/3000/3100/' booking.conf
```

### 3. `shares.txt` has Windows paths. Write a version with `/` instead of every `\` to `~/shares-unix.txt`

Two things meet here. A backslash has a special meaning, so you have to write it twice. And there are several in each line, so you need `g` to replace all of them, not only the first.

```
sed 's|\\|/|g' shares.txt > ~/shares-unix.txt
```

### 4. The website has moved. In `site.conf`, change every `/srv/old/www` to `/srv/www`

Paths are full of slashes. With `|` or `#` as separator, the command stays readable, and you do not lose count of the backslashes. The old path appears in three lines.

```
sed -i 's|/srv/old/www|/srv/www|g' site.conf
```

## Only certain lines

### 5. Switch off `debug = on` in `booking.conf`: put a `#` in front of the line, and leave the rest as it is

Debug messages can show more than they should, so this has to be off in production. `&` stands for everything that the pattern has matched. So you do not have to repeat the text.

```
sed -i 's/^debug/#&/' booking.conf
```

### 6. Only the port of the **database** changes to 5433. The two other ports stay

There are three ports in this file. A range limits the change to one section: from the line `[database]` to the line `[mail]`. Square brackets are special in patterns, so they need a backslash.

```
sed -i '/^\[database\]/,/^\[mail\]/s/^port = .*/port = 5433/' booking.conf
```

### 7. Add the line `max_upload = 20M` directly below `[server]`

`a` appends a line behind each line that matches. This is how scripts add a setting to the right section without anybody opening the file. `i` would put it before.

```
sed -i '/^\[server\]/a max_upload = 20M' booking.conf
```

### 8. Write `booking.conf` without comments and empty lines to `~/clean.conf`

Without comments and empty lines, you see what really counts. `d` deletes every line that matches. Two commands can stand in one line, separated by `;`.

```
sed '/^#/d;/^$/d' booking.conf > ~/clean.conf
```

## Rearrange

### 9. Turn the names in `staff.txt` around, `Bright, Lily` instead of `Lily Bright`, and write them to `~/staff-list.txt`

Two groups remember the two parts of the name. In the new text, you call them by number, in any order and with anything between them. `-E` saves you the backslashes before the brackets.

```
sed -E 's/(.+) (.+)/\2, \1/' staff.txt > ~/staff-list.txt
```

### 10. The dates in `visits.txt` cannot be sorted. Write them as `2026-11-16` to `~/visits-iso.txt`. The rest of each line stays

If the year comes first, then the month, then the day, a plain sort puts the dates in order. Look at the first line too: `05/40` also has a slash and must not change. So describe the date exactly, and pin it to the start of the line.

```
sed -E 's#^([0-9]{2})/([0-9]{2})/([0-9]{4})#\3-\2-\1#' visits.txt > ~/visits-iso.txt
```

### 11. Cut the crash out of `booking.log`: from the first line with `06:10:02` to the line with `06:25:31`. Save it as `~/crash.log`

For a report, you want only the lines of the incident. `-n` switches off the normal output, and `p` prints the range. The first and the last line belong to it.

```
sed -n '/06:10:02/,/06:25:31/p' booking.log > ~/crash.log
```

### 12. In `booking.log`, the stack trace is spread over several lines that begin with spaces. Join them to the line before. How many lines are left?

One event, one line: only then can you count and sort. The recipe in the lesson adds the next line, looks whether it belongs to the one before, and glues them together. Try to follow what each part does.

- Take the recipe from the lesson, and send the result to `wc -l`.
- `sed -e ':a' -e '$!N;s/\n    at / < at /;ta' -e 'P;D' booking.log | grep FATAL` shows the joined line.

**Answer:** `591`
