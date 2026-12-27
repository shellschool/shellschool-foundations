# Kinds of values
## kind > Types
For a person, `443` and `"443"` look the same. Python treats them differently: one is a number, the other is a row of three characters. Many first errors come from mixing them, so learn to ask.
? Start `python3`. There is a function that tells you the type of a value.
? Put the value with its quotes between the brackets: `type("443")`.
? It answers `<class 'str'>`. The type is **str**, short for string.
~ ans int: That is the type of `443` without quotes. Ask again with the quotes.
~ ans text: Right idea. Python has its own word for text: look at the answer of `type("443")`.
## conv > Types
Everything that comes from outside is text: input, files, answers from servers. `int()` makes a number out of it. If the text is not a number, you get a `ValueError`, which is much better than a wrong result.
? `"443" + 1` is an error. The text has to become a number first.
? The function has the name of the type that you want: `int`.
? At `>>>`, type `int("443") + 1`.
! python3
! int("443") + 1
~ cmd /^["']443["'] ?\+ ?1/: Python does not know whether to glue or to add. Change the text first: `int("443")`.
~ cmd /^443 ?\+ ?1/: That works, but 443 is a number already. Try it with the text `"443"`.
~ cmd /^int\(443\)/: 443 without quotes is a number already. Put it in quotes, as if it came from a file.
## rest > Calculate
There are three ways to divide. `/` gives a fraction, `//` how often it fits, and `%` what is left over. The last one is called **modulo**, and you will meet it again in loops, clocks and encryption.
? You need the rest of a division, not the result.
? The sign is `%`.
? `10000 % 750` gives **250**. And `10000 // 750` says that there are 13 full files before it.
~ ans 13: That is the number of full files, `10000 // 750`. How many lines are left after them?
~ ans 13.3: That is `/`. The rest comes from the percent sign: `10000 % 750`.
# Work with text
## long > Cut text apart
`python3 -i file.py` runs a file and then leaves you at the prompt, with all its variables. That is handy for looking at data. `len()` counts characters, and works for lists and other things too.
? Leave the prompt first if you are still in it: `exit()`. Then start the file with `-i`.
? The function for the length is `len`.
? `python3 -i samples.py`, then `len(token)`. It is **21**.
~ ans 23: Without the quotes, please. `len(token)` counts only what is inside.
~ ans 5: That is the word token. Without quotes you get the variable: `len(token)`.
## cut > Cut text apart
Servers introduce themselves with a **banner**. The version in it tells you which updates are missing, so scanners cut it out all day. You can count the positions, or split at a sign and cut the rest.
? Type `banner` to see it. What stands before and after the part you need?
? `banner.split()` cuts at the spaces, and `[0]` takes the first part. Eight characters are still in front of the name.
? Type `banner.split()[0][8:]`, or `banner[8:21]`.
! exit()
! python3 -i samples.py
! banner.split()[0][8:]
~ cmd /^banner\[8:20\]/: Nearly. The second number is not included, so go one further.
~ cmd /^banner\[7:/: The first character has the number 0. Go one step to the right.
~ cmd /^banner\.split\(["']-["']\)/: Good idea. The part you need is `[2]`, and it still has something behind a space.
## clean > Clean and search text
Block lists miss an address when somebody writes it with a capital or a space. So tools bring everything into one form before they compare. This is called **normalising**, and forgetting it has made many filters useless.
? Two methods: one removes the space around the text, one makes small letters.
? They are `strip()` and `lower()`. You can put one behind the other with a point.
? Type `messy.strip().lower()`.
! messy.strip().lower()
~ cmd /^messy\.lower\(\)\s*$/: The capitals are gone, the spaces and the `\n` are still there. Add `.strip()`.
~ cmd /^messy\.strip\(\)\s*$/: The spaces are gone. Now add `.lower()`.
~ cmd /^messy\.(strip|lower)\s*$/: A method needs its brackets, even when they are empty.
## esc > Special characters
The backslash gives the next letter a special meaning. In `"C:\new"` this happens by accident. The program does not crash, it looks for a file that does not exist. Such mistakes are hard to see.
? Try it: `print("C:\new")`. What happened to the n?
? `\n` is one single character: a new line. Now count with `len("C:\new")`.
? `C`, `:`, new line, `e`, `w`: that makes **5**. With `r"C:\new"` it would be 6.
~ ans 6: That is what you see on the screen. Ask Python: `len("C:\new")`.
~ ans 4: The new line is a character too.
# Your own programs
## yard > Types
A colleague wrote this for the yard, tested it with nothing, and went home. The message is about types: `input()` always gives text. This is the most frequent error of all beginners, so meet it once on purpose.
? Run `python3 containers.py`, type 30, and read the last line.
? `here` is a number and `arriving` is text. One function makes a number out of it.
? Change line 3 to `arriving = int(input("How many containers arrive today? "))`. Count the brackets at the end: there are two.
! exit()
! echo 30 | python3 containers.py
! sed -i 's/input(\(.*\))/int(input(\1))/' containers.py
! echo 30 | python3 containers.py
~ if pyLike(containers.py, /str\(here/): Now Python glues 120 and 30 together to 12030. Make a number out of the input instead.
~ if failed(yard): Look at Testing in the editor. It shows the input, what was expected, and what your program printed.
## mask > Never print a whole secret
Tokens in log files are a gift for attackers. Good tools print only the beginning, so that you can recognise a token without being able to use it. You need a slice for the start and `len()` for the length.
? Three steps: ask, cut, print. The question is `input("Secret: ")`.
? The first four characters are `secret[:4]`. In an f-string, everything between `{ }` is worked out for you.
? `print(f"{secret[:4]}... ({len(secret)} characters)")` is the second line.
! cat > mask.py << 'EOF'
! secret = input("Secret: ")
! print(f"{secret[:4]}... ({len(secret)} characters)")
! EOF
! echo hl_live_7QxM2vRt9KpLw | python3 mask.py
~ if failed(mask, masks another secret) && !failed(mask, masks a token): It works for one token only. Use the variable, not fixed text or a fixed number.
~ if pyLike(mask.py, /print\(\s*["'][^"']*\{/): The f before the quotes is missing, so the braces are printed as they are.
~ if pyLike(mask.py, /\[:5\]|\[0:5\]/): That shows five characters. The second number is not included: `[:4]` gives four.
## mail > Cut text apart
The part before the `@` is the account and the part behind it is the domain. Almost every report about phishing starts with counting the domains. Clean first, then split.
? First clean the input with two methods, then cut it at the `@`.
? `address.split("@")` gives two parts, and you can store both at once: `user, domain = ...`.
? `address = input("Mail address: ").strip().lower()`, then `user, domain = address.split("@")`, then two times `print`.
! cat > mail.py << 'EOF'
! address = input("Mail address: ").strip().lower()
! user, domain = address.split("@")
! print("User:", user)
! print("Domain:", domain)
! EOF
! echo '  Lena@Harbourline.LAB ' | python3 mail.py
~ if failed(mail, capitals and spaces) && !failed(mail, a clean address): The clean address works. Now think of people who type capitals and spaces: `strip()` and `lower()`.
~ if failed(mail): The two lines must begin with `User:` and `Domain:`. Look at Testing in the editor for the difference.
## disk > Print it nicely
Nobody reads `62.54128440366973 percent`. In an f-string you say after a colon how a number should look. The calculation may stand inside the braces too.
? The numbers can have a point, so use `float()` instead of `int()`.
? Used divided by total, times 100. The format for one digit after the point is `:.1f`.
? The last line is `print(f"Used: {used / total * 100:.1f} %")`. Before it, `used` and `total` come from `float(input(...))`.
! cat > disk.py << 'EOF'
! used = float(input("Used GB: "))
! total = float(input("Total GB: "))
! print(f"Used: {used / total * 100:.1f} %")
! EOF
! printf '37.5\n60\n' | python3 disk.py
~ if pyLike(disk.py, /int\(input/): `int("37.5")` is an error. Use `float()` for numbers with a point.
~ if pyLike(disk.py, /:\.1\}/): Without the f, `.1` means one digit in total. Write `:.1f`.
~ if failed(disk, 2 of 3 GB) && !failed(disk, 37.5 of 60 GB): Rounding is missing. After the calculation, write `:.1f` inside the braces.
## crack > Calculate
This is the calculation behind every password rule. Each letter more multiplies the work by 26. With three letters more, 21 seconds turn into four days. A computer with good graphics cards really tries ten thousand million simple hashes per second.
? The number of passwords is 26 to the power of the length. The length comes from the user, so it needs `int()`.
? Divide by 10_000_000_000 to get seconds, and by 3600 to get hours. `:,` puts commas into a long number.
? `passwords = 26 ** length`, `hours = passwords / 10_000_000_000 / 3600`, then print `{passwords:,}` and `{hours:.2f}` in f-strings.
! cat > crack.py << 'EOF'
! length = int(input("Length: "))
! passwords = 26 ** length
! hours = passwords / 10_000_000_000 / 3600
! print(f"{passwords:,} passwords")
! print(f"{hours:.2f} hours")
! EOF
! echo 11 | python3 crack.py
~ if pyLike(crack.py, /26 ?\* ?length/): One star is "times". "To the power of" has two stars.
~ if pyLike(crack.py, /26 ?\^ ?/): In Python `^` is something else. "To the power of" is `**`.
~ if failed(crack): Compare the two lines with the example: commas in the first number, two digits after the point in the second one.
