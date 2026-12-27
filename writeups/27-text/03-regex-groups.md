# Groups, choices and traps

Patterns for real data. Match addresses and times properly, take only the part that you need, and meet a pattern that never comes back.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/03-regex-groups) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Choices and groups

### 1. Exercise 1: this or that

Logs often have several words for the same thing. `|` gives a choice between whole words. You could also call grep twice, but then you would lose the order of the lines.

- The pattern is `ERROR|CRIT`

### 2. Exercise 2: brackets around the choice

The `|` divides everything to its left from everything to its right. That is why the `^` works only for the first word. Round brackets keep the choice together, and the `^` stands in front of it.

- The pattern is `^(ERROR|WARN)`

### 3. Exercise 3: repeat a group

An address is three times the same thing, "number and dot", and then a number. Instead of writing it four times, you repeat a group. Remember that the dot needs a backslash.

- The pattern is `([0-9]{1,3}\.){3}[0-9]{1,3}`

### 4. Exercise 4: the edge of a word

Without edges, `root` is also found inside of chroot and rootkit. `\b` matches no character. It is only the place where a word begins or ends.

- The pattern is `\broot\b`

### 5. Exercise 5: numbers in a range

A pattern does not know that 24 is too big. So you split the hour: it begins with 0 or 1 and then has any digit, or it begins with 2 and then has 0 to 3. The minutes are easier.

- The pattern is `^([01][0-9]|2[0-3]):[0-5][0-9]$`

### 6. Exercise 6: the same again

`\1` is a memory: it stands for the text that the first group has just found. You do not know which word it will be, only that it comes twice. The same idea finds repeated characters in passwords.

- The pattern is `([a-z]+) \1`

## Take only what you need

### 7. Exercise 7: not too much

Quantifiers are greedy. `".*"` runs to the last quote in the line, and you get two values in one. Say what may stand between the quotes: anything except a quote.

- The pattern is `name="[^"]*"`

### 8. Exercise 8: only the value

Often you need the value, not its label. `\K` keeps only what comes after it. The label must be there, but it is not part of the match. The tester has switched to `grep -P` for this.

- The pattern is `user=\K\w+`

### 9. Exercise 9: not followed by

In this log, "invalid user" means that the account does not exist. Failed passwords for real accounts are much more interesting, because somebody knows the name. The look-ahead checks what comes next without taking it.

- The pattern is `Failed password for (?!invalid)`

### 10. Exercise 10: watch the pattern that never ends, then write a better one

Two repetitions inside each other can share the letters in countless ways. When the line does not fit, all of them are tried. On a server, one request with such a line can block a processor. This is called **ReDoS**.

- First `^(a+)+$`, then the pattern `^a+$`

## On the gateway log

### 11. In the terminal: how many failed passwords in `~/auth.log` were for accounts that exist?

Now with a real log. Most attacks try names that do not exist here. A failed password for an existing account tells you that somebody knows our names, or guesses well.

- Your pattern from exercise 9 works here. Which option of grep counts?
- `-c` counts, `-P` switches to Perl patterns.

**Answer:** `225`

### 12. Everybody here logs in with a key. One person got in with a password. Print only the name

The rule at Harbourline is: keys only. So a login with a password should not exist. `-o` prints only the match, and `\K` cuts off the label. Then nothing remains but the name.

- The line begins with "Accepted password for". What comes behind it is the name.
- `grep -oP 'Accepted password for \K\w+'` and the name of the file.

**Answer:** `martin`

### 13. How many different addresses from the network 198.51.100.0/24 appear in the log?

Attackers often use several machines in one network. If you know how many, you can block the whole range instead of single addresses.

- Write the three numbers that are fixed, with real dots. Then a number of 1 to 3 digits.
- `-o` prints only the addresses. Then `sort -u` leaves each one once.

**Answer:** `3`
