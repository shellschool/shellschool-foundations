# Choices and groups
## alt > Choices and groups
Logs often have several words for the same thing. `|` gives a choice between whole words. You could also call grep twice, but then you would lose the order of the lines.
? Write both words, with the sign for "or" between them.
? No spaces around the `|`. A space is a character too.
? The pattern is `ERROR|CRIT`
~ if rx-p ~ /^alt .* \| /: The spaces around `|` belong to the pattern now. Leave them out.
~ if rx-p ~ /^alt \[/: Square brackets choose one character. For whole words, use `|`.
## grp > Choices and groups
The `|` divides everything to its left from everything to its right. That is why the `^` works only for the first word. Round brackets keep the choice together, and the `^` stands in front of it.
? Try `^ERROR|WARN` and look at the red line. Then add brackets.
? First `^`, then a group with both words.
? The pattern is `^(ERROR|WARN)`
~ if rx-p ~ /^grp \^ERROR\|WARN$/: Look at the line that turned red. WARN is found anywhere. Put both words in round brackets.
~ if rx-p ~ /^grp \^ERROR\|\^WARN$/: Right as well! That is the long way to write it.
## ip > An address in a pattern
An address is three times the same thing, "number and dot", and then a number. Instead of writing it four times, you repeat a group. Remember that the dot needs a backslash.
? One number of 1 to 3 digits is `[0-9]{1,3}`.
? Number and dot go into a group, and the group gets `{3}`. Then comes the last number.
? The pattern is `([0-9]{1,3}\.){3}[0-9]{1,3}`
~ if rx-p ~ /^ip .*[^\\]\.\)/: Your dot matches any character, so a comma is fine too. Write `\.`
~ if rx-p ~ /^ip .*\{4\}/: Four times "number and dot" would need a dot at the end. Three times, and then a last number.
## edge > The edge of a word
Without edges, `root` is also found inside of chroot and rootkit. `\b` matches no character. It is only the place where a word begins or ends.
? You need the edge twice: before the word and behind it.
? The edge is `\b`.
? The pattern is `\broot\b`
~ if rx-p ~ /^edge \\broot$/: The start is right. Now rootkit is still found, because the end is open.
~ if rx-p ~ /^edge  ?root $/: With spaces you miss `user=root` at the end of a line. Use `\b` on both sides.
## time > Numbers in a range
A pattern does not know that 24 is too big. So you split the hour: it begins with 0 or 1 and then has any digit, or it begins with 2 and then has 0 to 3. The minutes are easier.
? The hour is a choice between two cases. Put it in round brackets.
? `[01][0-9]` are the hours 00 to 19. `2[0-3]` are 20 to 23. The minutes are `[0-5][0-9]`.
? The pattern is `^([01][0-9]|2[0-3]):[0-5][0-9]$`
~ if rx-p ~ /^time \^?\[0-2\]\[0-9\]/: That also accepts 24 to 29. Split the hour into two cases.
~ if rx-p ~ /^time [^^]/: The line may hold nothing else. Begin with `^` and end with `$`.
~ if rx-p ~ /^time \^\[01\]/: The choice needs round brackets, otherwise `|` splits the whole pattern.
## twice > Choices and groups
`\1` is a memory: it stands for the text that the first group has just found. You do not know which word it will be, only that it comes twice. The same idea finds repeated characters in passwords.
? One word of small letters is `[a-z]+`. Put it in a group.
? Then a space, and then the same text again: `\1`.
? The pattern is `([a-z]+) \1`
~ if rx-p ~ /^twice \[a-z\]\+ \[a-z\]\+/: Two words, but any two. `\1` asks for the **same** word again.
~ if rx-p ~ /^twice [^(]*\\1/: `\1` needs a group that it can point to. Put the first word in round brackets.
# Take only what you need
## lazy > Greedy
Quantifiers are greedy. `".*"` runs to the last quote in the line, and you get two values in one. Say what may stand between the quotes: anything except a quote.
? Try `name=".*"` first, and see how far the match goes.
? A character that is not a quote is `[^"]`.
? The pattern is `name="[^"]*"`
~ if rx-p ~ /^lazy name="\.\*"$/: Too greedy: it runs to the last quote. Replace the dot with `[^"]`.
~ if rx-p ~ /^lazy name="\.\*\?"/: Right idea, but `*?` exists only in `grep -P`. In every tool you can write `[^"]*`.
~ if rx-p ~ /^lazy "/: Begin with `name=`, otherwise you find every value in quotes.
## keep > Perl patterns
Often you need the value, not its label. `\K` keeps only what comes after it. The label must be there, but it is not part of the match. The tester has switched to `grep -P` for this.
? Write the label, then the sign that forgets it, then the value.
? `user=`, then `\K`, then one or more word characters: `\w+`.
? The pattern is `user=\K\w+`
~ if rx-p ~ /^keep user=\\w\+$/: Now the label is part of the match. Put `\K` behind the equals sign.
~ if rx-p ~ /^keep \\K/: `\K` forgets what stands **before** it. So the label comes first.
## not > Perl patterns
In this log, "invalid user" means that the account does not exist. Failed passwords for real accounts are much more interesting, because somebody knows the name. The look-ahead checks what comes next without taking it.
? Write the text that all lines have in common, until just before the name.
? Behind `for ` comes the look-ahead: `(?!invalid)`.
? The pattern is `Failed password for (?!invalid)`
~ if rx-p ~ /^not Failed password for$/: This also finds the lines with invalid user. Add a space and `(?!invalid)`.
~ if rx-p ~ /^not .*\(\?=/: `(?=...)` means that it **must** come. You need `(?!...)`.
~ if rx-p ~ /^not .*for\(\?!/: There is a space between "for" and the name. It belongs before the look-ahead.
## bomb > Patterns that never end
Two repetitions inside each other can share the letters in countless ways. When the line does not fit, all of them are tried. On a server, one request with such a line can block a processor. This is called **ReDoS**.
? Type `^(a+)+$` exactly like that, and read the message.
? Now think: what does the outer plus add? Nothing.
? First `^(a+)+$`, then the pattern `^a+$`
~ if rx-stopped && !rx-bomb: That was the bomb. Now write a pattern without a repetition inside of a repetition.
~ if rx-bomb && !rx-stopped: That is the good one. Now type the dangerous one too, `^(a+)+$`, and see what happens.
# On the gateway log
## real > Perl patterns
Now with a real log. Most attacks try names that do not exist here. A failed password for an existing account tells you that somebody knows our names, or guesses well.
? Your pattern from exercise 9 works here. Which option of grep counts?
? `-c` counts, `-P` switches to Perl patterns.
? `grep -cP 'Failed password for (?!invalid)' auth.log` prints **225**.
~ cmd /^grep -cE? '?"?Failed password'?"? /: That counts all failed passwords. Leave out the lines with `invalid user`.
~ cmd /^grep .*-c?E .*\(\?!/: Look-ahead needs `-P`, not `-E`.
## in > Perl patterns
The rule at Harbourline is: keys only. So a login with a password should not exist. `-o` prints only the match, and `\K` cuts off the label. Then nothing remains but the name.
? The line begins with "Accepted password for". What comes behind it is the name.
? `grep -oP 'Accepted password for \K\w+'` and the name of the file.
? `grep -oP 'Accepted password for \K\w+' auth.log` prints **martin**.
~ cmd /Accepted publickey/: Those are the normal logins with a key. Search for `Accepted password`.
~ ans 198.51.100.201: That is where the login came from. Remember it. The question asks for the name.
## net > An address in a pattern
Attackers often use several machines in one network. If you know how many, you can block the whole range instead of single addresses.
? Write the three numbers that are fixed, with real dots. Then a number of 1 to 3 digits.
? `-o` prints only the addresses. Then `sort -u` leaves each one once.
? `grep -oE '198\.51\.100\.[0-9]+' auth.log | sort -u` shows **3** addresses.
~ cmd /uniq/: `uniq` only sees repetitions that stand next to each other. Use `sort -u`.
~ cmd /^grep (?!.*-\w*o)/: Without `-o` you get whole lines, and all of them are different.
