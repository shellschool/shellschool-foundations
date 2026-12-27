# Regular expressions from zero

A pattern describes text instead of naming it. Build your first ten in a tester that shows every match while you type, then use them on the door log.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/02-regex-first) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One character at a time

### 1. Exercise 1: plain text

A pattern can be as simple as a word. It fits if the word stands anywhere in the line. Capital and small letters are different characters. Type into the field between the two slashes, and watch the lists.

- The pattern is `DENIED`.

### 2. Exercise 2: any character

The dot is the joker: any one character, but exactly one. `gate-.` is happy with gate-1 and gate-9, and also with gate-x. If nothing stands behind the hyphen, it does not fit.

- The pattern is `gate-.`

### 3. Exercise 3: one of these

Square brackets offer a choice for **one** place. With a hyphen between two characters you give a range, so you do not have to write them all.

- The pattern is `berth-[1-4]`.
- `berth-[1234]` is the same.

### 4. Exercise 4: anything but

If `^` stands directly behind the opening bracket, it turns the choice around: any character except these. That is how you find dirt in data. `44l7` contains a small L, which is hard to see.

- The pattern is `[^0-9]`.

### 5. Exercise 5: a real dot

This is the most common mistake with addresses: every dot matches any character, so you find more than you wanted. The backslash makes it a normal dot.

- The pattern is `10\.20\.4\.17`

## Places and numbers

### 6. Exercise 6: at the start

`^` does not match a character. It says where the match has to be: at the very start of the line. That is the way to find entries of one kind, without the lines that only mention the word.

- The pattern is `^ERROR`

### 7. Exercise 7: at the end

`$` is the partner of `^`: the end of the line. `invoice.pdf.exe` is a classic trick. People see .pdf, but Windows looks at the end.

- The pattern is `\.exe$`

### 8. Exercise 8: one or more

You do not know how many digits will come. `+` repeats the piece directly before it, one or more times. With `*` instead, an empty badge would be fine too.

- The pattern is `badge=[0-9]+`

### 9. Exercise 9: maybe

`?` means: this piece may be missing. It belongs only to the one character before it. So `https?` is http or https, but never httpx.

- The pattern is `https?://`

### 10. Exercise 10: an exact number

Curly brackets give an exact number. But a longer number contains a shorter one, so you also have to pin both ends of the line. This is how you check an input: everything, or nothing.

- The pattern is `^[A-Z]{4}[0-9]{7}$`

## On a real log

### 11. Now in the terminal. The badges of visitors begin with 7. How many lines of `~/door.log` belong to visitors?

Now the same in the terminal. `-c` counts matching lines, `-E` switches to the patterns that you have learned. Look at one line first with `head -3 door.log`, so that you know what stands around the number.

- What stands directly before the badge number? Use that, so that a 7 in the time does not count.
- `badge=7`, and then more digits.

**Answer:** `98`

### 12. How many events happened between 06:00 and 06:29, on any day?

The minutes 00 to 29 begin with 0, 1 or 2. So you describe the first digit of the minute, and allow any digit for the second one. The space in front makes sure that you look at the hour.

- Which digits can the first place of the minute have?
- ` 06:[0-2]` is a space, the hour, a colon, and the first digit of the minute.

**Answer:** `22`

### 13. Somebody was refused at the server room several times on 16 November, in the minute 17:32. Which badge?

Three refusals within seconds, and then it worked. Such a burst is always worth a question. With `.*` you jump over everything between the parts that interest you.

- Describe three things in the right order: the time, the door, the result.
- `11-16 17:32:`, then `.*`, then `server-room`, and so on.

**Answer:** `4431`
