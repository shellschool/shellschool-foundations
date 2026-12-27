# One character at a time
## word > Plain characters
A pattern can be as simple as a word. It fits if the word stands anywhere in the line. Capital and small letters are different characters. Type into the field between the two slashes, and watch the lists.
? Type the word that you want to find, exactly as it is written.
? Six capital letters.
? The pattern is `DENIED`.
~ if rx-p ~ /^word [a-z]/: Capital letters matter: the lines say DENIED.
~ if rx-p ~ /^word DEN[IY]?$/: That is too short. It also finds DENY.
## dot > One character
The dot is the joker: any one character, but exactly one. `gate-.` is happy with gate-1 and gate-9, and also with gate-x. If nothing stands behind the hyphen, it does not fit.
? Write the part that is always the same. Then add the joker.
? `gate-` and then one dot.
? The pattern is `gate-.`
~ if rx-p ~ /^dot gate-\*/: In a regex, the star is not a joker. Use a dot for any character.
~ if rx-p ~ /^dot gate-?$/: Now it also finds a gate without a number. Something has to stand behind the hyphen.
## set > One character
Square brackets offer a choice for **one** place. With a hyphen between two characters you give a range, so you do not have to write them all.
? `berth-`, and then a bracket with the allowed digits.
? A range is written with a hyphen: `[1-4]`.
? The pattern is `berth-[1-4]`. `berth-[1234]` is the same.
~ if rx-p ~ /^set berth-\.$/: A dot also accepts 5, 9 and x. Allow only the digits 1 to 4, with brackets.
~ if rx-p ~ /^set berth-1-4/: The range needs square brackets around it: `[1-4]`.
## neg > One character
If `^` stands directly behind the opening bracket, it turns the choice around: any character except these. That is how you find dirt in data. `44l7` contains a small L, which is hard to see.
? Start with a bracket for digits, then turn it around.
? `^` behind the opening bracket means not.
? The pattern is `[^0-9]`.
~ if rx-p ~ /^neg \[0-9\]/: That finds the digits. Put `^` directly behind the opening bracket.
~ if rx-p ~ /^neg \^/: In front of the bracket, `^` means the start of the line. It has to stand inside.
~ if rx-p ~ /^neg \[a-z/: Letters are not the only dirt. There is also a space and a hyphen. Say what it should **not** be.
## esc > Plain characters
This is the most common mistake with addresses: every dot matches any character, so you find more than you wanted. The backslash makes it a normal dot.
? Write the address first. Which lines turn red, and why?
? Put a backslash in front of each dot.
? The pattern is `10\.20\.4\.17`
~ if rx-p ~ /^esc 10\.20\.4\.17/: Look at the red line: `4317`. Your dot matches the 3. Write `\.` instead.
~ if rx-p ~ /^esc 10\\\.20\.4/: The first dot is right. The other ones need a backslash too.
# Places and numbers
## start > Positions
`^` does not match a character. It says where the match has to be: at the very start of the line. That is the way to find entries of one kind, without the lines that only mention the word.
? You need the sign for the start of the line, and then the word.
? The sign is `^`.
? The pattern is `^ERROR`
~ if rx-p ~ /^start ERROR$/: That finds the word anywhere. Pin it to the start of the line with `^`.
~ if rx-p ~ /^start ERROR\^/: The `^` belongs in front of the word.
## end > Positions
`$` is the partner of `^`: the end of the line. `invoice.pdf.exe` is a classic trick. People see .pdf, but Windows looks at the end.
? First a real dot, then the letters, then the sign for the end.
? A real dot is `\.`, and the end of the line is `$`.
? The pattern is `\.exe$`
~ if rx-p ~ /^end \.exe/: Your dot matches any character, also the hyphen in about-exe. Write `\.`
~ if rx-p ~ /^end \\\.exe$/: Now setup.exe.txt is found too. Pin the pattern to the end with `$`.
~ if rx-p ~ /^end exe/: The dot is missing: myexe is not a program.
## plus > How often
You do not know how many digits will come. `+` repeats the piece directly before it, one or more times. With `*` instead, an empty badge would be fine too.
? `badge=`, one digit, and the sign for one or more.
? One digit is `[0-9]`.
? The pattern is `badge=[0-9]+`
~ if rx-p ~ /^plus badge=\[0-9\]\*/: `*` accepts zero digits, so the empty badge fits. You need at least one: `+`.
~ if rx-p ~ /^plus badge=\.\+/: This also accepts the word none. Allow only digits.
~ if rx-p ~ /^plus badge=.*\\d/: `\d` works only with grep -P. Here, use `[0-9]`.
## opt > How often
`?` means: this piece may be missing. It belongs only to the one character before it. So `https?` is http or https, but never httpx.
? Write the longer address. Then make one letter optional.
? The `?` stands directly behind the `s`.
? The pattern is `https?://`
~ if rx-p ~ /^opt http$/: That also finds httpx. Go on until the two slashes.
~ if rx-p ~ /^opt http\./: A dot also accepts the x. Make the s optional: `s?`
~ if rx-p ~ /^opt https:/: Now http without s is missing. Which sign makes a character optional?
## box > The whole line or a part
Curly brackets give an exact number. But a longer number contains a shorter one, so you also have to pin both ends of the line. This is how you check an input: everything, or nothing.
? Four times a capital letter, then seven times a digit.
? `[A-Z]{4}` are four capital letters. `[0-9]{7}` are seven digits. What about the ends?
? The pattern is `^[A-Z]{4}[0-9]{7}$`
~ if rx-p ~ /^box \[A-Z\]\{4\}\[0-9\]\{7\}$/: Nearly. HLXU10021455 has a match inside of it. Pin the start and the end.
~ if rx-p ~ /^box \^?\[A-Z\]\+/: `+` accepts any number of letters. Say exactly four: `{4}`.
# On a real log
## visit > In the terminal
Now the same in the terminal. `-c` counts matching lines, `-E` switches to the patterns that you have learned. Look at one line first with `head -3 door.log`, so that you know what stands around the number.
? What stands directly before the badge number? Use that, so that a 7 in the time does not count.
? `badge=7`, and then more digits.
? `grep -cE 'badge=7[0-9]+' door.log` prints **98**.
~ cmd /grep .*-c?E? *'?7/: That counts every line with a 7 in it, also in the time. Put `badge=` in front.
~ cmd /^grep (?!.*-\w*c)/: Do not count by eye. Add `-c`.
## early > In the terminal
The minutes 00 to 29 begin with 0, 1 or 2. So you describe the first digit of the minute, and allow any digit for the second one. The space in front makes sure that you look at the hour.
? Which digits can the first place of the minute have?
? ` 06:[0-2]` is a space, the hour, a colon, and the first digit of the minute.
? `grep -cE ' 06:[0-2][0-9]:' door.log` prints **22**.
~ cmd /06:(?!\[0-2\])/: That is the whole hour, or not quite the right minutes. The first digit of the minute may be 0, 1 or 2: `[0-2]`.
~ cmd /'06:/: Without the space in front, 06 could also be the minute, as in 17:06:12.
## who > In the terminal
Three refusals within seconds, and then it worked. Such a burst is always worth a question. With `.*` you jump over everything between the parts that interest you.
? Describe three things in the right order: the time, the door, the result.
? `11-16 17:32:`, then `.*`, then `server-room`, and so on.
? `grep -E '11-16 17:32:.*server-room.*DENIED' door.log` shows three lines with the badge **4431**.
~ ans Martin: That is the name. The question asks for the number of the badge.
~ cmd /server-room.*17:32/: The order matters. In the log, the time stands before the door.
