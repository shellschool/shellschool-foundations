# Look at unknown data

## What you'll learn
- How to find out what a file is before you use it
- What an encoding is, and how to change it
- Why a file from Windows breaks a script on Linux
- How to find characters that nobody can see

## Look first
You will often get files that somebody else exported. Do not open them in an editor and do not trust the name. Ask four questions, in this order:

| Question | Command |
|---|---|
| What is it? | `file name` |
| How big is it? | `ls -lh name`, `wc -l name` |
| How does it start? | `head name` |
| How does it end? | `tail name` |

`file` reads the first bytes of the content. Many formats start with a fixed mark, a **magic number**: a gzip file starts with `1f 8b`, a PDF with `%PDF`. The ending of the name plays no role.

`wc -l` counts line ends. `wc -l < name` prints only the number, without the name. `head -n 5` and `tail -n 5` show five lines. `tail -n +2` shows everything from line 2 on, so it skips a header.

If the end of a log is cut in the middle of a line, or the last date is a week old, you know that something is missing.

## Packed files
Logs are often packed with **gzip**. You do not have to unpack them to read them:

| Command | Does |
|---|---|
| `zcat file.gz` | Print the content |
| `zcat file \| grep word` | Search in it |
| `zgrep word file.gz` | The same in one step |
| `zless file.gz` | Read page by page (not in this lab) |

On some systems, `zcat` wants the ending `.gz`. `gzip -dc < file` always works.

## Bytes and characters
A file holds only bytes, numbers from 0 to 255. An **encoding** is the table that says which bytes mean which character.

| Encoding | é is | Where you meet it |
|---|---|---|
| ASCII | not possible | The oldest one: 128 characters, English only |
| UTF-8 | `c3 a9` | Almost everywhere today. ASCII text is also valid UTF-8 |
| Windows-1252 | `e9` | Old exports from Windows and spreadsheets |
| ISO-8859-1 (Latin-1) | `e9` | Old Unix files. Almost the same as Windows-1252 |
| UTF-16 | `e9 00` | Exports from Windows tools. Two bytes for most characters |

`file` cannot see the difference between ISO-8859-1 and Windows-1252. It says `ISO-8859 text`, or `Non-ISO extended-ASCII text`. For files from Windows, Windows-1252 is the better guess.

Typical signs of a wrong guess:

| You see | It is |
|---|---|
| `Ren�` | Not UTF-8. The byte `e9` alone makes no sense there |
| `RenÃ©` | UTF-8 that was read as Windows-1252 |
| `A l a r m` with gaps, or `grep` finds nothing | UTF-16. Between the letters stand zero bytes |

`iconv` converts from one to the other:

```
iconv -f UTF-16 -t UTF-8 alarm.txt > clean.txt
iconv -f WINDOWS-1252 -t UTF-8 old.csv > new.csv
```

`-f` means from, `-t` means to. If a byte does not fit, iconv stops with `illegal input sequence at position N`. That is good: it tells you that your guess was wrong.

## The byte order mark
Some programs on Windows write three bytes at the start of a UTF-8 file: `ef bb bf`. This **BOM** (byte order mark) says "this is UTF-8". You cannot see it, but it is there: the first column is then not called `id`, but BOM plus `id`.

```
head -c 3 staff.csv | xxd          show the first three bytes
tail -c +4 staff.csv > clean.csv   everything from byte 4 on
sed '1s/^\xEF\xBB\xBF//' staff.csv > clean.csv
```

UTF-16 files have a BOM too: `ff fe` or `fe ff`. It says which of the two bytes comes first.

## Line ends
| System | Line end | Name | Bytes |
|---|---|---|---|
| Linux, macOS | `\n` | LF, line feed | `0a` |
| Windows | `\r\n` | CRLF, carriage return and line feed | `0d 0a` |

On Linux, the `\r` counts as a normal character at the end of the line. So `08:00` becomes `08:00\r`. Comparisons fail, and the output looks strange, because `\r` jumps back to the start of the line.

```
dos2unix -n in.txt out.txt         with a tool
tr -d '\r' < in.txt > out.txt      without one
sed 's/\r$//' in.txt > out.txt
```

`dos2unix file` without `-n` changes the file itself. It also removes a UTF-8 BOM.

## Make the invisible visible
`cat -A` shows what usually hides:

| You see | It is |
|---|---|
| `$` | The end of the line |
| `^I` | A tab |
| `^M` | A carriage return |
| `M-CM-)` | Bytes above 127, here an é |
| a gap before `$` | Spaces at the end |

`od -c file` and `xxd file` show every byte. The Hex Viewer on the desktop does the same with a mouse.

## Letters that lie
Unicode has more than 150,000 characters. Some look the same: the Latin `a` and the Cyrillic `а` are two different letters. Such twins are called **homoglyphs**. Attackers use them for web addresses, file names and accounts.

In a file that should be plain English, search for everything outside ASCII:

```
grep -nP '[^\x00-\x7F]' staff.csv
```

`-P` switches to Perl patterns, `-n` shows the line number. You learn to read such patterns in the next two labs.

## Keep the original
Write every repaired version to a new file or folder. A wrong guess can destroy data, and in an investigation the original is evidence. `sha256sum` before and after proves that you did not change it.

## Walkthrough
1. `file *`: camera.dat is gzip data
2. `wc -l door.log`
3. `head -n 3 door.log`, `tail -n 1 door.log`
4. `zcat camera.dat | grep tamper`
5. `cat -A gates.txt`
6. `mkdir ~/clean`, then `dos2unix -n gates.txt ~/clean/gates.txt`
7. `iconv -f UTF-16 -t UTF-8 alarm.txt > ~/clean/alarm.txt`
8. `grep CODE ~/clean/alarm.txt`
9. `iconv -f WINDOWS-1252 -t UTF-8 visitors.csv > ~/clean/visitors.csv`
10. `head -c 3 staff.csv | xxd`: ef bb bf
11. `tail -c +4 staff.csv > ~/clean/staff.csv`
12. `grep -nP '[^\x00-\x7F]' staff.csv`
13. `cat -A devices.txt`
14. `cat -A tracking.txt`

## Further reading
- [The Unicode FAQ on UTF-8, UTF-16 and the BOM](https://www.unicode.org/faq/utf_bom.html)
- [GNU coreutils: output of entire files](https://www.gnu.org/software/coreutils/manual/html_node/Output-of-entire-files.html)
- [Unicode Technical Standard 39: security mechanisms](https://www.unicode.org/reports/tr39/)
