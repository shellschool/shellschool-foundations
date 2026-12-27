# Groups, choices and traps

## What you'll learn
- How to choose between words, and repeat a whole group
- How to match a number in a range, and the edge of a word
- How to take only the part of a line that you need
- Why some patterns can stop a server

## Choices and groups
`|` means **or**. It splits the whole pattern into two halves, so `^ERROR|WARN` means "ERROR at the start, or WARN anywhere". With round brackets you say how far the choice goes:

| Pattern | Means |
|---|---|
| `ERROR\|CRIT` | One of the two words |
| `^(ERROR\|WARN)` | One of the two at the start of the line |
| `gr(a\|e)y` | gray or grey |
| `(ab)+` | ab, abab, ababab ... |
| `([0-9]{1,3}\.){3}` | Three times: a number and a dot |

A part in brackets is called a **group**. A quantifier behind it repeats the whole group.

The groups are numbered from left to right. `\1` means "the same text that group 1 has matched". `([a-z]+) \1` finds a word that stands twice.

## An address in a pattern
```
([0-9]{1,3}\.){3}[0-9]{1,3}
```
Three times "number and dot", and then a last number. This also accepts 999.999.999.999. For searching in a log, that is fine: such numbers do not appear there. To **check** an input, a pattern is the wrong tool. Every programming language has a function that really knows addresses.

## Numbers in a range
A pattern sees characters, not numbers. "From 0 to 23" has to be described digit by digit:

| Range | Pattern |
|---|---|
| 0 to 59 with two digits | `[0-5][0-9]` |
| 00 to 23 | `([01][0-9]\|2[0-3])` |
| 1 to 12 | `([1-9]\|1[0-2])` |
| 0 to 255 | `(25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])` |

If this gets long, use awk (lab 7). It can calculate.

## The edge of a word
`\b` is the place between a word character (letter, digit, `_`) and something else. `\broot\b` finds the user root, but not rootkit or chroot. `grep -w root` does the same without a pattern. GNU tools also know `\<` for the start and `\>` for the end of a word.

For an address, `\b` helps against the longer neighbour: `\b10\.20\.4\.1\b` does not find 10.20.4.17.

## Greedy
`*` and `+` take as much as they can, and give back only what they must. That is called **greedy**.

```
name="Tom" door="gate-1"
"        .*            "      from the first quote to the last one
"[^"]*"                       from a quote to the next one
```

The remedy is to say which characters may stand in between: `[^"]*` means "anything but a quote". This works in every tool, and it is fast. In Perl patterns, you can also write `.*?`, which takes as little as possible.

## Perl patterns
`grep -P` uses the dialect of the language Perl, called **PCRE**. Python, PHP, JavaScript and most platforms for logs use something very similar.

| Pattern | Means |
|---|---|
| `\d`, `\w`, `\s` | A digit, a word character, white space |
| `\D`, `\W`, `\S` | The opposite |
| `.*?`, `+?` | As few as possible |
| `(?i)` | From here on, ignore upper and lower case |
| `(?=abc)` | Look ahead: abc must come next, but is not part of the match |
| `(?!abc)` | abc must **not** come next |
| `(?<=abc)` | Look behind: abc must stand before |
| `\K` | Forget everything matched so far |
| `(?<name>...)` | A group with a name |

`\w` and `\s` also work in GNU grep without `-P`, `\d` does not. There, `\d` silently searches for the letter d. If a pattern with `\d` finds nothing, this is why.

Together with `-o`, `\K` takes one value out of a line:

```
grep -oP 'Accepted password for \K\w+' auth.log
```

## Patterns that never end
The engine behind Perl patterns tries one way after the other to make the pattern fit. This is called **backtracking**. For `^(a+)+$`, there are countless ways to share the letters between the inner and the outer plus. If the line does **not** fit in the end, all of them are tried. Each further letter doubles the work: 30 letters mean about a billion steps.

An attacker needs only one input field for this. The attack is called **ReDoS**, regular expression denial of service.

| Dangerous | Better |
|---|---|
| `^(a+)+$` | `^a+$` |
| `(.*,)+x` | `([^,]*,)+x` |
| `(\w\|\d)+` | `\w+` |

The rule: never repeat a group that has a repetition inside, unless the parts cannot overlap. `grep` and `grep -E` work differently, they walk through the text only once. They are safe from this, as long as you do not use `\1`. The Regex Tester stops after 100,000 steps, `grep -P` also has a limit and gives up with an error.

## Walkthrough
1. `ERROR|CRIT`
2. `^(ERROR|WARN)`
3. `([0-9]{1,3}\.){3}[0-9]{1,3}`
4. `\broot\b`
5. `^([01][0-9]|2[0-3]):[0-5][0-9]$`
6. `([a-z]+) \1`
7. `name="[^"]*"`
8. `user=\K\w+`
9. `Failed password for (?!invalid)`
10. `^(a+)+$`, then `^a+$`
11. `grep -cP 'Failed password for (?!invalid)' auth.log`
12. `grep -oP 'Accepted password for \K\w+' auth.log`
13. `grep -oE '198\.51\.100\.[0-9]+' auth.log | sort -u`

## Further reading
- [PCRE2 pattern syntax](https://www.pcre.org/current/doc/html/pcre2pattern.html)
- [OWASP: Regular expression denial of service](https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS)
- [Russ Cox: Regular expression matching can be simple and fast](https://swtch.com/~rsc/regexp/regexp1.html)
