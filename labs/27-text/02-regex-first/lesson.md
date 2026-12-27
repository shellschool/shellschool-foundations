# Regular expressions from zero

## What you'll learn
- What a regular expression is, and how to read one
- How to match any character, one of several, or a position
- How to say "one or more", "maybe" and "exactly four"
- How to use the pattern with `grep`

## A description instead of a word
A normal search finds a word. A **regular expression**, or regex, finds everything that fits a description: "the word badge, an equals sign, and then some digits". Nearly every tool knows them: grep, sed, awk, jq, editors, programming languages, firewalls and the search of your log platform.

You read a pattern from left to right, one piece at a time. The Regex Tester on the desktop reads it aloud for you.

## Plain characters
Letters and digits stand for themselves. `DENIED` finds DENIED, anywhere in the line. Upper and lower case are different, unless you ask grep to ignore that with `-i`.

These characters have a special meaning: `. * + ? ^ $ | ( ) [ ] { } \`

If you want one of them as itself, put a backslash in front. This is called **escaping**: `\.` is a real dot, `\$` a real dollar.

## One character
| Pattern | Matches |
|---|---|
| `.` | Any one character |
| `[123]` | 1, 2 or 3 |
| `[1-4]` | One character from 1 to 4 |
| `[a-zA-Z]` | One letter |
| `[0-9a-f]` | One digit or a letter from a to f |
| `[^0-9]` | One character that is **not** a digit |
| `[.]` | A real dot. Inside of brackets, most characters lose their power |

A bracket stands for exactly **one** character, however much you write into it. `[1-10]` does not mean one to ten: it means "1 to 1, or 0".

There are also names for groups of characters, such as `[[:digit:]]`, `[[:alpha:]]` and `[[:space:]]`. The double brackets are needed.

## Positions
| Pattern | Matches |
|---|---|
| `^` | The start of the line |
| `$` | The end of the line |

These two do not match a character, but a place. `^ERROR` finds lines that begin with ERROR. `\.exe$` finds names that end with .exe, so `invoice.pdf.exe` is found, and `setup.exe.txt` is not. `^$` finds empty lines.

The same `^` has two meanings: at the start of a pattern it is a position, behind `[` it means "not".

## How often
A **quantifier** says how often the piece directly before it may appear.

| Pattern | How often |
|---|---|
| `*` | Zero or more times |
| `+` | One or more times |
| `?` | Zero or one time |
| `{4}` | Exactly 4 times |
| `{2,4}` | 2 to 4 times |
| `{2,}` | At least 2 times |

`https?` means: http, and maybe an s. The `?` belongs only to the `s`. `[0-9]+` means: a digit, one or more times. `.*` means: anything, also nothing. You will use it to jump over things that you do not care about.

Careful: on the command line, `*.txt` is not a regular expression. There, the star itself means "any characters". In a regex, the star needs something before it.

## The whole line or a part
A pattern matches if it fits **somewhere** in the line. `[A-Z]{4}[0-9]{7}` also finds a line with twelve digits, because seven of them are enough. If nothing else may stand there, pin both ends: `^[A-Z]{4}[0-9]{7}$`.

When you write a pattern, test it with lines that should match, and also with lines that should not. The second list finds the mistakes.

## In the terminal
```
grep -E  'pattern' file        lines that match
grep -cE 'pattern' file        only count them
grep -oE 'pattern' file        only the part that matched
grep -vE 'pattern' file        lines that do not match
```

`-E` stands for **extended** patterns. Without it, grep uses an older form in which `+ ? { } ( ) |` need a backslash. Use `-E`, and you can forget that.

Always put the pattern in single quotes. Otherwise the shell changes characters such as `*`, `$` and the space before grep sees them.

To describe a line of a log, copy one line and replace the parts that change:

```
2026-11-16 17:32:44 door=server-room badge=4431 name="Marcus Oduya" result=DENIED
            17:32:.*door=server-room.*DENIED$
```

## Walkthrough
1. `DENIED`
2. `gate-.`
3. `berth-[1-4]`
4. `[^0-9]`
5. `10\.20\.4\.17`
6. `^ERROR`
7. `\.exe$`
8. `badge=[0-9]+`
9. `https?://`
10. `^[A-Z]{4}[0-9]{7}$`
11. `grep -cE 'badge=7[0-9]+' door.log`
12. `grep -cE ' 06:[0-2][0-9]:' door.log`
13. `grep -E '11-16 17:32:.*server-room.*DENIED' door.log`

## Further reading
- [GNU grep manual: regular expressions](https://www.gnu.org/software/grep/manual/html_node/Regular-Expressions.html)
- [regex(7), the manual page on Linux](https://man7.org/linux/man-pages/man7/regex.7.html)
