# Values and their types
## greeting > Kinds of values
The program has the name and the number, but the sentence does not use them. A template string puts values into a text. You will see this in every modern script.
? A template string needs backticks instead of the quotes. On many keyboards the backtick is left of the 1.
? `${name}` stands for the value of `name`.
? `` const greeting = `Good morning, ${name}. ${ships} ships today.`; ``, then Run.
~ if pad.said ~ /\$\{/: You see the signs instead of the values. That happens with ordinary quotes. It has to be backticks.
~ if pad.error ~ /not defined/: The names are `name` and `ships`, in small letters, inside `${ }`.
~ if pad.ran == 1-greeting.js: Run it again after each change, and compare your sentence with the check below the console.
## types > Kinds of values
Quotes make the difference. `42` is a number that you can calculate with. `'42'` is a text of two characters. On the screen they look the same.
? Choose `2-types.js` at the top left, and press Run.
? Six lines, six answers. The one for `'42'` is the second.
? The type is **string**.
~ ans number: That is the first line, without the quotes. Look at the second line.
~ ans text: That is what it is. JavaScript has its own word for it, in the second line.
## null > Kinds of values
`null` is a simple value that means "nothing on purpose". The answer of `typeof` is a mistake from the first version of the language, in 1995. A repair would break old pages, so it stays.
? It is the fifth line.
? Arrays get the same answer in the sixth line.
? It says **object**.
~ ans null: That would be the sensible answer. Look at the fifth line of the output.
~ ans undefined: That is the line above. `null` is the fifth.
## order > Plus, and why it surprises
The form gave the text `'5'`. Plus sees a text and joins instead of adding. In real shops this mistake makes strange totals.
? Before the calculation, the text has to become a number.
? `const total = Number(boxes) + more;`
~ if pad.said ~ /510/: It still joins the two. `Number(boxes)` makes a number out of the text.
~ if pad.said ~ /NaN/: `NaN` means that the conversion got something strange. Put only `boxes` into the brackets.
## equal > Comparing
Two equals signs convert until something fits. Three compare what is there. The number 0 and an empty text are not the same thing.
? Run `4-equal.js`. The second line answers it.
? The answer is **false**.
~ ans true: That is the first line, with two equals signs.
# Decisions and loops
## door > Comparing
Read the condition slowly. It does not ask whether the role is admin. It makes the role admin. A mistake of one character opens the door for everybody.
? `=` stores a value. What compares?
? `if (role === 'admin') {`
~ if pad.error ~ /constant/: Leave `let role` as it is. The mistake is in the condition of the `if`.
~ if pad.said ~ /true/: The door is still open for the guest. Look at the sign between `role` and `'admin'`.
## fee > Decisions
The comment at the top is the rule, and the program knows only a third of it. Mind the borders: exactly 30 kg still costs 9 pounds. Borders are where testers look first.
? After the closing bracket, `else if (...) { ... }` adds the next case.
? Then `else { ... }` for everything that is left.
? `} else if (kg <= 30) { fee = 9; } else { fee = 25; }`
~ if pad.said ~ /cost 25/: 18 kg are not more than 30. Does your first case end before the next one begins?
~ if pad.error ~ /Unexpected/: A bracket is missing or one too many. Count `{` and `}`.
## sum > Loops
A loop does the same for every value in the list. The variable `sum` starts at 0 and grows with each round.
? `for (const w of weights) { ... }` gives you one weight after the other.
? Inside: `sum += w;`
~ if pad.said ~ /Together. (12|7|30|4) kg/: Only one weight has arrived. `sum = w` stores, `sum += w` adds.
~ if pad.said ~ /Together. 0 kg/: The loop is missing, or it stands below the line that prints.
## number > Working with text
Never store what people type without cleaning it. Otherwise the same container has five names. This is also the first step before every check of a value.
? Three things: capital letters, no spaces, no dash.
? `.toUpperCase()` and `.replaceAll(' ', '')`. The dash works in the same way.
? `const clean = typed.toUpperCase().replaceAll(' ', '').replaceAll('-', '');`
~ if pad.said ~ /\[hlxu/: The letters are still small. `.toUpperCase()` gives a new text, so store the result in `clean`.
~ if pad.said ~ /\[HLXU \d/: There is still a space in the middle. `trim` only cleans the ends. Use `replaceAll(' ', '')`.
~ if pad.said ~ /\[HLXU2\d+-/: Only the dash is left. `.replaceAll('-', '')`
## berth > True and false
0 counts as false, so `||` jumps to the right side. But here 0 is the number of a real place. The newer operator only looks for "nothing there".
? Two question marks instead of two lines.
? `const shown = berth ?? 'not known';`
~ if pad.said ~ /not known/: 0 is still treated as empty. Replace `||` with `??`.
## crane > Loops
The condition says: as long as the height is above 0. Does the height ever change? Look at what the line in the loop does with its result.
? `height + 5;` calculates something and throws it away. And the crane should go down.
? `height -= 5;` or `height = height - 5;`
~ if pad.loop: The pad had to stop it. In every round, `height` must become smaller: `height -= 5;`
# Read
## broken > When it goes wrong
The message names the kind of mistake, says what is wrong, and gives the line. People who read all three parts find most mistakes in a minute.
? Run `11-broken.js`. The line stands at the right end of the message, and is marked on the left.
? It is line **4**.
~ ans 1: There the constant is made, and that is allowed. The message names the line in which it is changed.
~ ans 5: This line never runs, because the program has already stopped.
## read > Loops
Reading a program means: be the computer. Take a sheet of paper, write down the value of `result`, and go through the list, code by code.
? `continue` jumps to the next code. So nothing happens for `B2` and `B8`.
? `code[1]` is the second character, because counting begins with 0. `+=` joins texts.
? From A7 comes 7, from C9 comes 9. Together **79**.
~ ans 16: The characters are texts, so `+=` joins them. Nothing is added up.
~ ans 7928: The codes with B are left out. `continue` jumps over them.
~ ans AC: `code[0]` would be the letter. The program takes `code[1]`.
