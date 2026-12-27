# sed, the editor without hands

## What you'll learn
- How to replace text in many lines, or in many files
- How to change a file safely
- How to touch only the lines that you mean
- How to put the parts of a line into another order

## A stream
sed means **stream editor**. It reads a text line by line, applies your commands to each line, and prints the result. The file itself does not change, unless you ask for it. So you can always look first.

```
sed 's/3000/3100/' booking.conf
```

`s` stands for substitute, which means replace: first the old text, then the new one. The old text is a regular expression. Always write the whole command in single quotes.

| Form | Does |
|---|---|
| `s/old/new/` | Replace the first match in each line |
| `s/old/new/g` | Replace every match (g for global) |
| `s/old/new/2` | Replace only the second match |
| `s/old/new/I` | Ignore upper and lower case |
| `s\|/srv/a\|/srv/b\|` | Another separator. Good for paths |
| `y/abc/xyz/` | Replace single characters, like `tr` |

The character behind `s` is the **separator**. A slash is only a habit. If your text has slashes, use `|` or `#`. To find a backslash, write `\\`.

## Change the file
| Option | Does |
|---|---|
| `-i` | Change the file itself (in place) |
| `-i.bak` | The same, but keep the old version with the ending `.bak` |
| `-n` | Print nothing by itself |
| `-E` | Extended patterns, as in `grep -E` |
| `-e` | One more command. You can also separate them with `;` |

Work in this order: first without `-i`, and read the result. Then with `-i.bak`. Then compare with `diff file.bak file`. A small mistake with `-i` on 200 servers is a big one.

Never write `sed ... file > file`. The shell empties the file before sed can read it.

On a Mac, `sed -i` needs an extra word: `sed -i '' ...`. That is another version of sed.

## Which lines
In front of a command, you can say for which lines it counts. This is called an **address**.

| Address | Means |
|---|---|
| `5` | Line 5 |
| `$` | The last line |
| `10,20` | Lines 10 to 20 |
| `/ERROR/` | Lines with a match |
| `/start/,/end/` | From the first match to the second one, both included |
| `/ERROR/!` | All lines **without** a match |

```
sed '/^\[database\]/,/^\[mail\]/s/^port = .*/port = 5433/' booking.conf
```

This replaces the port, but only between `[database]` and `[mail]`. The square brackets need a backslash, because they are special in a pattern.

## Delete, print, add
| Command | Does |
|---|---|
| `/^#/d` | Delete lines that begin with # |
| `/^$/d` | Delete empty lines |
| `-n '10,20p'` | Print only lines 10 to 20 |
| `-n '/a/,/b/p'` | Print only a range |
| `/x/a text` | Add a line **after** each match (append) |
| `/x/i text` | Add a line **before** (insert) |
| `/x/c text` | Replace the whole line (change) |
| `5q` | Stop after line 5 |

`p` without `-n` prints the line twice, because sed prints every line anyway.

## Reuse what you found
| In the new text | Means |
|---|---|
| `&` | Everything that was matched |
| `\1`, `\2` | The text of group 1, group 2 |
| `\U`, `\L`, `\E` | From here on in capital letters, small letters, normal again (GNU sed) |

```
s/^debug/#&/                          debug = on     becomes  #debug = on
s/(.+) (.+)/\2, \1/                   Lena Brandt    becomes  Brandt, Lena
s#^(..)/(..)/(....)#\3-\2-\1#         16/11/2026     becomes  2026-11-16
```

With `-E`, a group is `( )`. Without it, you have to write `\( \)`. A date such as 2026-11-16 has the biggest part first, so a normal sort brings it into the right order.

## Join lines
sed works on one line at a time. But some events take several lines, for example a stack trace, and then grep and sort tear them apart. This recipe joins every line that begins with `    at` to the line before:

```
sed -e ':a' -e '$!N;s/\n    at / < at /;ta' -e 'P;D' booking.log
```

| Part | Does |
|---|---|
| `:a` | A label, a place to jump to |
| `$!N` | If this is not the last line, add the next one, with `\n` between them |
| `s/\n    at / < at /` | If the second one begins with `    at`, glue them together |
| `ta` | If that worked, jump to `:a` and try the next line |
| `P;D` | Print the first line, keep the second one, and start again |

You do not have to invent such things. Know that they exist, understand them, and keep them in your notes. For anything longer, use awk or a small script.

## Walkthrough
1. `sed 's/3000/3100/' booking.conf`
2. `sed -i.bak 's/3000/3100/' booking.conf`
3. `sed 's/\\/\//g' shares.txt > ~/shares-unix.txt`
4. `sed -i 's|/srv/old/www|/srv/www|g' site.conf`
5. `sed -i 's/^debug/#&/' booking.conf`
6. `sed -i '/^\[database\]/,/^\[mail\]/s/^port = .*/port = 5433/' booking.conf`
7. `sed -i '/^\[server\]/a max_upload = 20M' booking.conf`
8. `sed '/^#/d;/^$/d' booking.conf > ~/clean.conf`
9. `sed -E 's/(.+) (.+)/\2, \1/' staff.txt > ~/staff-list.txt`
10. `sed -E 's#^([0-9]{2})/([0-9]{2})/([0-9]{4})#\3-\2-\1#' visits.txt > ~/visits-iso.txt`
11. `sed -n '/06:10:02/,/06:25:31/p' booking.log > ~/crash.log`
12. The recipe above, with `| wc -l`

## Further reading
- [GNU sed manual](https://www.gnu.org/software/sed/manual/sed.html)
- [POSIX: sed](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/sed.html)
